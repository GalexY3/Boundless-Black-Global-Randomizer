'use strict';
const assert=require('node:assert/strict');
const {make}=require('./combate.cjs');
const first=make({seed:241000}),other=make({seed:241000});
const a=first.view();
assert.equal(a.history.length,0);
assert(!a.pending);
assert.throws(()=>first.play('move 9','',a.step));
const m=a.choices.find(c=>c.cmd.startsWith('move'));
const swap=a.choices.find(c=>c.cmd.startsWith('switch'));
const one=first.play(m.cmd,'Predicción de prueba',a.step);
const two=other.play(swap.cmd,'Otra estrategia',a.step);
assert.deepEqual(one.history[0].ai,two.history[0].ai);
assert.equal(one.history[0].phase,'jugadas');
assert.equal(one.history[0].ai.committedBeforePlayer,true);
assert.equal(one.history[0].note,'Predicción de prueba');
assert.throws(()=>first.play(m.cmd,'',a.step));
const imported=make({seed:241000,team:first.log.teams[1],opponent:first.log.teams[0],lead:2});
assert.equal(imported.view().own[0].name,a.own[1].name);
for(const g of [first,other,imported])g.close();
let forced=0,steps=0;
for(let seed=500;seed<530;seed++){
 const game=make({seed,mirror:!!(seed%2)});
 let s=game.view();
 while(!s.result){
  const c=s.choices.find(c=>c.category&&c.category!=='Status')||s.choices[0];
  if(s.forced)forced++;
  s=game.play(c.cmd,'',s.step);steps++;
 }
 assert.equal(s.history.length,s.step);
 for(const t of s.history){
  if(t.human&&t.ai)assert.equal(t.ai.committedBeforePlayer,true);
  if(t.ai?.forced&&!t.human)assert.equal(t.phase,'relevo-ia');
 }
 game.close();
}
assert(forced);
console.log('OK: independent choices, import, annotations, stale requests, 30 battles',steps,'inputs',forced,'forced');
