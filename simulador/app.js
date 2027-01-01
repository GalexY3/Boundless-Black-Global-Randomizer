'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let state,pick='',busy=false,available=[];
let study=null,studySelected=null;
const chips=items=>'<div class="chips">'+items.filter(Boolean).map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div>';
function error(e){$('error').hidden=!e;$('error').textContent=e?.message||'';if(e)$('error').scrollIntoView()}
async function api(url,data){
 const r=await fetch(url,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});
 const json=await r.json();if(!r.ok)throw Error(json.error||'No se pudo completar la acción.');return json;
}
async function request(fn){
 if(busy)return;
 busy=true;error();
 try{await fn()}catch(e){error(e)}finally{busy=false}
}
function showConfig(on){
 $('setup').hidden=!on;$('battle').hidden=on;$('restart').hidden=on;$('resume').hidden=!state;$('study').hidden=!on||!study;
}
$('restart').onclick=()=>showConfig(true);
$('resume').onclick=()=>showConfig(false);
$('config').onsubmit=event=>{
 event.preventDefault();
 if(state&&!state.result&&!confirm('¿Cerrar el combate en curso? El registro se conservará.'))return;
 request(async()=>{
  state=await api('/start',{seed:Number($('seed').value),lead:Number($('lead').value),team:$('team').value,opponent:$('opponent').value,mirror:$('mirror').checked,policy:$('policy').value,scenario:$('scenario').value});
  render();
 });
};
function readConfig(g){
 $('seed').value=g.seed;$('lead').value=g.lead??1;$('scenario').value=g.scenario||'normal';$('mirror').checked=!!g.mirror;
 if(available.some(p=>p.id===g.policy))$('policy').value=g.policy;
 if(g.teams){$('opponent').value=g.teams[0];$('team').value=g.teams[1];}
}
const team=(x)=>x.map(([species,ability,moves])=>`${species}\nAbility: ${ability}\nLevel: 50\n${moves.map(m=>'- '+m).join('\n')}`).join('\n\n');
$('pivot-case').onclick=()=>{
 readConfig({seed:1749001,lead:1,scenario:'normal',policy:$('policy').value,teams:[
  team([['Machamp','Guts',['Close Combat','Crunch','Rock Slide','Protect']],['Rotom-Wash','Levitate',['Volt Switch','Hydro Pump','Will-O-Wisp']],['Corviknight','Pressure',['Roost','Brave Bird','U-turn']],['Gastrodon','Storm Drain',['Earth Power','Recover','Ice Beam']],['Scizor','Technician',['Bullet Punch','U-turn','Swords Dance']],['Dragapult','Infiltrator',['Shadow Ball','Dragon Darts','U-turn']]]),
  team([['Snorlax','Thick Fat',['Body Slam','Earthquake','Protect','Rest']],['Gengar','Cursed Body',['Shadow Ball','Sludge Bomb','Disable','Protect']],['Talonflame','Flame Body',['Brave Bird','U-turn','Roost']],['Quagsire','Unaware',['Earthquake','Recover','Haze']],['Magnezone','Sturdy',['Thunderbolt','Flash Cannon','Volt Switch']],['Donphan','Sturdy',['Stealth Rock','Earthquake','Ice Shard']]])]});
 $('case-hint').textContent='Caso de lectura: prueba la inmunidad de Gengar ante Lucha y una respuesta Siniestro. No hay un resultado fijado. Tras varias fases, compara otra política con las mismas órdenes.';
};
$('choice-case').onclick=()=>{
 const filler=team(['Chansey','Forretress','Dusclops','Sableye','Luvdisc'].map(n=>[n,'Pressure',['Protect']]));
 readConfig({seed:1750001,lead:1,scenario:'normal',policy:$('policy').value,teams:[
  'Garchomp @ Choice Band\nAbility: Rough Skin\nLevel: 50\n- Iron Head\n- Earthquake\n- Scale Shot\n- Swords Dance\n\n'+filler,
  'Corviknight @ Leftovers\nAbility: Pressure\nLevel: 50\n- Roost\n\n'+filler]});
 $('case-hint').textContent='Caso de bloqueo: en 1.7.49, Danza Espada puede bloquear los tres ataques sin gastar sus PP. Juega un turno y compara la misma situación con otra política.';
};
$('tempo-case').onclick=()=>{
 const filler=team(['Chansey','Forretress','Dusclops','Sableye','Luvdisc'].map(n=>[n,'Pressure',['Protect']]));
 readConfig({seed:1752001,lead:1,scenario:'normal',policy:$('policy').value,teams:[
  'Ampharos\nAbility: Static\nLevel: 50\n- Tackle\n- Thunder Wave\n- Protect\n- Entrainment\n\n'+filler,
  'Hitmonlee\nAbility: Limber\nLevel: 50\n- Splash\n\n'+filler]});
 $('case-hint').textContent='Elige Salpicadura. Muestra la evaluación después del primer turno: comprueba qué habilidad conocía la IA antes de usar Onda Trueno y qué se reveló al fallar.';
};
$('import-case').onclick=()=>$('case-file').click();
$('case-file').onchange=()=>request(async()=>{
 const file=$('case-file').files?.[0];if(!file)return;
 if(file.size>5000000)throw Error('Elige un JSON del laboratorio de menos de 5 MB.');
 const g=JSON.parse(await file.text());
 if(!Number.isInteger(g.seed)||g.seed<0||g.seed>4294967295||!Array.isArray(g.teams)||g.teams.length!==2||g.teams.some(x=>typeof x!=='string'))throw Error('El JSON no contiene un caso válido.');
 readConfig(g);
 $('case-hint').textContent='Caso importado. Se reutilizan semilla, equipos y líder; las jugadas anteriores no se ejecutan automáticamente.';
 $('case-file').value='';
});
function card(p,own){
 const pct=100*p.hp/p.max;
 return '<div class="card '+(own?'me':'')+'"><div class="eyebrow">'+(own?'Tu equipo':'Reto · IA')+'</div><h2>'+esc(p.name)+' <small>Nv. '+p.level+'</small></h2>'+
 chips([...p.types,p.status,...p.boosts.map(([k,v])=>k.toUpperCase()+' '+(v>0?'+':'')+v)])+
 '<div class="bar"><i style="width:'+pct+'%;background:'+(pct>50?'#64dfc0':pct>20?'#f4bd69':'#ff8480')+'"></i></div><b>'+p.hp+' / '+p.max+' PS</b> <small> · '+Math.ceil(pct)+' %</small><br><small>'+
 esc([p.ability,p.item,own?'Vel. '+p.speed:'Vistos · '+(p.moves.join(', ')||'Ningún ataque')].filter(Boolean).join(' · '))+'</small></div>';
}
function action(c){
 const reserve=state.own.find(p=>p.name===c.name);
 const hint=c.type?[c.type,c.category,(c.power||'—')+' pot.',c.accuracy+' prec.',c.pp==null?'':c.pp+' PP'].filter(Boolean).join(' · '):reserve?[reserve.types.join('/'),c.hp+'/'+c.max+' PS',reserve.status].filter(Boolean).join(' · '):'';
 return '<button class="act" data-pick="'+esc(c.cmd)+'"><b>'+esc(c.name)+'</b><small>'+esc(hint)+'</small></button>';
}
function summary(t){
 const out=[];
 for(const raw of t.events){
  const [,event,who='',arg='']=raw.split('|'),side=who.startsWith('p1')?'IA':'Tú';
  if(event==='-damage'||event==='-heal')out.push(side+' · '+(event==='-heal'?'recuperación, ':'')+arg.split(' ')[0]+' PS');
  if(event==='faint')out.push(who.slice(5)+' cae');
  if(event==='-supereffective')out.push('Muy eficaz');
  if(event==='-resisted')out.push('Resistido');
  if(event==='-immune')out.push('Inmune');
  if(event==='-miss')out.push('Fallo');
  if(event==='-crit')out.push('Crítico');
  if(event==='-status')out.push(side+' · '+arg);
  if(event==='cant')out.push(side+' · No actúa');
  if(event==='-boost'||event==='-unboost')out.push(side+' · '+arg+' '+(event==='-boost'?'+':'−')+raw.split('|')[4]);
 }
 return esc(out.join(' · '));
}
function entry(t,i){
 const a=t.ai;
 const phase=t.phase==='relevo-ia'?'Relevo obligatorio de la IA':t.phase==='relevo-jugador'?'Relevo del jugador':'Elección de jugadas';
 const timing=a?.committedBeforePlayer?'Orden registrada antes de tu elección.':
  a?.forced?'La IA eligió el relevo tras resolverse la jugada anterior.':'';
 let extra='';
 if(a&&(!$('blind').checked||state.result)){
  extra='<details '+(i===state.step-1?'open':'')+'><summary>Evaluación de la IA</summary><small>Velocidad estimada · IA '+a.speed[0]+' / Tú '+a.speed[1]+'. '+(a.read?'Observó una entrada reciente. ':'')+(a.prediction?'Propuso una lectura de cambio (no garantiza acierto). ':'')+'Ataques tuyos conocidos · '+esc(a.known.join(', ')||'ninguno')+'</small>';
  if(a.knownTeam)extra+='<p>Equipo observado</p>'+a.knownTeam.map(x=>'<div>'+esc(x.name)+(x.out?' (KO)':'')+' · '+esc([x.ability,...x.moves].filter(Boolean).join(', ')||'Sin movimientos revelados')+'</div>').join('');
  if(a.risk)extra+='<p>'+esc(a.risk)+(a.riskRevealed?' · movimiento revelado':' · estimación por el tipo y el terreno')+'</p>';
  if(a.learning){
   const l=a.learning;
   if(l.confirmationsOwed)extra+='<p>Última lectura de cambio desmentida. Faltan '+l.confirmationsOwed+' confirmaciones para retomarla.</p>';
   else if(l.pivots)extra+='<p>Cambios defensivos compatibles observados: '+l.pivots+'. La cifra no es una probabilidad.</p>';
   if(l.forecast)extra+='<p>Patrón observado: posible '+esc(l.forecast)+'. No es una acción confirmada.</p>';
   if(l.repositioning)extra+='<p>Busca presionar: hasta '+l.activePressure+' PS estimados desde el activo frente a '+l.reservePressure+' PS desde la reserva.</p>';
  }
  if(a.scores.length&&a.scores[0].score!=null)extra+='<div class="scroll-table"><table><tr><th>Movimiento</th><th>PP</th><th>Daño est.</th><th>Base</th><th>Final / motivo</th></tr>'+a.scores.map(m=>'<tr class="'+(a.name===m.name?'green':'')+'"><td>'+esc(m.name)+'</td><td>'+esc(m.pp==null?'—':m.pp+'/'+(m.maxPP??'—'))+'</td><td>'+esc(m.damage??'—')+'</td><td>'+m.initial+'</td><td>'+esc(m.reason||m.score||'—')+'</td></tr>').join('')+'</table></div>';
  else extra+='<p class="muted">'+(a.forced?'Relevo obligatorio.':'El motor eligió cambiar antes de puntuar los ataques.')+'</p>';
  const tempo=a.scores.find(m=>m.tempo)?.tempo;
  if(tempo){
   const text=tempo.typeBlocked?'El tipo visible del objetivo bloquea el movimiento.':tempo.abilityBlocked?'La habilidad observada lo bloquea.':tempo.inverted?'Espacio Raro activo: comparar estas velocidades no anticipa el orden.':tempo.state?'El objetivo ya tenía un problema de estado.':tempo.after!=null?'Velocidad estimada '+tempo.theirs+' → '+tempo.after+' si se paraliza; '+(tempo.orderFlips?'la IA pasaría a actuar antes.':tempo.ours>tempo.theirs?'la IA ya era más rápida.':'la IA seguiría sin actuar antes.'):'No es posible estimar el cambio.';
   extra+='<p class="muted"><b>Onda Trueno · diagnóstico de Showdown.</b> '+esc(text)+(tempo.observedAbility?' Habilidad vista: '+esc(tempo.observedAbility)+(tempo.suppressed?' (suprimida).':'.'):' Sin habilidad revelada.')+'</p>';
  }
  if(a.matchup){
   const x=a.matchup;
   extra+='<p>PS antes de entrar: '+x.hp+'/'+x.max+' · Trampas estimadas: −'+x.hazard+' · Tras trampas: '+Math.max(0,x.hp-x.hazard)+' PS</p><p class="muted">Ataques rivales observados y efecto estimado sobre la reserva (no incluye su orden pendiente):</p>'+
    chips(x.revealed.map(r=>r.name+' ×'+r.multiplier+' · '+r.estimated+' PS estimados'));
  }
  extra+='</details>';
 }
 const decision=x=>x?esc(x.actor)+' → '+(x.cmd.startsWith('switch')?'cambio a ':'')+esc(x.name):'Espera';
 return '<article class="entry"><div class="row"><code>Turno '+t.turn+' · '+phase+'</code><button data-edit="'+i+'">Mi predicción</button></div><p>Tú · '+decision(t.human)+'</p><p class="gold">IA · '+decision(a)+(a?.fallback?' (orden rechazada, acción automática)':'')+'</p>'+
 (timing?'<small>'+timing+'</small><br>':'')+
 '<small>'+summary(t)+'</small>'+
 (t.note?'<p class="note">'+esc(t.note)+'</p>':'')+extra+
 (a?'<div class="chips">'+['Buena lectura','Dudosa','Error'].map(r=>'<button class="chip '+(t.rating===r?'on':'')+'" data-index="'+i+'" data-rating="'+r+'">'+r+'</button>').join('')+'</div><details '+(t.review?'open':'')+'><summary>Mi evaluación de la IA</summary><textarea maxlength="2000" id="review'+i+'" placeholder="¿Qué habría sido mejor y por qué?">'+esc(t.review)+'</textarea><button data-review="'+i+'">Guardar evaluación</button></details>':'')+
 '<details><summary>Eventos de Showdown</summary><pre>'+esc(t.events.join('\n'))+'</pre></details></article>';
}
function render(){
 pick='';showConfig(false);
 const s=state,p=s.own.find(v=>v.active)||s.own[0],actions=s.choices.filter(c=>!c.cmd.startsWith('switch')),bench=s.choices.filter(c=>c.cmd.startsWith('switch'));
 $('battle').innerHTML='<div class="grid"><div class="stack"><div class="row"><strong class="big">'+(s.result||'Turno '+s.turn)+'</strong><small>'+esc(s.policyLabel)+' · '+(s.scenario==='remix'?'Recombinado':'Convencional')+' · Caso '+esc(s.caseId)+' · Tú '+s.own.filter(x=>x.hp).length+'/6 · IA '+s.left+'/6</small></div>'+
 '<div class="two">'+card(p,true)+card(s.foe,false)+'</div>'+chips([...s.field,...s.conditions[0].map(x=>'Tú · '+x),...s.conditions[1].map(x=>'IA · '+x)])+
 (s.result?'<div class="panel"><h2>'+s.result+'</h2><p>Ya puedes revisar todas las puntuaciones del combate.</p><button id="rematch" class="primary">Repetir con los mismos equipos</button></div>':
 '<div class="panel stack"><h3>'+(s.forced?'Elige relevo':'Elige tu acción')+'</h3><div class="two">'+actions.map(action).join('')+'</div><div class="bench">'+bench.map(action).join('')+'</div><div id="preview" class="muted">Selecciona una acción para ver los detalles.</div><label>Predicción o plan del turno<textarea id="note" rows="2" maxlength="2000" placeholder="Espero que cambie porque…"></textarea></label><button class="primary" id="commit" disabled>Confirmar jugada</button></div>')+
 '<details class="panel"><summary>Tu equipo completo</summary>'+s.own.map(x=>'<p><b>'+esc(x.name)+'</b> · '+x.hp+'/'+x.max+' PS · '+esc(x.item)+' · '+esc(x.ability)+'<br><small>'+esc(x.moves.join(' · '))+'</small></p>').join('')+'</details></div>'+
 '<aside class="panel"><div class="row"><h2>Diario</h2><button id="download">Guardar JSON ↓</button></div><div id="compare" class="compare"></div><label><input id="reveal" type="checkbox" '+(!$('blind').checked?'checked':'')+'> Mostrar puntuaciones tras cada turno</label><p class="muted">Las puntuaciones son valores de decisión, no probabilidades. El JSON contiene ambos equipos.</p><div id="count"></div><div id="history" class="history"></div></aside></div>';
 historyView();comparisonView();
 $('reveal').onchange=()=>{$('blind').checked=!$('reveal').checked;historyView();comparisonView()};
 $('download').onclick=()=>request(async()=>{
  const data=await api('/log'),link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  link.download='Reto-'+s.seed+'-'+s.id.slice(0,8)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 });
 if(s.result){$('rematch').onclick=()=>request(async()=>{
  state=await api('/rematch',{id:s.id,policy:s.policy});render();
 });return}
 document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
  pick=btn.dataset.pick;
  document.querySelectorAll('[data-pick]').forEach(x=>x.classList.toggle('on',x===btn));
  const c=s.choices.find(x=>x.cmd===pick),r=s.own.find(p=>p.name===c.name);
  $('preview').textContent=c.info||[r?.ability,r?.item,...(r?.moves||[])].filter(Boolean).join(' · ')||c.name;
  $('commit').disabled=false;$('commit').textContent='Confirmar · '+c.name+' →';
 });
 $('commit').onclick=()=>request(async()=>{
  state=await api('/play',{cmd:pick,note:$('note').value,id:s.id,step:s.step});render();
 });
}
function comparisonView(){
 const root=$('compare');if(!root)return;
 if(!state.history.length){root.innerHTML='<p class="muted">La comparación se activa tras jugar una fase.</p>';return;}
 if($('blind').checked&&!state.result){root.innerHTML='<p class="muted">Modo ciego: activa las puntuaciones o termina el combate para comparar.</p>';return;}
 const options=available.filter(p=>p.id!==state.policy);
 root.innerHTML='<h3>Mismas condiciones</h3><p class="muted">Repite tus órdenes pasadas con otra versión. Se detiene en la primera diferencia: a partir de ahí el combate ya no es el mismo.</p>'+
 (options.length?'<div class="controls"><label>Otra política<select id="comparison-policy">'+options.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.label)+'</option>').join('')+'</select></label><button id="compare-run">Comparar historial</button></div>':'<p class="muted">Compila las referencias del README para habilitar la comparación.</p>')+
 '<div aria-live="polite">'+(state.comparisons||[]).map(r=>{
  const action=(a,label)=>'<div class="compare-card"><small>'+esc(label)+'</small><p>'+esc(a?(a.cmd.startsWith('switch')?(a.forced?'Relevo obligatorio a ':'Cambio voluntario a '):'Jugada: ')+a.name:'Sin orden')+'</p>'+(a?.matchup?'<small>'+a.matchup.hp+' PS antes de entrar · '+a.matchup.hazard+' por trampas</small>':'')+'</div>';
  const title=r.kind==='decision'?'Primera diferencia · turno '+r.turn:r.kind==='same-so-far'?'Sin diferencias en lo jugado':r.kind==='unavailable'?'La orden grabada dejó de estar disponible':'El estado del combate dejó de coincidir';
  return '<section class="compare"><b>'+esc(title)+'</b><p class="muted">'+r.compared+' fases iguales antes de ese punto · Caso '+esc(r.caseId)+'</p>'+((r.left||r.right)?'<div class="case-grid">'+action(r.left,r.base)+action(r.right,r.other)+'</div>':'<p class="muted">'+esc(r.base)+' · '+esc(r.other)+'</p>')+'</section>';
 }).join('')+'</div>';
 if($('compare-run'))$('compare-run').onclick=()=>request(async()=>{
  state=await api('/compare',{id:state.id,policy:$('comparison-policy').value});comparisonView();
 });
}
function historyView(){
 const scores=['Buena lectura','Dudosa','Error'];
 $('count').innerHTML=chips(scores.map(r=>r+' · '+state.history.filter(t=>t.rating===r).length));
 $('history').innerHTML=state.history.map(entry).reverse().join('')||'<p class="muted">La IA ya ha elegido. Su jugada aparecerá aquí cuando confirmes la tuya.</p>';
 document.querySelectorAll('[data-rating]').forEach(b=>b.onclick=()=>request(async()=>{
  const index=Number(b.dataset.index),rating=state.history[index].rating===b.dataset.rating?'':b.dataset.rating;
  state=await api('/note',{id:state.id,index,rating});
  b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.rating===rating));
  $('count').innerHTML=chips(scores.map(r=>r+' · '+state.history.filter(t=>t.rating===r).length));
 }));
 document.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>request(async()=>{
  const index=Number(b.dataset.review);
  state=await api('/note',{id:state.id,index,review:$('review'+index).value});b.textContent='Guardado ✓';
 }));
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
  const index=Number(b.dataset.edit),note=prompt('Nota de esta decisión',state.history[index].note);
  if(note!==null)request(async()=>{state=await api('/note',{id:state.id,index,note});historyView()});
 });
}
function decisionStudy(){
 if(!study?.cases?.length)return;
 $('study').hidden=!$('setup').hidden?false:true;
 const scenario=$('study-scenario').value;
 const rows=study.cases.filter(x=>x.scenario===scenario),metric=study.summaries[scenario];
 const index=Math.max(0,Math.min(rows.length-1,Number($('study-case').value)||0));
 $('study-case').innerHTML=rows.map((x,i)=>'<option value="'+i+'">'+esc(x.actor+' vs '+x.target+' · turno '+x.turn)+'</option>').join('');
 $('study-case').value=String(index);studySelected=rows[index];
 $('study-summary').textContent=metric.base+' victorias de 1.7.53 y '+metric.other+' de 1.7.50 en '+metric.n+' combates por versión. En '+metric.diverged+' difirió alguna orden. Al sustituir solo la primera orden distinta por la de 1.7.50, el resultado mejoró en '+metric.better+', empeoró en '+metric.worse+' y no cambió en '+metric.same+'. Casos excluidos: '+metric.excluded+'.';
 if(!studySelected){$('study-detail').textContent='No hay expediente para este escenario.';return;}
 const x=studySelected,[endBase,endAlt]=x.status.split(' → '),pre=x.public;
 const branch=(version,order,result,r)=>'<div class="compare-card"><small>'+esc(version)+'</small><p><strong>'+esc(order)+'</strong> · '+esc(result)+'</p><p class="muted">Rival perdió '+r.dmg+' PS del activo inicial. Bajas en esta fase: '+r.ko[0]+' propias, '+r.ko[1]+' rivales.'+(r.boost?' El rival se potenció.':'')+'</p><details><summary>Ver registro resuelto</summary><pre>'+esc(r.events.join('\n'))+'</pre></details></div>';
 $('study-detail').innerHTML='<p><b>'+esc(x.actor+' frente a '+x.target)+'</b> · '+esc(x.family)+' · semilla '+x.seed+' · intercambio '+(x.mirror?'sí':'no')+'</p>'+
  '<p class="muted">Antes de elegir: PS '+esc((pre.hp||[]).join(' / '))+' · velocidades estimadas '+esc((pre.speed||[]).join(' / '))+' · movimientos vistos '+esc((pre.visible||[]).join(', ')||'ninguno')+'.</p>'+
  '<div class="case-grid">'+branch('Orden de 1.7.53',x.base,endBase,x.resolvedBase)+branch('Orden de 1.7.50, seguida por 1.7.53',x.alternative,endAlt,x.resolvedOther)+'</div>'+
  (x.tails?.[0]?'<p class="muted">Otras '+x.tails[0]+' rutas de azar desde el mismo estado: la alternativa mejoró '+x.tails[1]+' y empeoró '+x.tails[2]+'.</p>':'')+'<details><summary>Reproducir en consola</summary><pre>'+esc(x.command)+'</pre></details>';
}
$('study-scenario').onchange=()=>{$('study-case').value='0';decisionStudy();};
$('study-case').onchange=decisionStudy;
$('study-export').onclick=()=>{
 if(!studySelected)return;
 const url=URL.createObjectURL(new Blob([JSON.stringify({study:study.comparison,...studySelected},null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='Reto-decision-'+studySelected.seed+'-'+studySelected.mirror+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
request(async()=>{
 available=await api('/policies');$('policy').innerHTML=available.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.label)+'</option>').join('');
 if(!available.length)throw Error('No hay políticas compiladas. Consulta simulador/README.md.');
 state=await api('/state');if(state){readConfig(state);render()}
 study=await api('/fichas-de-decision').catch(()=>null);decisionStudy();
});
