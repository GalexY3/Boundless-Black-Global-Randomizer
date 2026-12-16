'use strict';
const assert=require('node:assert/strict');
const {make,compare,policies}=require('./combate.cjs');
assert(policies().some(x=>x.id==='1.7.48'));
assert.throws(()=>make({seed:12,policy:'../secreto'}),/Política/);
const a=make({seed:1749001,scenario:'remix',lead:2,mirror:true});
const b=make({seed:1749001,scenario:'remix',lead:2,mirror:true,policy:'1.7.48'});
const c=make({seed:1749001,scenario:'normal',lead:2,mirror:true});
try{
 assert.equal(a.log.caseId,b.log.caseId);
 assert.notEqual(a.log.caseId,c.log.caseId);
 assert.deepEqual(a.log.teams,b.log.teams);
 assert.throws(()=>compare(a.log,'1.7.48'),/al menos/);
 let v=a.view();
 assert(!v.pending&&!v.teamData&&!v.teams);
 for(let k=0;k<8&&!v.result;k++){
  const cmd=v.choices.find(x=>x.category&&x.category!=='Status')||v.choices[0];
  v=a.play(cmd.cmd,'Prueba reproducible',v.step);
 }
 const cmp=compare(a.log,'1.7.48');
 assert.equal(cmp.caseId,a.log.caseId);
 assert(['same-so-far','decision'].includes(cmp.kind),JSON.stringify(cmp));
 assert(cmp.compared<=a.log.turns.length);
 if(cmp.kind==='same-so-far')assert.equal(cmp.compared,a.log.turns.length);
 else assert.notEqual(cmp.left?.cmd,cmp.right?.cmd);
 const controlled=structuredClone(a.log);
 controlled.turns.find(t=>t.ai).ai.cmd='move 99';
 const diverged=compare(controlled,'1.7.48');
 assert.equal(diverged.kind,'decision');assert.notEqual(diverged.left.cmd,diverged.right.cmd);
 const imported=make({seed:a.log.seed,scenario:a.log.scenario,lead:a.log.lead,mirror:a.log.mirror,team:a.log.teams[1],opponent:a.log.teams[0]});
 try{assert.deepEqual(imported.log.teams,a.log.teams);assert.equal(imported.log.caseId,a.log.caseId);assert.deepEqual(imported.log.teamData,a.log.teamData);}finally{imported.close()}
 console.log('OK: política cerrada, equipos reproducibles, comparación hasta bifurcación, opción no revelada, importación y validación');
}finally{a.close();b.close();c.close();}
