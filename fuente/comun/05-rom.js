// Backwards LZ used by DS ARM9 executables and overlays. Keep the original loaded
// ROM extent when possible, including any extra bytes in the SDK footer padding.
function bbBlzUnpack(packed){
  const end=packed.length;
  if(end<8)throw Error("Bloque BLZ incompleto.");
  const header=packed[end-5],encoded=packed[end-8]+256*packed[end-7]+65536*packed[end-6];
  const extra=new DataView(packed.buffer,packed.byteOffset+end-4,4).getUint32(0,true);
  if(header<8||encoded<header||encoded>end||extra>0x800000)throw Error("Cabecera BLZ desconocida.");
  const boundary=end-encoded,out=new Uint8Array(end+extra);
  out.set(packed.subarray(0,boundary));
  let read=end-header,write=out.length;
  while(read>boundary){
    const flags=packed[--read];
    for(let bit=128;bit && read>boundary;bit>>=1){
      if(flags&bit){
        if(read-2<boundary)throw Error("Referencia BLZ incompleta.");
        const high=packed[--read],low=packed[--read],length=3+(high>>>4),distance=3+256*(high&15)+low;
        if(write+distance>out.length || write-length<boundary)throw Error("Distancia BLZ inválida.");
        for(let j=0;j<length;j++){--write;out[write]=out[write+distance];}
      }else{
        if(write<=boundary)throw Error("Literal BLZ fuera del archivo.");
        out[--write]=packed[--read];
      }
    }
  }
  if(write!==boundary)throw Error("Tamaño BLZ descomprimido inesperado.");
  return {decoded:out,rawPrefix:boundary};
}
function bbBlzPack(decoded,desiredSize,minRawPrefix=0,capacity=desiredSize){
  // Dynamic programming over (decoded position, tokens used in flag byte).
  // Every permitted match has length 3..18 and distance 3..4098.
  const raw=Uint8Array.from(decoded).reverse(),N=raw.length,limit=N-minRawPrefix;
  const inf=0x3fffffff,cost=new Int32Array((limit+1)*8).fill(inf);
  const prevLen=new Uint8Array(cost.length),distances=new Uint16Array(limit);
  const next=new Int32Array(limit),heads=new Map();cost[0]=0;
  let stop=0,state=0,footer=0,outputSize=desiredSize,best=Infinity,bestEnd=0,bestState=0;
  for(let pos=0;pos<=limit;pos++){
    const here=pos*8;
    let m=0;for(let j=1;j<8;j++)if(cost[here+j]<cost[here+m])m=j;
    const minimum=N-pos+cost[here+m]+8;
    if(minimum<best){best=minimum;bestState=m;bestEnd=pos;}
    if(minimum<=desiredSize){
      stop=pos;state=m;footer=desiredSize-minimum+8;break;
    }
    if(pos===limit)break;
    let longest=0,dist=0;
    const maxLength=Math.min(18,limit-pos);
    if(maxLength>=3){
      const key=raw[pos]*65536+raw[pos+1]*256+raw[pos+2];
      let candidate=heads.get(key)??-1;next[pos]=candidate;heads.set(key,pos);
      while(candidate>=0 && pos-candidate<=4098){
        const delta=pos-candidate;
        if(delta>=3){
          let n=3;while(n<maxLength && raw[pos+n]===raw[candidate+n])n++;
          if(n>longest){longest=n;dist=delta;if(n===maxLength)break;}
        }
        candidate=next[candidate];
      }
    }
    distances[pos]=dist;
    for(let used=0;used<8;used++){
      const c=cost[here+used]+(used===0?1:0),newState=(used+1)&7;
      const literal=here+8+newState;
      if(c+1<cost[literal]){cost[literal]=c+1;prevLen[literal]=1;}
      for(let n=3;n<=longest;n++){
        const dest=here+8*n+newState;
        if(c+2<cost[dest]){cost[dest]=c+2;prevLen[dest]=n;}
      }
    }
  }
  if(!footer){
    outputSize=Math.ceil(best/4)*4;
    if(outputSize>capacity)throw Error("El código editado excede el espacio disponible en la ROM.");
    stop=bestEnd;state=bestState;footer=8+outputSize-best;
  }
  if(footer>255||outputSize>=N)throw Error("No se pudo conservar el formato del ejecutable BLZ.");
  const lengths=[];
  for(let p=stop,m=state;p>0;m=(m+7)&7){
    const n=prevLen[p*8+m];if(!n)throw Error("Secuencia BLZ incompleta.");
    lengths.push(n);p-=n;
  }
  const out=new Uint8Array(outputSize),prefix=N-stop;
  out.set(decoded.subarray(0,prefix));out.fill(255,outputSize-footer,outputSize-8);
  let at=outputSize-footer,pos=0,flagsAt=0,flag=0;
  while(lengths.length){
    if(!flag){flagsAt=--at;out[at]=0;flag=128;}
    const n=lengths.pop();
    if(n===1)out[--at]=raw[pos];
    else{
      out[flagsAt]|=flag;
      const d=distances[pos]-3;
      out[--at]=((n-3)<<4)|(d>>>8);out[--at]=d&255;
    }
    pos+=n;flag>>=1;
    // The DS reads and expands in place, going backwards; no unread source
    // byte may be overwritten by the expanded prefix of the current token.
    if(N-pos<at)throw Error("Solapamiento en la expansión BLZ.");
  }
  if(at!==prefix)throw Error("Tamaño de salida BLZ inconsistente.");
  const trailer=new DataView(out.buffer,outputSize-8,8);
  trailer.setUint32(0,(footer<<24)|(outputSize-prefix),true);
  trailer.setUint32(4,N-outputSize,true);
  return out;
}

// TWL-enhanced cartridge headers give both boundaries in units of 512 KiB.
// melonDS enforces the start of the TWL region on ordinary DS card reads.
function bbHeaderCRC(head){
  let crc=0xffff;
  for(const value of head.subarray(0,0x15e)){
    crc^=value;
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xa001:0);
  }
  return crc;
}
function bbFinishCartHeader(head){
  const view=new DataView(head.buffer,head.byteOffset,head.byteLength);
  const used=view.getUint32(0x80,true);
  const dsEnd=view.getUint16(0x90,true),dsiStart=view.getUint16(0x92,true);
  if(dsEnd!==dsiStart)throw Error("La distribución del cartucho no corresponde a Boundless.");
  const pages=Math.max(dsEnd,Math.ceil(used/0x80000));
  view.setUint16(0x90,pages,true);
  view.setUint16(0x92,pages,true);
  view.setUint16(0x15e,bbHeaderCRC(head),true);
}

function romEditor(file){
  const regions=new Map(),archives=new Map(),codeCache=new Map();
  async function bytes(lo,hi){
    insist(Number.isSafeInteger(lo)&&Number.isSafeInteger(hi)&&lo>=0&&hi>lo&&hi<=file.size,"Intervalo de ROM no válido.");
    for(const [start,data] of regions){
      const end=start+data.length;
      if(start<=lo && hi<=end)return data.subarray(lo-start,hi-start);
      insist(hi<=start || lo>=end,"Dos cambios en la ROM necesitan la misma región con límites incompatibles.");
    }
    const data=new Uint8Array(await file.slice(lo,hi).arrayBuffer());regions.set(lo,data);return data;
  }
  const original=async(lo,hi)=>new Uint8Array(await file.slice(lo,hi).arrayBuffer());
  const ndsHeader=()=>original(0,512);
  async function overlay(id){
    const h=await ndsHeader(),y=dword(h,80),len=dword(h,84),fat=dword(h,72),fatLen=dword(h,76);
    insist(len>0 && len<1048576 && len%32===0 && y+len<=file.size,"Tabla de overlays no válida.");
    const meta=await original(y,y+len);
    for(let p=0;p<len;p+=32){
      if(dword(meta,p)!==id)continue;
      const i=dword(meta,p+24)*8;insist(i+8<=fatLen,"Identificador de overlay no válido.");
      const pair=await original(fat+i,fat+i+8),entryOffset=y+p;
      return {lo:dword(pair,0),hi:dword(pair,4),entryOffset,entry:await bytes(entryOffset,entryOffset+32)};
    }
    throw new Error("No se encuentra el overlay "+id+".");
  }
  async function read(key){
    if(!archives.has(key)){
      let span=ARCHIVES[key];
      if(!span){
        const [n]=NAMED[key],off=0x3648d0+(n-127)*8;
        const pos=await original(off,off+8);
        span=[dword(pos,0),dword(pos,4)];
      }
      const a=await bytes(span[0],span[1]);archives.set(key,narc(a,key).entries);
    }
    return archives.get(key);
  }
  async function code(name){
    if(codeCache.has(name))return codeCache.get(name).decoded;
    let lo,hi;
    if(name==="arm9"){
      const h=await ndsHeader();lo=dword(h,32);hi=lo+dword(h,44);
    }else{
      insist(/^ov\d+$/.test(name),"Ejecutable desconocido.");
      ({lo,hi}=await overlay(Number(name.slice(2))));
    }
    const packed=await bytes(lo,hi),state=bbBlzUnpack(packed);
    codeCache.set(name,{...state,packed});return state.decoded;
  }
  async function relocate(key,address,entries,capacity=Infinity,allowZeroFill=false){
    const n=NAMED[key][0],fatPos=0x3648d0+(n-127)*8,entry=await bytes(fatPos,fatPos+8);
    const old=await bytes(dword(entry,0),dword(entry,4));
    const ft=word(old,12),bt=ft+dword(old,ft+4),names=old.subarray(bt,bt+dword(old,bt+4));
    const fatSize=12+8*entries.length,image=ft+fatSize+names.length;
    const offsets=[0];
    for(const a of entries)offsets.push((offsets[offsets.length-1]+a.length+3)&~3);
    const size=image+8+offsets[entries.length];
    insist(size<=capacity,"El archivo ampliado excede su bloque de destino.");
    const isFree=raw=>raw.every(b=>b===255)||(allowZeroFill&&raw.every(b=>b===0));
    let target;
    if(dword(entry,0)===address){
      // A newer revision can extend an archive inside its reserved slot.
      if(size>old.length){
        const tail=address+old.length;
        insist(isFree(await bytes(tail,address+size)),"El espacio reservado para ampliar el archivo no está libre.");
        regions.delete(tail);
      }
      target=new Uint8Array(size);
      regions.set(address,target);
    }else{
      target=await bytes(address,address+size);
      insist(isFree(target),"El espacio reservado para los Centros Pokémon no está libre.");
      target.fill(0);
    }
    target.set(old.subarray(0,ft+12));target.set(names,ft+fatSize);
    target.set([71,77,73,70],image);
    const view=new DataView(target.buffer,target.byteOffset,target.byteLength);
    view.setUint32(8,size,true);view.setUint32(ft+4,fatSize,true);putWord(target,ft+8,entries.length);
    view.setUint32(image+4,size-image,true);
    entries.forEach((a,i)=>{
      view.setUint32(ft+12+8*i,offsets[i],true);view.setUint32(ft+16+8*i,offsets[i]+a.length,true);
      target.set(a,image+8+offsets[i]);
    });
    const check=narc(target,"archivo ampliado").entries;
    insist(check.length===entries.length && check.every((row,i)=>row.length===entries[i].length && row.every((v,j)=>v===entries[i][j])),"La comprobación del archivo ampliado ha fallado.");
    const fv=new DataView(entry.buffer,entry.byteOffset,8);
    fv.setUint32(0,address,true);fv.setUint32(4,address+size,true);
    archives.set(key,check);
    await updateHeader(address+size);
  }
  // This bank is unused in both official patches, after the breeder's story
  // archive. Check the current cartridge's directory and actual bytes too.
  async function relocateShopStock(entries){
    const h=await ndsHeader(),at=dword(h,72),len=dword(h,76);
    insist(at===0x363a00 && len===5296,"No se reconoce el directorio de archivos de Boundless.");
    const fat=await original(at,at+len),slot=0x2000;
    const occupied=[];
    for(let p=0;p<len;p+=8)occupied.push([dword(fat,p),dword(fat,p+4)]);
    for(const [lo,region] of regions)occupied.push([lo,lo+region.length]);
    for(let pos=0x1d750000;pos+slot<=0x1d780000;pos+=slot){
      if(occupied.some(([lo,hi])=>hi>lo && lo<pos+slot && pos<hi))continue;
      if(!(await original(pos,pos+slot)).every(b=>b===255))continue;
      await relocate("shops",pos,entries,slot);
      return;
    }
    throw new Error("No se ha encontrado un bloque libre para copiar las tiendas de esta ROM.");
  }
  async function checkFreeFiles(start,length){
    const h=await ndsHeader(),at=dword(h,72),n=dword(h,76);
    insist(n===5296,"El directorio de Boundless tiene otro formato.");
    const fat=await original(at,at+n);
    for(let i=0;i<n;i+=8){
      const lo=dword(fat,i),hi=dword(fat,i+4);
      insist(lo===hi||hi<=start||lo>=start+length,"El espacio de los nuevos iniciales contiene otro archivo.");
    }
  }
  async function updateHeader(end,armSource=0,armSize=0){
    const head=await bytes(0,512),hv=new DataView(head.buffer,head.byteOffset,head.byteLength);
    hv.setUint32(0x80,Math.max(dword(head,0x80),(end+511)&~511),true);
    if(armSource){hv.setUint32(0x20,armSource,true);hv.setUint32(0x2c,armSize,true);}
    bbFinishCartHeader(head);
  }
  async function growArm(){
    const state=codeCache.get("arm9"),h=await ndsHeader(),at=0x1dc00000;
    const old=state.packed.length,size=old+8192,from=dword(h,32)+old;
    const dest=await bytes(at,at+size+12);
    insist(dest.every(b=>b===255) && dword(state.decoded,0xfc4)===0x2004000+old,"No se reconoce el área del ejecutable.");
    dest.set(await original(from,from+12),size);
    new DataView(state.decoded.buffer,state.decoded.byteOffset).setUint32(0xfc4,0x2004000+size,true);
    state.packed=dest.subarray(0,size);
    await updateHeader(at+size+12,at,size);
  }
  async function reserveBattleArm(size=0x92ca4){
    const state=codeCache.get("arm9"),header=await ndsHeader(),start=dword(header,32);
    const old=state.packed.length,footerSize=12;
    insist(start===0x1dc00000 && dword(header,44)===old && [0x920a4,0x92ca4,0x934a4,0x93ca4,0x944a4].includes(old) &&
      dword(state.decoded,0xfc4)===0x2004000+old,"La posición del ejecutable de combate difiere de Boundless.");
    if(old>=size)return;
    const end=start+old,tail=await original(end,start+size+footerSize);
    await checkFreeFiles(end,size-old+footerSize);
    insist(tail.subarray(footerSize).every(b=>b===255),"El espacio para la ficha de ataques contiene datos.");
    const reserved=new Uint8Array(size+footerSize);
    reserved.set(state.packed);reserved.set(tail.subarray(0,footerSize),size);
    regions.set(start,reserved);state.packed=reserved.subarray(0,size);
    new DataView(state.decoded.buffer,state.decoded.byteOffset).setUint32(0xfc4,0x2004000+size,true);
    await updateHeader(start+size+footerSize,start,size);
  }
  function result(){
    for(const [name,{decoded,packed,rawPrefix}] of codeCache){
      // The official ARM9 loader requires this prefix. Previously generated ROMs may
      // have a longer uncompressed prefix simply because the old data fit.
      const updated=bbBlzPack(decoded,packed.length,name==="arm9"?Math.min(rawPrefix,0x447a):0);
      const check=bbBlzUnpack(updated).decoded;
      insist(updated.length===packed.length && decoded.length===check.length && decoded.every((v,j)=>v===check[j]),"Ha fallado la verificación del ejecutable "+name+".");
      packed.set(updated);
    }
    const parts=[];let pos=0;
    for(const [start,data] of [...regions].sort(([a],[b])=>a-b)){
      parts.push(file.slice(pos,start),data);pos=start+data.length;
    }
    parts.push(file.slice(pos));const out=new Blob(parts,{type:"application/octet-stream"});
    insist(out.size===file.size,"El tamaño final difiere del original.");return out;
  }
  function replaceCode(name,decoded){codeCache.get(name).decoded=decoded;}
  return {bytes,read,overlay,ndsHeader,code,replaceCode,relocate,relocateShopStock,checkFreeFiles,updateHeader,growArm,reserveBattleArm,result};
}
