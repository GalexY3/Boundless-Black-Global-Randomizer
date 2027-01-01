'use strict';
const assert=require('node:assert/strict');
const {Battle,createEngine}=require('./showdown-adapter.cjs');
const {controlEvidence}=require('../simulador/combate.cjs');
const baseline=process.argv[2]||'challenge.wasm',v=process.argv[3],vi=process.argv[4],w=process.argv[5];
const common={moves:['Splash'],level:50,nature:'Serious'};
function duel(wasm,opSet,ourMoves,steps=[]){
 const e=createEngine({wasm,nativePolicyOnly:true}),b=new Battle({formatid:'gen9customgame',seed:[23,0,752,876]});
 const fill=['Ditto','Magikarp','Luvdisc','Chansey','Golem'].map(species=>({species,moves:['Protect'],level:50,nature:'Serious',ability:'Pressure'}));
 try{
  const ours={species:'Ampharos',ability:'Static',moves:ourMoves,level:50,nature:'Serious'};
  for(const [i,n] of ['p1','p2'].entries()){
   b.setPlayer(n,{name:n,team:[i?opSet:ours,...structuredClone(fill)]});
   b[n].pokemon.forEach((p,j)=>{p.testId=(i?0:12)+j;p.shownMoves=[];p.lastSeen=0;});
  }
  b.makeChoices('team 123456','team 123456');e.ai.resetBattle();e.observe(b,0);
  function inspect(events=[]){
   assert.equal(b.p1.choice.actions.length,0);assert.equal(b.p2.choice.actions.length,0);
   const p=b.p1.active[0],q=b.p2.active[0],j=e.id(p)*64;
   const cmd=e.cpuChoice(p,q,false,1),slot=ourMoves.indexOf('Thunder Wave');
   return {turn:b.turn,cmd,move:ourMoves[Number(cmd.split(' ')[1])-1],score:e.mon[j+42+slot],context:controlEvidence(b,e,p,q),
    seen:q.shown||null,itemLost:!!q.itemGone,status:q.status,events:events.filter(l=>/^\|(move|cant|-status|-enditem|-immune|-ability|-endability|-start|-end|win)\|/.test(l))};
  }
  const log=[inspect()];
  for(const cmd of steps){const from=b.log.length;b.makeChoices('move '+cmd,'move 1');e.observe(b,from);log.push(inspect(b.log.slice(from)));}
  return log;
 }finally{b.destroy();}
}
function matrix(wasm){
 const box={
  road:duel(wasm,{...common,species:'Donphan',ability:'Sturdy',level:65},['Tackle','Thunder Wave','Protect'])[0],
  outpaced:duel(wasm,{...common,species:'Sceptile',ability:'Overgrow',level:80},['Tackle','Thunder Wave','Protect'])[0],
  mixed:duel(wasm,{...common,species:'Arcanine',ability:'Intimidate'},['Tackle','Thunder Wave','Sticky Web','Protect'])[0],
  limber:duel(wasm,{...common,species:'Hitmonlee',ability:'Limber'},['Tackle','Thunder Wave','Gastro Acid','Entrainment'],[2,1,3,1]),
  replacement:duel(wasm,{...common,species:'Hitmonlee',ability:'Limber'},['Tackle','Thunder Wave','Entrainment','Protect'],[2,1,3,1]),
  lum:duel(wasm,{...common,species:'Arcanine',ability:'Pressure',item:'Lum Berry'},['Tackle','Thunder Wave','Protect'],[2,1]),
 };
 assert.equal(box.limber[0].context.observedAbility,null,'No revealed ability before play');
 assert.equal(box.limber[0].move,'Thunder Wave','Limber must not be read from hidden sets');
 assert(box.limber[1].events.some(l=>l.includes('[from] ability: Limber')));
 assert.equal(box.limber[1].context.observedAbility,'limber');
 assert(box.limber[3].events.some(l=>l.startsWith('|-endability')));
 assert(box.limber[3].context.suppressed);
 assert.equal(box.replacement[3].context.observedAbility,'static');
 assert(box.lum[1].itemLost&&box.lum[1].status==='');
 assert.equal(box.lum[2].move,'Thunder Wave');
 assert(box.road.context.typeBlocked&&!box.outpaced.context.orderFlips);
 return box;
}
const result={base:matrix(baseline)};
if(v){result.speed=matrix(v);assert.equal(result.speed.outpaced.move,'Tackle');}
if(vi){
 result.ability=matrix(vi);
 assert.equal(result.ability.road.score,0);
 assert.equal(result.ability.limber[2].score,0);
 assert.equal(result.ability.replacement[3].move,'Thunder Wave');
 assert(result.base.limber[3].score>0&&result.ability.limber[3].score===0,'Expected to reproduce stale ability cancellation from the study build');
 result.blocker='After public Gastro Acid, VI still vetoes Thunder Wave due to previously revealed Limber.';
}
if(w){result.mixed=matrix(w);assert.equal(result.mixed.mixed.move,'Thunder Wave');}
console.log(JSON.stringify(result,null,2));
