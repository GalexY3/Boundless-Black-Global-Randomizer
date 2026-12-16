// Run from the repository root. See pruebas-showdown.md for build and assumptions.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// The downloadable lab bundles its own engine, never the developer's local/ tree.
const bundled=path.resolve(__dirname,'../motor');
const root=fs.existsSync(path.join(bundled,'challenge.wasm')) ? bundled : path.resolve(__dirname,'../local/real6');
const lib=n=>require(path.join(root,'node_modules/@pkmn',n));
const {Battle,Dex,Teams}=lib('sim'),{TeamGenerators}=lib('randoms');
// This is an announced slot effect, not the opponent's hidden ability. The
// switch request now selects a fainted ally rather than an ordinary reserve.
function reviving(p){return !!p?.side.slotConditions?.[p.position]?.revivalblessing;}
// Each match owns its WASM memory and history.
function createEngine({start=0,count=1,mode='expert',wasm='challenge.wasm',nativePolicyOnly=false}={}){
const ai=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(root,wasm)))).exports;
if(ai.protocol?.()!==3)throw Error('Recompila challenge.wasm. Consulta simulador/README.md.');
const [mon,param,damage,layers,chart,benchDamage,berries]=[18*64,1100*28,2200,18,18*19,6*2200,4096].map((n,i)=>new Int32Array(ai.memory.buffer,ai.address(i),n));
const types='Normal Fighting Flying Poison Ground Rock Bug Ghost Steel Fire Water Grass Electric Psychic Ice Dragon Dark Fairy'.split(' ');
const type=t=>types.includes(t)?types.indexOf(t):18;
for(let i=0;i<18;i++)for(let j=0;j<=18;j++)
 chart[19*i+j]=j===18?3:Dex.getImmunity(types[i],types[j])?3+Dex.getEffectiveness(types[i],types[j]):0;
for(const item of Dex.items.all())if(item.isBerry&&item.num>0&&item.num<berries.length)berries[item.num]=1;
const priorityMoves=[];
for(const m of Dex.moves.all()){
 if(m.num<1||m.num>=1100||m.isZ||m.isMax)continue;
 if(m.num<920&&m.priority>0&&m.category!=='Status')priorityMoves.push(m);
 const j=m.num*28;param[j]=type(m.type);param[j+2]=m.category==='Physical'?1:m.category==='Special'?2:0;
 param[j+3]=m.basePower;param[j+4]=m.accuracy===true?(ai.effectiveAccuracyProtocol?.()?0:100):m.accuracy;param[j+6]=m.priority;
 param[j+26]=m.heal?50:0;param[j+27]=m.target==='self'?7:0;
}
// Verify the host consumes JS-supplied scores and move data before every run.
mon[12*64]=12;
for(const i of [0,12]){
 const j=i*64;
 mon[j+1]=0;mon[j+2]=18;mon[j+4]=25;mon[j+12]=80;
 mon[j+13]=mon[j+14]=100;mon.fill(6,j+32,j+39);
}
mon.set([33,53],12*64+20);mon.set([5,5],12*64+24);mon.set([100,100],12*64+28);
damage[1133]=15;damage[1153]=150;
assert.equal(ai.decide(12,0,1,1,0,1),1,'WASM failed guaranteed KO check');
assert(mon[12*64+43]>370);
const stats={start:+start,count:+count,mode,wasm,wins:0,losses:0,draws:0,cap:0,turns:0,dual:0,species:new Set(),items:new Set(),abilities:new Set(),moves:new Set(),events:{},statuses:{},modes:{},changes:0,priority:0,attacks:0,pivots:0,switches:0,rejected:0,decisions:0,wonBoth:0,lostBoth:0,examples:[],aiSwitchReads:0};
const inc=(o,k)=>o[k]=(o[k]||0)+1;
const id=x=>x.testId,move=k=>Dex.moves.get(k),opts=p=>p.side.activeRequest?.active?.[0]?.moves||[];
const legal=m=>!m.disabled&&m.pp!==0;
const sourceLabel={
 'Choice Band':'Cinta Elección','Choice Scarf':'Pañuelo Elección','Choice Specs':'Gafas Elección',
 'Gorilla Tactics':'Monotema','Encore':'Otra Vez','Disable':'Anulación','Taunt':'Mofa',
 'Torment':'Tormento','Assault Vest':'Chaleco Asalto','Imprison':'Sellar',
};
// Display why the engine disabled a slot; never equate a disabled bit with
// zero PP. Does not change the request or the WASM's legal move mask.
function availability(p,q,request){
 const m=move(request.id),slot=p.getMoveData(m.id);
 const pp=Number.isFinite(request.pp)?request.pp:Number.isFinite(slot?.pp)?slot.pp:null;
 const maxPP=Number.isFinite(request.maxpp)?request.maxpp:Number.isFinite(slot?.maxpp)?slot.maxpp:null;
 if(pp===0)return {state:'pp',reason:'PP agotados',pp,maxPP};
 if(!legal(request)){
  const source=slot?.disabledSource;
  const locked=p.volatiles.choicelock?.move||p.volatiles.encore?.move;
  const cause=sourceLabel[source]||source||null;
  return {state:'blocked',reason:cause?'Bloqueado por '+cause+(locked&&locked!==m.id?' · solo '+move(locked).name:''):'Bloqueado por el motor; causa no indicada',pp,maxPP,cause,locked:locked&&locked!==m.id?move(locked).name:null};
 }
 const condition=fails(p,q,m);
 return {state:condition?'prerequisite':'ready',reason:condition,pp,maxPP};
}
const side=p=>p.side.sideConditions;
const eff=(m,p)=>Dex.getImmunity(m.type,p.getTypes())?2**Dex.getEffectiveness(m.type,p.getTypes()):0;
function speed(p){
 let v=p.getStat('spe',false,true);
 if(p.status==='par'&&p.shown!=='quickfeet')v*=0.5;
 if(p.side.sideConditions.tailwind)v*=2;
 // Do not infer hidden Choice Scarves or unrevealed speed abilities.
 return Math.max(1,Math.floor(p.battle.field.getPseudoWeather('trickroom')?1500-v:v));
}
const hazard=p=>Math.floor(p.maxhp*((side(p).stealthrock?eff({type:'Rock'},p)/8:0)+(side(p).spikes&&!p.hasType('Flying')?[0,1/8,1/6,1/4][side(p).spikes.layers]:0)));
function estimate(p,q,m,publicOnly=false){
 if(!m||m.category==='Status')return 0;
 let factor=eff(m,q);
 if(!factor)return 0;
 if({levitate:'Ground',waterabsorb:'Water',stormdrain:'Water',voltabsorb:'Electric',lightningrod:'Electric',flashfire:'Fire',sapsipper:'Grass',eartheater:'Ground'}[q.shown]===m.type)return 0;
 if(m.damage==='level')return p.level;
 if(typeof m.damage==='number')return m.damage;
 const physical=m.category==='Physical',atk=physical?'atk':'spa',def=physical?'def':'spd';
 const mod=n=>n>=0?(2+n)/2:2/(2-n);
 // For unrevealed builds use neutral public species estimates, not the set.
 const approx=(x,k)=>((2*x.species.baseStats[k]+52)*x.level/100+5)*mod(x.boosts[k]);
 let a=publicOnly?approx(p,atk):p.getStat(atk,false,true),d=publicOnly?q.getStat(def,false,true):approx(q,def);
 let power=m.basePower||70;
 if(m.multihit)power*=Array.isArray(m.multihit)?m.multihit[0]:m.multihit;
 if(p.hasType(m.type))factor*=1.5;
 if(physical&&p.status==='brn'&&m.id!=='facade'&&(publicOnly?p.shown:p.ability)!=='guts')factor*=0.5;
 if(side(q)[physical?'reflect':'lightscreen']||side(q).auroraveil)factor*=0.5;
 if(!publicOnly){
  if(p.item==='lifeorb')factor*=1.3;
  if(p.item===(physical?'choiceband':'choicespecs'))factor*=1.5;
  if(physical&&['hugepower','purepower'].includes(p.ability))factor*=2;
 }
 return Math.max(1,Math.floor(((2*p.level/5+2)*power*a/d/50+2)*factor*0.85));
}
const bestHit=(p,q)=>Math.max(0,...p.moveSlots.filter(x=>x.pp).map(x=>estimate(p,q,move(x.id))));
function danger(p,q){
 const seen=p.shownMoves.map(m=>estimate(p,q,m,true));
 return Math.max(0,...seen,...p.getTypes().map(type=>estimate(p,q,{type,basePower:80,category:p.species.baseStats.atk>p.species.baseStats.spa?'Physical':'Special'},true)));
}
function statusScore(p,q,m){
 if(m.category!=='Status')return 100;
 if(m.heal||m.id==='rest')return p.hp*2<p.maxhp?113:55;
 if(m.status)return q.status||!Dex.getImmunity(m.status,q.getTypes())?40:104;
 if(m.sideCondition)return side(q)[m.sideCondition]?40:106;
 if(m.boosts&&m.target==='self')return Object.keys(m.boosts).some(k=>p.boosts[k]>=3)?55:100;
 if(m.id==='protect'&&p.lastSeen===m.num)return 40;
 return 98;
}
// Only the Challenge adapter estimates these effects. Keep player() frozen.
function grounded(p,publicOnly=false){
 const ability=publicOnly?p.shown:p.ability;
 return !p.hasType('Flying')&&ability!=='levitate'&&
  (publicOnly||p.item!=='airballoon')&&!p.volatiles.magnetrise&&!p.volatiles.telekinesis;
}
function priority(p,m,publicOnly=false){
 if(m.id==='grassyglide'&&p.battle.field.terrain==='grassyterrain'&&grounded(p,publicOnly))
  return m.priority+1;
 return m.priority;
}
function terrainDamage(p,m,d,publicOnly=false){
 return m.type==='Grass'&&p.battle.field.terrain==='grassyterrain'&&grounded(p,publicOnly)
  ?Math.floor(d*1.3):d;
}
// Only inspect private prerequisites for the side we control. The incoming
// threat model can use a public condition but never a foe's hidden set.
function fails(p,q,m,publicOnly=false){
 const asleep=x=>x.status==='slp'||(x===p&&!publicOnly?x.ability:x.shown)==='comatose';
 if(m.id==='snore'||m.id==='sleeptalk'){
  if(!asleep(p))return 'El usuario no está dormido';
  if(m.id==='snore'&&q.shown==='soundproof'&&!['moldbreaker','teravolt','turboblaze'].includes(publicOnly?p.shown:p.ability))return 'Insonorizar';
  if(m.id==='sleeptalk'&&!publicOnly&&!p.moveSlots.some(x=>{
   const other=move(x.id);
   return other.id!==m.id&&!other.flags.nosleeptalk&&!other.flags.charge;
  }))return 'Sin movimientos invocables';
 }
 if((m.id==='dreameater'||m.id==='nightmare')&&!asleep(q))return 'El objetivo no está dormido';
 if(m.id==='nightmare'&&q.volatiles?.nightmare)return 'Pesadilla ya activa';
 if(m.id==='endeavor'&&p.hp>=q.hp)return 'PS del usuario demasiado altos';
 if((m.id==='burnup'&&!p.hasType('Fire'))||(m.id==='doubleshock'&&!p.hasType('Electric')))return 'Falta el tipo necesario';
 if((m.id==='spitup'||m.id==='swallow')&&!p.volatiles?.stockpile)return 'No hay reservas acumuladas';
 if(m.id==='stockpile'&&p.volatiles?.stockpile?.layers>=3)return 'Acumulación al máximo';
 if(m.id==='steelroller'&&!p.battle?.field.terrain)return 'Sin campo activo';
 if(m.id==='auroraveil'&&!['hail','snow'].includes(p.battle?.field.weather))return 'Requiere nieve o granizo';
 if(m.id==='rest'&&(asleep(p)||p.hp===p.maxhp))return 'Descanso no recuperaría PS';
 if(m.id==='bellydrum'&&(p.hp<=Math.floor(p.maxhp/2)||p.boosts.atk>=6))return 'Sin PS o Ataque al máximo';
 if(m.id==='substitute'&&(p.hp<=Math.floor(p.maxhp/4)||p.volatiles?.substitute))return 'No puede crear otro sustituto';
 if(m.id==='psychoshift'&&(!p.status||q.status))return 'No se puede transferir el estado';
 if(!publicOnly){
  if(m.id==='lastresort'){
   const rest=p.moveSlots.filter(x=>x.id!=='lastresort');
   if(!rest.length||rest.some(x=>!x.used))return 'Faltan movimientos por usar';
  }
  if(m.id==='belch'&&!p.ateBerry)return 'No se ha comido una baya';
  if(m.id==='recycle'&&(p.item||!p.lastItem))return 'Sin objeto que recuperar';
  if(['naturalgift','stuffcheeks','fling','bestow'].includes(m.id)){
   const item=Dex.items.get(p.item);
   if(!p.item||p.ignoringItem?.()||m.id==='fling'&&!item.fling||
     (m.id==='naturalgift'||m.id==='stuffcheeks')&&!item.isBerry)return 'Falta un objeto válido';
  }
 }
 if(['helpinghand','followme','ragepowder','allyswitch','afteryou','spotlight','holdhands'].includes(m.id)&&p.battle?.gameType==='singles')return 'No hay compañero';
 if(m.status==='slp'&&m.target==='normal'){
  if(q.status||['insomnia','vitalspirit','sweetveil','comatose'].includes(q.shown))return 'No puede dormirse';
  if(m.flags.powder&&(q.hasType('Grass')||q.shown==='overcoat'))return 'Inmune al polvo';
 }
 if(m.id==='poltergeist'&&q.itemGone)return 'Objeto perdido';
 if((m.id==='fakeout'||m.id==='firstimpression'||m.id==='matblock')&&p.activeMoveActions>0)return 'Solo al entrar';
 if(m.id==='synchronoise'&&!p.getTypes().some(t=>q.hasType(t)))return 'Sin tipo compartido';
 return '';
}
function project(p,q,m){
 if(fails(p,q,m))return 0;
 let d=estimate(p,q,m);
 if(!d)return 0;
 const weather=p.battle.field.weather;
 if(['sunnyday','raindance'].includes(weather)&&['Fire','Water'].includes(m.type))
  d*=(weather==='sunnyday')===(m.type==='Fire')?1.5:0.5;
 if(m.id==='facade'&&p.status)d*=2;
 if(m.id==='hex'&&q.status)d*=2;
 if(m.id==='acrobatics'&&!p.item)d*=2;
 if(m.id==='knockoff'&&!q.itemGone)d*=1.5;
 if(m.id==='bodypress')d*=p.getStat('def',false,true)/Math.max(1,p.getStat('atk',false,true));
 if(m.id==='storedpower')d*=1+Object.values(p.boosts).reduce((a,v)=>a+Math.max(0,v),0);
 if(m.id==='ragefist')d*=Math.min(7,1+(p.timesAttacked||0));
 if(m.id==='populationbomb')d*=(p.item==='widelens'?9:6)/m.multihit;
 if(Array.isArray(m.multihit)&&m.multihit[0]===2)d*=p.ability==='skilllink'?2.5:p.item==='loadeddice'?2:1.5;
 if(p.ability==='technician'&&m.basePower&&m.basePower<=60)d*=1.5;
 if(p.ability==='guts'&&p.status&&m.category==='Physical')d*=1.5;
 if(priority(p,m)>0&&p.battle.field.terrain==='psychicterrain'&&grounded(q,true))return 0;
 if(m.id==='falseswipe'||m.id==='holdback')return Math.max(0,Math.min(q.hp-1,Math.floor(d)));
 if(m.id==='endeavor')return Math.max(0,q.hp-p.hp);
 return terrainDamage(p,m,Math.floor(d));
}
// A boosted attacker on Grassy Terrain may carry priority. Randomized
// movesets make species unreliable evidence of what it can use.
function grassyExit(p,q,list){
 const glide=move('grassyglide');
 if(q.boosts.atk<2||p.side.activeRequest.active?.[0]?.trapped||
    priority(q,glide,true)<=0||eff(glide,p)<=1||
    p.hp*2<p.maxhp)return null;
 const damage=x=>terrainDamage(q,glide,estimate(q,x,glide,true),true);
 if(damage(p)*6<p.hp*5)return null;
 if(list.some(x=>{
  const m=move(x.id);
  return legal(x)&&priority(p,m)>=priority(q,glide,true)&&project(p,q,m)>=q.hp;
 }))return null;
 let best=null,margin=0;
 for(const x of p.side.pokemon){
  if(x===p||!x.hp||eff(glide,x)>=1)continue;
  const entry=x.hp-(x.item==='heavydutyboots'?0:hazard(x));
  const threat=Math.max(damage(x),...q.shownMoves.map(m=>estimate(q,x,m,true)));
  if(entry<=2*threat||bestHit(x,q)<q.hp)continue;
  if(entry-2*threat>margin){best=x;margin=entry-2*threat;}
 }
 return best;
}
let priorityRead;
function cpuChoice(p,q,forced,roll){
 priorityRead=null;
 mon.fill(0);damage.fill(0);layers.fill(0);benchDamage.fill(0);
 for(const x of [...p.side.pokemon,...q.side.pokemon]){
  const own=x.side===p.side,j=id(x)*64,t=x.getTypes();
  mon[j]=id(x);mon[j+13]=x.hp;
  if(!own&&x!==q)continue;
  mon[j+1]=type(t[0]);mon[j+2]=type(t[1]);mon[j+3]=x.lastSeen||0;mon[j+4]=x.species.num;
  mon[j+5]=own?(x.item==='heavydutyboots'?814:Dex.items.get(x.item).num):0;
  mon[j+6]=({par:1,slp:2,frz:3,brn:4,psn:5,tox:5})[x.status]||0;
  for(const [key,num] of Object.entries({nightmare:9,taunt:11,torment:12,disable:13,yawn:14,healblock:15,leechseed:18,embargo:19,ingrain:21,encore:23,magnetrise:30})){
   if(x.volatiles[key])mon[j+7]|=1<<num;
  }
  if(own){
   mon[j+8]=x.volatiles.stockpile?.layers||0;
   mon[j+9]=Dex.items.get(x.lastItem||'').num||0;
   if(x.ateBerry&&!berries[mon[j+9]])mon[j+9]=149;
   mon[j+10]=x.moveSlots.reduce((mask,v,i)=>mask|(+!!v.used<<i),0);
   mon[j+11]=({sunnyday:1,raindance:2,sandstorm:4,hail:3,snow:3})[x.battle.field.weather]||0;
  }
  mon[j+12]=speed(x);
  mon[j+14]=x.maxhp;mon[j+17]=Dex.abilities.get(own?x.ability:x.shown||'').num||0;
  for(const [k,s] of ['atk','def','spa','spd','spe','accuracy','evasion'].entries())mon[j+32+k]=6+x.boosts[s];
  if(own&&x!==p){
   // The old switch predicate only queried type, not a damage threshold.
   mon[j+39]=+x.moveSlots.some(v=>v.pp&&move(v.id).category!=='Status'&&eff(move(v.id),q)>1);
   const row=(id(x)-12)*2200;
   for(const m of q.shownMoves)if(!fails(q,x,m,true))benchDamage[row+m.num]=terrainDamage(q,m,estimate(q,x,m,true),true);
   if(Math.max(q.boosts.atk,q.boosts.spa)>=2){
    for(const m of priorityMoves)benchDamage[row+m.num]=terrainDamage(q,m,estimate(q,x,m,true),true);
   }
   for(const [i,slot] of x.moveSlots.slice(0,4).entries()){
    const num=move(slot.id).num;
    if(num>0&&num<1100){
     mon[j+20+i]=num;mon[j+24+i]=slot.pp;
     if(slot.pp)benchDamage[row+1100+num]=project(x,q,move(slot.id));
    }
   }
  }
 }
 for(const [k,x] of [q,p].entries()){
  layers[k*9+6]=side(x).spikes?.layers||0;layers[k*9+7]=side(x).toxicspikes?.layers||0;layers[k*9+8]=+!!side(x).stealthrock;
 }
 const list=opts(p);
 for(const [i,x] of list.slice(0,4).entries()){
  const m=move(x.id),j=id(p)*64;
  if(m.num<=0||m.num>=1100)continue;
  mon[j+20+i]=m.num;mon[j+24+i]=x.pp??1;
  mon[j+28+i]=legal(x)&&!fails(p,q,m)?(mode==='flat'?100:statusScore(p,q,m)):0;
  damage[1100+m.num]=project(p,q,m);
  if(mon[j+28+i]&&mode!=='flat'){
   if(m.sideCondition&&side(m.target==='allySide'?p:q)[m.sideCondition])mon[j+28+i]=40;
   if(m.id==='suckerpunch'&&q.lastSeen&&q.shownMoves.some(v=>v.num===q.lastSeen&&v.category==='Status')||
      m.category!=='Status'&&!damage[1100+m.num])mon[j+28+i]=1;
  }
 }
 const glide=move('grassyglide');
 const knownGlide=q.shownMoves.some(m=>m.id===glide.id);
 const ownGlide=list.some(x=>x.id===glide.id&&legal(x));
 param[glide.num*28+6]=Math.max(ownGlide?priority(p,glide):0,knownGlide?priority(q,glide,true):0);
 // The ROM estimates these moves on demand. WASM receives damage from the
 // adapter, so give it estimates without adding to the revealed set.
 if(Math.max(q.boosts.atk,q.boosts.spa)>=2){
  for(const m of priorityMoves)damage[m.num]=terrainDamage(q,m,estimate(q,p,m,true),true);
 }
 for(const m of q.shownMoves)if(!fails(q,p,m,true))damage[m.num]=terrainDamage(q,m,estimate(q,p,m,true),true);
 const timing=process.env.AUDIT48?process.hrtime.bigint():0n;
 const r=ai.decide(id(p),id(q),p.battle.turn,roll,+forced,+!!p.side.activeRequest.active?.[0]?.trapped);
 if(timing){
  const us=Number(process.hrtime.bigint()-timing)/1000;
  const bin=Math.max(0,Math.min(15,Math.ceil(Math.log2(us))));
  const bins=stats.wasmTimingUs??=Array(16).fill(0);
  bins[bin]++;
 }
 if(!nativePolicyOnly&&!forced&&r>=0&&r<12){
  const reserve=grassyExit(p,q,list);
  if(reserve){
   priorityRead={risk:'Posible ataque con prioridad en campo de hierba',riskRevealed:knownGlide};
   return 'switch '+(p.side.pokemon.indexOf(reserve)+1);
  }
 }
 if(process.env.TRACE&&!forced)console.error(id(p),id(q),mon.slice(64*id(p)+42,64*id(p)+50).join(','),p.name,p.hp,q.name,q.hp,list.map(x=>x.id+':'+damage[1100+move(x.id).num]).join(' '),r);
 if(!forced&&mon[64*id(p)+50])stats.aiSwitchReads++;
 if(r>=12)return 'switch '+(p.side.pokemon.findIndex(x=>id(x)===r)+1);
 if(r<0)inc(stats.events,'nativeFallback');
 if(r<0&&!forced&&!p.side.activeRequest.active?.[0]?.trapped){
  const idx=p.side.pokemon.findIndex(x=>x!==p&&x.hp>0);
  if(idx>=0)return 'switch '+(idx+1);
 }
 return r<0?'default':'move '+(r+1);
}
function observe(b,from){
 for(const line of b.log.slice(from)){
  const [,event,who,arg]=line.split('|');
  if(['-crit','-miss','-weather','-fieldstart','-sidestart','-unboost','-boost','-enditem','-immune','-supereffective','-resisted','cant'].includes(event))inc(stats.events,event);
  if(event==='-status')inc(stats.statuses,arg);
  if(line.includes('ability:')||event==='-ability')inc(stats.events,'abilityLog');
  if(line.includes('item:')||event==='-enditem')inc(stats.events,'itemLog');
  if(!who?.match(/^p[12]a:/))continue;
  const s=b[who.slice(0,2)];
  if(event==='switch'||event==='drag'){
   const next=s.pokemon.find(x=>x.name===who.slice(5))||s.active[0];
   if(s.current&&s.current.hp&&s.current!==next){
    s.prior=s.current;s.pivotTurn=b.turn;
    if(s===b.p2)stats.pivots++;
   }
   s.current=next;next.revealed=true;next.lastSeen=0;
  }
  const x=s.current;
  if(!x)continue;
  if(event==='move'){
   const m=move(arg);
   if(m.num>0&&m.num<1100){
    x.lastSeen=m.num;
    if(!x.shownMoves.includes(m))x.shownMoves.push(m);
   }
   if(s===b.p1&&m.category!=='Status'){stats.attacks++;if(m.priority>0)stats.priority++;}
  }
  if(event==='-enditem')x.itemGone=true;
  if(event==='-item')x.itemGone=false;
  if(event==='-ability')x.shown=Dex.abilities.get(arg).id;
  const ability=line.match(/\[from\] ability: ([^|]+)/);
  if(ability){
   const owner=line.match(/\[of\] (p[12])a:/);
   const source=owner?b[owner[1]].current:x;
   if(source)source.shown=Dex.abilities.get(ability[1]).id;
  }
 }
}
return {ai,mon,param,damage,benchDamage,stats,inc,id,move,opts,legal,side,eff,speed,hazard,estimate,bestHit,danger,statusScore,project,
 priority,cpuChoice,observe,fails,availability,get priorityRead(){return priorityRead;}};
}
module.exports={Battle,Dex,Teams,TeamGenerators,createEngine,root,reviving};
