'use strict';
// Same deterministic rotation in the benchmark and the interactive laboratory.
module.exports=function remix(teams,n){
  const roster=teams.flat(),sets=roster.map(x=>x.moves),abilities=roster.map(x=>x.ability);
  roster.forEach((x,i)=>{
   x.moves=sets[(i+1+n%11)%12].slice();
   x.ability=abilities[(i+1+Math.floor(n/11)%11)%12];
  });
};
