'use strict';
const assert=require('node:assert/strict');
const {createEngine}=require('../nativo/showdown-adapter.cjs');
const resolved=process.argv[2]||'audit59-test.wasm';
const {ai,mon,param}=createEngine({wasm:resolved});
const u=12*64,c=13*64,o=0;
const layers=new Int32Array(ai.memory.buffer,ai.address(3),18);
const f0=15,f1=33;
for(const [off,id,k,h]of [[u,12,11,79],[c,13,5,63],[o,0,2,91]]){
 mon[off]=id;mon[off+1]=k;mon[off+2]=18;mon[off+12]=105;
 mon[off+13]=h;mon[off+14]=100;
 mon.fill(6,off+32,off+39);
}
param[28*f0]=5;param[28*f0+2]=1;param[28*f0+3]=95;
param[28*f1]=10;param[28*f1+2]=2;param[28*f1+3]=85;
mon[o+32]=8;layers[1*9+8]=1;
function read(a0=f0,a1=f1,stay=0){
 const decision=ai.probe59(12,0,13,a0,a1,stay),flags=ai.experiment59();
 return {decision,flags,reported:Array.from(new Int8Array(ai.memory.buffer,ai.features59(),13))};
}
const before=read();
assert(before.flags&&before.reported[2]>0&&before.reported[7]===2);
let n=0;
for(const hidden of [
 [16,14, 225, 214,174,26],  // species/type illusion, hidden order/speed/ability/item
 [0,0, 0,1,1,1],
 [8,15, 99,678,274,42],
 [17,14, 488,14,482,37],
])for(const seed of [1,2,3,4,5,6,7,8,13,22,37,106,120,250,990]){
 mon[o+1]=hidden[0];mon[o+2]=hidden[1];mon[o+3]=hidden[2];mon[o+4]=hidden[3];mon[o+5]=hidden[4];mon[o+17]=hidden[5];
 mon[o+12]=seed;for(let i=20;i<32;i++)mon[o+i]=(seed+i)%450;
 assert.deepEqual(read(),before,'Private target fields influenced new reranker');
 n++;
}
assert.equal(n,60);
mon[o+32]=6;assert.notEqual(read().reported[7],before.reported[7]);
mon[o+32]=8;
layers[1*9+8]=0;assert.equal(read().reported[2],0);
const unknown=read(0,0);
assert.equal(unknown.flags,0);
assert.notEqual(read(f0,f1,1).reported[12],before.reported[12]);
mon[c+13]=0;assert.equal(read().flags,0);
console.log('OK 60 mutations of hidden species/type (Illusion), ability/item, slots, speed; a public boost or hazards do change inputs. No revealed attack or a KO on entry abstains.');
