// Run from the repository root. See pruebas-showdown.md for build and assumptions.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('local/real6'),lib=n=>require(path.join(root,'node_modules/@pkmn',n));
const {Battle,Dex}=lib('sim'),{TeamGenerators}=lib('randoms');
const [start=1000,count=5,mode='expert',wasm='challenge.wasm']=process.argv.slice(2);
const ai=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(root,wasm)))).exports;
const [mon,param,damage,layers,chart]=[18*64,1100*28,2200,18,18*19].map((n,i)=>new Int32Array(ai.memory.buffer,ai.address(i),n));
const types='Normal Fighting Flying Poison Ground Rock Bug Ghost Steel Fire Water Grass Electric Psychic Ice Dragon Dark Fairy'.split(' ');
const type=t=>types.includes(t)?types.indexOf(t):18;
for(let i=0;i<18;i++)for(let j=0;j<=18;j++)
 chart[19*i+j]=j===18?3:Dex.getImmunity(types[i],types[j])?3+Dex.getEffectiveness(types[i],types[j]):0;
for(const m of Dex.moves.all()){
 if(m.num<1||m.num>=1100||m.isZ||m.isMax)continue;
 const j=m.num*28;param[j]=type(m.type);param[j+2]=m.category==='Physical'?1:m.category==='Special'?2:0;
 param[j+3]=m.basePower;param[j+4]=m.accuracy===true?100:m.accuracy;param[j+6]=m.priority;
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
function project(p,q,m){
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
 if(m.priority>0&&p.battle.field.terrain==='psychicterrain'&&!q.hasType('Flying')&&q.shown!=='levitate')return 0;
 return Math.floor(d);
}
function cpuChoice(p,q,forced,roll){
 mon.fill(0);damage.fill(0);layers.fill(0);
 for(const x of [...p.side.pokemon,...q.side.pokemon]){
  const own=x.side===p.side,j=id(x)*64,t=x.getTypes();
  mon[j]=id(x);mon[j+13]=x.hp;
  if(!own&&x!==q)continue;
  mon[j+1]=type(t[0]);mon[j+2]=type(t[1]);mon[j+3]=x.lastSeen||0;mon[j+4]=x.species.num;
  mon[j+5]=own?(x.item==='heavydutyboots'?814:Dex.items.get(x.item).num):0;
  mon[j+12]=speed(x);
  mon[j+14]=x.maxhp;mon[j+17]=Dex.abilities.get(own?x.ability:x.shown||'').num||0;
  for(const [k,s] of ['atk','def','spa','spd','spe','accuracy','evasion'].entries())mon[j+32+k]=6+x.boosts[s];
  if(own&&x!==p){
   mon[j+39]=bestHit(x,q)*100>=45*q.maxhp;
   for(const [i,slot] of x.moveSlots.slice(0,4).entries()){
    const num=move(slot.id).num;
    if(num>0&&num<1100){mon[j+20+i]=num;mon[j+24+i]=slot.pp;}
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
  mon[j+28+i]=legal(x)?(mode==='flat'?100:statusScore(p,q,m)):0;
  damage[1100+m.num]=project(p,q,m);
  if(legal(x)&&mode!=='flat'){
   if(m.sideCondition&&side(m.target==='allySide'?p:q)[m.sideCondition])mon[j+28+i]=40;
   if((m.id==='fakeout'||m.id==='firstimpression')&&p.activeMoveActions>0||
      m.id==='suckerpunch'&&q.lastSeen&&q.shownMoves.some(v=>v.num===q.lastSeen&&v.category==='Status')||
      m.category!=='Status'&&!damage[1100+m.num])mon[j+28+i]=1;
  }
 }
 for(const m of q.shownMoves)damage[m.num]=estimate(q,p,m,true);
 const r=ai.decide(id(p),id(q),p.battle.turn,roll,+forced,+!!p.side.activeRequest.active?.[0]?.trapped);
 if(process.env.TRACE&&!forced)console.error(id(p),id(q),mon.slice(64*id(p)+42,64*id(p)+50).join(','),p.name,p.hp,q.name,q.hp,list.map(x=>x.id+':'+damage[1100+move(x.id).num]).join(' '),r);
 if(!forced&&mon[64*id(p)+50])stats.aiSwitchReads++;
 if(r>=12)return 'switch '+(p.side.pokemon.findIndex(x=>id(x)===r)+1);
 return r<0?'default':'move '+(r+1);
}
function player(p,q,forced,roll){
 const list=opts(p),risk=danger(q,p),faster=speed(p)>speed(q),hp=p.hp;
 const reserves=p.side.pokemon.filter(x=>x!==p&&x.hp>hazard(x));
 function quality(x){
  return Math.min(1,bestHit(x,q)/q.hp)-Math.min(1.5,danger(q,x)/(x.hp-hazard(x)))+
   (speed(x)>speed(q)?0.35:0)+0.3*x.hp/x.maxhp;
 }
 const sub=reserves.sort((a,b)=>quality(b)-quality(a))[0];
 const swap=()=>sub?'switch '+(p.side.pokemon.indexOf(sub)+1):'default';
 if(forced)return swap();
 let best=-Infinity,action='default',plan='direct';
 const add=(value,choice,style)=>{if(value>best){best=value;action=choice;plan=style;}};
 const prev=q.side.prior;
 for(const [i,x] of list.entries()){
  if(!legal(x))continue;
  const m=move(x.id),cmd='move '+(i+1),d=estimate(p,q,m),acc=m.accuracy===true?1:m.accuracy/100;
  if(m.category!=='Status'){
   const first=faster||m.priority>0;
   let v=Math.min(1.1,d/q.hp)*acc;
   if(d>=q.hp)v+=first?2:0.6;
   if(!first&&risk>=hp)v*=0.26;
   if(m.priority>0&&!faster&&risk>=hp)v+=0.36;
   if(m.selfSwitch&&sub&&quality(sub)>quality(p))v+=0.23;
   add(v,cmd,m.priority>0?'priority':'direct');
   if(prev?.hp&&prev!==q&&q.battle.turn-q.side.pivotTurn<=4&&roll%100<53)
      add((v+Math.min(1,estimate(p,prev,m)/prev.hp)*acc)/2+0.12,cmd,'predict');
  }else if(statusScore(p,q,m)>=90){
   const safe=risk*(faster?1.5:2)<hp;
   if(m.boosts&&m.target==='self'&&safe)add(0.92,cmd,'setup');
   else if(m.status||m.boosts&&m.target!=='self')add(0.55+(q.boosts.atk+q.boosts.spa>0?0.35:0),cmd,'disrupt');
   else if(m.heal||m.id==='rest')add(hp<p.maxhp/2&&risk<p.maxhp/2?0.79:0.1,cmd,'balance');
   else if(m.sideCondition)add(safe?0.75:0.38,cmd,'balance');
   else add(0.13,cmd,'balance');
  }
 }
 if(sub&&!p.side.activeRequest.active[0].trapped&&p.battle.turn-(p.side.pivotTurn||-10)>1&&
    quality(sub)>quality(p)+0.42&&danger(q,sub)<sub.hp-hazard(sub)&&roll%100>=12)
   add(risk>=hp?1.15:0.65,swap(),'pressure');
 if(p.side.mode&&p.side.mode!==plan)stats.changes++;
 inc(stats.modes,plan);p.side.mode=plan;
 return action;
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
   s.current=next;next.lastSeen=0;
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
function battle(seed,teams,mirror){
 const audit={};
 let lastSwap=-10,previous;
 const b=new Battle({formatid:'gen9customgame',seed});
 ai.resetBattle();
 for(let i=0;i<2;i++){
  const name='p'+(i+1);
  b.setPlayer(name,{name,team:structuredClone(teams[i^mirror])});
  b[name].pokemon.forEach((p,j)=>{
   p.testId=(i?0:12)+j;p.shownMoves=[];p.lastSeen=0;
   stats.species.add(p.species.id);stats.abilities.add(p.ability);if(p.item)stats.items.add(p.item);
   for(const m of p.moveSlots)stats.moves.add(m.id);
   if(p.getTypes().length===2)stats.dual++;
  });
 }
 b.makeChoices('team 123456','team 123456');observe(b,0);
 for(let step=0;!b.ended&&b.turn<=120&&step<300;step++){
  const startLog=b.log.length,lead=b.p1.active[0],turn=b.turn;
  const choices=[];
  for(const s of [b.p2,b.p1]){
   const req=s.activeRequest;
   if(!req||req.wait)continue;
   const p=s.active[0],q=s.foe.active[0],forced=!!req.forceSwitch;
   const rng=(Math.imul(seed[3]+step+1,2654435761)>>>0);
   let cmd;
   if(req.teamPreview)cmd='team 123456';
   else if(!q||!p||req.forceSwitch&&p.volatiles.reviving)cmd='default';
   else if(s===b.p2)cmd=player(p,q,forced,rng);
   else cmd=cpuChoice(p,q,forced,rng>>>8);
   choices.push([s,cmd,forced]);
  }
  if(!choices.length)throw Error('No requests');
  const request=choices.find(([s,,forced])=>s===b.p1&&!forced);
  const foe=b.p2.active[0],choicesNow=request?opts(lead).filter(legal).map(x=>move(x.id)):[];
  const faster=request&&speed(lead)>speed(foe);
  const ko=choicesNow.some(m=>project(lead,foe,m)>=foe.hp&&(faster&&m.priority>=0||m.priority>0));
  const quick=choicesNow.some(m=>m.priority>0&&project(lead,foe,m)>0);
  const enemyBoost=request&&Math.max(foe.boosts.atk,foe.boosts.spa)>0;
  let sw=false;
  for(const [s,cmd,forced] of choices){
   stats.decisions++;
   if(!b.choose(s.id,cmd)){
    stats.rejected++;
    if(!b.choose(s.id,'default'))throw Error(s.choice.error||cmd);
   }else if(!forced&&s===b.p1&&cmd.startsWith('switch')){stats.switches++;sw=true;}
  }
  const lines=b.log.slice(startLog);
  const acted=lines.find(l=>l.startsWith('|move|p1a:'));
  const died=lines.some(l=>l.startsWith('|faint|p1a:'));
  if(sw){
   inc(audit,'switch');
   const entered=b.p1.active[0];
   if(entered)entered.lastActionTag='switch';
   if(turn-lastSwap<=2){
    inc(audit,'rapid');
    if(entered===previous)inc(audit,'return');
   }
   if(turn-lastSwap===1)inc(audit,'consecutive');
   previous=lead;lastSwap=turn;
   if(entered&&entered.hp===0)inc(audit,'failedEntry');
   if(lines.some(l=>l.startsWith('|-supereffective|p1a:')))inc(audit,'badEntry');
  }
  if(died)inc(audit,sw?'lostOnSwitch':acted?'lostAfterActing':'lostWithoutActing');
  if(request&&died&&!sw){
   if(enemyBoost)inc(audit,'boostedFoe');
   if(!acted){
    if(quick)inc(audit,'unusedPriority');
    if(lead.lastActionTag)inc(audit,'after_'+lead.lastActionTag);
    if(lines.some(l=>l.startsWith('|cant|p1a:')))inc(audit,'prevented');
   }
  }
  if(request&&!sw&&ko&&!died&&foe.hp&&b.p2.active[0]===foe)inc(audit,'missedFinish');
  if(acted){
   const m=move(acted.split('|')[3]);
   lead.lastActionTag=m.category==='Status'?m.boosts&&m.target==='self'?'boost':'utility':
    lines.some(l=>l.startsWith('|-immune|p2a:'))?'immune':
    lines.some(l=>l.startsWith('|-miss|p1a:'))?'miss':
    lines.some(l=>l.startsWith('|-resisted|p2a:'))?'resisted':'attack';
   if(request&&b.p2.active[0]!==foe&&foe.hp)inc(audit,'onSwitch_'+lead.lastActionTag);
   if(m.category==='Status')inc(audit,'status');
   if(m.sideCondition)inc(audit,'field');
   if(m.boosts&&m.target==='self')inc(audit,'boost');
   if(died&&m.category==='Status')inc(audit,'fatalStatus');
  }
  observe(b,startLog);
 }
 stats.turns+=b.turn;
 if(!b.ended)stats.cap++;
 if(b.winner==='p1')stats.wins++;else if(b.winner==='p2')stats.losses++;else stats.draws++;
 const result=b.winner==='p1'?1:b.winner==='p2'?-1:0;
 const totals=stats[result>0?'won':'other']??={};
 for(const [key,value] of Object.entries(audit))totals[key]=(totals[key]||0)+value;
 if(stats.examples.length<2)stats.examples.push({seed,mirror,result,log:b.log.filter(x=>!x.startsWith('|split|'))});
 b.destroy();return result;
}
for(let n=+start;n<+start+(+count);n++){
 const seed=[23,n>>>16,n&65535,Math.imul(n,40503)&65535];
 const gen=TeamGenerators.getTeamGenerator('gen9randombattle',seed.slice());
 const teams=[gen.getTeam(),gen.getTeam()];
 assert(teams.every(t=>t.length===6));
 const x=battle(seed.slice(),teams,0),y=battle(seed.slice(),teams,1);
 (stats.pairs??=[]).push([x,y]);
 if(x===1&&y===1)stats.wonBoth++;
 if(x===-1&&y===-1)stats.lostBoth++;
}
fs.writeFileSync(path.join(root,'example-'+start+'-'+mode+'-'+wasm+'.json'),JSON.stringify(stats.examples));delete stats.examples;
console.log(JSON.stringify(stats,(k,v)=>v instanceof Set?v.size:v));
