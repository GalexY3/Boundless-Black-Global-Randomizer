const PARTY_DEX_MARK=0x31584450; // PDX1
const PARTY_DEX_CODE="f8b504000d001600694b984766482058406c00283fd1306800283cd17068012803d072a08068002835d02e78002e32d0082e30d8013e072e14d0700040194188062928d181800c2777437f197869b969fa6938627962ba6228780130287069a71a2005e0002668695b4b98476ea71b2071004919488014202188554b984704003900544b98470c2777437f197c615348b8610020f861f8bd036c1b2b1dd01a2b19d170b50400e56b052100222800474b98474ea630806f2100222800434b984770800020206420003a4b9847364820587d21016570bd374b184770b50400364b984742a50120a8603049615842a22000324b98470020a86070bd00bf0b6d7d2b0cd110b5040001230b652d4b9847042803d136a35c600121e16010bd284b184710b50400274b984730a35a68944201d10221818110bd00bf10b50400224b98472aa35a68944203d100205860e060042010bd00bf70b525a4214d6468002c03d022a49c600124dc60a84770bd1fa35b68002b02d00123336170471a4b184700bff0b583b00c00089d099e00950196164eb04716a35a68002a04d01a88a24201d15a882a6003b0f0bd8c02000058010000311921029d7f2102edce190255fb1902497e2102d5ba150245bb1502f9cc0102318504021586040265850402e039000089a9030201d20002c9d3000200000000000000000000000000000000060000001000000050004f004b004500440045005800ffffffffffffffffffffffffffffffffffffffffffff50004f004b0045004d004f004e00200049004e0046004f00ffffffffffffffffffffffff";
async function installPartyDex(editor,r){
  const [arm,party,detail]=await Promise.all([
    editor.code("arm9"),editor.code("ov165"),editor.code("ov298")
  ]);
  const code=bbDexHex(PARTY_DEX_CODE),addr=dword(arm,0x773f0),at=dword(arm,0xfb0)-0x2004000,size=code.length+4;
  const [last]=extensionRegions(arm);
  insist(last?.address+last?.size===addr && addr+size<=0x2240000,"Falta espacio para el acceso a la Pokédex.");
  for(const [bin,base,pc,old,entry] of [
    [party,0x2199a00,0x219fb5c,0xfee8f071,0],
    [party,0x2199a00,0x219cee4,0xf85af07b,152],
    [detail,0x219fbc0,0x21a303a,0xf9c5f66a,384]
  ]){
    const p=pc-base;
    insist(dword(bin,p)===old,"No se reconoce la llamada a la Pokédex "+pc.toString(16)+".");
    bbDexBranch(bin,p,pc,addr+entry);
  }
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,at));out.set(code,at);out.set(arm.subarray(at),at+size);
  for(const [p,original,entry] of [[0xb5b8c,0x02217e49,252],[0xb5ba0,0x0215bad5,288],[0xb5ba4,0x0215bb45,312]]){
    insist(dword(out,p)===original,"No se reconoce la tabla de aplicaciones del equipo.");
    view.setUint32(p,(addr+entry)|1,true);
  }
  view.setUint32(at+size-4,PARTY_DEX_MARK,true);
  view.setUint32(0xfb0,0x2004000+at+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,addr+size,true);
  view.setUint32(out.length-16,addr,true);
  view.setUint32(out.length-12,size,true);
  fitBootHeap(out);
  editor.replaceCode("arm9",out);
  r.lines.push(["Pokédex","","Menú del equipo","","Ver en la Pokédex","B vuelve al mismo Pokémon"]);
  return addr;
}

const INDIVIDUAL_MOVES_MARK=0x31564f4d; // MOV1
const INDIVIDUAL_MOVES_CODE="330004e0019b02e02b0000e03300f0b581b0140015001f68214eb047214e774000d1214f0026688864282fd81a2e2dd200f02ef86888002825d028881ca10a88002a03d090421ed00231f8e73806000e002e01d11f21084040001449085a2100a9420fd20a88904201d00431f8e70f4900228b5a984201d00232fae70232d005000ee9e7288004350136cce701b0f0bd78034740780c474078014740704700bf610202020115c0deb979379e0215c0de";
async function installIndividualMoves(editor,options,r){
  const [arm,party,field,moves,evolutions]=await Promise.all([
    editor.code("arm9"),editor.code("ov12"),editor.code("ov36"),editor.read("moves"),editor.read("evolutions")
  ]);
  const keep=new Set([547,548,620,AURA_WHEEL]); // Form changes and evolution moves.
  for(const row of evolutions)for(let p=0;p+6<=row.length;p+=6)if(word(row,p)===21)keep.add(word(row,p+2));
  keep.delete(0);
  const excluded=new Set([117,165,166,214,255,256,353,464,621]);
  const observed=new Set();
  for(const row of moves)for(const {move} of learnset(row)||[])observed.add(move);
  const eligible=[...observed].filter(id=>MOVES[id]?.[5]>0 && !excluded.has(id) && !keep.has(id) && !OHKO_REPLACEMENTS.has(id));
  const rng=generator(options.seed,"movimientos-por-ejemplar");
  const opener=id=>MOVES[id][2]>0 && MOVES[id][3]>=35 && MOVES[id][3]<=70 && MOVES[id][4]>=85;
  const first=shuffle(eligible.filter(opener),rng).slice(0,32),firstSet=new Set(first);
  const pool=first.concat(shuffle(eligible.filter(id=>!firstSet.has(id)),rng).slice(0,224));
  insist(first.length===32 && pool.length===256,"Faltan movimientos compatibles para el sorteo por ejemplar.");
  const code=bbDexHex(INDIVIDUAL_MOVES_CODE),addr=dword(arm,0x773f0),at=dword(arm,0xfb0)-0x2004000;
  const movesAt=(code.length+2*(keep.size+1)+3)&~3,size=movesAt+512+4;
  const [last]=extensionRegions(arm);
  insist(last?.address+last?.size===addr && addr+size<=0x2240000,"Falta espacio para el sorteo por ejemplar.");
  for(const [bin,base,pc,old,entry] of [
    [arm,0x2004000,0x201d01c,0xf920f003,0], // Initial moves.
    [arm,0x2004000,0x201d3b2,0xff55f002,4], // Level-up.
    [party,0x21503c0,0x2169d2e,0xfa97f6b6,8], // Move Reminder.
    [field,0x217f600,0x21bd6c4,0xfdccf662,12] // Day Care withdrawal.
  ]){
    const p=pc-base;
    insist(dword(bin,p)===old,"No se reconoce el lector de movimientos "+pc.toString(16)+".");
    bbDexBranch(bin,p,pc,addr+entry);
  }
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,at));out.set(code,at);out.set(arm.subarray(at),at+size);
  insist(dword(code,code.length-12)===0xdec01501 && dword(code,code.length-4)===0xdec01502,
    "El lector de movimientos por ejemplar está incompleto.");
  view.setUint32(at+code.length-12,rng(0x100000000),true);
  view.setUint32(at+code.length-4,addr+movesAt,true);
  [...keep].forEach((id,i)=>putWord(out,at+code.length+2*i,id));
  pool.forEach((id,i)=>putWord(out,at+movesAt+2*i,id));
  view.setUint32(at+size-4,INDIVIDUAL_MOVES_MARK,true);
  view.setUint32(0xfb0,0x2004000+at+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,addr+size,true);
  view.setUint32(out.length-16,addr,true);
  view.setUint32(out.length-12,size,true);
  fitBootHeap(out);
  editor.replaceCode("arm9",out);
  r.lines.push(["Movimientos por ejemplar","","Aprendizaje por nivel","","Semilla y PID","Movimientos iniciales, subidas de nivel, Recordador y guardería"]);
}

function disableEVItems(items,r){
  let changed=0;
  for(let id=1;id<items.length;id++){
    const a=items[id];if(a.length!==36)continue;
    let edited=false;
    // Zero only the EV bonus parameter, preserving the held item effect and its
    // other battle behavior. The global EV handler also clamps hard-coded gains.
    if(a[2]>=117 && a[2]<=122 && a[3]){a[3]=0;edited=true;}
    if(a[12]===1){
      for(let stat=0;stat<6;stat++){
        const idx=stat===5?22:21,mask=stat===5?1:1<<(stat+3),v=a[23+stat];
        if((a[idx]&mask) && v>0 && v<128){a[idx]&=~mask;a[23+stat]=0;edited=true;}
      }
    }
    if(edited){changed++;r.lines.push(["Sin EV",id,"Objeto","Otorgaba EV","Desactivado",""]);}}
  r.evItems=changed;
}
