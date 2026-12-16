'use strict';
const assert=require('node:assert/strict');
const {Battle,Teams,Dex,createEngine}=require('../nativo/showdown-adapter.cjs');
const test=Teams.import('Corviknight @ Leftovers\nAbility: Pressure\nLevel: 50\n- Roost');
const g=item=>Teams.import('Garchomp @ '+item+'\nAbility: Rough Skin\nLevel: 50\n- Iron Head\n- Earthquake\n- Scale Shot\n- Swords Dance');
function start(item){
 const b=new Battle({formatid:'gen9customgame',seed:[23,0,1,1]});
 b.setPlayer('p1',{name:'Reto',team:g(item)});b.setPlayer('p2',{name:'Control',team:test});
 b.makeChoices('team 1','team 1');
 for(const [i,s] of [b.p1,b.p2].entries())s.pokemon.forEach((p,k)=>{p.testId=(i?0:12)+k;p.shownMoves=[];p.lastSeen=0;});
 return b;
}
const e=createEngine();
const b=start('Choice Band');
try{
 const p=b.p1.active[0],q=b.p2.active[0];
 const before=e.opts(p).map(x=>e.availability(p,q,x));
 if(process.env.RETO_EXPECT_CHOICE==='1')assert.equal(e.cpuChoice(p,q,false,0),'move 3');
 assert.deepEqual(before.map(x=>x.state),Array(4).fill('ready'));
 b.makeChoices('move 4','move 1');
 const x=e.opts(p).map(x=>e.availability(p,q,x));
 assert.deepEqual(x.slice(0,3).map(v=>[v.state,v.pp,v.maxPP,v.cause]),
  [['blocked',24,24,'Cinta Elección'],['blocked',16,16,'Cinta Elección'],['blocked',32,32,'Cinta Elección']]);
 assert.equal(x[3].state,'ready');assert.equal(x[3].pp,31);
 assert(x.slice(0,3).every(v=>v.locked==='Swords Dance'));
 assert(p.moveSlots.slice(0,3).every(x=>!x.used));
 const action=e.cpuChoice(p,q,false,0);
 assert.equal(action,'move 4');
 assert.deepEqual(Array.from(e.mon.slice(12*64+28,12*64+31)),[0,0,0]);
 assert.equal(e.availability(p,q,{...e.opts(p)[0],pp:0,disabled:true}).state,'pp');
}finally{b.destroy();}
const c=start('Loaded Dice');
try{
 c.makeChoices('move 4','move 1');const p=c.p1.active[0];
 assert(e.opts(p).slice(0,3).every(x=>e.availability(p,c.p2.active[0],x).state==='ready'));
}finally{c.destroy();}
const d=new Battle({formatid:'gen9customgame',seed:[23,0,1,1]});
try{
 d.setPlayer('p1',{name:'Reto',team:g('Loaded Dice')});
 d.setPlayer('p2',{name:'Control',team:Teams.import('Corviknight @ Leftovers\nAbility: Pressure\nLevel: 50\n- Roost\n- Encore')});
 d.makeChoices('team 1','team 1');d.makeChoices('move 4','move 1');d.makeChoices('move 4','move 2');
 const p=d.p1.active[0],q=d.p2.active[0],x=e.opts(p).slice(0,3).map(v=>e.availability(p,q,v));
 assert(x.every(v=>v.state==='blocked'&&v.pp===v.maxPP&&v.cause==='Otra Vez'));
}finally{d.destroy();}
console.log('OK: los tres ataques sin usar conservan todos los PP; Choice bloquea y el control no');
