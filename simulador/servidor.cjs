'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {make,compare,policies}=require('./combate.cjs');
const dir=process.env.RETO_TEST_LOGS||path.join(__dirname,'../local/partidas');
fs.mkdirSync(dir,{recursive:true});
let game;
const store=()=>{
 const file=path.join(dir,game.log.id+'.json');
 fs.writeFileSync(file+'.tmp',JSON.stringify(game.log,null,2));
 fs.renameSync(file+'.tmp',file);
};
const server=http.createServer(async(req,res)=>{
 const send=(status,data,type='application/json')=>{
  res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
   'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; base-uri 'none'"});
  res.end(type==='application/json'?JSON.stringify(data):data);
 };
 try{
  const host='127.0.0.1:'+server.address().port;
  if(req.headers.host!==host||req.headers.origin&&req.headers.origin!=='http://'+host)return send(403,{});
  const route=req.url;
  if(req.method==='GET'){
   if(route==='/policies')return send(200,policies());
   if(route==='/fichas-de-decision'){
    const file=path.join(__dirname,'bifurcaciones.json');
    return send(200,fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null);
   }
   if(route==='/state')return send(200,game?.view()||null);
   if(route==='/log'&&game)return send(200,game.log);
   const mime=new Map([['/','text/html'],['/app.js','application/javascript']]).get(route);
   if(mime)return send(200,fs.readFileSync(path.join(__dirname,route==='/'?'index.html':'app.js')),mime);
  }
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return send(404,{});
  let raw='';req.setEncoding('utf8');
  for await(const part of req){raw+=part;if(raw.length>50000)return send(413,{error:'Texto demasiado largo.'});}
  const x=JSON.parse(raw);
  if(route==='/start'){
   const next=make(x);game?.close();game=next;
  }else if(!game||game.log.id!==x.id)return send(409,{error:'La partida ha cambiado. Recarga la página.'});
  else if(route==='/play')game.play(x.cmd,x.note,x.step);
  else if(route==='/rematch'){
   const old=game.log,next=make({seed:old.seed,lead:old.lead,mirror:old.mirror,scenario:old.scenario,policy:x.policy||old.policy},undefined,old.teamData);
   game.close();game=next;
  }
  else if(route==='/compare'){
   const result=compare(game.log,x.policy);
   game.log.comparisons=[...game.log.comparisons.filter(r=>r.otherHash!==result.otherHash),result].slice(-6);
  }
  else if(route==='/note'&&Number.isInteger(x.index)&&game.log.turns[x.index])
  {
   const t=game.log.turns[x.index];
   if(x.note!==undefined)t.note=String(x.note).slice(0,2000);
   if(x.rating!==undefined)t.rating=['Buena lectura','Error','Dudosa'].includes(x.rating)?x.rating:'';
   if(x.review!==undefined)t.review=String(x.review).slice(0,2000);
  }
  else return send(404,{});
  store();send(200,game.view());
 }catch(e){send(400,{error:e.message});}
});
server.listen(Number(process.env.RETO_PORT||17357),'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port;
 console.log('Reto · Laboratorio 6 vs 6   '+url+'\nRegistros privados en '+dir+'\nCierra esta ventana para detener el servidor.');
 if(process.argv.includes('--open')&&process.platform==='win32')
  require('node:child_process').spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true});
});
