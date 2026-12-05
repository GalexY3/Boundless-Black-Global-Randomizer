 // DYM1
const DYNAMIC_FIELD_COMMAND=0x91;
const DYNAMIC_FIELD_FLAGS=0x1aec1,DYNAMIC_FIELD_HANDLER=0x1b3bc;
const DYNAMIC_FIELD_CODE="f0b581b004000d00104b98470600200029000f4b98470f4d6988884212d22b880435590069188000091808884a889a4200d2013b5843000c904200d301304000285a3080002001b0f0bdc046e948150211491502decafade";

function dynamicFieldCandidate(record,info){
  const id=word(record.a,record.at),item=info[id];
  return bbOrdinary(id,item) && !item.reusable && !bbMegaStone(id) &&
    !excludedRandomItem(id) && !isFixedLegendGift(record,id);
}
async function dynamicFieldEdition(file,baseFile,options,report){
  const ed=romEditor(file),base=romEditor(baseFile);
  const [scripts,original,items,field,arm]=await Promise.all([
    ed.read("scripts"),base.read("scripts"),ed.read("items"),ed.code("ov12"),ed.code("arm9")
  ]);
  const info=items.map((_,id)=>bbItemInfo(items,id));
  const pool=ordinaryRewardPool(info,options),poolSlots=new Map(pool.map((id,i)=>[id,i]));
  insist(pool.length>1,"No quedan objetos para el sorteo al recoger.");

  // Match by script position during generation, then seed by map and placed
  // entity. The generated ROM keeps its catalog and numeric tokens unchanged.
  const identities=new Map();
  await pickupLocations(base,original,identities);
  const originals=new Map(bbPickupRecords(original).map(record=>[record.member+"/"+record.at,record]));
  const sources=[];
  for(const record of bbPickupRecords(scripts)){
    const {a,at,member}=record;
    if(member!==1240 && member!==1241)continue;
    const key=member+"/"+at,locations=identities.get(key),before=originals.get(key);
    if(locations?.length!==1 || !before || !dynamicFieldCandidate(before,info) ||
      !dynamicFieldCandidate(record,info))continue;
    const old=word(before.a,before.at),identity=locations[0];
    const draw=generator(options.seed,"recogida-dinamica-v1/"+identity)(65536);
    sources.push({a,at,draw,exclude:poolSlots.get(old)??0xffff,key,identity,old});
  }
  insist(sources.length && sources.length<0x4000,"No se reconocen las recogidas para el sorteo dinámico.");

  const overlayMeta=await ed.overlay(12);
  insist(dword(overlayMeta.entry,4)===0x021503c0 && field[DYNAMIC_FIELD_FLAGS]===0 &&
    dword(field,DYNAMIC_FIELD_HANDLER)===0,"El comando para objetos dinámicos ya está ocupado.");
  const code=bbDexHex(DYNAMIC_FIELD_CODE),catalog=code.length;
  const itemTable=catalog+4,sourceTable=itemTable+2*pool.length;
  const size=(sourceTable+4*sources.length+7)&~3;
  const table=dword(arm,0xfb0)-0x2004000,address=dword(arm,0x773f0);
  const regions=extensionRegions(arm);
  insist(regions.length && regions[0].address+regions[0].size===address && address+size<=0x2240000,
    "No hay espacio para el catálogo de objetos dinámicos.");
  insist(dword(code,code.length-4)===0xdefacade,"No se reconoce la referencia al catálogo dinámico.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));
  out.set(code,table);
  out.set(arm.subarray(table),table+size);
  view.setUint32(table+code.length-4,address+catalog,true);
  putWord(out,table+catalog,pool.length);
  putWord(out,table+catalog+2,sources.length);
  pool.forEach((id,i)=>putWord(out,table+itemTable+2*i,id));
  sources.forEach(({a,at,draw,exclude,key,identity,old},slot)=>{
    putWord(out,table+sourceTable+4*slot,draw);
    putWord(out,table+sourceTable+4*slot+2,exclude);
    putWord(a,at-4,DYNAMIC_FIELD_COMMAND);
    putWord(a,at,slot);
    const line=report.dynamicFieldLog?.get(key);
    if(line)line[4]="Al recoger";
    report.lines.push(["Objeto dinámico",identity,"Recogida",bbItemName(old),"Al recoger",word(a,at+6)]);
  });
  report.dynamicFieldItems=sources.length;
  view.setUint32(table+size-4,DYNAMIC_FIELD_MARK,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,address+size,true);
  view.setUint32(out.length-16,address,true);
  view.setUint32(out.length-12,size,true);
  field[DYNAMIC_FIELD_FLAGS]=7;
  new DataView(field.buffer,field.byteOffset,field.byteLength).setUint32(DYNAMIC_FIELD_HANDLER,address|1,true);
  fitBootHeap(out);
  ed.replaceCode("arm9",out);
  await ed.reserveBattleArm(0x944a4);
  return ed.result();
}
