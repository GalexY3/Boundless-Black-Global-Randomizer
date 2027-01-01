'use strict';
const {Battle,Teams,Dex,TeamGenerators,createEngine}=require('../nativo/showdown-adapter.cjs');
const {randomUUID}=require('node:crypto');
const label=p=>p.species.name;
function parse(text,fallback){
 if(!text?.trim())return fallback;
 const team=Teams.import(text);
 if(!team||team.length!==6)throw Error('Importa exactamente seis Pokémon en formato Showdown.');
 for(const p of team){
  if(!Dex.species.get(p.species).exists||p.moves.length<1||p.moves.length>4||
     p.moves.some(k=>!Dex.moves.get(k).exists||Dex.moves.get(k).num<=0||Dex.moves.get(k).num>=1100)||
     (p.ability&&!Dex.abilities.get(p.ability).exists)||(p.item&&!Dex.items.get(p.item).exists)||
     p.level<1||p.level>100)throw Error('Revisa especie, nivel, habilidad, objeto y movimientos de '+p.species);
  p.name=p.species;
 }
 if(new Set(team.map(p=>p.name)).size!==6)throw Error('Usa seis especies distintas.');
 return team;
}
function make({seed,team='',opponent='',mirror=false,lead=1,remix=false},wasm){
 const n=Number(seed);
 if(!Number.isInteger(n)||n<0||n>4294967295)throw Error('La semilla debe ser un entero de 0 a 4294967295.');
 if(!Number.isInteger(lead)||lead<1||lead>6)throw Error('Elige un líder válido.');
 const key=[23,n>>>16,n&65535,Math.imul(n,40503)&65535];
 const gen=TeamGenerators.getTeamGenerator('gen9randombattle',key.slice());
 const pool=[gen.getTeam(),gen.getTeam()];
 if(remix===true)require('../nativo/remix.cjs')(pool,n);
 const teams=[parse(opponent,pool[+!!mirror]),parse(team,pool[+!mirror])];
 const e=createEngine({wasm}), b=new Battle({formatid:'gen9customgame',seed:key.slice()});
 const log={id:randomUUID(),date:new Date().toISOString(),version:'1.7.47',decisionProtocol:2,seed:n,mirror,lead,remix:remix===true,
  teams:teams.map(t=>Teams.export(t)),turns:[],result:null};
 e.ai.resetBattle();
 for(const [i,name] of ['p1','p2'].entries()){
  b.setPlayer(name,{name,team:structuredClone(teams[i])});
  b[name].pokemon.forEach((p,k)=>{p.testId=(i?0:12)+k;p.shownMoves=[];p.lastSeen=0});
 }
 b.makeChoices('team 123456','team '+lead+'123456'.replace(String(lead),''));
 e.observe(b,0);
 let step=0,pending;
 const ready=s=>s.activeRequest&&!s.activeRequest.wait;
 function choices(s){
  if(!ready(s))return [];
  const p=s.active[0],req=s.activeRequest,out=[];
  if(!req.forceSwitch)for(const [i,v] of e.opts(p).entries()){
   const m=e.move(v.id);
   if(e.legal(v))out.push({cmd:'move '+(i+1),name:m.name,type:m.type,pp:v.pp,category:m.category,
     power:m.basePower,accuracy:m.accuracy===true?'—':m.accuracy,info:m.shortDesc});
  }
  if(req.forceSwitch||!req.active?.[0]?.trapped) s.pokemon.forEach((x,i)=>{
   if(x!==p&&(p.volatiles.reviving?x.fainted:!!x.hp))out.push({cmd:'switch '+(i+1),name:label(x),hp:x.hp,max:x.maxhp});
  });
  return out.length?out:[{cmd:'default',name:'Resolver acción obligatoria'}];
 }
 function cpu(){
  if(!ready(b.p1))return null;
  const p=b.p1.active[0],q=b.p2.active[0],forced=!!b.p1.activeRequest.forceSwitch;
  const rng=(Math.imul(key[3]+step+1,2654435761)>>>0)>>>8;
  const cmd=forced&&p.volatiles.reviving?'default':e.cpuChoice(p,q,forced,rng);
  const j=e.id(p)*64, switching=cmd.startsWith('switch');
  const scores=forced?[]:e.opts(p).map((v,i)=>{
   const m=e.move(v.id);
   return {name:m.name,legal:e.legal(v)&&!e.fails(p,q,m),reason:e.fails(p,q,m),initial:e.mon[j+28+i],score:switching?null:e.mon[j+42+i],
    damage:e.damage[1100+m.num],priority:e.priority(p,m)};
  });
  const entry=switching?p.side.pokemon[Number(cmd.split(' ')[1])-1]:null;
  const matchup=entry?{hp:entry.hp,max:entry.maxhp,speed:e.speed(entry),hazard:e.hazard(entry),
   revealed:q.shownMoves.filter(m=>m.category!=='Status').map(m=>({name:m.name,multiplier:e.eff(m,entry)}))}:null;
  return {actor:label(p),target:label(q),cmd,forced,scores,matchup,read:!!e.mon[j+50],
   ...(forced?null:e.priorityRead),observedThrough:b.log.length,
   name:choices(b.p1).find(x=>x.cmd===cmd)?.name||cmd,
   speed:[e.speed(p),e.speed(q)],hp:[p.hp,q.hp],known:q.shownMoves.map(m=>m.name),
   knownTeam:q.side.pokemon.filter(x=>x.revealed).map(x=>({name:label(x),moves:x.shownMoves.map(m=>m.name),ability:x.shown||'',out:x.fainted}))};
 }
 function commit(order){
  if(!b.choose('p1',order.cmd)){
   order.fallback=true;
   if(!b.choose('p1','default'))throw Error('Orden rechazada por el motor.');
  }
 }
 function resolve(choice,note){
  const turn=b.turn,from=b.log.length,order=pending;
  const human=choice?{actor:label(b.p2.active[0]),cmd:choice.cmd,name:choice.name}:null;
  // When both sides must act, the engine already holds the CPU choice.
  if(choice&&!b.choose('p2',choice.cmd))throw Error(b.p2.choice.error||'Acción no disponible.');
  if(order&&!order.committedBeforePlayer)commit(order);
  e.observe(b,from);
  const events=b.log.slice(from).filter(l=>/^\|(move|switch|drag|faint|cant|win|tie|-)/.test(l));
  const phase=order?.forced?'relevo-ia':choice?.cmd.startsWith('switch')&&playerReplaces?'relevo-jugador':'jugadas';
  log.turns.push({turn,phase,human,ai:order,note,events});
  step++;
 }
 let playerReplaces=false;
 function advance(){
  while(!b.ended&&b.turn<=120&&step<300){
   pending=cpu();
   playerReplaces=!!b.p2.activeRequest?.forceSwitch;
   if(ready(b.p2)){
    if(pending){
     commit(pending);
     pending.committedBeforePlayer=true;
    }
    return;
   }
   if(!pending)throw Error('Sin acciones pendientes.');
   resolve(null,'');
  }
  log.result=b.winner==='p2'?'Victoria':b.winner==='p1'?'Derrota':'Empate';
 }
 function card(p,own){
  return {name:label(p),types:p.getTypes(),hp:p.hp,max:p.maxhp,status:p.status,active:p.isActive,
   boosts:Object.entries(p.boosts).filter(x=>x[1]),level:p.level,
   item:own?Dex.items.get(p.item).name:'',ability:own?Dex.abilities.get(p.ability).name:p.shown,
   moves:own?p.moveSlots.map(v=>e.move(v.id).name):p.shownMoves.map(m=>m.name),speed:own?e.speed(p):undefined};
 }
 function view(){
  const s=b.p2,r=b.p1;
  return {id:log.id,seed:n,turn:b.turn,step,result:log.result,history:log.turns,
   field:[b.field.weather,b.field.terrain,...Object.keys(b.field.pseudoWeather)].filter(Boolean),
   own:s.pokemon.map(p=>card(p,true)),foe:card(r.active[0],false),left:r.pokemonLeft,
   conditions:[s,r].map(x=>Object.keys(x.sideConditions)),forced:!!s.activeRequest?.forceSwitch,
   choices:log.result?[]:choices(s)};
 }
 advance();
 return {log,view,close:()=>b.destroy(),play(cmd,note='',rev){
  if(log.result||rev!==step)throw Error('Turno desactualizado. Recarga la página.');
  const choice=choices(b.p2).find(c=>c.cmd===cmd);
  if(!choice)throw Error('Selecciona una acción válida.');
  resolve(choice,String(note).slice(0,2000));advance();return view();
 }};
}
module.exports={make};
