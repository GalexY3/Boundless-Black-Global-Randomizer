'use strict';
const assert=require('node:assert/strict');
const {make}=require('./combate.cjs');
const {createEngine}=require('../nativo/showdown-adapter.cjs');
const e=createEngine();
const p={getTypes:()=>['Water','Ground'],activeMoveActions:0};
for(const id of ['fakeout','firstimpression']){
 p.activeMoveActions=0;
 assert.equal(e.fails(p,null,e.move(id)),'');
 p.activeMoveActions=1;
 assert(e.fails(p,null,e.move(id)));
}
assert(e.fails(p,{hasType:t=>t==='Normal'},e.move('synchronoise')));
assert.equal(e.fails(p,{hasType:t=>t==='Ground'},e.move('synchronoise')),'');
assert(e.fails(p,{itemGone:true},e.move('poltergeist')));
assert.equal(e.fails(p,{itemGone:false},e.move('poltergeist')),'');
for(const id of ['sleeppowder','spore']){
 assert(e.fails(p,{hasType:t=>t==='Grass'},e.move(id)));
 assert(e.fails(p,{hasType:()=>false,shown:'overcoat'},e.move(id)));
}
assert.equal(e.fails(p,{hasType:t=>t==='Grass'},e.move('hypnosis')),'');
// The public record must survive a switch without exposing unused sets.
const team=(lead,attacks)=>[lead,'Slowbro','Muk','Pikachu','Sandslash','Raichu']
 .map((name,i)=>name+'\nAbility: Pressure\nLevel: 50\n'+(i?'- Protect':attacks)).join('\n\n');
const g=make({seed:11,team:team('Blissey','- Soft-Boiled\n- Protect'),
 opponent:team('Persian','- Fake Out\n- First Impression\n- Synchronoise\n- Tackle')});
let state=g.view();
for(const cmd of ['move 2','switch 2','switch 2']){
 state=g.play(cmd,'',state.step);
 const a=state.history.at(-1).ai;
 if(state.turn===2)assert.equal(a.knownTeam.length,1);
 else assert(!['Fake Out','First Impression'].includes(a.name));
}
const last=state.history.at(-1).ai;
assert(last.knownTeam.find(x=>x.name==='Blissey').moves.includes('Protect'));
assert.equal(last.knownTeam.length,2);
assert.equal(last.scores.find(x=>x.name==='Synchronoise').initial,0);
g.close();
console.log('OK: three moves, visible roster and retained moves');
