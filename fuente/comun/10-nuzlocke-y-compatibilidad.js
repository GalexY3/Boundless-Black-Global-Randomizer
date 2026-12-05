// Native ARMv5T instruction patches for Boundless Black 2 v1.0. Offsets index the decoded binaries.
// The original save registers block 0x24 as 1004 bytes (initChatotChatter). 128 audio bytes hold the
// 1024 named-place bits on challenge saves. Both native audio-writing entrypoints are guarded.
// Faints mark bit 15 in the PK5 header, outside its encrypted data and checksum. The engine checks
// bits 0/1 for encryption and bit 2 for bad eggs. The result party and boxed Pokémon copy this header.
// Register conventions and structs: pokebw2 src/system/btl_setup.c and src/battle/btl_server_flow.c.
function editNuzlockeNative(arm9, ov167, report) {
  const patches = [
    [arm9, 0x3e70, 0x02630120, "00207047"], // Desactivar la reproducción del grito grabado
    [arm9, 0x3e7c, 0x02fc013b, "002101607047"], // Mantener la grabación desactivada
    [arm9, 0x3e88, 0x029601a5, "98e0"], // Silenciar el descodificador de la grabación
    [arm9, 0x3ef0, 0x029601a5, "7047"], // Desactivar la grabación por micrófono
    [arm9, 0x3f40, 0x01500070, "002101607047"], // Preservar el registro al copiar datos del micrófono
    [arm9, 0x3f90, 0x028700e6, "00207047"], // Usar el efecto sin grabación de Cháchara
    [arm9, 0x3fbc, 0x36120535, "01000020014a024b184700bff41f000058860702"], // Reproducir silencio si se solicita audio
    [arm9, 0x3ef4, 0xca96096c, "0120a855062e12d2616809680a68012a0dd820228b5c002b09d103328b5c002b05d139688a880123db031a438a807047"], // Marcar una baja confirmada del jugador
    [ov167, 0xf188, 0x020d011f, "5ff654fa"], // Registrar bajas del equipo en la batalla
    [arm9, 0x3f24, 0x10ed02ab, "8188090402d48e300088704700207047"], // Consultar PS de un Pokémon retirado
    [arm9, 0x19e88, 0x03540147, "eaf74cf8"], // PS fuera del combate
    [arm9, 0x3f94, 0x35db0565, "9888000400d500228e331a807047"], // Bloquear la recuperación de PS
    [arm9, 0x1a3ee, 0x0389015c, "e9f7d1fd"], // Aplicar el bloqueo a las curaciones
    [arm9, 0x3fa2, 0x4e46062c, "2068002805d08088000402d50020208210bd208a10bd"], // Mantener a cero los PS dentro del combate
    [ov167, 0x219d8, 0x02ff0178, "4cf683fe"], // Consultar PS durante el combate
  ];
  // Validate all original instructions before changing either binary. Other options edit disjoint regions.
  for (const [binary, offset, checksum, code] of patches) {
    if (adler(binary.subarray(offset, offset + code.length / 2)) !== checksum) {
      throw new Error("El código Nuzlocke no coincide con la versión de Boundless seleccionada.");
    }
  }
  for (const [binary, offset, , code] of patches) {
    const bytes = Uint8Array.from(code.match(/../g), hex => Number.parseInt(hex, 16));
    binary.set(bytes, offset);
  }
  report.nuzlocke = true;
  report.lines.push(["Nuzlocke", "", "Primer encuentro elegible por lugar, excepción shiny y duplicados por familia", "", "Activado", "Desde el final del tutorial de Bell en la Ruta 19. Registro de lugares en la grabación de Chatot."]);
}

// Next species in each evolution family, using Boundless internal IDs.
const FAMILY_NEXT=[0,2,3,1,5,6,4,8,9,7,11,12,10,14,15,13,17,18,16,20,19,22,21,24,23,26,172,28,27,30,31,29,33,34,32,36,173,38,37,40,174,42,169,44,45,182,47,46,49,48,51,50,53,824,55,54,57,1010,59,58,61,62,186,64,65,63,67,68,66,70,71,69,73,72,75,76,74,78,77,80,199,82,462,1019,85,84,87,86,89,88,91,90,93,94,92,208,97,96,99,98,101,100,103,102,105,104,107,236,463,110,109,112,464,242,465,115,117,230,119,118,121,120,439,212,238,239,240,127,128,130,129,131,132,134,135,136,196,233,139,138,141,140,142,446,144,145,146,148,149,147,150,151,153,154,152,156,157,155,159,160,158,162,161,164,163,166,165,168,167,41,171,170,25,35,39,176,468,178,177,180,181,179,43,184,298,438,60,188,189,187,424,192,191,469,195,736,197,470,430,79,429,201,360,924,205,204,1031,472,95,210,209,837,973,213,214,461,217,1011,219,218,221,473,1023,224,223,225,458,227,229,228,116,232,231,474,1009,235,237,106,124,466,467,241,440,243,244,245,247,248,246,249,250,251,253,254,252,256,257,255,259,260,258,262,261,264,727,266,267,268,269,265,271,272,270,274,275,273,277,276,279,278,281,282,475,284,283,286,285,288,289,287,291,292,290,294,295,293,297,296,183,476,301,300,302,303,305,306,304,308,307,310,309,311,312,313,314,406,317,316,319,318,321,320,323,322,324,326,325,327,329,330,328,332,331,334,333,335,336,337,338,340,339,342,341,344,343,346,345,348,347,350,349,351,352,354,353,356,477,357,433,359,202,362,478,364,365,363,367,368,366,369,370,372,373,371,375,376,374,377,378,379,380,381,382,383,384,385,386,388,389,387,391,392,390,394,395,393,397,398,396,400,399,402,401,404,405,403,407,315,409,408,411,410,413,414,412,416,415,417,419,418,421,420,423,422,190,426,425,428,427,200,198,432,431,358,435,434,437,436,185,1024,113,441,442,444,445,443,143,448,447,450,449,452,451,454,453,455,457,456,226,460,459,853,81,108,111,114,125,126,175,193,471,923,207,220,137,280,299,355,361,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,496,497,495,499,500,498,502,503,501,505,504,507,508,506,510,509,512,511,514,513,516,515,518,517,520,521,519,523,522,525,526,524,528,527,530,529,531,533,534,532,536,537,535,538,539,541,542,540,544,545,543,547,546,549,548,958,552,553,551,555,554,556,558,557,560,559,561,563,1067,565,564,567,566,569,568,571,570,573,572,575,576,574,578,579,577,581,580,583,584,582,586,585,587,589,588,591,590,593,592,594,596,595,598,597,600,601,599,603,604,602,606,605,608,609,607,611,612,610,614,613,615,617,616,618,620,619,621,623,622,625,954,626,628,627,630,629,631,632,634,635,633,637,636,638,639,640,641,642,643,644,645,646,647,648,649,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,711,712,710,714,715,713,717,718,716,720,719,722,721,724,723,726,725,263,729,728,731,732,730,734,735,733,194,738,737,740,739,742,741,744,743,746,745,748,747,750,749,752,751,754,753,756,757,755,759,758,761,760,763,762,765,764,767,766,768,770,769,772,771,774,773,776,775,778,777,779,781,780,783,782,785,786,784,787,789,790,788,792,793,791,795,794,797,796,799,800,798,802,801,804,803,806,805,808,807,810,811,809,813,814,812,816,815,817,818,820,819,822,821,823,52,826,825,828,827,830,829,832,833,831,835,836,834,211,839,838,841,842,840,844,843,846,845,847,848,850,849,852,851,215,855,856,854,857,859,858,861,860,863,862,864,865,866,868,867,870,869,872,871,873,875,876,874,877,878,879,976,1049,952,884,885,883,906,888,889,887,890,892,891,893,895,894,897,896,899,900,898,902,903,901,905,904,886,908,907,909,911,912,910,914,913,915,917,916,919,918,921,920,922,133,203,925,927,926,928,929,930,931,1020,933,935,936,934,938,937,939,940,941,943,944,942,945,946,948,947,949,951,950,953,1034,624,1033,956,957,550,959,960,961,1069,964,963,965,966,967,968,969,1066,971,972,123,974,977,880,978,975,980,981,979,983,984,982,986,987,985,989,990,988,992,993,991,995,996,994,998,999,997,1000,1002,1052,1003,1004,1027,1006,1007,1008,234,56,216,1012,1013,1014,1015,1016,1017,1018,83,932,1021,1022,222,122,1025,1026,1028,1005,1029,1030,206,1032,955,1036,1050,882,1037,1038,1039,1040,1042,1041,1043,1044,1046,1045,1047,1048,881,1035,1051,1053,1001,1054,1055,1056,1057,1058,1059,1060,1061,1062,1063,1064,1065,970,562,1068,962,1070,1071,1072,1073,1074,1075,1076,1077,1078,1079,1080,1081,1082,1083,1084,1085];

const CLAUSE_CODE="7fb51400324d002028606860a8602168002957d12022a15c002953d10332a15c00294fd19c22a158c9034bd4a06a002848d04168002945d0062943d8608ae6f5dffd0600206fe5f5a1fc0430f1084018072216400122b24028606a600178114201d00121a9600026a06a3100edf50cff03b4eaf55bfe020003bc002a03d0a96800291fd112e0a96800290fd105210022eaf5f2fd8021615800f032f8002805d1286801786a68114301700be00136a06a41688e42d8d3a968002903d020000904e5f5eafd7fbc08bc9e46024b184700bf60212302c19e190200000000000000000000000000000000000000000000000000000000000000000000000000000000f8b5040005000e00084f094884420bd830002900dbf564fa002806d169007d5a002d01d0a542f3d10020f8bd802223023d0400000000000000000000000000000000000000000000000000000000000000689c214158c90310d4006800280ed10749096800290ad0062f07d00698006810b5eaf5dbfd0121484010bd01207047682123020000000000000000000000000000000000000000062068610a490868002810d0886800280dd10698006810b50c00eaf5bbfd002804d12068017862681143017010bd70476021230200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";
const CLAUSE_HOOKS=[[35232600, 4189253632, 4203933848], [35321378, 4233623532, 4258656386], [35321418, 1634213894, 4259704962]];
// Append a seventh entry to the TWL-SDK's 16-byte ARM9 autoload descriptors.
// Reserve its page before the DS main arena can hand that memory to the heap.
function clearEncounterShinyFlag(row,at,error){
  const matches=(a,b,c)=>word(row,at)===a && word(row,at+2)===b && word(row,at+4)===c;
  if(matches(19,0x8024,0))return false;
  insist(matches(19,0x8024,16)||matches(351,351,351),error);
  // WorkOr with zero retains the other battle flags and the original
  // instruction length. The field VM rejects the legacy 0x15f command.
  putWord(row,at,19);putWord(row,at+2,0x8024);putWord(row,at+4,0);
  return true;
}

// Bring the official encounter flags back without shifting any script jumps.
function patchDragonShinyLocks(row){
  const error="No se reconoce la condición shiny de Reshiram y Zekrom en la Torre Duodraco.";
  const offsets=[0x396,0x722];
  for(const at of offsets){
    insist(word(row,at-6)===40 && word(row,at-4)===0x8024 && word(row,at-2)===1,error);
  }
  for(const at of [0x3c4,0x3e3,0x739]){
    insist(word(row,at)===372 && word(row,at+6)===0x8024,"No se reconoce el combate de la Torre Duodraco.");
  }
  let changed=false;
  for(const at of offsets)if(clearEncounterShinyFlag(row,at,error))changed=true;
  return changed;
}

function patchGrottoShinyLock(row){
  const matches=(at,words)=>words.every((value,i)=>word(row,at+i*2)===value);
  insist(matches(0x5c,[40,0x8024,0,19,0x8024,8]) &&
    matches(0x6e,[19,0x8024,128,19,0x8024,512]) &&
    matches(0xe0,[0x297,0x8021,0x8020,0x8022,0x8024]),
    "No se reconoce el combate de las grutas ocultas.");
  return clearEncounterShinyFlag(row,0x68,"No se reconoce el bloqueo shiny de las grutas ocultas.");
}

function patchEncounterShinyLocks(scripts){
  const dragons=patchDragonShinyLocks(scripts[426]);
  const grottos=patchGrottoShinyLock(scripts[1036]);
  return dragons||grottos;
}

// v1.0.4 avoids probing the retail infrared cartridge on replacement hardware.
function patchInfraredCartridgeCheck(overlay){
  const at=0x1b8,original=0xf7ffb508,fixed=0x47702001;
  insist(dword(overlay,at+4)===0xf7ffff21 && dword(overlay,at+8)===0x28aaff1f &&
    dword(overlay,at+12)===0x2001d101,"No se reconoce la comprobación infrarroja de la tarjeta.");
  if(dword(overlay,at)===fixed)return false;
  insist(dword(overlay,at)===original,"No se reconoce la comprobación infrarroja de la tarjeta.");
  putWord(overlay,at,0x2001);
  putWord(overlay,at+2,0x4770);
  return true;
}
// v1.0.6 handles the native backup-load results before loading the extra blocks.
function patchInterruptedSaveLoad(arm){
  const at=0xa1148;
  const before=bbDexHex("019b002bf9d18026019f76008022484b3800190052000393");
  // For a partially recovered save, load the extra blocks and return status 2.
  // For no save or a broken save, run the existing in-memory initializer.
  const after=bbDexHex("019b022b03d10298fff76efef5e7032b1fd0002b1dd0f0e7");
  insist(dword(arm,0x36e6a)===0xfb81f1c8 && dword(arm,0xa10b0)===0xb085b5f0 &&
    dword(arm,0xa119a)===0x21804f39,"No se reconoce la carga del guardado de Boundless.");
  if(after.every((value,i)=>arm[at+i]===value))return false;
  insist(before.every((value,i)=>arm[at+i]===value),"No se reconoce la recuperación del guardado de Boundless.");
  arm.set(after,at);
  return true;
}
// v1.0.4 leaves startup state alone when the retail cartridge check fails.
function patchStartupCompatibility(arm){
  const at=0x12678;
  insist(word(arm,at+2)===0x1c04 && dword(arm,at+8)===0xf7ef227f,
    "No se reconoce la comprobación de arranque de Boundless.");
  if(word(arm,at)===0x4770)return false;
  insist(word(arm,at)===0xb510,"No se reconoce la comprobación de arranque de Boundless.");
  putWord(arm,at,0x4770);
  return true;
}
// v1.0.4 releases the party list heap directly when leaving the list for a summary.
function patchPartySummaryExit(overlay){
  const at=0x10e;
  const before=bbDexHex("084802a901aa09f008ec"),after=bbDexHex("02a801a9c046fff79cff");
  insist(dword(overlay,at-6)===0x42814808 && word(overlay,at-2)===0xd105 &&
    word(overlay,at+10)===0xe003,"No se reconoce la salida de la pantalla del equipo.");
  if(after.every((value,i)=>overlay[at+i]===value))return false;
  insist(before.every((value,i)=>overlay[at+i]===value),"No se reconoce la salida de la pantalla del equipo.");
  overlay.set(after,at);
  return true;
}
// Undo the temporary wave and the changed low-memory fallback now that the
// original 3D transition receives the correct camera vector.
async function restoreBattleTransitions(editor){
  const field=await editor.code("ov36"),base=0x217f600,at=0x21c5de6-base;
  const effects=0x21d25ec-base,stride=20,ripple=effects+2*stride;
  const whiteRipple=[0x21f5da1,0x21f5f55,151,1,0];
  const matches=(offset,values)=>values.every((value,i)=>dword(field,offset+4*i)===value);
  insist(dword(field,at-4)===0xd2004288 && word(field,at+2)===0x2014 &&
    matches(ripple,whiteRipple),"No se reconoce la transición de onda de Boundless.");
  const ordinary=[
    [0,0x21f59e1,0x21f5aa5,149,1,0x13010], // Grass
    [1,0x21f59f1,0x21f5aa5,149,1,0x131a4], // Double grass
    [3,0x21f5b0d,0,146,0,0x1e04],         // Cave
    [4,0x21f5b19,0,146,1,0x14bc8],        // Sand
    [5,0x21f5a01,0x21f5aa5,149,1,0x12fbc], // Outdoor trainer
    [6,0x21f5a11,0x21f5aa5,149,1,0x13b20], // Trainer on water
    [7,0x21f6201,0x21f5f79,152,0,0],      // Indoor trainer
    [8,0x21f6201,0x21f5f79,154,1,0]       // Trainer on sand
  ];
  let changed=false;
  const view=new DataView(field.buffer,field.byteOffset,field.byteLength);
  for(const [id,...original] of ordinary){
    const row=effects+id*stride;
    if(matches(row,original))continue;
    insist(matches(row,whiteRipple),"No se reconoce la transición normal de Boundless ("+id+").");
    original.forEach((value,i)=>view.setUint32(row+4*i,value,true));
    changed=true;
  }
  if(word(field,at)===0x2407)return changed;
  insist(word(field,at)===0x2402,"No se reconoce la transición de respaldo de Boundless.");
  putWord(field,at,0x2407);
  return true;
}

async function applyBaseCompatibility(editor){
  const shiny=patchEncounterShinyLocks(await editor.read("scripts"));
  const infrared=patchInfraredCartridgeCheck(await editor.code("ov338"));
  const party=patchPartySummaryExit(await editor.code("ov165"));
  const arm=await editor.code("arm9"),startup=patchStartupCompatibility(arm);
  const save=patchInterruptedSaveLoad(arm);
  const transition=await restoreBattleTransitions(editor);
  return shiny||infrared||party||startup||save||transition;
}

function addCaptureClauses(arm,overlay,progress){
  const start=0x2232080, table=0xc367c;
  insist(arm.length===table+96 && dword(arm,0xfb0)===0x2004000+table &&
    dword(arm,0xfb4)===0x2004000+arm.length && dword(arm,0x773f0)===start &&
    dword(arm,table+80)===0x1ff93a0 && dword(arm,table+84)===0x6a00,
    "La distribución de memoria no corresponde a Boundless v1.0.");
  const payload=new Uint8Array((progress?(0xa80+progress.length+31):(512+2*FAMILY_NEXT.length+31))&~31);
  if(progress)payload.set(progress,0xa80);
  payload.set(Uint8Array.from(CLAUSE_CODE.match(/../g),v=>parseInt(v,16)));
  FAMILY_NEXT.forEach((id,i)=>putWord(payload,512+2*i,id));
  const out=new Uint8Array(arm.length+payload.length+16);
  out.set(arm.subarray(0,table));out.set(payload,table);out.set(arm.subarray(table),table+payload.length);
  const view=new DataView(out.buffer),entry=out.length-16;
  view.setUint32(0x773f0,start+payload.length,true);
  view.setUint32(0xfb0,0x2004000+table+payload.length,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(entry,start,true);view.setUint32(entry+4,payload.length,true);
  for(const [at,expected,replacement] of (overlay?CLAUSE_HOOKS:[])){
    const pos=at-0x21998c0;
    insist(dword(overlay,pos)===expected,"No se reconoce el control de captura del combate.");
    new DataView(overlay.buffer,overlay.byteOffset,overlay.byteLength).setUint32(pos,replacement,true);
  }
  return out;
}
// v1.0.8 retries random wild PIDs after applying the encounter's final high bit.
const WILD_SHINY_RETRY_MARK=0x31524853; // SHR1
const WILD_SHINY_RETRY_CODE="f0b587b004930d9e0c9b01960093049b05000f00039200f049f80400022e1ed12b0c6b4005930d360122059b6340134218d080210906214328000c4b984700280dd1022301930c9b390000932800049b039a00f02bf8013e0400002ee4d1200007b0f0bd61004908e6e7c046d9cd0102";
async function installWildShinyRerolls(editor){
  const arm=await editor.code("arm9"),base=0x2004000,fieldBase=0x217f600,hook=0x21a156e;
  const field=await editor.code("ov36"),regions=extensionRegions(arm),at=hook-fieldBase;
  const previous=regions.find(r=>dword(arm,r.start+r.size-4)===WILD_SHINY_RETRY_MARK);
  if(previous){
    const call=new Uint8Array(4);
    bbDexBranch(call,0,hook,previous.address);
    insist(dword(field,at)===dword(call,0),"No se reconoce la corrección shiny de encuentros.");
    return false;
  }
  insist(dword((await editor.overlay(36)).entry,4)===fieldBase && dword(field,at)===0xf8c3f67c &&
    dword(arm,0x9f87c)===0x1c1db5f8 && dword(arm,0x9f884)===0x2d029200,
    "No se reconoce el cálculo shiny de los encuentros de Boundless.");
  const code=bbDexHex(WILD_SHINY_RETRY_CODE),size=code.length+4;
  const table=dword(arm,0xfb0)-base,address=dword(arm,0x773f0);
  insist(address===(regions.length?regions[0].address+regions[0].size:0x2232080) &&
    address+size<=0x2240000,"No hay espacio para el cálculo shiny de encuentros.");
  // Both retries use Boundless's existing one-attempt PID function.
  for(const offset of [0x16,0x52])bbDexBranch(code,offset,address+offset,0x2201d3c);
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));
  out.set(code,table);
  out.set(arm.subarray(table),table+size);
  view.setUint32(table+size-4,WILD_SHINY_RETRY_MARK,true);
  view.setUint32(0xfb0,base+table+size,true);
  view.setUint32(0xfb4,base+out.length,true);
  view.setUint32(0x773f0,address+size,true);
  view.setUint32(out.length-16,address,true);
  view.setUint32(out.length-12,size,true);
  fitBootHeap(out);
  bbDexBranch(field,at,hook,address);
  editor.replaceCode("arm9",out);
  return true;
}

function setShinyRate(arm,report,denominator=1024){
  const threshold=shinyThreshold(denominator);
  // PML_UtilPIDIsRare compares the 16-bit XOR of trainer ID and personality.
  const pos=0x18df0;
  insist(dword(arm,pos)===0xd2012808 && dword(arm,pos+4)===0x47702001 &&
    dword(arm,pos+8)===0x47702000,"No se reconoce el cálculo de los Pokémon shiny.");
  if(threshold<=255){
    arm[pos]=threshold;
  }else{
    // Thumb: build the 16-bit threshold in r1, subtract it from the XOR,
    // and return the sign bit. The subtraction cannot overflow a signed word.
    const ops=[0x2100|(threshold>>>8),0x0209,0x3100|(threshold&255),0x1a40,0x0fc0,0x4770];
    ops.forEach((op,i)=>putWord(arm,pos+2*i,op));
  }
  report.lines.push(["Shiny","","Probabilidad por tirada solicitada","1/"+denominator,
    "1/"+shinyOdds(threshold),threshold+" de 65.536 valores"]);
}

function validShinyDenominator(denominator){
  return Number.isInteger(denominator) && denominator>=2 && denominator<=65536 && denominator%2===0;
}
function shinyThreshold(denominator){
  insist(validShinyDenominator(denominator),
    "El denominador shiny debe ser un número par entre 2 y 65.536.");
  return Math.round(65536/denominator);
}
function shinyOdds(threshold){
  return new Intl.NumberFormat(uiLanguage,{maximumFractionDigits:4}).format(65536/threshold);
}
