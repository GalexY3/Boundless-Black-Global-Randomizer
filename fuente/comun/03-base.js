"use strict";
const ENGINE = "1.7.10";
const ARCHIVES = {
  wild:[0xed7ae00,0xed8ca5c,219], info:[0x6806600,0x680f150,1272],
  parties:[0xe2cb800,0xe2ddf48,1325], stats:[0xe2ed000,0xe30d400,1547],
  moves:[0xa8b2800,0xa8cb5d4,1547], battleGraphics:[0x5f06c00,0x6515854,593]
};
const NAMED={zones:[12,1],entities:[126,null],evolutions:[19,1547],items:[24,1179],scripts:[56,1819],trades:[163,35],story:[3,941],shops:[282,103],shopCounts:[283,1],text:[2,496],starterGraphics:[202,42],actorModels:[47,1]};
const METHODS = ["Hierba","Hierba oscura","Hierba agitada","Surf","Sombras en el agua","Pesca","Pesca en sombras"];
const SLOTS = [12,12,12,5,5,5,5];
const BASE_IDS = Object.keys(DEX).map(Number).filter(id=>id<2048);
const word = (a,p)=>a[p]+a[p+1]*256;
const dword = (a,p)=>word(a,p)+word(a,p+2)*65536;
function putWord(a,p,n){ a[p]=n&255; a[p+1]=n>>>8; }
function insist(test,msg){ if(!test) throw new Error(msg); }
function range(n){return Array.from({length:n},(_,i)=>i);}
function clamp(n){return Math.max(1,Math.min(100,n));}
function mon(id){return DEX[id] || DEX[id&2047];}
function label(id){return DEX[id]?.[0] || (DEX[id&2047]?.[0] || "#"+(id&2047))+" (forma "+(id>>>11)+")";}
function generator(seed,domain){
  let h=2166136261;
  for(const byte of new TextEncoder().encode("BB2/1.2/"+domain+"/"+seed)){h=Math.imul(h^byte,16777619);}
  return n=>{
    h=(h+0x6D2B79F5)>>>0;
    let v=Math.imul(h^(h>>>15),h|1);
    v^=v+Math.imul(v^(v>>>7),v|61);
    return Math.floor(((v^(v>>>14))>>>0)/4294967296*n);
  };
}
function shuffle(values,rng){
  for(let i=values.length-1;i>0;i--){const j=rng(i+1);[values[i],values[j]]=[values[j],values[i]];}
  return values;
}
function adler(bytes){
  let a=1,b=0;
  for(let p=0;p<bytes.length;){
    const end=Math.min(p+5552,bytes.length);
    while(p<end){a+=bytes[p++];b+=a;}
    a%=65521;b%=65521;
  }
  return b*65536+a;
}
async function verify(file,progress){
  let matches=[["1.0",WINDOWS],["1.0.1",WINDOWS101]];
  const size=WINDOWS.reduce((n,[s])=>n+s,0);
  insist(file.size===size,"Se esperaba una ROM .nds de Boundless Black 2 de 512 MiB. Extrae el archivo si está comprimido.");
  let p=0;
  for(const [i,[length]] of WINDOWS.entries()){
    const bytes=new Uint8Array(await file.slice(p,p+length).arrayBuffer()),sum=adler(bytes);
    matches=matches.filter(([,blocks])=>blocks[i][0]===bytes.length && blocks[i][1]===sum);
    insist(matches.length,"Esta ROM no coincide con los parches oficiales 1.0 ni 1.0.1 (bloque "+(i+1)+"). Selecciona la copia recién parcheada.");
    p+=length;progress(Math.round(100*p/size));
  }
  return matches[0][0];
}
function narc(bytes,key){
  const tag=p=>String.fromCharCode(...bytes.subarray(p,p+4));
  const error="Estructura NARC inesperada en "+key+".";
  insist(tag(0)==="NARC" && dword(bytes,8)===bytes.length && word(bytes,14)===3,error);
  const parts={};
  let p=word(bytes,12);
  for(let i=0;i<3;i++){
    insist(p+8<=bytes.length,error);const name=tag(p),length=dword(bytes,p+4);
    insist(length>=8 && p+length<=bytes.length && !parts[name],error);
    parts[name]=[p,p+length];p+=length;
  }
  insist(p===bytes.length && parts.BTAF && parts.GMIF && parts.BTNF,error);
  const [ft,ftEnd]=parts.BTAF,[gm,gmEnd]=parts.GMIF,count=word(bytes,ft+8);
  const expected=ARCHIVES[key]?.[2] ?? NAMED[key]?.[1];
  insist(count>0 && (expected==null || count===expected || ((key==="story"||key==="text")&&count===expected+1) || (key==="story"&&[expected+2,expected+3].includes(count)) || (key==="text"&&[500,503].includes(count))) && ft+12+count*8<=ftEnd,error);
  const entries=[];let last=0;
  for(let i=0;i<count;i++){
    const pos=ft+12+8*i,lo=dword(bytes,pos),hi=dword(bytes,pos+4);
    insist(lo>=last && hi>=lo && gm+8+hi<=gmEnd,error);
    entries.push(bytes.subarray(gm+8+lo,gm+8+hi));last=hi;
  }
  return {bytes,entries};
}
function wildSlots(entries){
  const result=[];
  entries.forEach((a,zone)=>{
    insist([0,232,928].includes(a.length),"Longitud de tabla de encuentros desconocida en la zona "+zone+".");
    for(let start=0;start<a.length;start+=232){
      let p=start+8;
      SLOTS.forEach((count,method)=>{
        if(a[start+method]){
          for(let i=0;i<count;i++){
            const at=p+i*4,id=word(a,at),lo=a[at+2],hi=a[at+3];
            // Unused slots and special records are never replacement candidates.
            if(mon(id) && lo>=1 && hi>=lo && hi<=100) result.push({a,at,id,zone,season:start/232,method,lo,hi});
          }
        }
        p+=count*4;
      });
    }
  });
  return result;
}
function pickSpecies(pool,balance,rng){
  const cache=new Map();
  return id=>{
    if(!cache.has(id)){
      const old=mon(id);
      const possible=pool.filter(i=>i!==id);
      insist(possible.length>0,"La selección de especies es demasiado pequeña.");
      let choices=possible;
      if(balance!=="any"){
        if(balance==="type"){
          const matching=choices.filter(i=>mon(i)[2].some(t=>old[2].includes(t)));
          if(matching.length) choices=matching;
        }
        const dist=i=>Math.abs(mon(i)[1]-old[1]);
        const min=choices.reduce((n,i)=>Math.min(n,dist(i)),Infinity);
        const tolerance=Math.max(35,Math.round(old[1]*0.12),min);
        choices=choices.filter(i=>dist(i)<=tolerance);
      }
      cache.set(id,choices);
    }
    const choices=cache.get(id);
    return choices[rng(choices.length)];
  };
}
