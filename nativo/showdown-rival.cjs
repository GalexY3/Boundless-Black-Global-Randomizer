'use strict';
function makeRival(e,rival){
 const {opts,legal,move,danger,speed,hazard,bestHit,estimate,statusScore,eff,inc,stats}=e;
const offensiveBoost=m=>m.target==='self'&&m.boosts&&['atk','spa','spe'].some(k=>m.boosts[k]>0);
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
 // Two explicit styles exercise adaptation without reading the CPU's pending
 // action. The prior turn's resolved log/HP is the latest input allowed here.
 if(rival==='builder'&&risk*4<hp&&
    p.side.probeLastLoss*4<(p.side.probePriorHP||hp)&&!p.getItem().isChoice&&
    Math.max(p.boosts.atk,p.boosts.spa,p.boosts.spe)<3){
  for(const [i,x] of list.entries())if(legal(x)&&offensiveBoost(move(x.id)))
   add(1.45,'move '+(i+1),'lapsing-pressure');
 }
 if(rival==='counterread'&&sub&&!p.side.activeRequest.active[0].trapped){
  const early=(p.side.probePivots||0)<2;
  const reversing=!early&&((p.battle.turn-(p.side.probeFirstPivot||0))%6)<3;
  const cue=q.lastSeen&&q.shownMoves.find(m=>m.num===q.lastSeen);
  if(!reversing&&cue&&cue.category!=='Status'&&eff(cue,sub)<eff(cue,p)&&
     danger(q,sub)*2<sub.hp-hazard(sub)&&quality(sub)>quality(p)+0.15)
   add(1.31,swap(),'observed-pivot');
  if(reversing&&risk*2<hp&&plan==='pressure')
   for(const [i,x] of list.entries())if(legal(x)&&move(x.id).category!=='Status')
    add(1.32+Math.min(.4,estimate(p,q,move(x.id))/q.hp),'move '+(i+1),'counter-pivot');
 }
 if(p.side.mode&&p.side.mode!==plan)stats.changes++;
 inc(stats.modes,plan);p.side.mode=plan;
 return action;
}
 return player;
}
module.exports={makeRival};
