'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let state,pick='',busy=false;
const chips=items=>'<div class="chips">'+items.filter(Boolean).map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div>';
function error(e){$('error').hidden=!e;$('error').textContent=e?.message||'';if(e)$('error').scrollIntoView()}
async function api(url,data){
 if(url==='/note'&&$('draft')){
  $('draft').hidden=true;$('agree').checked=false;$('next').textContent='';
 }
 if(window.retoWeb)return window.retoWeb(url,data);
 const r=await fetch(url,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});
 const json=await r.json();if(!r.ok)throw Error(json.error||'No se pudo completar la acción.');return json;
}
async function request(fn){
 if(busy)return;
 busy=true;error();
 try{await fn()}catch(e){error(e)}finally{busy=false}
}
function showConfig(on){
 $('setup').hidden=!on;$('battle').hidden=on;$('restart').hidden=on;$('resume').hidden=!state;
}
$('restart').onclick=()=>showConfig(true);
$('resume').onclick=()=>showConfig(false);
$('config').onsubmit=event=>{
 event.preventDefault();
 if(state&&!state.result&&!confirm('¿Cerrar el combate en curso? El registro se conservará.'))return;
 request(async()=>{
  state=await api('/start',{seed:Number($('seed').value),lead:Number($('lead').value),team:$('team').value,opponent:$('opponent').value,mirror:$('mirror').checked,remix:$('remix').checked});
  render();
 });
};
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
  const [,event,who,arg]=raw.split('|'),side=who.startsWith('p1')?'IA':'Tú';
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
  extra='<details '+(i===state.step-1?'open':'')+'><summary>Evaluación de la IA</summary><small>Velocidad estimada · IA '+a.speed[0]+' / Tú '+a.speed[1]+'. '+(a.read?'Detectó una entrada reciente. ':'')+'Ataques tuyos conocidos · '+esc(a.known.join(', ')||'ninguno')+'</small>';
  if(a.knownTeam)extra+='<p>Equipo observado</p>'+a.knownTeam.map(x=>'<div>'+esc(x.name)+(x.out?' (KO)':'')+' · '+esc([x.ability,...x.moves].filter(Boolean).join(', ')||'Sin movimientos revelados')+'</div>').join('');
  if(a.risk)extra+='<p>'+esc(a.risk)+(a.riskRevealed?' · movimiento revelado':' · estimación por el tipo y el terreno')+'</p>';
  if(a.scores.length&&a.scores[0].score!=null)extra+='<table><tr><th>Movimiento</th><th>Daño est.</th><th>Base</th><th>Final</th></tr>'+a.scores.map(m=>'<tr class="'+(a.name===m.name?'green':'')+'"><td>'+esc(m.name)+'</td><td>'+m.damage+'</td><td>'+m.initial+'</td><td>'+(m.legal?m.score:esc(m.reason||'—'))+'</td></tr>').join('')+'</table>';
  else extra+='<p class="muted">'+(a.forced?'Relevo obligatorio.':'El motor eligió cambiar antes de puntuar los ataques.')+'</p>';
  if(a.matchup){
   const x=a.matchup;
   extra+='<p>Entra con '+x.hp+'/'+x.max+' PS · Vel. '+x.speed+' · Daño estimado de entrada '+x.hazard+'</p>'+
    chips(x.revealed.map(r=>r.name+' ×'+r.multiplier));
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
 $('battle').innerHTML='<div class="grid"><div class="stack"><div class="row"><strong class="big">'+(s.result||'Turno '+s.turn)+'</strong><small>Semilla '+s.seed+(s.remix?' · Randomlocke':'')+' · Tú '+s.own.filter(x=>x.hp).length+'/6 · IA '+s.left+'/6</small></div>'+
 '<div class="two">'+card(p,true)+card(s.foe,false)+'</div>'+chips([...s.field,...s.conditions[0].map(x=>'Tú · '+x),...s.conditions[1].map(x=>'IA · '+x)])+
 (s.result?'<div class="panel"><h2>'+s.result+'</h2><p>Ya puedes revisar todas las puntuaciones del combate.</p><button id="rematch" class="primary">Repetir con los mismos equipos</button></div>':
 '<div class="panel stack"><h3>'+(s.forced?'Elige relevo':'Elige tu acción')+'</h3><div class="two">'+actions.map(action).join('')+'</div><div class="bench">'+bench.map(action).join('')+'</div><div id="preview" class="muted">Selecciona una acción para ver los detalles.</div><label>Predicción o plan del turno<textarea id="note" rows="2" maxlength="2000" placeholder="Espero que cambie porque…"></textarea></label><button class="primary" id="commit" disabled>Confirmar jugada</button></div>')+
 '<details class="panel"><summary>Tu equipo completo</summary>'+s.own.map(x=>'<p><b>'+esc(x.name)+'</b> · '+x.hp+'/'+x.max+' PS · '+esc(x.item)+' · '+esc(x.ability)+'<br><small>'+esc(x.moves.join(' · '))+'</small></p>').join('')+'</details></div>'+
 '<aside class="panel"><div class="row"><h2>Diario</h2><button id="download">Guardar JSON ↓</button></div><label><input id="reveal" type="checkbox" '+(!$('blind').checked?'checked':'')+'> Mostrar puntuaciones tras cada turno</label><p class="muted">Las puntuaciones son valores de decisión, no probabilidades. El JSON contiene ambos equipos.</p><div id="count"></div><div id="history" class="history"></div></aside></div>';
 historyView();
 $('reveal').onchange=()=>{$('blind').checked=!$('reveal').checked;historyView()};
 $('download').onclick=()=>request(async()=>{
  const data=await api('/log'),link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  link.download='Reto-'+s.seed+'-'+s.id.slice(0,8)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 });
 if(s.result){sharing();$('rematch').onclick=()=>request(async()=>{
  const g=await api('/log');state=await api('/start',{seed:g.seed,lead:g.lead,remix:g.remix,team:g.teams[1],opponent:g.teams[0]});render();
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
request(async()=>{state=await api('/state');if(state){$('seed').value=state.seed;$('remix').checked=!!state.remix;render()}});

// Export commands rather than internal scores. A replay includes the actual
// teams, so imported sets and mirrored games are unambiguous.
function publicRecord(g){
 if(!g.result)throw Error('Termina el combate antes de compartirlo.');
 const {version,id,decisionProtocol,seed,mirror,lead,remix,teams,result}=g;
 return {version,id,decisionProtocol,seed,mirror,lead,remix,teams,result,
  turns:g.turns.map(t=>({turn:t.turn,phase:t.phase,player:t.human?.cmd,ai:t.ai?.cmd,
   fallback:t.ai?.fallback||undefined,note:t.note||undefined,rating:t.rating||undefined,review:t.review||undefined}))};
}
function issueDraft(record){
 const title='[Reto '+record.version+'] '+(record.remix?'Randomlocke':'6v6')+' · '+record.result+' · '+record.id.slice(0,8);
 const json=JSON.stringify(record).replaceAll('`','\\u0060').replaceAll('@','\\u0040');
 const body='Partida contra Reto · Semilla '+record.seed+' · '+record.turns.length+' fases\n\n```json\n'+json+'\n```';
 const link='https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/new?title='+encodeURIComponent(title);
 const url=link+'&body='+encodeURIComponent(body);
 return {body,link,short:url.length<=6500?url:null};
}
function sharing(){
 const panel=document.createElement('details');
 panel.className='panel share';
 panel.innerHTML='<summary>Compartir partida en GitHub</summary><p>Opcional. Se publicarán los equipos, jugadas, resultado, predicciones, notas y valoraciones junto a tu usuario de GitHub. Revisa el contenido y retira cualquier dato personal. El registro privado completo sigue disponible en Guardar JSON.</p><button id="reviewShare">Revisar publicación</button><div id="draft" hidden><label>Contenido público<textarea readonly id="publicData"></textarea></label><label><input id="agree" type="checkbox" autocomplete="off"> Acepto publicar esta partida, incluidas mis notas y valoraciones, en un repositorio público.</label><p id="steps"></p><button id="prepare" disabled>Preparar para GitHub</button><p id="next"></p></div>';
 $('rematch').parentElement.appendChild(panel);
 const clear=()=>{$('agree').checked=false;$('prepare').disabled=true;$('next').textContent='';$('draft').hidden=true};
 $('reviewShare').onclick=()=>request(async()=>{
  clear();
  const record=publicRecord(await api('/log'));
  const draft=issueDraft(record);
  $('publicData').value=JSON.stringify(record,null,2);
  $('draft').hidden=false;
  $('steps').textContent=draft.short?'Se abrirá un borrador con los datos en su URL. Revisa y confirma en GitHub.':
   draft.body.length>60000?'Descarga el JSON público, adjúntalo a la incidencia y confirma en GitHub.':'Copia el registro, pégalo en la descripción de la incidencia y confirma en GitHub.';
  $('agree').onchange=()=>{$('prepare').disabled=!$('agree').checked;$('next').textContent=''};
  $('prepare').onclick=async()=>{
   if(!$('agree').checked)return;
   const next=$('next');next.textContent='';
   if(!draft.short&&draft.body.length>60000){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(record)],{type:'application/json'}));
    a.download='reto-'+record.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    next.textContent='Adjunta el JSON descargado. ';
   }else if(!draft.short){
    try{await navigator.clipboard.writeText(draft.body);next.textContent='Registro copiado. Pégalo en la descripción. '}
    catch{$('publicData').value=draft.body;$('publicData').select();next.textContent='Copia el texto seleccionado y pégalo en la descripción. '}
   }
   if(!$('agree').checked)return;
   const a=document.createElement('a');a.textContent='Abrir GitHub y confirmar publicación ↗';
   a.href=draft.short||draft.link;a.target='_blank';a.rel='noopener noreferrer';
   next.append(a);
  };
 });
}
