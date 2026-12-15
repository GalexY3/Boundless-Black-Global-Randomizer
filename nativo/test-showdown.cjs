// Run from the repository root. See pruebas-showdown.md.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Battle,Dex,TeamGenerators,createEngine,root}=require('./showdown-adapter.cjs');
const [start=1000,count=5,mode='expert',wasm='challenge.wasm']=process.argv.slice(2);
const {ai,mon,param,damage,stats,inc,id,move,opts,legal,side,eff,speed,hazard,estimate,bestHit,danger,statusScore,project,cpuChoice,observe}=createEngine({start,count,mode,wasm});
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
 // Deterministic stress test. Keep items and levels; decouple both
 // attacking coverage and abilities from the twelve species.
 if(process.argv[6]==='remix'){
  const roster=teams.flat(),sets=roster.map(x=>x.moves),abilities=roster.map(x=>x.ability);
  roster.forEach((x,i)=>{
   x.moves=sets[(i+1+n%11)%12].slice();
   x.ability=abilities[(i+1+Math.floor(n/11)%11)%12];
  });
  stats.remix=true;
 }
 const x=battle(seed.slice(),teams,0),y=battle(seed.slice(),teams,1);
 (stats.pairs??=[]).push([x,y]);
 if(x===1&&y===1)stats.wonBoth++;
 if(x===-1&&y===-1)stats.lostBoth++;
}
fs.writeFileSync(path.join(root,'example-'+start+'-'+mode+'-'+wasm+'.json'),JSON.stringify(stats.examples));delete stats.examples;
console.log(JSON.stringify(stats,(k,v)=>v instanceof Set?v.size:v));
