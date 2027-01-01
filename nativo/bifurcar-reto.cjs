'use strict';
// CLI/Workbench: deterministic one-action intervention. No peek at pending orders.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {Battle,TeamGenerators,createEngine,root,reviving}=require('./showdown-adapter.cjs');
const {makeRival}=require('./showdown-rival.cjs');
const PHASE_CAP=300,TURN_CAP=120;
const filenames={base:'eval53-1.7.53.wasm',old:'eval53-1.7.50.wasm'};
const ready=s=>s.activeRequest&&!s.activeRequest.wait;
const normalLog=ls=>ls.map(l=>l.startsWith('|t:|')?'|t:|':l);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const binaryHash=wasm=>createHash('sha256').update(fs.readFileSync(path.join(root,wasm))).digest('hex');
const boosts=m=>m.target==='self'&&m.boosts&&['atk','spa','spe'].some(k=>m.boosts[k]>0);
function makeCase(n, scenario){
 assert(Number.isSafeInteger(n)&&n>=0&&n<=0xffffffff);
 assert(['normal','remix'].includes(scenario));
 const seed=[23,n>>>16,n&65535,Math.imul(n,40503)&65535];
 const gen=TeamGenerators.getTeamGenerator('gen9randombattle',seed.slice());
 const teams=[gen.getTeam(),gen.getTeam()];
 assert(teams.every(t=>t.length===6));
 if(scenario==='remix'){
  const roster=teams.flat(),sets=roster.map(x=>x.moves.slice()),abilities=roster.map(x=>x.ability);
  roster.forEach((x,i)=>{
   x.moves=sets[(i+1+n%11)%12].slice();x.ability=abilities[(i+1+Math.floor(n/11)%11)%12];
  });
 }
 return {n,seed,teams,scenario};
}
function runner(spec,mirror,wasm,rival='reference'){
 const {seed,teams}=spec,e=createEngine({wasm,nativePolicyOnly:true}),b=new Battle({formatid:'gen9customgame',seed:seed.slice()});
 const native=rival.startsWith('native:')?rival.slice(7):null;
 if(native&&!/^[a-zA-Z0-9._-]+\.wasm$/.test(native))throw Error('Nombre de WASM inválido');
 const player=makeRival(e,rival),op=native?createEngine({wasm:native,nativePolicyOnly:true}):null;
 if(op)op.ai.resetBattle();
 function opposite(p,q,forced,roll){
  const all=[...p.side.pokemon,...q.side.pokemon],ids=all.map(x=>x.testId);
  try{all.forEach((x,i)=>{x.testId=ids[i]+(ids[i]<12?12:-12);});return op.cpuChoice(p,q,forced,roll>>>8);}
  finally{all.forEach((x,i)=>{x.testId=ids[i];});}
 }
 if(wasm==='reference')throw Error('Use an actual native WASM');
 for(let i=0;i<2;i++){
  const name='p'+(i+1);b.setPlayer(name,{name,team:structuredClone(teams[i^mirror])});
  b[name].pokemon.forEach((p,j)=>{p.testId=(i?0:12)+j;p.shownMoves=[];p.lastSeen=0;});
 }
 e.ai.resetBattle();b.makeChoices('team 123456','team 123456');e.observe(b,0);
 let step=0;
 const tally={switches:0,lossesOnEntry:0,rejected:0,enemyBoosts:0,boostAgainstChip:0,setupOnSwitch:0};
 const rolling=createHash('sha256');
 const between=()=>!b.ended&&b.turn<=TURN_CAP&&step<PHASE_CAP;
 function fingerprint(){
  return digest([normalLog(b.log),b.turn,b.prng.getSeed(),[b.p1,b.p2].map(s=>[
   s.current?.testId,s.prior?.testId,s.pivotTurn,s.mode,s.probePivots,s.probeFirstPivot,s.probeLastLoss,s.probePriorHP,
   s.pokemon.map(p=>[p.testId,p.hp,p.maxhp,p.status,p.revealed,p.lastSeen,p.shown,p.itemGone,p.shownMoves.map(m=>m.id),p.moveSlots.map(x=>[x.id,x.pp,x.disabled]),p.boosts])])]);
 }
 function snapshot(){
  const p=b.p1.active[0],q=b.p2.active[0],available=ready(b.p1),force=!!b.p1.activeRequest?.forceSwitch;
  if(!available||!p||!q)return {options:[],forced:force};
  const ownSpeed=e.speed(p),foeSpeed=e.speed(q),target=q.hp,ours=p.hp,j=e.id(p)*64;
  const opts=force?[]:e.opts(p).filter(x=>x.id!=='recharge').flatMap((x)=>{
   const index=e.opts(p).indexOf(x),m=e.move(x.id),data=e.availability(p,q,x);
   if(!e.legal(x))return [];
   return [{cmd:'move '+(index+1),name:m.name,action:'move',category:m.category,pp:data.pp,reliable:data.state==='ready'&&m.accuracy===true||data.state==='ready'&&m.accuracy===100,
    priority:e.priority(p,m),damage:e.project(p,q,m),flags:{charge:!!m.flags.charge,conditional:data.state==='prerequisite',selfBoost:!!boosts(m),heal:!!m.heal,field:!!m.sideCondition,tempo:!!m.selfSwitch,guard:!!m.stallingMove},reason:data.reason,
    score:e.mon[j+42+index],initial:e.mon[j+28+index]}];
  });
  if(force||!b.p1.activeRequest.active?.[0]?.trapped)for(const [i,x] of b.p1.pokemon.entries()){
   if(x===p||!(reviving(p)?x.fainted:x.hp))continue;
   const entry=x.item==='heavydutyboots'||x.ability==='magicguard'?0:e.hazard(x);
   const hit=Math.max(0,...x.moveSlots.filter(v=>v.pp>0&&!e.fails(x,q,e.move(v.id))).map(v=>e.project(x,q,e.move(v.id))));
   const risk=Math.max(0,...q.shownMoves.filter(m=>m.category!=='Status').map(m=>e.estimate(q,x,m,true)));
   opts.push({cmd:'switch '+(i+1),name:x.species.name,action:'switch',hp:x.hp,max:x.maxhp,entry,hit,risk,speed:e.speed(x)});
  }
  return {options:opts,forced:force,actor:p.species.name,foe:q.species.name,hp:[ours,target],max:[p.maxhp,q.maxhp],speed:[ownSpeed,foeSpeed],
   visible:q.shownMoves.map(m=>m.name),foeBoosts:{...q.boosts},trapped:!!b.p1.activeRequest.active?.[0]?.trapped,seenRisk:Math.max(0,...q.shownMoves.filter(m=>m.category!=='Status').map(m=>e.estimate(q,p,m,true))),
   predicted:!!e.mon[j+51],debt:e.mon[j+56]};
 }
 function propose(){
  assert(between());
  const roll=(Math.imul(seed[3]+step+1,2654435761)>>>0),orders={p1:null,p2:null};
  for(const s of b.sides.filter(Boolean))assert.equal(s.choice.actions.length,0,'A pending order must never be visible to a policy');
  for(const s of [b.p2,b.p1]){
   if(!ready(s))continue;
   const p=s.active[0],q=s.foe.active[0],forced=!!s.activeRequest.forceSwitch;
   let cmd;
   if(s.activeRequest.teamPreview)cmd='team 123456';
   else if(!q||!p||forced&&reviving(p))cmd='default';
   else if(s===b.p2)cmd=op?opposite(p,q,forced,roll):player(p,q,forced,roll);
   else cmd=e.cpuChoice(p,q,forced,roll>>>8);
   orders[s.id]=cmd;
  }
  assert(orders.p1||orders.p2,'Both sides have no orders');
  return orders;
 }
 function checkHidden(){
  assert(between()&&ready(b.p1)&&!b.p1.activeRequest.forceSwitch);
  const p=b.p1.active[0],q=b.p2.active[0],roll=(Math.imul(seed[3]+step+1,2654435761)>>>0)>>>8;
  const ram=new Uint8Array(e.ai.memory.buffer),before=ram.slice();
  const old=q.side.pokemon.map(x=>[x,x.moveSlots,x.set.moves,x.item,x.ability]);
  const observation=()=>{const cmd=e.cpuChoice(p,q,false,roll);return digest([cmd,Array.from(e.mon),Array.from(e.damage),Array.from(e.benchDamage)]);};
  try{
   const one=observation();ram.set(before);
   for(const [x,slots] of old){
    x.moveSlots=slots.map(m=>x.shownMoves.some(v=>v.id===m.id)?m:{...m,id:'splash',pp:1});
    x.set.moves=x.moveSlots.map(m=>m.id);x.item=x.item==='choiceband'?'leftovers':'choiceband';
    x.ability=x.ability==='levitate'?'stench':'levitate';
   }
   assert.equal(observation(),one,'Hidden opponent set changed policy input or decision');
  }finally{ram.set(before);for(const [x,slots,moves,item,ability] of old){x.moveSlots=slots;x.set.moves=moves;x.item=item;x.ability=ability;}}
 }
 function resolve(orders,override){
  const n=b.log.length,turn=b.turn,lead=b.p1.active[0],foe=b.p2.active[0];
  const oldHP=foe?.hp||0,leadHP=lead?.hp||0,oldN=b.p1.pokemonLeft,oldO=b.p2.pokemonLeft;
  let swapped=false,rejected=false;
  for(const s of [b.p2,b.p1]){
   if(orders[s.id]===null)continue;
   const cmd=s===b.p1&&override?override:orders[s.id],forced=!!s.activeRequest.forceSwitch;
   if(!b.choose(s.id,cmd)){
    tally.rejected++;if(s===b.p1)rejected=true;
    if(!b.choose(s.id,'default'))throw Error(s.choice.error||cmd);
   }else if(!forced&&s===b.p1&&cmd.startsWith('switch ')){swapped=true;tally.switches++;}
  }
  const delta=b.log.slice(n),fa=delta.find(l=>l.startsWith('|move|p2a:')),foeStayed=b.p2.active[0]===foe;
  const dmg=foeStayed?Math.max(0,oldHP-foe.hp):Math.max(0,oldHP-(foe?.hp||0));
  if(foeStayed&&oldHP){b.p2.probeLastLoss=dmg;b.p2.probePriorHP=oldHP;}
  else if(orders.p2?.startsWith('switch ')&&foe?.hp){
   b.p2.probePivots=(b.p2.probePivots||0)+1;b.p2.probeFirstPivot??=turn;
   b.p2.probeLastLoss=0;b.p2.probePriorHP=b.p2.active[0].hp;
  }
  const boost=!!fa&&!!boosts(e.move(fa.split('|')[3]))&&delta.some(l=>/^\|-boost\|p2a:.*\|(atk|spa|spe)\|/.test(l));
  if(boost){tally.enemyBoosts++;if(swapped)tally.setupOnSwitch++;else if(foeStayed&&oldHP&&dmg*4<oldHP)tally.boostAgainstChip++;}
  if(swapped&&delta.some(l=>l.startsWith('|faint|p1a:')))tally.lossesOnEntry++;
  e.observe(b,n);step++;
  rolling.update(JSON.stringify(normalLog(delta)));
  return {turn,dmg,loss:leadHP-(lead?.hp||0),ko:[oldN-b.p1.pokemonLeft,oldO-b.p2.pokemonLeft],swapped,boost,rejected,
   events:delta.filter(l=>/^\|(move|switch|drag|faint|cant|-boost|-immune|-miss|-status|win|tie)\|/.test(l)).map(l=>l.replace(/\|\[from\].*/,''))};
 }
 function finish(){
  while(between())resolve(propose());
  return {result:b.winner==='p1'?1:b.winner==='p2'?-1:0,capped:!b.ended,turn:b.turn,step,tally,trajectory:rolling.digest('hex')};
 }
 return {propose,snapshot,fingerprint,resolve,finish,between,checkHidden,step:()=>step,close:()=>b.destroy(),newTail(prng){b.prng=new b.prng.constructor(prng);}};
}
function runCase(spec,mirror,options={}){
 const {base=filenames.base,old=filenames.old,rival='reference',alts=0,tails=0}=options;
 const a=runner(spec,mirror,base,rival),b=runner(spec,mirror,old,rival),prefix=[];
 let first=null;
 try{
  while(a.between()&&b.between()){
   const here=a.propose(),there=b.propose();
   assert.equal(here.p2,there.p2,'Opponent did not receive an identical pre-choice observation');
   if(here.p1!==there.p1){
    const stamp=a.fingerprint(),step=a.step();
    assert.equal(stamp,b.fingerprint(),'Unpaired state at first divergence');
    const snap=a.snapshot(),available=snap.options,trial=(cmd,tail)=>{
     const z=runner(spec,mirror,base,rival);
     try{
      for(const row of prefix){const p=z.propose();assert.deepEqual(p,row,'Order prefix cannot be reproduced');z.resolve(p);}
      const p=z.propose();assert.deepEqual(p,here,'Policy state cannot be restored');
      assert.equal(z.fingerprint(),stamp,'State or seed cannot be restored');
      if(tail)z.newTail(tail);
      const immediate=z.resolve(p,cmd);return {cmd,immediate,...z.finish()};
     }finally{z.close();}
    };
    const original=a.resolve(here),historic=b.resolve(there);
    const baseline=a.finish(),historical=b.finish(),control=trial(here.p1);
    assert.deepEqual({immediate:control.immediate,...Object.fromEntries(Object.entries(control).filter(([k])=>k!=='cmd'&&k!=='immediate'))},{immediate:original,...baseline},'Same-order replay changed the trajectory');
    const pair=trial(there.p1),more=[],sensitivity=[];
    for(let i=1;i<=tails;i++){
     const n=(Math.imul(spec.n+i+step,0x45d9f3b)^Math.imul(mirror+i,1664525))>>>0;
     const tail=[23,n>>>16,n&65535,Math.imul(n,40503)&65535];
     sensitivity.push({tail,base:trial(here.p1,tail),other:trial(there.p1,tail)});
    }
    if(alts>0)for(const c of available.filter(v=>![here.p1,there.p1].includes(v.cmd)).slice(0,alts))more.push(trial(c.cmd));
    first={seed:spec.n,mirror,step,stamp,scenario:spec.scenario,rival,original:here.p1,historic:there.p1,otherRivalOrder:here.p2,observation:snap,base:baseline,old:historical,control,changed:pair,additional:more,sensitivity,historicImmediate:historic};
    break;
   }
   a.resolve(here);b.resolve(there);prefix.push(here);
  }
  if(first)return first;
  const baseline=a.finish(),historical=b.finish();
  assert.deepEqual(baseline,historical,'Equal policies produced different battles');
  return {seed:spec.n,mirror,scenario:spec.scenario,rival,base:baseline,old:historical,original:null};
 }finally{a.close();b.close();}
}
function main(args){
 const [start='231170000',pairs='4',scenario='normal',rival='reference',alts='0',base=filenames.base,old=filenames.old]=args;
 const [n,k,m]=[Number(start),Number(pairs),Number(alts)];
 assert(Number.isSafeInteger(k)&&k>0&&k<=4000&&Number.isSafeInteger(m)&&m>=0&&m<=8);
 assert(['reference','builder','counterread'].includes(rival));
 assert([base,old].every(x=>/^[a-zA-Z0-9._-]+\.wasm$/.test(x)));
 console.log(JSON.stringify({kind:'config',start:n,pairs:k,scenario,rival,alts:m,base,old,hash:[binaryHash(base),binaryHash(old)],exclusion:'turn/phase cap only; no victor assigned'}));
 for(let i=n;i<n+k;i++){
  const spec=makeCase(i,scenario);
  for(const mirror of [0,1])console.log(JSON.stringify(runCase(spec,mirror,{rival,alts:m,base,old})));
 }
}
if(require.main===module)main(process.argv.slice(2));
module.exports={makeCase,runCase,runner};
