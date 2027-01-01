'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve('local/real6'),read=f=>fs.readFileSync(f,'utf8');
const esbuild=require(path.join(root,'node_modules/esbuild'));
// Strip custom sections (including DWARF source paths) from the public build.
function publicWasm(file){
 const bytes=fs.readFileSync(file),keep=[bytes.subarray(0,8)];
 for(let i=8;i<bytes.length;){
  const start=i,kind=bytes[i++];
  let size=0,shift=0,b;
  do{b=bytes[i++];size|=(b&127)<<shift;shift+=7}while(b&128);
  i+=size;
  if(kind)keep.push(bytes.subarray(start,i));
 }
 const result=Buffer.concat(keep);
 if(!WebAssembly.validate(result))throw Error('Invalid web engine');
 return result;
}
async function main(){
 const result=await esbuild.build({
  entryPoints:['simulador/web.cjs'],nodePaths:[path.join(root,'node_modules')],
  bundle:true,platform:'browser',format:'iife',minify:true,write:false,legalComments:'inline',
  define:{'process.env.TRACE':'false','process.env.NODE_ENV':'"production"'},
  loader:{'.wasm':'binary'},
  plugins:[{name:'browser',setup(build){
   build.onLoad({filter:/challenge\.wasm$/},args=>({loader:'binary',contents:publicWasm(args.path)}));
   build.onLoad({filter:/showdown-adapter\.cjs$/},args=>{
    const code=read(args.path);
    return {contents:`const root='', {Battle,Dex,Teams}=require('@pkmn/sim'),{TeamGenerators}=require('@pkmn/randoms');
      function assert(ok){if(!ok)throw Error('Error al comprobar el motor')}
      assert.equal=(a,b)=>assert(a===b);
      const bytes=require('../../local/real6/challenge.wasm');
      `+code.slice(code.indexOf('// Each match')).replace('fs.readFileSync(path.join(root,wasm))','bytes')};
   });
   build.onResolve({filter:/^node:crypto$/},()=>({path:'crypto',namespace:'web'}));
   build.onLoad({filter:/.*/,namespace:'web'},()=>({contents:'exports.randomUUID=()=>crypto.randomUUID()'}));
  }}]
 });
 const js=result.outputFiles[0].text+';\n'+read('simulador/web/app.js');
 const licenses=['@pkmn/sim','@pkmn/streams','ts-chacha20'].map(name=>read(path.join(root,'node_modules',name,'LICENSE'))).join('\n');
 const html=read('simulador/web/index.html').replace('Local ·','Web ·').replace(/<footer>.*<\/footer>/,
 '<footer id="storage">La última partida se guarda en este navegador. Solo se publica si tú lo decides. · <a href="https://github.com/GalexY3/Boundless-Black-Global-Randomizer">GitHub</a></footer>')
 .replace('<script src="/app.js"></script>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>');
 fs.mkdirSync('docs',{recursive:true});
 fs.writeFileSync('docs/index.html',html.replace('</footer>',()=>'<details><summary>Licencias de Showdown y dependencias</summary><pre style="white-space:pre-wrap">'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></details></footer>'));
 for(const f of ['Randomizador-Boundless.html','actualizar.html'])fs.copyFileSync(f,'docs/'+f);
 fs.writeFileSync('docs/.nojekyll','');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
