// Preserve identity independently of the species, randomizer seed and battle
// level. Alternative script branches for an encounter share a save bit.
function staticCaptureEvents(scripts){
  const events=[];
  for(const [member,original,basic,extended] of BB2_FIXED_EVENTS){
    const stages=[...basic.map(at=>[member,at,372]),...extended.map(at=>[member,at,663])];
    // Bank 1273 is the shared Foongus/Amoonguss script for many actors.
    if(!stages.length || member===1080 || member===1273)continue;
    if(member===1068)stages.push([1080,0x217,372]); // Heatran, both map layouts.
    if(member===1208)stages.push([1208,3561,663],[1208,3604,663]); // Kyurem's other branches.
    if(member===1601||member===1603)stages.forEach(stage=>events.push([stage]));
    else events.push(stages);
  }
  events.push([[464,591,372]]); // The shared Solgaleo/Lunala encounter.
  insist(events.length<=192,"El registro reservado para encuentros estáticos está lleno.");
  return events.map(event=>event.map(([member,at,opcode])=>{
    const row=scripts[member],level=word(row,at+4);
    insist(word(row,at)===opcode&&level>=1&&level<=100,"No se reconoce el nivel de un encuentro estático en el guion "+member+".");
    return {row,at,level};
  }));
}

const STATIC_CAPTURE_CODE="026a5378a02b04d2002224a31a601d4b184710b41478023202626006400ea03b5b00e4091b191c4c1b191ca2136010bc704700bf0bb4144903e000bf0bb41349ffe78c4615a0016800230360002901d0ae23d1520bbc60470f4aae23e35a9b1abf2b02d8120998187047094b184700bfb3090d2b01d2074b18470022ea600430f108704711491502b9861602b9861602818c010201dec0de0034000000000000";
const GROTTO_CAPTURE_CODE="38b50d00026a1488224b9847244b9c4215d104002800234b98470500224b9847224b9847224b984208d1280000f02af8142803d21f4a8018174b1860200038bd1e4e1b4b98420cd108b5200000f01af8142802d2184bc01808bd380008bc02bc8e463047124b9f4201d1002070473800903630470c9a104b9a4201d300207047064b184708b50e4b98470e4b98470e4b984708bd0110feca0210feca0310feca2080000075511502f57101024575010206020000ac340000ec030000818c010235790102f5f60002e5f800020f98114b984201d100207047903630470f9a0d4b9a4201d1002070470b4b18470f9b094a93420cd113b50a480068fff7c3ff074b1b18142800d30d9b13bc194000bd099b19407047060200000410fecaec030000a8111a02";
async function staticCaptureEdition(file,report,staticEvents=true,grottos=false){
  const ed=romEditor(file),arm=await ed.code("arm9"),zones=(await ed.read("zones"))[0];
  const regions=extensionRegions(arm);
  if(regions.some(r=>dword(arm,r.start+r.size-4)===STATIC_CAPTURE_MARK))return null;
  for(let p=0;p+48<=zones.length;p+=48){
    insist((word(zones,p+26)&1023)<832,"El mapa usa parte del registro reservado de capturas.");
  }
  const events=staticEvents?staticCaptureEvents(await ed.read("scripts")):[];
  insist(!grottos || events.length<=172,"Los encuentros estáticos ocupan el registro de las grutas.");
  const grottoCode=grottos?bbDexHex(GROTTO_CAPTURE_CODE):new Uint8Array(0);
  const ov=await ed.code("ov36"),code=bbDexHex(STATIC_CAPTURE_CODE);
  const table=dword(arm,0xfb0)-0x2004000,addr=dword(arm,0x773f0),size=code.length+grottoCode.length+4;
  insist(regions[0].address+regions[0].size===addr && addr+size<=0x2240000,"Falta espacio para el registro de encuentros.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));out.set(code,table);out.set(arm.subarray(table),table+size);
  const off=STATIC_CAPTURE_OFF;
  function branch(buffer,at,pc,expected,dest){
    insist(dword(buffer,at)===expected,"La llamada del encuentro estático "+pc.toString(16)+" tiene otro formato.");
    bbDexBranch(buffer,at,pc,dest);
  }
  for(const [pc,signature] of [[0x21ae3b2,0xfaadf7a6],[0x21ae40e,0xfa7ff7a6]]){
    branch(ov,pc-0x217f600,pc,signature,addr+(grottos?code.length:off.read));
  }
  const legacyDispatch=0x9abc0+0x221836c-0x21fd080;
  insist(dword(out,legacyDispatch)===0x021a18d5,"No se reconoce la entrada del combate estático.");
  // The standard constructor initially receives the level in r2. Hook its
  // final call, after r2 has become the initialized BattleSetup pointer.
  branch(ov,0x21a19ec-0x217f600,0x21a19ec,0xfe64f7c6,addr+off.stamp);
  const alternateDispatch=0x9abc0+0x22183b0-0x21fd080;
  insist(dword(out,alternateDispatch)===0x021686b9,"No se reconoce la creación alternativa del combate estático.");
  view.setUint32(alternateDispatch,(addr+off.alternate)|1,true);
  branch(out,0xc367c+0x3e,0x22320be,0xfddff5e6,addr+off.key);
  const wipe=regions.find(r=>r.size===WIPE_SIZE && dword(arm,r.start+r.size-4)===WIPE_TAG);
  insist(wipe,"Falta la regla Nuzlocke de rescate.");
  const rescue=wipe.address+WIPE_AWARD.length/2+WIPE_GET.length/2,expected=new Uint8Array(4);
  bbDexBranch(expected,0,0x22320ca,rescue);
  branch(out,0xc367c+0x4a,0x22320ca,dword(expected,0),addr+off.rescue);
  view.setUint32(table+off.rescueLink,rescue|1,true);
  if(grottos){
    const hud=regions.find(r=>dword(arm,r.start+r.size-4)===CAPTURE_HUD_MARK);
    insist(hud && word(out,hud.start+0x1e8)===0x47b0 && word(out,hud.start+0x206)===0x4788,
      "No se reconoce el indicador de captura de las grutas.");
    const start=table+code.length,grottoAddr=addr+code.length;
    const entries=[[0x1da,0x47b04e7f,0x40],[0x1e4,0x00383690,0x64],[0x204,0x47880020,0x74]];
    entries.forEach(([offset,signature,helper])=>branch(out,hud.start+offset,hud.address+offset,signature,grottoAddr+helper));
    putWord(out,hud.start+0x1e8,0x46c0);
    putWord(out,hud.start+0x202,0x0020); // r0 = GameData.
    out.set(grottoCode,start);
    const wipeRecord=wipe.address+WIPE_AWARD.length/2+1;
    const pointers=[[0x94,addr+1],[0x98,addr+0x9c],[0x9c,wipeRecord],[0x118,wipeRecord]];
    pointers.forEach(([offset,pointer],i)=>{
      const p=start+offset;
      insist(dword(out,p)===0xcafe1001+i,"Falta una referencia de las grutas.");
      view.setUint32(p,pointer,true);
    });
    insist(size===GROTTO_RADAR_SIZE,"Falta parte del registro de las grutas.");
    const radar=await ed.code("ov259");
    patchGrottoRadar(radar.subarray(CAPTURE_RADAR_ADDRESS-0x21998c0),grottoAddr);
  }
  view.setUint32(table+size-4,STATIC_CAPTURE_MARK,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,addr+size,true);
  view.setUint32(out.length-16,addr,true);
  view.setUint32(out.length-12,size,true);
  events.forEach((event,index)=>event.forEach(({row,at,level})=>putWord(row,at+4,0xa000+index*128+level)));
  fitBootHeap(out);
  ed.replaceCode("arm9",out);
  if(staticEvents)report.lines.push(["Capturas estáticas","",events.length+" registros propios","","","No gastan la captura de la zona"]);
  if(grottos)report.lines.push(["Capturas de grutas","","20 registros propios","","","Cada gruta tiene un registro separado"]);
  return ed.result();
}
