'use strict';
const {make}=require('./web/combate.cjs');
let game;
const key='reto.inProgress.v1';
function save(){
 try{localStorage.setItem(key,JSON.stringify(game.log))}
 catch{document.getElementById('storage').textContent='Sin almacenamiento local. Descarga el JSON antes de cerrar.'}
}
function restore(){
 let prev;
 try{prev=JSON.parse(localStorage.getItem(key))}catch{return}
 if(!prev)return;
 const next=make({seed:prev.seed,lead:prev.lead,mirror:prev.mirror,remix:prev.remix,opponent:prev.teams[0],team:prev.teams[1]});
 if(next.log.version!==prev.version){next.close();return}
 for(const [i,t] of prev.turns.entries()){
  if(t.human)next.play(t.human.cmd,t.note,i);
  const rec=next.log.turns[i];
  if(!rec||rec.ai?.cmd!==t.ai?.cmd)throw Error('No se pudo restaurar la partida anterior.');
  for(const k of ['review','rating','note'])rec[k]=t[k];
 }
 next.log.id=prev.id;next.log.date=prev.date;game=next;
}
window.retoWeb=(url,x)=>{
 if(url==='/state'){
  if(!game)restore();
  return game?.view()||null;
 }
 if(url==='/log')return game.log;
 if(url==='/start'){
  const next=make(x);game?.close();game=next;
 }else if(!game||x.id!==game.log.id)throw Error('La partida ha cambiado.');
 else if(url==='/play')game.play(x.cmd,x.note,x.step);
 else if(url==='/note'){
  const t=game.log.turns[x.index];
  for(const k of ['note','review','rating'])if(x[k]!==undefined)t[k]=String(x[k]).slice(0,2000);
 }else throw Error('Acción desconocida.');
 save();return game.view();
};
