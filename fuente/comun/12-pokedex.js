const BB_DEX_FORM_ROWS=[201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,201,697,698,699,685,686,687,412,412,688,689,421,422,423,692,693,694,695,696,691,690,1359,1360,1361,1362,1363,1364,1365,1366,1367,1368,1369,1370,1371,1372,1373,1374,1382,1385,585,585,585,586,586,586,706,707,708,703,704,705,702,649,649,649,649,1232,1233,1234,1235,1236,1237,1238,1239,1240,1241,1242,1243,1244,1245,1246,1247,1249,1252,1253,1255,1256,1257,1258,1259,1260,1262,1263,1264,1268,1269,1270,1271,1272,1273,1274,1276,1277,1278,1282,1283,1284,1285,1286,1289,1291,1292,1293,1299,1300,1301,1306,1309,1310,1312,1315,1316,1323,1324,1355,1356,1375,1377,1381,1383,1384,1386,1389,1391,1392,1395,1397,1399,1401,1402,1403,1404,1405,1406,1407,1408,1409,1411,1412,1413,1414,1415,1416,1417,1422,1430,1439,1443,1444,1445,1446,1447,1448,1449,1450,1451,1452,1453,1454,1455,1456,1457,1458,1459,1460,1461,1462,1463,1464,1473,1474,1475,1476,1477,1478,1479,1480,1481,1482,1483,1484,1485,1489,1490,1497,1498,1499,1503,1504,1505,1506,1507,1508,1509,1510,1511,1512,1513,1514,1515,1516,1517,1518,1519,1520,1526,1527,1528,1531,1533,1536,1537,1538,1539,1540,1541,1542,1544];
// The regional dex's list builder subtracts one for unseen Victini. Select the
// national list when all five regional caught/seen bitsets are empty instead.
const BB_DEX_MODE_CODE="41680905890f1bd170b508300da2152310ca0500296854352e68314354352e68314354352e68314354352e683143214204d10430013bebd1012070bd002070bd08007047";
// The native message loader receives (mode, archive, bank, heap). Keep bank 442
// when Select is held. Otherwise the caught-entry screen reads the parallel bank.
const BB_DEX_MESSAGE_CODE="022908d1054ca24205d1054c248804252c4200d0034a01921d007047ba01000030010004f0010000";
function bbDexHex(s){return Uint8Array.from(s.match(/../g),x=>parseInt(x,16));}
function bbDexBranch(bytes,at,pc,target){
  const delta=target-pc-4;
  insist(!(delta&1) && Math.abs(delta)<0x400000,"El salto de la Pokédex excede el alcance del procesador.");
  putWord(bytes,at,0xf000|((delta>>12)&0x7ff));putWord(bytes,at+2,0xf800|((delta>>1)&0x7ff));
}
function dexRuntime(arm,regional,abilities){
  const base=0x2004000,table=dword(arm,0xfb0)-base,arena=dword(arm,0x773f0);
  const oldCount=(arm.length-table)/16;
  const mode=bbDexHex(BB_DEX_MODE_CODE),msgAt=mode.length+84,msg=bbDexHex(BB_DEX_MESSAGE_CODE);
  const codeSize=(msgAt+msg.length+31)&~31;
  // A seed made with the ability panel switched off already has the empty-list
  // guard. Reuse its checked descriptor and enable the reserved message hook.
  if(word(arm,0x91f8)===0xb500){
    const last=arm.length-16,start=dword(arm,last);
    insist((oldCount===7||oldCount===8) && dword(arm,last+4)===codeSize && arena===start+codeSize &&
      mode.every((b,i)=>arm[table-codeSize+i]===b) && msg.every((b,i)=>arm[table-codeSize+msgAt+i]===b) &&
      dword(arm,0x44762)===0x1c1d9201,"La versión instalada de la Pokédex no coincide.");
    if(abilities)bbDexBranch(arm,0x44762,base+0x44762,start+msgAt);
    return arm;
  }
  insist((oldCount===6||oldCount===7) && table>=0xc367c && dword(arm,0xfb4)===base+arm.length &&
    (oldCount===6?arena===0x2232080:(dword(arm,arm.length-16)===0x2232080 && arena===0x2232080+dword(arm,arm.length-12))) &&
    regional.length===2172 && word(regional,432)===999 && word(regional,990)===1 &&
    dword(arm,0x91f8)===0x05006840 && dword(arm,0x91fc)===0x47700f80 &&
    dword(arm,0x44762)===0x1c1d9201,"No se reconoce el código de la Pokédex de esta ROM.");
  const mask=new Uint8Array(84);
  for(let species=1;species<=1085;species++){
    if(word(regional,2*species)===999)continue;
    insist(species<=649,"Esta Pokédex regional tiene un formato diferente.");
    mask[(species-1)>>>3]|=1<<((species-1)&7);
  }
  const ext=new Uint8Array(arm.length+codeSize+16);
  ext.set(arm.subarray(0,table));ext.set(mode,table);ext.set(mask,table+mode.length);
  ext.set(msg,table+msgAt);
  ext.set(arm.subarray(table),table+codeSize);
  const v=new DataView(ext.buffer),end=ext.length-16;
  v.setUint32(0x773f0,arena+codeSize,true);v.setUint32(0xfb0,base+table+codeSize,true);
  v.setUint32(0xfb4,base+ext.length,true);v.setUint32(end,arena,true);v.setUint32(end+4,codeSize,true);
  putWord(ext,0x91f8,0xb500);bbDexBranch(ext,0x91fa,base+0x91fa,arena);putWord(ext,0x91fe,0xbd00);
  if(abilities)bbDexBranch(ext,0x44762,base+0x44762,arena+msgAt);
  return ext;
}
function dexAbilityBank(stats,texts){
  const formRows=BB_DEX_FORM_ROWS,original=texts[442],count=word(original,2);
  insist(texts.length===496 && count===1271 && formRows.length===244,"El banco de fichas de la Pokédex no coincide con Boundless.");
  const lines=Array(count).fill("");
  function fill(i,record){
    const row=stats[record];
    insist(personalRecord(row),"No se reconoce la ficha de habilidades "+record+".");
    const [a,b,h]=personalAbilities(row),name=id=>PERSONAL_ABILITY_NAMES[id]||("Hab. "+id);
    const normal=[a,b].filter((id,n,all)=>id && all.indexOf(id)===n);
    lines[i]=normal.map((id,n)=>(normal.length>1?"Hab. "+(n+1):"Hab.")+"  "+name(id))
      .concat(["Oculta  "+(h?name(h):"Ninguna")]).join("\n");
  }
  for(const species of BASE_IDS)fill(species<=649?species:species+23,species);
  formRows.forEach((row,j)=>fill(j<82?651+j:1109+j-82,row));
  return bbMessageBank(lines);
}
async function installDex(editor,abilities,r){
  const stats=await editor.read("stats"),arm=await editor.code("arm9");
  editor.replaceCode("arm9",dexRuntime(arm,stats[709],abilities));
  if(abilities){
    const text=await editor.read("text");
    text.push(dexAbilityBank(stats,text));
    await editor.relocate("text",0x1e000000,text);
  }
  r.lines.push(["Pokédex","","Si no has visto ninguna especie regional","","Abrir la lista nacional",abilities?"Fichas con habilidades normales y oculta":""]);
}

// Overlay 302 builds the Habitat List before handing it to overlay 304.
// With no unlocked areas, use the normal return-to-species-list action (4).
// The existing state 12 frees the summary and rebuilds the correct species list.
const BB_HABITAT_ORIGINAL = "78b581b0051c286800686af615fa63f6d5fb061cd720144c80000090134b6920211c00228cf66cfe0021221ca863cbf63ee92868ac6b00682060281cfff770fd281cfff777fd301c211c00f0cffa68680749084a231c8df619fa281c0c21fff773fd01b078bdc046d8090000a0e51a0230010000ac1d1a02";
const BB_HABITAT_FIXED = "d7218900f2b505002868076838006af613fa63f6d3fb06001449154b692000228cf66efe0400a863104a0021cbf63ee927602800fff774fd2800fff77bfd3000210000f0d3fa207900280ad068684c218900084a23008df619fa0c21a9620020f8bd3048042121500c20f8bdd8090000a0e51a02ac1d1a02";
async function installHabitatFix(editor,partyDexAddress=null){
  const head=await editor.ndsHeader(),overlay=await editor.overlay(302);
  const {lo,hi,entry}=overlay,meta=dword(entry,28);
  insist(lo===0x2f8200 && hi>=0x2f96e0 && hi<=0x2f9800 &&
    dword(entry,4)===0x21acee0 && dword(entry,8)===0x1700 &&
    dword(entry,24)===302 && meta>>>24===3 && (meta&0xffffff)===hi-lo,
    "La ubicación de la pantalla de hábitats es desconocida.");
  const packed=await editor.bytes(lo,hi),code=bbBlzUnpack(packed).decoded,offset=0x61c;
  const expected=bbDexHex(BB_HABITAT_ORIGINAL),fixed=bbDexHex(BB_HABITAT_FIXED);
  const matches=bytes=>bytes.every((value,i)=>code[offset+i]===value);
  insist(code.length===0x1700 && dword(code,0x740)===0x9d4,"La pantalla de hábitats de esta ROM tiene otro formato.");
  if(matches(fixed) && partyDexAddress===null)return false;
  insist(matches(fixed)||matches(expected),"El código de la lista de hábitats no coincide con la versión compatible.");
  code.set(fixed,offset);
  if(partyDexAddress!==null)for(const [pc,signature,entry] of [[0x21ad348,0xfb1ef68d,340],[0x21ad388,0xff3af65f,364]]){
    const p=pc-0x21acee0;
    insist(dword(code,p)===signature,"No se reconoce la navegación en la ficha de la Pokédex.");
    bbDexBranch(code,p,pc,partyDexAddress+entry);
  }
  // The next overlay starts at the next sector. Only claim verified padding.
  const fatPos=dword(head,72)+302*8,fat=await editor.bytes(fatPos,fatPos+16);
  const limit=dword(fat,8);
  insist(dword(fat,0)===lo && dword(fat,4)===hi && limit===0x2f9800,
    "No se reconoce el espacio reservado para la pantalla de hábitats.");
  const updated=bbBlzPack(code,hi-lo,0,limit-lo);
  const roundtrip=bbBlzUnpack(updated).decoded;
  insist(roundtrip.length===code.length && code.every((b,i)=>b===roundtrip[i]),"No se ha podido verificar la corrección de SELECT.");
  packed.set(updated.subarray(0,packed.length));
  if(updated.length>packed.length){
    const tail=await editor.bytes(hi,lo+updated.length);
    insist(tail.every(b=>b===0||b===255),"El espacio que necesita la actualización ya está ocupado.");
    tail.set(updated.subarray(packed.length));
    new DataView(fat.buffer,fat.byteOffset).setUint32(4,lo+updated.length,true);
    new DataView(entry.buffer,entry.byteOffset).setUint32(28,0x03000000+updated.length,true);
  }
  return true;
}

// Native ARMv5T patches for seeds that already have the Nuzlocke hooks.
const BB_TUTORIAL_PATCHES=[
  ["Rutina de progreso de la Ruta 19", 800840, "00000000000000000000000000000000000000000000000000000000000000000000000000000000", "10b500280ad0e5f59ff8002806d00549e7f51af8002801d0008810bd0020c04310bd00bfa3400000"],
  ["Encuentros después de la explicación de Bell", 800688, "0000000000000000000000000000", "206f00f049f80028c2dd608a7de7"],
  ["Entrada del primer encuentro por ruta", 800440, "608a", "7ae0"],
  ["Corregir la marca prematura del inicial", 16012, "00228e560f258c1835402d062d0e083d2d062d162d072f160026c518af55761c042efbdb0026a45704262405240e083c2406241624072416ac55761c082efbdbfa24521ca4000833", "38b50500f8f114fd040000281ad06068012817d1a089000414d528002af2d0f900280fd1a0894004400ca081201c0830a121002214f01aff020020000830a02114f026ff200038bd"],
  ["Comprobar el progreso antes de marcar una baja", 16092, "0022c2545b1c8b42fbdbf0bc7047c046f41f0000", "01b5086f2af2b4f9002809bc9e461add396813e0"],
  ["Entrada de bajas Nuzlocke", 16150, "3968", "e1e7"],
  ["Acceso al equipo de Boundless", 78688, "bd082002", "8d7e0002"]
];

function patchNuzlockeStart(arm){
  const readHook=dword(arm,0x19e88);
  if(readHook===0x8800308e)return false;
  insist(readHook===0xf84cf7ea && dword(arm,0x3ef4)===0x55a82001 &&
    dword(arm,0xc367c)===0x0014b57f,"No se reconoce el modo Nuzlocke de esta ROM.");
  const changes=BB_TUTORIAL_PATCHES.map(([label,offset,original,patched])=>{
    const before=bbDexHex(original),after=bbDexHex(patched);
    const matches=bytes=>bytes.every((v,i)=>arm[offset+i]===v);
    if(matches(after))return {installed:true};
    insist(matches(before),"El código de Bell no coincide en «"+label+"».");
    return {installed:false,offset,after};
  });
  if(changes.every(c=>c.installed))return false;
  insist(changes.every(c=>!c.installed),"La corrección del tutorial se instaló de forma incompleta.");
  for(const {offset,after} of changes)arm.set(after,offset);
  return true;
}
async function checkBellScript(editor){
  const route=(await editor.read("scripts"))[874];
  const done=bbDexHex("2800a34001002300db032400e302");
  insist(route && word(route,0xd4)===377 && done.every((v,i)=>route[0x19e+i]===v),
    "El tutorial de Bell de esta ROM tiene un guion distinto.");
}
