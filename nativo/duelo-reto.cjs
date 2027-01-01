'use strict';
const assert=require('node:assert/strict');
const {makeCase,runner}=require('./bifurcar-reto.cjs');
const [start='242310000',pairs='100',scenario='normal',base='challenge.wasm',foe='eval53-1.7.50.wasm']=process.argv.slice(2);
assert([base,foe].every(x=>/^[\w.-]+\.wasm$/.test(x)));
const n=Number(start),k=Number(pairs);
assert(Number.isSafeInteger(k)&&k>0&&k<=4000);
const entries=[];
for(let i=n;i<n+k;i++){
 const spec=makeCase(i,scenario),pair=[];
 for(const side of [0,1]){
  const r=runner(spec,side,base,'native:'+foe);
  try{if(i===n)r.checkHidden();pair.push(r.finish());}finally{r.close();}
 }
 entries.push(pair);
}
const s=entries.flat(),stat=k=>s.reduce((n,x)=>n+x.tally[k],0);
console.log(JSON.stringify({start:n,scenario,base,foe,pairs:entries.map(x=>x.map(y=>y.result)),
 wins:s.filter(x=>x.result===1).length,losses:s.filter(x=>x.result===-1).length,draws:s.filter(x=>!x.result).length,
 cap:s.filter(x=>x.capped).length,switches:stat('switches'),entryKO:stat('lossesOnEntry'),rejected:stat('rejected'),hiddenMutation:'passed'}));
