'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('docs/index.html','utf8');
const code=html.replace(/\r/g,'').split('<script>').pop().split('</script>')[0].split("\n'use strict';\nconst $=")[0];
const cache=new Map();
function boot(){
 const window={};
 vm.runInNewContext(code,{window,crypto:globalThis.crypto,console,TextEncoder,TextDecoder,atob,btoa,structuredClone,URL,setTimeout,clearTimeout,
 localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}});
 return window.retoWeb;
}
try{
 let api=boot();
 let st=api('/start',{seed:631881,remix:true});
 assert.equal(api('/log').remix,true);
 const {make}=require('./web/combate.cjs');
 const normal=make({seed:631881}),random=make({seed:631881,remix:true});
 assert.notDeepEqual(normal.log.teams,random.log.teams);
 assert.equal(JSON.stringify(random.log.teams),JSON.stringify(api('/log').teams));
 const imported=make({seed:631881,team:normal.log.teams[1],remix:true});
 const {Teams}=require('./web/showdown-adapter.cjs');
 const sets=text=>Teams.import(text).map(({name,...set})=>set);
 assert.deepEqual(sets(imported.log.teams[1]),sets(normal.log.teams[1]));
 for(const x of [normal,random,imported])x.close();
 let count=0;
 while(!st.result&&count++<301){
  const cmd=st.choices.find(c=>c.cmd.startsWith('move'))||st.choices[0];
  st=api('/play',{cmd:cmd.cmd,id:st.id,step:st.step,note:'prueba'});
  if(count===1){
   api('/note',{id:st.id,index:0,rating:'Dudosa',review:'revisión'});
   const id=st.id;api=boot();st=api('/state');assert.equal(st.id,id);
   assert.equal(st.history[0].review,'revisión');
  }
 }
 assert(st.result);
 const g=api('/log');
 assert.equal(boot()('/state').result,st.result);
 console.log('OK: Web, randomlocke, reload, review, result',st.step);
}catch(e){console.error(e.message,e.stack.split('\n').filter(l=>l.trim().startsWith('at ')).slice(0,4));process.exitCode=1}
