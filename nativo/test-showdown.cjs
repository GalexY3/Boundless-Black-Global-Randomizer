// Run from the repository root. See pruebas-showdown.md.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Battle,Dex,TeamGenerators,createEngine,root,reviving}=require('./showdown-adapter.cjs');
const [start=1000,count=5,mode='expert',wasm='challenge.wasm']=process.argv.slice(2);
const {ai,mon,param,damage,stats,inc,id,move,opts,legal,side,eff,speed,hazard,estimate,bestHit,danger,statusScore,project,cpuChoice,observe}=createEngine({start,count,mode,wasm,nativePolicyOnly:process.env.RETO_NATIVE_POLICY_ONLY==='1'});
const rival=process.env.RETO_RIVAL50||'reference';
assert(['reference','builder','counterread'].includes(rival));
stats.rival=rival;
const offensiveBoost=m=>m.target==='self'&&m.boosts&&['atk','spa','spe'].some(k=>m.boosts[k]>0);
const {makeRival}=require('./showdown-rival.cjs');
const player=makeRival({opts,legal,move,danger,speed,hazard,bestHit,estimate,statusScore,eff,inc,stats},rival);
// Record fallbacks separately. A default action and a rejected proposed
// order are not native decisions and must not disappear into a win rate.
stats.requests={p1:{},p2:{}};
stats.rejectReasons={p1:{},p2:{}};
stats.replacements={};
stats.defensive={};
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
  const choices=[];let replacing=false;
  for(const s of [b.p2,b.p1]){
   const req=s.activeRequest;
   if(!req||req.wait)continue;
   const p=s.active[0],q=s.foe.active[0],forced=!!req.forceSwitch;
   const rng=(Math.imul(seed[3]+step+1,2654435761)>>>0);
   let cmd;
   if(req.teamPreview)cmd='team 123456';
   else if(!q||!p||req.forceSwitch&&reviving(p))cmd='default';
   else if(s===b.p2)cmd=player(p,q,forced,rng);
   else cmd=cpuChoice(p,q,forced,rng>>>8);
   inc(stats.requests[s.id],forced?'forced':'normal');
   if(cmd==='default')inc(stats.requests[s.id],reviving(p)?'revival':'default');
   if(s===b.p1&&forced&&!reviving(p)&&cmd.startsWith('switch ')&&!p?.hp)replacing=true;
   choices.push([s,cmd,forced]);
  }
  if(!choices.length)throw Error('No requests');
  const request=choices.find(([s,,forced])=>s===b.p1&&!forced);
  const foe=b.p2.active[0],choicesNow=request?opts(lead).filter(legal).map(x=>move(x.id)):[];
  const foeHP=foe?.hp||0;
  const chooserItem=lead&&!lead.ignoringItem()?lead.getItem():null;
  const foePlan=choices.find(([s,,forced])=>s===b.p2&&!forced);
  const read=request&&request[1].startsWith('move ')&&mon[64*id(lead)+51];
  const reliableKO=new Set();
  if(request&&lead.boosts.accuracy>=foe.boosts.evasion){
   const options=opts(lead);
   for(let j=0;j<options.length;j++){
    const x=options[j],m=move(x.id),tier=m.priority;
    if(!legal(x)||m.category==='Status'||m.flags.charge||m.flags.mustpressure||
       m.id==='suckerpunch'||m.id==='upperhand'||m.id==='thunderclap'||m.id==='focuspunch'||
       (m.accuracy!==true&&m.accuracy!==100)||project(lead,foe,m)<foe.hp)continue;
    if(tier>0||(tier===0&&speed(lead)>speed(foe)))reliableKO.add('move '+(j+1));
   }
  }
  const faster=request&&speed(lead)>speed(foe);
  const ko=choicesNow.some(m=>project(lead,foe,m)>=foe.hp&&(faster&&m.priority>=0||m.priority>0));
  const quick=choicesNow.some(m=>m.priority>0&&project(lead,foe,m)>0);
  const enemyBoost=request&&Math.max(foe.boosts.atk,foe.boosts.spa)>0;
  let sw=false, defEntry=null, defHP=0;
  if(request&&request[1].startsWith('switch ')){
   defEntry=b.p1.pokemon[Number(request[1].slice(7))-1];
   defHP=defEntry?.hp||0;
  }
  for(const [s,cmd,forced] of choices){
   stats.decisions++;
   if(!b.choose(s.id,cmd)){
    if(s===b.p1&&forced)replacing=false;
    stats.rejected++;
    inc(stats.requests[s.id],'rejected');
    const why=s.choice.error?.includes('trapped')?'trapDisclosed':(s.choice.error||'invalid').split(':')[0];
    inc(stats.rejectReasons[s.id],why);
    if(process.env.RETO_DIAG)console.error(seed,turn,s.id,cmd,s.choice.error);
    if(!b.choose(s.id,'default'))throw Error(s.choice.error||cmd);
   }else if(!forced&&s===b.p1&&cmd.startsWith('switch')){stats.switches++;sw=true;}
  }
  const lines=b.log.slice(startLog);
  // Metrics cannot feed back into a choice; only accepted switches count.
  const lostToHazards=lines.some(l=>/^\|-damage\|p1a:.*\|0 fnt(?:\||$)/.test(l)&&l.includes('[from]')&&
                                   /Spikes|Stealth Rock|Steel Surge/.test(l));
  if(sw){
   inc(stats.defensive,'chosen');
   const entered=b.p1.active[0];
   if(entered===defEntry&&entered?.hp===defHP)inc(stats.defensive,'noHPLossEntry');
   if(!entered||!entered.hp){
    inc(stats.defensive,'failed');
    if(lostToHazards)inc(stats.defensive,'hazardKO');
   }else entered.probeDefensiveTurn=b.turn;
  }
  if(replacing){
   inc(stats.replacements,'chosen');
   const entered=b.p1.active[0];
   if(!entered||!entered.hp){
    inc(stats.replacements,'failed');
    if(lostToHazards)inc(stats.replacements,'hazardKO');
   }else entered.probeReplacementTurn=b.turn;
  }
  const acted=lines.find(l=>l.startsWith('|move|p1a:'));
  const died=lines.some(l=>l.startsWith('|faint|p1a:'));
  if(request&&lead?.probeDefensiveTurn!==undefined){
   delete lead.probeDefensiveTurn;
   inc(stats.defensive,'firstAction');
   if(sw)inc(stats.defensive,'immediatelySwitched');
   if(acted)inc(stats.defensive,'acted');
   if(!acted&&died)inc(stats.defensive,'lostWithoutActing');
   if(acted&&lines.some(l=>l.startsWith('|faint|p2a:')))inc(stats.defensive,'immediateKO');
  }
  if(request&&lead?.probeReplacementTurn!==undefined){
   delete lead.probeReplacementTurn;
   inc(stats.replacements,'firstAction');
   if(sw)inc(stats.replacements,'immediatelySwitched');
   if(acted)inc(stats.replacements,'acted');
   if(!acted&&died)inc(stats.replacements,'lostWithoutActing');
   if(acted&&lines.some(l=>l.startsWith('|faint|p2a:')))inc(stats.replacements,'immediateKO');
  }
  if(read){
   inc(audit,'predictedSwap');
   if(foePlan?.[1].startsWith('switch ')&&b.p2.active[0]!==foe&&foe.hp>0)
    inc(audit,'predictedSwapCorrect');
  }
  if(reliableKO.size){
   inc(audit,'projectedKO');
   if(!reliableKO.has(request[1]))inc(audit,'projectedKOSkipped');
  }
  const foeMove=lines.find(l=>l.startsWith('|move|p2a:'));
  const foeStayed=foe===b.p2.active[0];
  if(foeStayed&&foeHP){b.p2.probeLastLoss=Math.max(0,foeHP-foe.hp);b.p2.probePriorHP=foeHP;}
  else if(foePlan?.[1].startsWith('switch ')&&foe?.hp){
   b.p2.probePivots=(b.p2.probePivots||0)+1;
   b.p2.probeFirstPivot??=turn;
   b.p2.probeLastLoss=0;b.p2.probePriorHP=b.p2.active[0].hp;
  }
  if(request&&foeMove){
   const m=move(foeMove.split('|')[3]);
   if(offensiveBoost(m)&&lines.some(l=>/^\|-boost\|p2a:.*\|(atk|spa|spe)\|/.test(l))){
    inc(audit,'enemyBoostUsed');
    if(sw)inc(audit,'setupOnSwitch');
    else if(foeStayed&&foeHP>0&&(foeHP-foe.hp)*4<foeHP)inc(audit,'setupAgainstLowPressure');
   }
  }
  if(acted&&chooserItem?.isChoice&&offensiveBoost(move(acted.split('|')[3])))inc(audit,'choiceSetup');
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
fs.writeFileSync(path.join(root,'example-'+start+'-'+mode+'-'+wasm+(stats.remix?'-remix':'-normal')+'-'+rival+'.json'),JSON.stringify(stats.examples));delete stats.examples;
console.log(JSON.stringify(stats,(k,v)=>v instanceof Set?v.size:v));
