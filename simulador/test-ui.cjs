'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {JSDOM}=require('../local/real6/node_modules/jsdom');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 let copied='',requests=0;
 const {window:w}=new JSDOM(fs.readFileSync('docs/index.html','utf8'),{
  url:'https://example.invalid/reto/',runScripts:'dangerously',
  beforeParse(w){
   Object.assign(w,{TextEncoder,TextDecoder,structuredClone,fetch(){requests++;throw Error('Network disabled')}});
   w.HTMLElement.prototype.scrollIntoView=()=>{};
   w.navigator.clipboard={writeText:async t=>{copied=t}};
  }
 });
 const $=id=>w.document.getElementById(id);
 await tick();
 $('seed').value='631881';$('remix').checked=true;$('config').requestSubmit();await tick();
 assert(!$('error')?.textContent);
 assert.equal(w.retoWeb('/log').remix,true);
 assert(!$('agree'));
 let n=0;
 while(!$('rematch')&&n++<301){
  const button=w.document.querySelector('[data-pick]:not(:disabled)');
  assert(button,$('error').textContent);button.click();
  if(n===1)$('note').value='Cuidado con el cambio';
  $('commit').click();await tick();
  assert(!$('error').textContent,$('error').textContent);
 }
 assert($('rematch'));
 $('reviewShare').click();await tick();
 assert(!$('agree').checked&&$('prepare').disabled);
 assert(!$('next').querySelector('a'));assert.equal(copied,'');
 assert(JSON.parse($('publicData').value).turns.some(t=>t.note==='Cuidado con el cambio'));
 $('agree').click();$('prepare').click();await tick();
 const link=$('next').querySelector('a');
 assert(link&&link.href.startsWith('https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/new?'));
 assert((copied||new URL(link.href).searchParams.get('body')).includes('Cuidado con el cambio'));
 assert.equal(requests,0);
 $('rematch').click();await tick();assert(!$('agree'));assert($('commit'));
 w.close();console.log('OK: browser interface, remix, finished match, consent, GitHub draft, rematch, zero requests');
})().catch(err=>{console.error(err.message,err.stack.split('\n').slice(-3));process.exitCode=1});
