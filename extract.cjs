const fs=require('fs'),vm=require('vm');
const core=fs.readFileSync('Randomizador-Boundless.html','utf8').split('<script>').at(-1).split('const $=id=>')[0].replace('insist(chars[0]!==0xf100', 'if(chars[0]===0xf100){let bits=0,n=0,value="";for(let c of chars.slice(1)){bits|=c<<n;n+=16;while(n>=9){if((bits&511)===511)return {value};value+=String.fromCharCode(bits&511);bits>>>=9;n-=9}}return {value}}insist(chars[0]!==0xf100');
const h=vm.runInNewContext(core+';({romEditor,word,tradeMessage,bbItemName,DEX})',{Blob,TextDecoder,TextEncoder});
(async()=>{let ed=h.romEditor(await fs.openAsBlob(process.env.BB_ROM||'local/base.nds')), [s,t,i,a,b]=await Promise.all(['scripts','text','items','info','parties'].map(x=>ed.read(x)));
const msg=(j,k)=>{try{return h.tradeMessage(t[j],k).value}catch{return '?'}};
const {Dex}=require('./nativo/showdown-adapter.cjs'),stats=await ed.read('stats'),errors=new Set,teams=[];
for(let j of [...Array.from({length:18},(_,k)=>764+k),824,825,826,1258]){
 let team=[],stride=a[j][0]&2?18:16;
 for(let k=0;k<a[j][3];k++){
 const p=k*stride,w=d=>h.word(b[j],p+d),id=w(4),form=w(6),name=h.DEX[id+2048*form]?.[0]||h.DEX[id][0],species=Dex.species.get(name),level=w(2),data=stats[form&&h.word(stats[id],28)?h.word(stats[id],28)+form-1:id];
 const slot=Math.max(0,(b[j][p+1]>>4)-1),ability=msg(374,data[24+slot]||data[24]),item=stride===18&&w(8)?h.bbItemName(w(8)):'';
 const moves=[0,2,4,6].map(d=>w(stride-8+d)).filter(Boolean).map(m=>msg(403,m));
 for(const [lib,key] of [[Dex.species,name],[Dex.abilities,ability],[Dex.items,item],...moves.map(m=>[Dex.moves,m])])if(key&&!lib.get(key).exists)errors.add(key);
 const iv=Math.floor(b[j][p]*31/255);
 team.push({species:name,level,ability,item,moves,ivs:Object.fromEntries(['hp','atk','def','spa','spd','spe'].map(key=>[key,iv]))});
 }
 teams.push({id:j,name:msg(382,j),team});
}
if(errors.size)throw Error([...errors].join(', '));fs.writeFileSync('local/roster.json',JSON.stringify(teams));
})();
