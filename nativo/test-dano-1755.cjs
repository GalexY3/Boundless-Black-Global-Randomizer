'use strict';
const assert=require('node:assert/strict');
const {createEngine}=require('./showdown-adapter.cjs');
const experimental=process.argv[2]||'race_fv.wasm',stable=process.argv[3]||'eval53-1.7.53.wasm';
function duel(wasm,setup,forced=true,trapped=false){
 const e=createEngine({wasm,nativePolicyOnly:true});
 const {mon,param,damage,benchDamage,ai}=e;
 const layers=new Int32Array(ai.memory.buffer,ai.address(3),18);
 mon.fill(0);damage.fill(0);benchDamage.fill(0);layers.fill(0);ai.resetBattle();
 function monSet(id,hp,type=0,speed=70,moves=[]){
  let j=id*64;
  mon[j]=id;mon[j+1]=type;mon[j+2]=18;mon[j+4]=25+id;
  mon[j+12]=speed;mon[j+13]=hp;mon[j+14]=100;mon.fill(6,j+32,j+39);
  for(const [i,[num,pp,score]]of moves.entries()){
   mon[j+20+i]=num;mon[j+24+i]=pp;mon[j+28+i]=score??100;
  }
 }
 function moveSet(id,type=0,tier=0,accuracy=100){
  const j=id*28;param[j]=type;param[j+2]=1;param[j+3]=80;param[j+4]=accuracy;param[j+6]=tier;
 }
 function hits(owner,them,m,power){
  const x=owner===12?damage:benchDamage,base=owner===12?0:(owner-12)*2200;
  x[base+(them?0:1100)+m]=power;
 }
 setup({mon,monSet,moveSet,hits,layers});
 const choice=ai.decide(12,0,1,1,+forced,+trapped);
 return {choice,moves:[12,13,14,15,16,17].map(i=>mon[i*64+62]),grades:[12,13,14,15,16,17].map(i=>mon[i*64+63])};
}
function race({mon,monSet,moveSet,hits},pp=10,hide=false,extraChip=true){
 monSet(0,100,0,80);monSet(12,0,0,60);
 monSet(13,100,0,40,[[960,pp],[961,10],[962,10],[963,10]]);
 monSet(14,100,0,60,[[964,10],[387,10],[965,0]]);
 for(let m=960;m<=965;m++)moveSet(m,m===961?9:0,m===964?2:m===961&&extraChip?3:0);
 moveSet(966,10,1);moveSet(967,10,4);
 mon[3]=hide?0:966;
 // Hidden slot and alleged damage to our reserves stay in the representation
 // but are never part of the list of public replies. Changing them cannot
 // influence the real estimator's decision.
 mon[21]=967;mon[25]=10;
 hits(13,true,967,255);hits(14,true,967,255);
 hits(13,true,966,125);hits(14,true,966,125);
 hits(13,false,960,145);hits(13,false,961,12);hits(13,false,962,53);hits(13,false,963,33);
 hits(14,false,964,92);hits(14,false,387,199);hits(14,false,965,199);
}
const checks={};
checks.complete=duel(experimental,race);
assert.deepEqual(checks.complete.moves.slice(1,3),[4,1],'Scan all 4; exclude out-of-PP and unmet Last Resort slots');
assert.equal(checks.complete.choice,14,'A slow huge hit is not a priority KO, even if another move has priority');
checks.noPP=duel(experimental,x=>race(x,0));
assert.equal(checks.noPP.moves[1],3);
checks.hiddenMutated=duel(experimental,x=>{race(x);x.mon[21]=960;x.hits(13,true,967,0);x.hits(14,true,967,0);});
assert.deepEqual(checks.hiddenMutated,checks.complete);
checks.unseenMove=duel(experimental,x=>race(x,10,true));
assert.notDeepEqual(checks.unseenMove.grades,checks.complete.grades,'Do not score a hidden attack like a shown response');
checks.rocks=duel(experimental,x=>{race(x);x.layers[9+8]=1;x.mon[14*64+13]=11;});
assert.equal(checks.rocks.choice,13);assert.equal(checks.rocks.moves[2],0);
checks.pivot=duel(experimental,x=>{race(x);x.mon[12*64+13]=60;});
checks.pivotStable=duel(stable,x=>{race(x);x.mon[12*64+13]=60;});
assert.deepEqual(checks.pivot,checks.pivotStable,'A healthy forced pivot is not post-faint');
function defense({mon,monSet,moveSet,hits},safe){
 monSet(0,100,9,80);monSet(12,70,11,45,[[960,10],[961,0]]);
 monSet(13,100,0,120,[[962,10],[963,10]]);
 if(safe)monSet(14,100,10,120,[[964,10],[965,10]]);
 for(let m=960;m<=967;m++)moveSet(m,m===966?9:0,0);
 mon[3]=966;
 hits(12,true,966,125);hits(13,true,966,125);hits(14,true,966,15);
 hits(12,false,960,8);hits(12,false,961,180);
 hits(13,false,962,180);hits(13,false,963,30);
 hits(14,false,964,130);hits(14,false,965,60);
}
checks.dangerous=duel(experimental,x=>defense(x,false),false);
assert(checks.dangerous.choice<12,'A reserve that dies during the change cannot make its hypothetical KO');
assert.deepEqual(checks.dangerous.moves.slice(0,2),[1,2]);
checks.safe=duel(experimental,x=>defense(x,true),false);
assert.equal(checks.safe.choice,14);
assert.deepEqual(checks.safe.moves.slice(0,3),[1,2,2]);
checks.trapped=duel(experimental,x=>defense(x,true),false,true);
assert(checks.trapped.choice<12,'Do not switch when trapped');
checks.fasterFaint=duel(experimental,x=>{defense(x,false);x.mon[12*64+13]=0;x.monSet(14,100,0,60,[[964,10]]);x.moveSet(964);x.hits(14,false,964,25);x.hits(14,true,966,125);},true);
assert.equal(checks.fasterFaint.choice,13,'After a faint, a fast KO avoids spending a turn entering');
console.log(JSON.stringify(checks,null,2));

