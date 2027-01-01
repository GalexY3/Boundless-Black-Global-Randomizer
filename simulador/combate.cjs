'use strict';
const {Battle,Teams,Dex,TeamGenerators,createEngine,reviving,root:dir}=require('../nativo/showdown-adapter.cjs');
const {randomUUID}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const POLICIES=Object.freeze({
  '1.7.58':{file:'challenge-1758.wasm',label:'1.7.58 · Rescate',version:'1.7.58'},
  local:{file:'challenge.wasm',label:'1.7.55 · referencia',version:'1.7.55'},
  '1.7.53':{file:'eval53-1.7.53.wasm',label:'1.7.53 · referencia anterior'},
  '1.7.30':{file:'eval49-1.7.30.wasm',label:'1.7.30 · referencia histórica'},
  '1.7.46':{file:'eval49-1.7.46.wasm',label:'1.7.46 · referencia histórica'},
  '1.7.48':{file:'eval49-1.7.48.wasm',label:'1.7.48 · base reciente'},
  '1.7.50':{file:'eval53-1.7.50.wasm',label:'1.7.50 · referencia anterior'},
  '1.7.49':{file:'eval50-1.7.49.wasm',label:'1.7.49 · referencia reciente'},
  '373-lab':{file:'eval49-373.wasm',label:'Experimental · reserva y segunda respuesta'},
});
const current=fs.existsSync(path.join(dir,POLICIES["1.7.58"].file))?"1.7.58":"local";
function at(key){
 if(!Object.hasOwn(POLICIES,key))throw Error('Política no reconocida.');
 const config=POLICIES[key];
 if(!fs.existsSync(path.join(dir,config.file)))throw Error('Falta el binario de '+config.label+'. Consulta simulador/README.md.');
 return config;
}
function policies(){return Object.entries(POLICIES).filter(([,v])=>fs.existsSync(path.join(dir,v.file))).map(([id,v])=>({id,label:v.label}));}
function remix(teams,seed){
 const roster=teams.flat(),sets=roster.map(x=>x.moves.slice()),abilities=roster.map(x=>x.ability);
 roster.forEach((x,i)=>{
  x.moves=sets[(i+1+seed%11)%12].slice();
  x.ability=abilities[(i+1+Math.floor(seed/11)%11)%12];
 });
}
const label=p=>p.species.name;
const MOVE_NAMES=new Map(Dex.moves.all().map(m=>[m.num,m.name]));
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
// Explanation only: never feeds scores, policy memory, or move availability.
function controlEvidence(b,e,p,q){
 const typeBlocked=!e.eff({type:'Electric'},q),suppressed=!!q.volatiles?.gastroacid;
 const observedAbility=q.shown||null,ownBypass=['moldbreaker','teravolt','turboblaze'].includes(p.ability);
 const abilityBlocked=!!observedAbility&&!suppressed&&!ownBypass&&['limber','voltabsorb','lightningrod','motordrive'].includes(observedAbility);
 const inverted=!!b.field.getPseudoWeather('trickroom'),ours=e.speed(p),theirs=e.speed(q);
 const after=inverted||q.status||typeBlocked||abilityBlocked?null:Math.max(1,Math.floor(theirs/2));
 return {ours,theirs,after,orderFlips:after==null?null:ours<=theirs&&ours>after,
  typeBlocked,abilityBlocked,observedAbility,suppressed,inverted,state:q.status||null};
}
function make({seed,team='',opponent='',mirror=false,lead=1,scenario='normal',policy=current},wasm,recordedTeams){
 const n=Number(seed);
 if(!Number.isInteger(n)||n<0||n>4294967295)throw Error('La semilla debe ser un entero de 0 a 4294967295.');
 if(!Number.isInteger(lead)||lead<1||lead>6)throw Error('Elige un líder válido.');
 if(typeof mirror!=='boolean')throw Error('Espejo no válido.');
 if(!['normal','remix'].includes(scenario))throw Error('Escenario no reconocido.');
 const cfg=wasm?{file:wasm,label:'Binario de prueba'}:at(policy);
 const engineHash=createHash('sha256').update(fs.readFileSync(path.join(dir,cfg.file))).digest('hex');
 const key=[23,n>>>16,n&65535,Math.imul(n,40503)&65535];
 const gen=TeamGenerators.getTeamGenerator('gen9randombattle',key.slice());
 const pool=[gen.getTeam(),gen.getTeam()];
 if(scenario==='remix')remix(pool,n);
 const initial=recordedTeams?structuredClone(recordedTeams):[parse(opponent,pool[+!!mirror]),parse(team,pool[+!mirror])];
 const teams=initial.map(raw=>Teams.import(Teams.export(raw)));
 if(teams.some(t=>t.length!==6))throw Error('No se pudo normalizar el caso.');
 teams.flat().forEach(p=>{p.name=p.species});
 const e=createEngine({wasm:cfg.file,nativePolicyOnly:true}), b=new Battle({formatid:'gen9customgame',seed:key.slice()});
 const caseId=createHash('sha256').update(JSON.stringify([key,lead,teams.map(t=>Teams.export(t))])).digest('hex').slice(0,12);
 const log={id:randomUUID(),date:new Date().toISOString(),version:cfg.version||(wasm?'prueba':policy),decisionProtocol:3,engine:'Showdown + adaptador de Reto',engineHash,
  caseId,seed:n,mirror,lead,scenario,policy,policyLabel:cfg.label,
  teams:teams.map(t=>Teams.export(t)),teamData:structuredClone(teams),turns:[],comparisons:[],result:null};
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
   if(x!==p&&(reviving(p)?x.fainted:!!x.hp))out.push({cmd:'switch '+(i+1),name:label(x),hp:x.hp,max:x.maxhp});
  });
  return out.length?out:[{cmd:'default',name:'Resolver acción obligatoria'}];
 }
 function cpu(){
  if(!ready(b.p1))return null;
  const p=b.p1.active[0],q=b.p2.active[0],forced=!!b.p1.activeRequest.forceSwitch;
  const rng=(Math.imul(key[3]+step+1,2654435761)>>>0)>>>8;
  const cmd=forced&&reviving(p)?'default':e.cpuChoice(p,q,forced,rng);
  const j=e.id(p)*64, switching=cmd.startsWith('switch');
  const scores=forced?[]:e.opts(p).map((v,i)=>{
   const m=e.move(v.id);
   const slot=e.availability(p,q,v),legal=slot.state==='ready';
   const initial=e.mon[j+28+i],score=switching?null:e.mon[j+42+i];
   const ruledOut=legal&&initial>0&&score===0;
   return {name:m.name,legal,availability:slot.state,pp:slot.pp,maxPP:slot.maxPP,
    reason:slot.reason||(ruledOut?'Descartado por los requisitos de Reto':''),cause:slot.cause,lockedTo:slot.locked,initial,score,
    damage:legal&&!ruledOut?e.damage[1100+m.num]:null,hypotheticalDamage:legal?undefined:e.damage[1100+m.num],priority:e.priority(p,m),tempo:m.id==='thunderwave'?controlEvidence(b,e,p,q):undefined};
  });
  const entry=switching?p.side.pokemon[Number(cmd.split(' ')[1])-1]:null;
  const matchup=entry?{hp:entry.hp,max:entry.maxhp,speed:e.speed(entry),hazard:entry.item==='heavydutyboots'||entry.ability==='magicguard'?0:e.hazard(entry),
   revealed:q.shownMoves.filter(m=>m.category!=='Status').map(m=>({name:m.name,multiplier:e.eff(m,entry),
    estimated:e.fails(q,entry,m,true)?0:e.estimate(q,entry,m,true)}))}:null;
  return {actor:label(p),target:label(q),cmd,forced,scores,matchup,read:!!e.mon[j+50],prediction:!forced&&!switching&&!!e.mon[j+51],
   ...(forced?null:e.priorityRead),observedThrough:b.log.length,
   name:choices(b.p1).find(x=>x.cmd===cmd)?.name||cmd,
   learning:forced?null:{forecast:e.mon[j+52]?MOVE_NAMES.get(e.mon[j+52])||null:null,
    confidence:e.mon[j+53],misses:e.mon[j+54],pivots:e.mon[j+55],confirmationsOwed:e.mon[j+56],
    hpContext:e.mon[j+58],repositioning:!!e.mon[j+59]&&switching,
    activePressure:e.mon[j+60]?Math.round(e.mon[j+60]/100):0,
    reservePressure:switching?Math.round(e.mon[j+61]/100):null},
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
  return {id:log.id,seed:n,scenario,policy,policyLabel:cfg.label,caseId,turn:b.turn,step,result:log.result,history:log.turns,comparisons:log.comparisons,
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
// Exact same initial teams, seed and player's recorded orders. After the
// first difference the states are no longer paired; stop there.
function compare(log,key){
 if(key===log.policy)throw Error('Elige una política distinta.');
 if(!log.teamData||!log.turns.length)throw Error('Juega al menos una fase antes de comparar.');
 const alt=make({seed:log.seed,lead:log.lead,mirror:log.mirror,scenario:log.scenario,policy:key},undefined,log.teamData);
 try{
  if(alt.log.caseId!==log.caseId)throw Error('El caso no pudo reproducirse exactamente.');
  const out={caseId:log.caseId,seed:log.seed,scenario:log.scenario,base:log.policyLabel,other:alt.log.policyLabel,
    originHash:log.engineHash,otherHash:alt.log.engineHash,compared:0,kind:'same-so-far'};
  const card=a=>a?{actor:a.actor,target:a.target,cmd:a.cmd,name:a.name,matchup:a.matchup,
    known:a.known,forced:a.forced,prediction:a.prediction,learning:a.learning,scores:a.scores,fallback:!!a.fallback}:null;
  function inspect(){
   while(out.compared<log.turns.length&&out.compared<alt.log.turns.length){
    const one=log.turns[out.compared],two=alt.log.turns[out.compared];
    if(one.ai?.cmd!==two.ai?.cmd||!!one.ai?.fallback!==!!two.ai?.fallback||one.ai?.actor!==two.ai?.actor){
     Object.assign(out,{kind:'decision',turn:one.turn,phase:one.phase,left:card(one.ai),right:card(two.ai)});return true;
    }
    if(one.turn!==two.turn||one.phase!==two.phase||JSON.stringify(one.events)!==JSON.stringify(two.events)){
     Object.assign(out,{kind:'state',turn:one.turn,phase:one.phase,left:card(one.ai),right:card(two.ai)});return true;
    }
    out.compared++;
   }
   return false;
  }
  if(inspect())return out;
  for(const row of log.turns){
   if(!row.human)continue;
   const v=alt.view();
   if(!v.choices.some(c=>c.cmd===row.human.cmd&&c.name===row.human.name)){
    Object.assign(out,{kind:'unavailable',turn:row.turn,missing:row.human.name});return out;
   }
   alt.play(row.human.cmd,'',v.step);
   if(inspect())return out;
  }
  if(out.compared!==log.turns.length)Object.assign(out,{kind:'state',turn:log.turns[out.compared]?.turn});
  return out;
 }finally{alt.close();}
}
module.exports={make,compare,policies,controlEvidence};
