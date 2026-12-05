const BAN155_NATIVE="08b54000305a00f028f8040008bd4000305a22e001b5200000f01ff8040003bc4000084707b5040025882900002906d04a00a05a00f011f8a0520139f6e707bd0c2a08d0202a06d05a2a04d00b4b9a4201d00c4b1847012070470c2801d1a3207047202801d11e2070475a2801d104487047024b984200d1c4207047490100000b020000a5d61b02";
const BAN155_OFF={"read_move": 0, "max_pp_move": 14, "write_move": 20, "metro_exclude": 64, "egg_table": 36};

const OHKO_REPLACEMENTS=new Map([[12,163],[32,30],[90,523],[329,196]]);
const BAN155_TAG=0x354f484b;
const BATTLE_RULES_MARK=0x314c4843; // CHL1
const BATTLE_RULES_CODE="f8b50f0016000220274b98471f2811d138003100254b984700280bd08289264b9a4207d1c27e930604d41f239a43c2761f4b1847f8bd00bf012a09d1eb7e9b0606d401b4a8891c4b984201bc00d10022184b184790b5207841081dd3b1884905490d164a914217d00221084008303018134f0021425aba420bd113a31a8802330024075b9742f9d00234082cf9d342520b4f02310829edd304982d1890bd00bf28880849704700bf71cf1b0235b81a0297cfff011dcd0102ab0300007a0300000f03000047a0c0ded100a60110020900";
const BATTLE_RULES_ENTRY={turn:0,writeBack:56,trainer:84,individual:160,protectedList:196};
const AURA_WHEEL=783, MORPEKO=890;
const AURA_FALLBACKS=[209,422,528,9]; // Spark, Thunder Fang, Wild Charge, Thunder Punch.

function battleRulesRegion(arm){
  return extensionRegions(arm).find(({start,size})=>dword(arm,start+size-4)===BATTLE_RULES_MARK);
}
function patchTrainerAuraBranch(code,address,rulesAddress){
  const at=0xf0;
  insist(dword(code,at)===0x182d9801,"No se reconoce la salida del puesto de entrenador.");
  bbDexBranch(code,at,address+at,rulesAddress+BATTLE_RULES_ENTRY.trainer);
}
async function fixAuraWheelTables(editor){
  const [personal,sets,profiles,teams]=await Promise.all([
    editor.read("stats"),editor.read("moves"),editor.read("info"),editor.read("parties")
  ]);
  const species=listLearnsets(personal);
  let changed=false;
  function removeAuraWheel(row,positions){
    const known=new Set(positions.map(at=>word(row,at)));
    for(const at of positions){
      if(word(row,at)!==AURA_WHEEL)continue;
      const move=AURA_FALLBACKS.find(id=>!known.has(id))??AURA_FALLBACKS[0];
      putWord(row,at,move);known.add(move);changed=true;
    }
  }
  sets.forEach((row,i)=>{
    const moves=learnset(row);
    if(!moves)return;
    if((species.get(i)&2047)!==MORPEKO){
      removeAuraWheel(row,moves.map(v=>v.p));return;
    }
    // Both Morpeko forms originally learn it at level 55.
    const native=moves.find(v=>v.lv===55);
    insist(native,"No se reconoce el aprendizaje por nivel de Morpeko.");
    if(native.move===AURA_WHEEL)return;
    const moved=moves.find(v=>v.move===AURA_WHEEL);
    if(moved)putWord(row,moved.p,native.move);
    putWord(row,native.p,AURA_WHEEL);changed=true;
  });
  profiles.forEach((profile,i)=>{
    const flags=profile[0],count=profile[3],team=teams[i];
    if(!count||!(flags&1))return;
    const offset=8+(flags&2),stride=offset+8;
    insist(flags<=3 && count<=6 && team.length>=count*stride && team.length<=count*stride+3,
      "No se reconoce un equipo con movimientos fijos.");
    for(let n=0;n<count;n++){
      const at=n*stride;
      if((word(team,at+4)&2047)!==MORPEKO)
        removeAuraWheel(team,[0,2,4,6].map(slot=>at+offset+slot));
    }
  });
  return changed;
}
async function installBattleRules(editor){
  const arm=await editor.code("arm9"),regions=extensionRegions(arm);
  if(battleRulesRegion(arm))return false;
  const turnTable=0x9abc0+(0x221e440-0x21fd080),native=0xc0858;
  insist(dword(arm,turnTable)===0x55 && dword(arm,turnTable+4)===0x1ffcf7d &&
    dword(arm,turnTable+8)===0x78 && dword(arm,turnTable+12)===0x1ffcf7d &&
    dword(arm,native)===0x2002b5f8 && dword(arm,native+26)===0x89824b16,
    "No se reconoce la rutina de Schooling de Boundless.");
  const battle=await editor.code("ov167"),writeBack=0x21bc3e0,ovBase=0x21998c0;
  insist(dword(battle,writeBack-ovBase)===0xfc9cf660,"No se reconoce la escritura de la forma al guardar el equipo.");

  const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000,code=bbDexHex(BATTLE_RULES_CODE);
  const individual=regions.find(({start,size})=>dword(arm,start+size-4)===INDIVIDUAL_MOVES_MARK);
  const protectedMoves=[];
  if(individual){
    const size=INDIVIDUAL_MOVES_CODE.length/2,at=individual.start+size;
    const pool=individual.start+dword(arm,at-4)-individual.address;
    insist(pool>=at && pool+512===individual.start+individual.size-4,"No se reconoce el repertorio por ejemplar.");
    for(let p=at;p<pool && word(arm,p);p+=2)protectedMoves.push(word(arm,p));
    if(!protectedMoves.includes(AURA_WHEEL)){
      protectedMoves.push(AURA_WHEEL,0);
      insist(dword(arm,individual.start+0x3a)===0xa11c8828,"No se reconoce el lector de movimientos protegidos.");
      bbDexBranch(arm,individual.start+0x3a,individual.address+0x3a,address+BATTLE_RULES_ENTRY.individual);
    }else protectedMoves.length=0;
    const known=new Set(Array.from({length:256},(_,i)=>word(arm,pool+2*i)));
    if(known.has(AURA_WHEEL)){
      const substitute=AURA_FALLBACKS.find(id=>!known.has(id)) ??
        Object.keys(MOVES).map(Number).find(id=>id>0 && MOVES[id][2]===1 && MOVES[id][5]>0 &&
          !known.has(id) && !OHKO_REPLACEMENTS.has(id));
      for(let i=0;i<256;i++)if(word(arm,pool+2*i)===AURA_WHEEL)putWord(arm,pool+2*i,substitute);
    }
  }
  const trainer=trainerInstalled(arm);
  if(trainer)patchTrainerAuraBranch(arm.subarray(trainer.start),trainer.address,address);
  const size=(code.length+2*protectedMoves.length+7)&~3;
  insist((regions.length?regions[0].address+regions[0].size:0x2232080)===address &&
    address+size<=0x2240000,"Falta espacio para corregir Schooling y Aura Wheel.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));out.set(code,table);out.set(arm.subarray(table),table+size);
  view.setUint32(table+BATTLE_RULES_ENTRY.protectedList,address+code.length,true);
  protectedMoves.forEach((id,i)=>putWord(out,table+code.length+2*i,id));
  view.setUint32(turnTable+12,(address+BATTLE_RULES_ENTRY.turn)|1,true);
  bbDexBranch(battle,writeBack-ovBase,writeBack,address+BATTLE_RULES_ENTRY.writeBack);
  view.setUint32(table+size-4,BATTLE_RULES_MARK,true);
  view.setUint32(out.length-16,address,true);view.setUint32(out.length-12,size,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);view.setUint32(0x773f0,address+size,true);
  fitBootHeap(out);editor.replaceCode("arm9",out);
  return true;
}

async function banOhkoEdition(file,report=null){
  const ed=romEditor(file),arm=await ed.code("arm9"),regions=extensionRegions(arm);
  if(regions.some(r=>dword(arm,r.start+r.size-4)===BAN155_TAG))return null;

  const table=dword(arm,0xfb0)-0x2004000,address=dword(arm,0x773f0);
  insist(regions[0].address+regions[0].size===address && !(address&3),"Distribución de memoria desconocida para el veto de fulminantes.");
  const code=bbDexHex(BAN155_NATIVE),size=(code.length+4+31)&~31;
  function guard(buf,base,pc,signature){
    const at=pc-base;
    insist(bbDexHex(signature).every((b,i)=>buf[at+i]===b),"La rutina del veto de fulminantes no coincide con esta ROM ("+pc.toString(16)+").");
    return at;
  }
  function hook(buf,base,pc,signature,label){
    const at=guard(buf,base,pc,signature);
    bbDexBranch(buf,at,pc,address+BAN155_OFF[label]);
  }
  // These three paths consume the same Pokémon move slots, including boxed Pokémon.
  hook(arm,0x2004000,0x201e172,"4000345a","read_move");
  hook(arm,0x2004000,0x201e196,"4000305a","max_pp_move");
  hook(arm,0x2004000,0x201e7ca,"00904000","write_move");
  const field=await ed.code("ov36"),battle=await ed.code("ov167");
  hook(field,0x217f600,0x21be392,"041c2588","egg_table");
  hook(battle,0x21998c0,0x21bd668,"00f01cf8","metro_exclude");
  // Every one-hit KO passes this hit check before damage or Substitute handling.
  const hit=guard(battle,0x21998c0,0x21aa5b4,"f8b584b00e1c");
  battle.set(bbDexHex("00207047"),hit);

  const learnsets=await ed.read("moves"),profiles=await ed.read("info"),teams=await ed.read("parties");
  let learned=0,trained=0;
  function replace(row,p){
    const move=OHKO_REPLACEMENTS.get(word(row,p));
    if(!move)return 0;
    putWord(row,p,move);return 1;
  }
  for(const row of learnsets){
    const moves=learnset(row);
    insist(moves,"Tabla de aprendizaje desconocida al vetar los fulminantes.");
    for(const {p} of moves)learned+=replace(row,p);
  }
  profiles.forEach((profile,i)=>{
    const flags=profile[0],count=profile[3],team=teams[i];
    if(!count||!(flags&1))return;
    const offset=8+(flags&2),stride=offset+8;
    insist(flags<=3 && count<=6 && team.length>=count*stride && team.length<=count*stride+3,"Equipo personalizado desconocido al vetar los fulminantes.");
    for(let n=0;n<count;n++)for(let j=0;j<4;j++)trained+=replace(team,n*stride+offset+2*j);
  });
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));out.set(code,table);out.set(arm.subarray(table),table+size);
  view.setUint32(table+size-4,BAN155_TAG,true);view.setUint32(out.length-16,address,true);
  view.setUint32(out.length-12,size,true);view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);view.setUint32(0x773f0,address+size,true);
  fitBootHeap(out);ed.replaceCode("arm9",out);
  if(report)report.lines.push(["Movimientos fulminantes","","Veto global","Guillotina, Perforador, Fisura, Frío Polar","Cuchillada, Cornada, Terratemblor, Viento Hielo",learned+" entradas de aprendizaje y "+trained+" huecos de entrenadores sustituidos"]);
  return ed.result();
}

function badgeRewardStoryCount(story){
  const last=story.at(-1),count=word(last,2);
  const hasMythicBank=story.length>BADGE_EGG_BANK && count>=4 &&
    [MYTHIC_REWARD_DIALOGUE[0],englishGameLine(MYTHIC_REWARD_DIALOGUE[0])].includes(tradeMessage(last,0).value);
  return story.length-Number(hasMythicBank);
}

async function repairBadgeRewards(file){
  const ed=romEditor(file),story=await ed.read("story"),bank=BADGE_EGG_BANK;
  const count=badgeRewardStoryCount(story);
  if(count===bank || (count===bank+1 && hasFormNpcDialogue(story[bank])))return null;
  const hasEggBank=word(story[bank],2)===EGG_DIALOGUE.length;
  const hasOptionalFormBank=count===bank+2 && hasFormNpcDialogue(story[bank+1]);
  insist(hasEggBank && (count===bank+1 || hasOptionalFormBank),"No se reconoce el diálogo de los huevos de medalla.");
  const layout={speciesOffsets:[],legacyComparisons:[]};
  const size=eggScript(Array(8).fill(0),bank,layout).length;
  const scripts=await ed.read("scripts");
  let changed=false,found=0;
  for(const [id,row] of scripts.entries()){
    const offset=row.length-size;
    if(offset<0 || word(row,offset)!==46 || word(row,offset+2)!==116 ||
        word(row,offset+4)!==215 || word(row,offset+6)!==0x8010)continue;
    insist(bbEventStarts(row).at(-1)===offset,"No se reconoce la entrada del guion de la Criapokémon en el Centro "+id+".");
    found++;
    const current=row.subarray(offset),species=layout.speciesOffsets.map(i=>word(current,i));
    insist(new Set(species).size===8 && species.every(s=>HATCHABLE_BASES.has(s)),"Las especies de los huevos no coinciden con Boundless.");
    const fast=word(current,layout.speciesOffsets[0]+2)===FAST_BADGE_EGG_FORM;
    const fixed=eggScript(species,bank,null,fast);
    if(fixed.every((b,i)=>current[i]===b))continue;
    const legacy=fixed.slice();
    for(const [i,mode] of layout.legacyComparisons)putWord(legacy,i,mode);
    insist(legacy.every((b,i)=>current[i]===b),"El guion de los huevos tiene cambios de otra versión.");
    current.set(fixed);changed=true;
  }
  insist(found===EGG_CENTERS.length,"Faltan guiones de la Criapokémon en los Centros de esta ROM.");
  const old=["Ya recogiste todos tus Huevos.\n¡Enhorabuena!","Ya recogiste los Huevos que te tocan.\nVuelve con otra medalla."];
  for(let i=0;i<old.length;i++){
    const msg=tradeMessage(story[bank],i+3),line=EGG_DIALOGUE[i+3].replaceAll("\n","\ufffe");
    if(msg.value===line || msg.value===englishGameLine(line).replaceAll("\n","\ufffe"))continue;
    insist(msg.value===old[i].replaceAll("\n","\ufffe"),"El diálogo de los huevos es de otra versión.");
    msg.write(line);changed=true;
  }
  return changed?ed.result():null;
}

// Original ordinary NPC gift operands in the supported Boundless releases.
const NPC_GIFTS_157={
  12:[[368,89,1,2800],[476,13,5,2800]],
  14:[[6588,87,1,2805]],
  22:[[48,3,1,2800]],
  30:[[2058,156,3,2805]],
  34:[[1270,572,1,2805],[1404,573,1,2805]],
  38:[[261,572,1,2805],[395,573,1,2805]],
  52:[[407,31,1,2806],[488,32,1,2806],[783,64,1,2805]],
  56:[[1736,50,1,2805]],
  58:[[1086,30,1,2805]],
  74:[[598,280,1,2800]],
  78:[[120,42,1,2805],[177,43,1,2805],[234,42,1,2805],[291,54,1,2805],[348,42,1,2805],[462,50,1,2805]],
  84:[[1635,50,1,2805]],
  86:[[554,149,1,2805],[630,150,1,2805],[706,151,1,2805],[782,152,1,2805],[858,153,1,2805]],
  88:[[341,239,1,2805],[491,243,1,2805],[641,249,1,2805],[883,216,1,2805]],
  90:[[48,232,1,2800],[201,15,2,2805],[379,10,5,2805]],
  96:[[1419,850,1,2805]],
  98:[[144,223,1,2800]],
  102:[[512,50,1,2805]],
  106:[[1206,33,1,2800]],
  116:[[102,538,1,2800]],
  126:[[1114,700,1,2805],[5107,30,1,2805],[5273,30,1,2805]],
  128:[[2222,664,1,2805]],
  130:[[148,72,10,2800]],
  154:[[3383,683,1,2805]],
  170:[[425,665,1,2805]],
  178:[[101,218,1,2805]],
  184:[[64,215,1,2800]],
  190:[[71,80,1,2805]],
  194:[[491,697,1,2805],[944,30,1,2805]],
  198:[[144,11,3,2800]],
  202:[[186,253,1,2805]],
  204:[[452,93,1,2805],[606,93,1,2805]],
  210:[[970,268,1,2805],[1210,723,1,2805]],
  214:[[953,1,1,2805]],
  216:[[502,672,1,2805],[765,30,1,2805]],
  222:[[808,244,1,2800],[2402,6,5,2805]],
  224:[[476,45,1,2805],[746,45,1,2805]],
  230:[[144,241,1,2800]],
  238:[[351,221,1,2805],[475,224,1,2805],[599,216,1,2805]],
  240:[[9519,854,1,2805]],
  242:[[1241,30,1,2805],[1820,712,1,2805]],
  248:[[52,539,1,2800],[261,543,1,2805]],
  268:[[127,228,1,2800]],
  310:[[413,252,1,2805],[1628,8,5,2805]],
  316:[[147,237,1,2800]],
  382:[[1558,540,1,2800]],
  392:[[372,92,1,2805],[418,581,1,2805]],
  404:[[198,99,1,2805],[255,100,1,2805],[312,101,1,2805],[369,102,1,2805],[426,103,1,2805],[483,104,1,2805],[521,105,1,2805]],
  412:[[257,54,1,2805]],
  456:[[328,699,1,2805]],
  466:[[838,29,3,2805]],
  498:[[996,33,12,2801,-39,32802]],
  504:[[371,217,1,2800],[525,50,1,2805]],
  506:[[310,36,1,2805]],
  510:[[1563,708,1,2805],[3394,158,5,2800]],
  514:[[383,157,3,2805],[581,157,3,2805]],
  516:[[621,7,5,2806]],
  558:[[650,575,10,2805]],
  634:[[282,17,1,2800]],
  638:[[525,109,1,2801,-65,32807]],
  642:[[705,7,5,2805]],
  654:[[561,565,5,2805],[660,565,1,2805]],
  672:[[137,107,1,2805]],
  676:[[154,231,1,2805],[403,231,1,2805]],
  690:[[214,285,1,2805],[283,284,1,2805],[352,283,1,2805],[402,282,1,2805]],
  694:[[104,34,1,2800]],
  700:[[1448,35,1,2805],[1583,34,1,2805],[2114,640,1,2805]],
  734:[[40,138,1,2800]],
  740:[[700,65,1,2805],[757,66,1,2805],[814,67,1,2805],[871,68,1,2805],[928,69,1,2805]],
  742:[[158,291,1,2805],[208,292,1,2805]],
  768:[[230,30,1,2805]],
  788:[[44,43,1,2800]],
  794:[[1514,63,1,2805],[2269,64,1,2805]],
  804:[[52,580,1,2800]],
  808:[[330,551,1,2805],[502,548,1,2805],[734,549,1,2805],[828,4,10,2800]],
  810:[[936,277,1,2802]],
  822:[[181,151,1,2805],[238,165,1,2805],[276,154,1,2805]],
  824:[[3339,89,1,2805],[3553,659,1,2805]],
  826:[[128,537,1,2805]],
  832:[[334,720,1,2805]],
  836:[[3901,213,1,2805]],
  856:[[1297,29,2,2805]],
  868:[[125,2,1,2805]],
  872:[[102,58,1,2800],[1381,1000,1,2805]],
  874:[[1356,155,5,2805]],
  876:[[178,17,1,2805],[307,17,1,2805]],
  882:[[144,17,1,2800]],
  890:[[770,17,1,2805],[1381,22,1,2805]],
  892:[[1069,151,3,2805]],
  894:[[260,3,2,2805]],
  896:[[747,4,5,2806]],
  900:[[88,19,1,2800]],
  910:[[435,30,1,2805],[1022,151,3,2805]],
  914:[[1702,38,1,2805,-37,32784,48],[2230,3,5,2805]],
  920:[[176,247,1,2800]],
  922:[[805,852,1,2805]],
  928:[[726,281,1,2805]],
  930:[[2472,857,1,2805]],
  936:[[374,28,1,2805]],
  938:[[303,93,5,2805,-67,32804]],
  940:[[716,88,1,2805]],
  946:[[424,688,1,2805],[973,30,1,2805]],
  976:[[650,653,1,2805]],
  978:[[208,30,1,2805]],
  996:[[174,23,1,2805],[253,27,1,2805],[303,18,1,2805]],
  998:[[174,28,1,2805],[253,26,1,2805],[303,17,1,2805]],
  1046:[[40,158,3,2800]],
  1048:[[982,577,1,2806]],
  1052:[[48,158,3,2800]],
  1058:[[589,570,5,2805],[688,570,1,2805]],
  1060:[[962,577,1,2806]],
  1088:[[44,541,1,2800]],
  1092:[[115,197,1,2805]],
  1096:[[152,229,1,2800]],
  1100:[[40,296,1,2800]],
  1102:[[853,46,1,2805]],
  1110:[[537,675,1,2805],[1044,1,1,2805]],
  1170:[[1137,22,1,2805]],
  1208:[[2549,707,1,2805]],
  1321:[[570,92,1,2805,-43,32786]],
  1327:[[104,108,1,2800]],
  // Kate's prize after the three Route 34 battles. The dialogue uses no item name.
  1361:[[488,271,1,2805,-18,0x8012]]
};
// Match a complete item-award call before accepting the original operand offset.
// Adding the egg NPC to a Pokémon Center adds one 4-byte entry to its pointer table.
function npcAwardMatches157(row,at,qty,global,itemOpcode=null){
  if(!row)return false;
  const match=(p,words)=>p>=0&&p+2*words.length<=row.length&&words.every((v,i)=>word(row,p+2*i)===v);
  if(global===2800){
    for(let i=0;i<7;i++)if(!match(at-32+i*4,[9,0x8000+i])||!match(at+40+i*4,[10,0x8006-i]))return false;
    for(let i=0;i<6;i++)if(!match(at-4+6*i,[i===0?(itemOpcode??42):42,0x8000+i]))return false;
    return match(at+6,[qty])&&match(at+32,[204,0x8006,28,2800])&&word(row,at+12)<0x4000;
  }
  const set=word(row,at+2);
  return (set===42||set===40)&&match(at-12,[9,0x8000,9,0x8001,itemOpcode??set,0x8000])&&
    match(at+2,[set,0x8001,qty,28,global,10,0x8001,10,0x8000]);
}
function npcGiftOffset157(row,bank,originalAt,qty,global){
  // The Virbank storyline fix in v1.0.1 moves the three-Pecha-Berry gift by 48 bytes.
  const offsets=bank===892&&originalAt===1069?[1069,1073,1021,1025]:[originalAt,originalAt+4];
  return offsets.find(p=>npcAwardMatches157(row,p,qty,global));
}
const EVENT_TM_GIFTS=[ // Script, item operand, original TM, common award.
  [70,323,397,2805],[70,681,397,2805], // The same gift, before/after entering the alley.
  [110,76,371,2800],[770,131,620,2805],[854,4408,354,2805],[890,2057,348,2805]
];
const GAME_CORNER_PRIZES=[
  [1165,251],[1184,265],[1203,276],[1222,277],
  [1253,417],[1272,1037],[1297,402],[1316,359],[1341,371],[1360,416],[1379,337],
  [1404,354],[1423,348],[1448,362],[1467,351],[1486,340],[1505,356],[1530,401],[1555,395],
  [1586,686]
];
const GAME_CORNER_BP=[344,347,359,386,358,406,416,337,350,375,402,414,415,361,378,387,391,404];
function rewriteRewardLine(story,bank,line,needle,replacement){
  const cell=tradeMessage(story[bank],line);
  if(!cell.value.includes(needle))return false;
  cell.write(replacement);
  return true;
}
async function editEventPrizes(editor,options=null,report=null){
  const [scripts,story,itemRows,arm]=await Promise.all([
    editor.read("scripts"),editor.read("story"),editor.read("items"),editor.code("arm9")
  ]);
  const slot=fieldTmBinPatch(scripts[FIELD_TM_BIN_BANK]);
  const field=options?.fieldItems??!!slot;
  let shops=options?.shopTms;
  let machines;
  if(shops==null || shops){
    const code=await editor.code("ov36");
    machines=new Map(GAME_CORNER_BP.map((id,i)=>[id,word(code,0x514a8+8*i)]));
    shops??=[...machines].some(([old,id])=>BB_TM_INDEX.has(id)&&old!==id);
  }
  const burgh=scripts[976],burghReward=word(burgh,650);
  const updatedBurgh=burghReward!==653&&npcAwardMatches157(burgh,650,1,2805)&&
    rewriteRewardLine(story,36,7,"It's Scizorite","Oh hoo, before you go...\ufffeI have a reward for you!");
  if(!field&&!shops)return updatedBurgh;
  const seed=options?.seed??slot?.salt??[...machines.values()].join(",");
  const info=itemRows.map((_,id)=>bbItemInfo(itemRows,id)),installed=installedTmRewardPool(arm);
  const rule=options??savedRuleOptions(arm);
  const filters={...rule,noHeal:rule.noHeal??(!!installed&&!installed.ids.some(id=>info[id]?.healing)),
    noMail:rule.noMail??(!!installed&&!installed.ids.some(bbMail)),
    noXItems:rule.noXItems??(!!installed&&!installed.ids.some(bbXItem))};
  // ROMs made with the old megapiedra filter have no stones in the normal pickup table.
  const megaSource=bbPickupRecords(scripts);
  const megaFiltered=options?.noMegaStones??!megaSource.some(({a,at})=>bbMegaStone(word(a,at)));
  const locations=field&&!megaFiltered?await pickupLocations(editor,scripts):null;
  const stoneSpots=locations?megaSource.filter(rec=>locations.get(rec.member+"/"+rec.at)?.length===1 &&
    word(rec.a,rec.at+6)===1 && !isFixedLegendGift(rec,word(rec.a,rec.at))):[];
  const ordinary=ordinaryRewardPool(info,filters);
  const reusable=range(info.length).filter(id=>bbOrdinary(id,info[id])&&info[id].reusable&&
    !bbMegaStone(id)&&id!==249&&id!==EXP_SHARE&&!excludedRandomItem(id)&&!optionalRewardFilter(id,filters)&&
    !(filters.noHeal&&info[id].healing)&&!(filters.noMail&&bbMail(id)));
  const pick=(ids,key)=>ids[generator(seed,"Premios de eventos/"+key)(ids.length)];
  let changed=updatedBurgh;
  function replace(row,at,id,where){
    const before=word(row,at);
    if(before===id)return;
    putWord(row,at,id);changed=true;
    if(report)report.lines.push(["Premio de evento","",where,bbItemName(before),bbItemName(id),""]);
  }
  function gift(bank,at,id,global=2805){
    return word(scripts[bank],at)===id && (npcAwardMatches157(scripts[bank],at,1,global)||
      npcAwardMatches157(scripts[bank],at,1,global,TM_REWARD_COMMAND));
  }
  function swapStone(row,at,key){
    const original=word(row,at),spots=stoneSpots.filter(({a,at})=>word(a,at)!==original && bbMegaStone(word(a,at)));
    const picked=pick(spots,key);
    if(!picked)return;
    replace(row,at,word(picked.a,picked.at),key);
    replace(picked.a,picked.at,original,picked.type);
  }
  if(field){
    const gifts=new Map();
    for(const [bank,at,id,global] of EVENT_TM_GIFTS){
      if(!gift(bank,at,id,global))continue;
      if(!gifts.has(bank))gifts.set(bank,pick(BB_TM_ITEMS.filter(tm=>tm!==id),bank));
      replace(scripts[bank],at,gifts.get(bank),"Guion "+bank);
      if(installed)putWord(scripts[bank],at-4,TM_REWARD_COMMAND);
    }
    if(gifts.has(70))for(const i of [3,4])rewriteRewardLine(story,42,i,"the move Flash","I hope this TM comes in handy.");
    if(gifts.has(854)){
      const cell=tradeMessage(story[169],80);
      if(cell.value.includes("It's the TM for the move Return."))
        cell.write(cell.value.replace("It's the TM for the move Return.","I hope this TM helps you."));
      rewriteRewardLine(story,169,81,"knows Return","Take care of your Pokémon. They'll get stronger as you train together.");
    }
    if(gifts.has(110))rewriteRewardLine(story,64,1,"I'll give you this","Are you getting enough sleep?\ufffeHere, take this with you!");
    for(const [member,at,check,original,qty,location,bank,line,needle,message] of [
      [1479,289,258,108,1,"Morty’s prize",771,4,"a Dusk Stone","I hope your prize comes in handy."],
      [1575,335,304,251,1,"Whitney’s prize",819,5,"a Silk Scarf","Whitney: I hope you like your prize!"],
      [1611,2715,2684,246,1,"Pryce’s prize",837,4,"NeverMeltIce","Pryce: I hope it serves you well."],
      [1501,162,131,85,1,"Sprout Tower",782,2,"A Leaf Stone","Take this reward for defeating me."],
      [1507,201,168,494,2,"Route 32 fishing gift",785,9,"Lure Ball","I hope these come in handy."],
      [1659,143,102,216,1,"Red Scale exchange",861,1,"this Exp. Share I got from Professor Oak.","a reward in return."]
    ]){
      const row=scripts[member];
      if(word(row,at)!==original)continue;
      insist(npcAwardMatches157(row,at,qty,2805) && word(row,check-2)===183 &&
        word(row,check)===original && word(row,check+2)===qty,"No se reconoce la entrega de "+location+".");
      const next=pick(ordinary.filter(id=>id!==original),location);
      replace(row,at,next,location);
      putWord(row,check,next);
      const cell=tradeMessage(story[bank],line);
      if(cell.value.includes(needle))
        cell.write(member===1659?cell.value.replace(needle,message):message);
    }
    if(gift(88,641,249))replace(scripts[88],641,pick(reusable,"Charcoal Castelia"),"Castelia");
    if(gift(1521,264,249)&&word(scripts[1521],244)===183&&word(scripts[1521],246)===249){
      const next=pick(reusable,"Charcoal Azalea");
      replace(scripts[1521],264,next,"Azalea");putWord(scripts[1521],246,next);
      rewriteRewardLine(story,792,3,"This is Charcoal","I'm sorry--I forgot to thank you.\ufffeHere, take this.");
    }
    if(!megaFiltered && gift(976,650,653)){
      swapStone(scripts[976],650,"Regalo de Burgh");
      if(word(scripts[976],650)!==653)
        rewriteRewardLine(story,36,7,"It's Scizorite","Oh hoo, before you go...\ufffeI have a Mega Stone for you!");
    }
    const corner=scripts[1321];
    if(gift(1321,570,92)&&word(corner,525)===183&&word(corner,527)===92){
      const next=pick(ordinary.filter(id=>id!==92),"Premio de la racha del casino");
      replace(corner,570,next,"Racha del casino");putWord(corner,527,next);
    }
  }
  const corner=scripts[1321],menu=story[692];
  let tmChoices=shops?shuffle(BB_TM_ITEMS.slice(),generator(seed,"MT del casino")):[];
  if(shops && GAME_CORNER_PRIZES.slice(4,19).some(([at,id])=>word(corner,at)!==id))tmChoices=[];
  for(const [i,[at,original]] of GAME_CORNER_PRIZES.entries()){
    if(word(corner,at-4)!==40 || word(corner,at-2)!==0x8004 || word(corner,at)!==original)continue;
    const line=i===19?51:15+i,cell=tradeMessage(menu,line),price=cell.value.match(/ ([\d,]+)$/)?.[1];
    insist(price,"No se reconoce el precio de un premio del casino.");
    const itemLabel=id=>BB_TM_INDEX.has(id)?"TM"+String(BB_TM_INDEX.get(id)).padStart(2,"0"):bbItemName(id);
    const fits=id=>itemLabel(id).length+price.length+1<cell.capacity;
    let next=original;
    if(i<4 && field){
      const pool=reusable.filter(id=>id!==original && fits(id));
      next=pick(pool,"Canje del casino "+i);
    }else if(i>=4 && i<19 && tmChoices.length){
      const index=tmChoices.findIndex(id=>id!==original);
      next=tmChoices.splice(index,1)[0];
    }else if(i===19 && field && !megaFiltered){
      const spots=stoneSpots.filter(({a,at})=>bbMegaStone(word(a,at))&&word(a,at)!==original&&fits(word(a,at)));
      const picked=pick(spots,"Megapiedra del casino");
      if(picked){next=word(picked.a,picked.at);replace(picked.a,picked.at,original,picked.type);}
    }
    if(next && next!==original){
      replace(corner,at,next,"Canje del casino "+price);
      cell.write(itemLabel(next)+" "+price);
    }
  }
  return changed;
}

async function randomizeNpcGifts157(editor,options=null,report=null,onlyFilters=false){
  const scripts=await editor.read("scripts"),items=await editor.read("items");
  const info=items.map((_,id)=>bbItemInfo(items,id));
  let noHeal=options?.noHeal,noMail=options?.noMail,noXItems=options?.noXItems,seed=options?.seed;
  if(noHeal==null||noMail==null||noXItems==null){
    const pool=installedTmRewardPool(await editor.code("arm9"))?.ids;
    if(pool){
      noHeal??=!pool.some(id=>info[id]?.healing);
      noMail??=!pool.some(bbMail);
      noXItems??=!pool.some(bbXItem);
    }
  }
  if(seed==null||noHeal==null||noMail==null){
    // Older images do not store their settings as a separate file. Match the installed
    // field pool. Use only data outside the NPC awards so reapplying is idempotent.
    const fields=bbPickupRecords(scripts).filter(r=>r.member===1240||r.member===1241);
    const fieldIds=fields.filter(r=>!isFixedLegendGift(r,word(r.a,r.at))).map(r=>word(r.a,r.at));
    if(noHeal==null)noHeal=!fieldIds.some(id=>info[id]?.healing);
    if(noMail==null)noMail=!fieldIds.some(bbMail);
    if(seed==null){
      let h=2166136261;
      for(const id of fieldIds)h=Math.imul(h^id,16777619);
      for(const row of await editor.read("wild"))for(const b of row)h=Math.imul(h^b,16777619);
      seed=h>>>0;
    }
  }
  const pool=ordinaryRewardPool(info,{noHeal,noMail,noXItems});
  insist(pool.length>1,"Faltan los objetos de Boundless para sortear los regalos.");
  let changed=0,checks=0;
  for(const [key,locations] of Object.entries(NPC_GIFTS_157)){
    const bank=Number(key),row=scripts[bank];
    for(const [originalAt,original,qty,global,checkDelta,checkVar,duplicateDelta] of locations){
      const at=npcGiftOffset157(row,bank,originalAt,qty,global);
      if(at===undefined)continue;
      const previous=word(row,at);
      const valid=id=>bbOrdinary(id,info[id])||BB_TM_INDEX.has(id);
      if(!valid(previous)||bbMegaStone(previous))continue;
      const checkAt=at+checkDelta,duplicateAt=at+duplicateDelta;
      if(checkDelta!==undefined&&(word(row,checkAt-2)!==183||word(row,checkAt+2)!==qty||
        word(row,checkAt+4)!==checkVar||!valid(word(row,checkAt))))continue;
      if(duplicateDelta!==undefined&&(!npcAwardMatches157(row,duplicateAt,qty,global)||!valid(word(row,duplicateAt))))continue;
      // Several older versions randomized 2805 and a subset of 2800, including
      // preselected TMs. Keep those choices. The extra 914 branch is the very
      // same gift when the bag is full, so its capacity test must use one item.
      let next=previous;
      if(duplicateDelta!==undefined){
        const fallback=word(row,duplicateAt);
        if((next===original||(!BB_TM_INDEX.has(next)&&BB_TM_INDEX.has(fallback)))&&fallback!==original)next=fallback;
      }
      const tutorial=bank===872&&originalAt===102;
      const filtered=optionalRewardFilter(next,options??{});
      if(onlyFilters&&!filtered&&!optionalRewardFilter(original,options??{}))continue;
      if(filtered||(!onlyFilters&&next===original&&!info[next]?.reusable&&!tutorial)){
        const choices=pool.filter(id=>id!==next);
        next=choices[generator(seed,"Regalo NPC "+bank+"/"+originalAt)(choices.length)];
      }
      if(next!==previous){
        putWord(row,at,next);changed++;
        if(report)report.lines.push(["Regalo de un personaje",bank,"Guion "+originalAt.toString(16),bbItemName(previous),bbItemName(next),qty+" ud."]);
      }
      for(const [exists,p] of [[checkDelta,checkAt],[duplicateDelta,duplicateAt]]){
        if(exists!==undefined&&word(row,p)!==next){putWord(row,p,next);checks++;}
      }
    }
  }
  for(const [enabled,member,at,original,qty,global,bank,line,oldName,newText] of [
    [options?.noExpShare,88,883,EXP_SHARE,1,2805,53,2,"Exp. Share","I hope your prize helps you raise your Pokémon!"],
    [options?.noXItems,872,102,58,1,2800,170,2,"X Defend","A Trainer's judgment about when to use items or moves matters in battle!"]
  ]){
    if(!enabled)continue;
    const row=scripts[member],slot=npcGiftOffset157(row,member,at,qty,global);
    if(slot===undefined||word(row,slot)===original)continue;
    const bankData=(await editor.read("story"))[bank],message=tradeMessage(bankData,line);
    if(message.value.includes(oldName)){message.write(newText);changed++;}
  }
  if(report)report.npcGifts157=changed;
  return !!(changed||checks);
}

// Mantener R muestra los tipos de cada combatiente junto a su barra de PS.
const TYPES157_SIZE=4888;
async function makeTypes157(ed,address){
  const base=0x21dda60,overlay=await ed.code("ov168"),code=bbDexHex("f0b585b0040007f679ff8b482058000e032108426cd189480088000a012108400090002725004035286800285cd0286f010759d5810057d56e21695c01910098002802d000294fd044e07d48006800284ad0aaf76bf8002846d006004068002842d0390098f72cff00283dd00290b16800290cd00969002909d0039184f7e0fd0100039867f7caf8002800d1029884f7b5ff0200010a0006000e122824d8122922d8884202d2030008001900431c58434008401801300199884215d0002905d105b42800390000f089f805bc0123db071a4303e0032292073a4300206e21685420002900baf708ff84350137062f9bd305b0f0bd002801d4524b1847f0b581b0410016d40404240c380010f6f3fe0500210a2406240e00228c4200d1042200f018f88c4210d021002800082200f011f80ae04402444d6419380010f6dbfe802202cc02c0013afbd101b0f0bc01bc3f48004707b50123013200f007f800980199029a002300f001f807bdffb50700890139a3ce180425039bed183178ff292cd0029a0723490822d3d008000207241440a4000019ec086401001907242c4064080019c01900910399002901d0042100e001210124254202d009010f2400e0f02401930378234019430170019b00990132013bd7d101360135cfe7ffbdf0b589b004004d021a482d182068694616f60ef9019e184836180227606c0130400101221202121a3018290000f010f8012080028019626c0132520100f008f8012000022d183618013fe7d109b0f0bd08c808c1043afbd1704700bf600400003001000440421f02f9cc010200902302930f1f0200902302000040067c0810207c003844444438007c14143448007c0810087c007814141478007c40404000ffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c404040003c4040403c003844444444007c1010107c00781414147800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1c2040201c003844444438007c404040007814141478007c44444438003844444438007c1414344800ffffffffffffffffffffffffffffffffffffffffffffff1c2040201c007c545444007c0810207c007c545444007c0810207c00384444443800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff04047c040400447c44007c545444007c14143448007c1414344800781414147800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c1414344800384444443800384444444400781414147800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c5454542800447c44003844444444007c1010107c00384444443800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c141404007814141478007c0810207c0004047c0404007814141478004854545424007c0810087c00781414147800ffffffffffffffffffffffffffffffffff7814141478003844444444007c545444007c1414344800384444443800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c141404003c4040403c007c54544400384454543400384444443800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7814141478003844545434003c4040403c00781414147800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c14141408007c404040007814141478007c0810207c0004047c040400781414147800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c545444007c404040007c5456450038444444440004047c0404007c1414344800447c4400384444444400384444443800ffffffffffffffffffffffffffffff7c1414140800485454542400447e45003844542458003c4040403c00447c4400384444444400384444443800ffffffffffffffffffffffffffffffffffffffff7c1010107c00447c44007c545444007c40404000384444443800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7c44444438007c14143448007814141478003844545434003844464538007c0810207c00ffffffffffffffffffffffffffffffffffffffffffffffffffffffff485454542400447c44007c0810207c00447c44007c5454440048545454240004047c0404007c1414344800384444443800ffffffffffffffffffffffffffffff7c1010107c007814141478007c4444443800781414147800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff080454140800ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000");
  insist(!(address&3),"Dirección no alineada para las barras de combate.");
  for(const [offset,target] of [[6, 33808124], [82, 35520812], [100, 35450560], [124, 35368000], [132, 35246620], [142, 35368956], [228, 35589880], [266, 33844980], [314, 33844980], [492, 33866764]]) bbDexBranch(code,offset,address+offset,target);
  for (const pointer of [584, 592]) new DataView(code.buffer,code.byteOffset).setUint32(pointer,address+1816,true);
  const hooks=[[35584138, 33808124, 0], [35589956, 33672440, 244]];
  for(const [pc,original] of hooks){
    const expected=new Uint8Array(4);
    bbDexBranch(expected,0,pc,original);
    insist(expected.every((b,i)=>overlay[pc-base+i]===b),"Esta versión de las barras de combate no es compatible.");
  }
  for(const [pc,,offset] of hooks) bbDexBranch(overlay,pc-base,pc,address+offset);
  return code;
}

// Hold SELECT in Fight to inspect the highlighted move. Y is reserved for Mega Evolution.
const MOVE_INFO157_SIZE=1236;
function makeMoveInfo157(ov168,address){
  const pc=0x021eb206,at=pc-0x021dda60;
  insist(!(address&3) && bbDexHex("52f679fe").every((b,i)=>ov168[at+i]===b),"La entrada del menú Lucha no coincide con esta ROM.");
  const bytes=bbDexHex("f0b583b06f48019004e0f0b583b02c006d48019048f572fc0500a06d02280bd0052800d08ae001986749884200d085e0206f013000d081e0e66e0127bf023e4214d048f56dfcc00873d2be430021614800f085f8614800f082f85f4800f07ff8e6665f48205852f5edfd62e0e80865d3a06ec005000f032860d8a16d052914d1010053482058012801d1a52011e0a26ed202920f032a51d292004c481018205800284bd0c5f60cfb03e040004d494018205a002842d002904c4be35a20200c21202251f5b1fb050033d00a2151f536fd28682c210902401800210122120202c0013afcd165229200013a0298022100f040f865229200023a0298282100f039f8029800f079f83e43324800f01af8334800f017f8304800f014f8e66630482658f768f560300052f58dfdf760280051f5d5fb019903b0f0bc01bc0847280003b0f0bd20b57f002558280056f54dfc002804d03e432800002156f53cfc20bd20b57f003e4204d0be432058012156f532fc20bdf0b583b007000e001c4be35a0020022152f5ebff002819d00290390053f5fdf8070010d01448205800901448022e00d1144801902800042132003b002cf5bbfa380052f5d6fe029853f50bf803b0f0bd00bfe7b11e02dbb41e0230030000200200007c01000018020000f8010000ac020000f0020000a8020000c40200004a0400004a0c0000f0b581b0270004004749795a502052f593fe060050d050a000f05df8200000212bf532fd112800d9122000015fa1081800f051f89721022200f040f8300052f59bfe47a000f047f8200003212bf51cfd002801d145a00de001280ed134a100200a5a002a05d0a24201d00230f8e741a000e044a000f02ff801e000f037f844a000f029f820002bf565ff002803d044a000f021f809e0200004212bf5f5fc00f025f83000252152f549ff0421132200f005f8300052f55afe01b0f0bd10b582b018483858009019480190280033002cf52ffa02b010bd10b504002178002904d0300052f52bff0134f7e710bdb0b50400642700250021bc4202d3e41b0131fae70d4301d1012f03d13031300052f516ff642f01d10a27ede70a2f01d10127e9e7b0bd00bfa8020000c40200004a0400000c00200031004400450052005a00650075009500a200f3001b01490170017e010302cd026d0300005469706f200000bf506f74656e636961200000bf6e696e67756e6100736567fa6e2065666563746f0000bf007661726961626c650000bf0020202050726563697369f36e200000bf73696e2074697261646100004e6f726d616c000000000000000000004c756368610000000000000000000000566f6c61646f7200000000000000000056656e656e6f0000000000000000000054696572726100000000000000000000526f6361000000000000000000000000426963686f000000000000000000000046616e7461736d610000000000000000416365726f0000000000000000000000467565676f000000000000000000000041677561000000000000000000000000506c616e746100000000000000000000456ce963747269636f000000000000005073ed717569636f00000000000000004869656c6f000000000000000000000044726167f36e0000000000000000000053696e69657374726f00000000000000486164610000000000000000000000003f000000000000000000000000000000");
  for(const [offset,target] of [[20, 33808124], [66, 33808160], [102, 33849924], [164, 35368128], [194, 33844776], [204, 33845564], [294, 33849924], [302, 33844956], [330, 33865704], [344, 33865684], [364, 33865684], [386, 33851228], [398, 33851788], [430, 33692968], [436, 33850724], [442, 33851348], [518, 33850672], [536, 33690240], [566, 33850736], [580, 33690240], [638, 33691468], [658, 33690240], [670, 33851188], [684, 33850724], [710, 33692968], [730, 33851188], [772, 33851188]])bbDexBranch(bytes,offset,address+offset,target);
  const rpc=0x021eb4e0,rat=rpc-0x021dda60;
  insist(bbDexHex("52f60cfd").every((b,i)=>ov168[rat+i]===b),"El menú de combate rotatorio no coincide con esta ROM.");
  bbDexBranch(ov168,at,pc,address);
  bbDexBranch(ov168,rat,rpc,address+10);
  return bytes;
}

// PokemonStatus_ProcInit takes a temporary child heap when the reminder
// opens the replacement screen. DS mode can have just under 1 MiB available
// after the randomizer's ARM9 extensions. Reduce the reservation by 64 KiB.
async function fitPokemonStatusHeap(ed){
  const overlay=await ed.code("ov207"),offset=0x214a;
  const original=bbDexHex("0822012042215204012642275bf0f1fd");
  const patched=bbDexHex("0f22012042211204012642275bf0f1fd");
  const matches=bytes=>bytes.every((value,i)=>overlay[offset+i]===value);
  if(matches(patched))return false;
  insist(matches(original),"La reserva de memoria de la ficha Pokémon no coincide con Boundless.");
  overlay.set(patched,offset);
  return true;
}

// The radar extends only the Xtransceiver overlay. Its capture state comes
// from the existing challenge data; it does not allocate any save fields.
const CAPTURE_RADAR_ADDRESS=0x021a0ac0;
const CAPTURE_RADAR_STORAGE=0x1dd00000;
const CAPTURE_RADAR_CODE="80b5024908600249884780bda8111a0235790102f0b59db015000c00bd4b9847be4e3068002800d172e1bb480068002800d06de10895a069b94988470c903068b8498847b8498847b84e0f90b0470400b74810a9acc8acc1acc8acc1acc8acc100880880ad480068b249884706210d91b349012809941fdbb24db34f8c4234d890360f98b047b14988422ed0a34d2868af490968884704002868ae498847002c0dd021794a1e042a09d83020014310aff981a94d072017e09f4da04f15e00721099b194001228a40d9084018017908200a230d930a4203d0a14d03d1a14f02e09e4dfbd0a04f00d00d90079501220a200e21009101900f9202920024022505221c239a4e200029000692b04782490860002800d1fce005979549964a964b665a16531e5b6652a41c202cf8d1934988470400934a44320f99904718200e90009001950027e0260a96200039003a00330004958b4da84704200b90049900910190200039003a003300854da84703250f9800900195200039000e9a0a9b804eb0470f98009001956f22200039000a9b7c4eb047572004900090019520000a9739000e9a0f9f3b00764eb047049800900195df2120000e9a3b00714eb04709201a2600960e9601900a21049134220392cc2320006b4fb84700960d98019020000499039a2b00b84700950b9801900e210b26200032002b00b847009501951421200032002b00b8470095019520000e9932002b00b847594e3c366020089f3900b047050008203900b0470e90072000900b980190544b049420000b9529000c9a00f0bbf84021504e0f983a00b04704003c48401c099a824203d200214c4b200098474b4a1c324b490e9d280090474a4b20000b9f39002a00984790362000b0473800434988471f21009106990191002802d00a9f3b0001e0414b0a9f049c20000b9d29000c9e320000f087f83a2000900d980190200029003200079b00f07df80620562100910190200029003200059b00f073f82a4c70340e98a0472800a0470e4d28682f4ca04728682834a0472d49380088470f99880600682b4c22882b4b1a80c005c00f2a4a106027802a4a380090471db0f0bdc5d71902ac111a02a8111a024db81902f571010245750102818c0102680f1a024d222302cc0f1a02d4101a02ff03000092101a0236101a02ff1f0000a4111a020d7a010272101a02ee0f1a02b2101a029a0f1a021a111a02c180040240010005b0111a0256111a02f5840402f970040216101a02e541020201470202f985040276111a022149020280111a02458204027d5b040250000004d4111a02d0111a02994c0402f0b583b016000c000290144a002b02d0200019009047099d089f0022104b200031009847d12808d30e4920000b4a90470022200031000a4b98470096a9022031094a0a400192e021081ac0030114074d02983a002300a84703b0f0bd158604028928020280111a0220fc0000291d020270b50400124e3068002819d011498847306811498847002535601049280088470f4801680f4a280090470f4800880f4908800f480f49425b6a52ad1c202dfad10d48002101600d492000884770bdc046ac111a02b5840402118204027d5b0402d0111a02994c0402d4111a0250000004b0111a0240010005a8111a029dd81902450078007400720061003a002000300020006300610074006300680065007300ffffffffffffffffffffffffffffffff000046006900720073007400200065006c0069006700690062006c006500200063006100740063006800ffffffffffffffff00005200410044004100520020004f00460046004c0049004e004500ffffffffffff000043004100540043004800200041005600410049004c00410042004c004500ffffffffffffffff00004e0055005a004c004f0043004b004500200052004100440041005200ffff00004e006f002000770069006c006400200065006e0063006f0075006e00740065007200730020006800650072006500ffffffffffffffffffffffff00005200450043004f00560045005200590020004d004f0044004500ffffffff00004e004f00200045004e0043004f0055004e005400450052005300ffffffff00004300410054004300480020005500530045004400ffffffffffffffffffffffff000055006e006c006f0063006b00730020006100660074006500720020004200690061006e00630061002700730020007400750074006f007200690061006c00ffffffffffff00005300680069006e006900650073002000630061006e0020007300740069006c006c002000620065002000630061007500670068007400ffffffff00000000c3242435c749ca6ffd7ff16aff26df418641ed470000000000000000000000f0010101000000ffff430075007200720065006e00740020006c006f0063006100740069006f006e00ffff0000efbeadde00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000d4d4";
const CAPTURE_RADAR_HOOKS=[
  [0x219acd6,"7cf62dfe",0x021a0ac0],
  [0x219d5a2,"00f00ff9",0x021a0ad4],
  [0x219d5f6,"00f051f9",0x021a0ee8]
];


const GROTTO_RADAR_SIZE=0xa0+292+4;
function patchGrottoRadar(code,address){
  const patches=[
    [0x21a0b40,0x980f3690,0xcc,true],
    [0x21a0b50,0x680949af,0xdc,true],
    [0x21a0b80,0x40199b09,0xec,false]
  ];
  for(const [pc,signature,entry,extra] of patches){
    const p=pc-CAPTURE_RADAR_ADDRESS;
    insist(dword(code,p)===signature && (!extra || [0x47b0,0x4788].includes(word(code,p+4))),
      "No se reconoce la consulta de captura del Holomisor.");
    bbDexBranch(code,p,pc,address+entry);
    if(extra)putWord(code,p+4,0x46c0);
  }
}

async function installCaptureRadar(ed,arm){
  if(dword(arm,0x19e88)===0x8800308e)return false;
  const wipe=extensionRegions(arm).find(r=>r.size===WIPE_SIZE && dword(arm,r.start+r.size-4)===WIPE_TAG);
  insist(wipe,"Falta el lector de rescates Nuzlocke para el radar.");
  const meta=await ed.overlay(259),base=dword(meta.entry,4),ramSize=dword(meta.entry,8);
  const bytes=bbDexHex(CAPTURE_RADAR_CODE),wipePointer=0x021a11a4-CAPTURE_RADAR_ADDRESS;
  insist(dword(bytes,wipePointer)===0xdeadbeef,"El código del radar está incompleto.");
  const grotto=extensionRegions(arm).find(r=>r.size===GROTTO_RADAR_SIZE && dword(arm,r.start+r.size-4)===STATIC_CAPTURE_MARK);
  if(grotto)patchGrottoRadar(bytes,grotto.address+0xa0);
  new DataView(bytes.buffer).setUint32(wipePointer,wipe.address+WIPE_AWARD.length/2+1,true);
  insist(base===0x21998c0 && dword(meta.entry,12)===0 && (dword(meta.entry,28)>>>24)===3,
    "El Holomisor de esta ROM usa una distribución de memoria distinta.");
  const packed=await ed.bytes(meta.lo,meta.hi),overlay=bbBlzUnpack(packed).decoded;
  const dataAt=CAPTURE_RADAR_ADDRESS-base,alreadyInstalled=meta.lo===CAPTURE_RADAR_STORAGE;
  const output=new Uint8Array(dataAt+bytes.length);
  insist(overlay.length===ramSize && (alreadyInstalled?overlay.length===output.length:overlay.length===dataAt) &&
    base+output.length<=0x021a1b20,"El ejecutable del Holomisor tiene otro tamaño.");
  output.set(overlay);
  for(const [pc,signature,target] of CAPTURE_RADAR_HOOKS){
    const patch=new Uint8Array(4),offset=pc-base;
    bbDexBranch(patch,0,pc,target);
    const expected=alreadyInstalled?patch:bbDexHex(signature);
    insist(expected.every((value,i)=>overlay[offset+i]===value),"La pantalla de contactos del Holomisor tiene otro formato.");
    output.set(patch,offset);
  }
  output.set(bytes,dataAt);
  if(alreadyInstalled){
    localizeNativeText(output,NATIVE_ENGLISH_TEXT,0xffff);
    localizeNativeText(overlay,NATIVE_ENGLISH_TEXT,0xffff);
    insist(output.every((value,i)=>overlay[i]===value),"El radar del Holomisor ya instalado tiene otro formato.");
    return false;
  }
  const size=0x6000;
  const dest=CAPTURE_RADAR_STORAGE,end=dest+size;
  const head=await ed.ndsHeader(),armEnd=dword(head,32)+dword(head,44)+12;
  insist(armEnd<=dest && end<=0x1e000000,"El espacio del radar se solapa con otro ejecutable.");
  await ed.checkFreeFiles(dest,size);
  const target=await ed.bytes(dest,end);
  insist(target.every(value=>value===255),"El espacio previsto para el radar del Holomisor ya contiene datos.");
  target.set(bbBlzPack(output,size,0));
  const check=bbBlzUnpack(target).decoded;
  insist(check.length===output.length && check.every((value,i)=>output[i]===value),"No se ha podido verificar el radar del Holomisor.");
  const slot=dword(head,72)+dword(meta.entry,24)*8,entry=await ed.bytes(slot,slot+8);
  const fat=new DataView(entry.buffer,entry.byteOffset,8),region=new DataView(meta.entry.buffer,meta.entry.byteOffset,32);
  fat.setUint32(0,dest,true);fat.setUint32(4,end,true);
  region.setUint32(8,output.length,true);region.setUint32(28,0x03000000|size,true);
  await ed.updateHeader(end);
  return true;
}

const CAPTURE_HUD_MARK=0x31444843;
const CAPTURE_HUD_CODE="f0b581b00d000600144a904704003668306800280dd18036b07fc00709d1104928008847002804d00e498847002803d00324200001b0f0bd0b4f38680028f8d0b8680028f5d109492800884731682137b8470028edd10224ebe7c04671bf190265b01b02adcd01026021230245ac1b02f0b58fb004000868002840d00d0006a9204a90476f20285c0490022801d0022100e01d49fe201d4a079b049d002d01d01b2500e033256d01049e064004969818039060694019029000270320c04300900f2601977a0002980592835a049802280ed1009a019c121d1800d0403040c51f022d00d24018904004430c2af3d300e01c000398059a84527f1c102fe2d10fb0f0bdc0460dc40402feff000020014006f0b581b00d00040040690d498847002d0dd006000b4f3900b8318847002806d03000b847002802d1200000f00ff8064a200029009047200000f02ef801b0f0bdbd041802356b01021d861902b0b5456a002d15d0040028680a49884728680a498847042009498847062009492a5a4252801c1028fad107492800884700206062b0bdc046b5840402118204027d5b0402bc0500054da20302f0b58db0050040698349884783498847002819d0040082498847012814db81480068c00510d58049200088477f49884707007f4eb0470c90800a05d190363800b0477c49884204d12800fff7b3ff0db0f0bd794920008847070078492000884707210c9a1140d208ba181279ca40d10701d0012200e00222002804d00079401e052800d202226c6a002c0ad0207c9042ddd06849c5316d484180022a29d06d4928e0ac8901260e20022300930190029604201d21624f0c923200b8470028c6d00700009614215f4b200032005e4ca047002800d19ee00400076006205b490a18121f12882252801c1028f8d16c620c9acce75749818001d0584900e05649c1805749018122745749418120685649884756490a000f00443200210500904701260c960e200090019605210a910623089328003200b8470c200490009001960321099102260a2307930b9528003200474fb8470820059000900c98019004272800310035003a00049b404eb0470a99009101950b982a000695089bb0470999009101950b9d28003a00079b384eb0470c980090099a019228000a993b00334eb047069e00960197092228000999079b2f4da847009601970b220b9d28003900059b2a4eb0470c98009001970d222800089e31003b00254da84700970c9801900b9d2800310032003b00204eb047069b00930a980190072128000a00b04720681c4d29003431884720685c35a8471949380088471ce71649fae7bd041802d96a01024d22230200100004f571010245750102818c0102ff1f00000d7a0102efbefecac1800402284e1d02fda10302c0050005463700002f4a0000f1530000f662000078730000ff7f0000f5840402f9700402118204027d5b040210b50400024a90472000fff7bdfe10bdd986190210b50400fff790fe01492000884710bdfd85190210b50400fff786fe01492000884710bdb9861902";
const CAPTURE_HUD_OFF={status:0,draw:0x70,gear:0x110,noGear:0x420,freeGear:0x434,freeNoGear:0x448};
async function captureHudEdition(file){
  const ed=romEditor(file),arm=await ed.code("arm9");
  if(dword(arm,0x19e88)===0x8800308e)return null;
  const regions=extensionRegions(arm);
  if(regions.some(r=>dword(arm,r.start+r.size-4)===CAPTURE_HUD_MARK))return null;
  const wipe=regions.find(r=>r.size===WIPE_SIZE && dword(arm,r.start+r.size-4)===WIPE_TAG);
  insist(wipe,"Falta el registro de rescates Nuzlocke para los indicadores.");
  const battle=await ed.code("ov168");
  const table=dword(arm,0xfb0)-0x2004000,addr=dword(arm,0x773f0);
  insist(regions[0].address+regions[0].size===addr,"Memoria de indicadores desconocida.");
  const code=bbDexHex(CAPTURE_HUD_CODE),size=code.length+4;
  const out=new Uint8Array(arm.length+size+16),v=new DataView(out.buffer);
  out.set(arm.subarray(0,table));
  out.set(code,table);
  out.set(arm.subarray(table),table+size);
  const pointers=[];
  for(let p=0;p+4<=code.length;p+=4)if(dword(code,p)===0xcafebeef)pointers.push(p);
  insist(pointers.length===1,"Falta el lector de rescates de los indicadores.");
  v.setUint32(table+pointers[0],wipe.address+WIPE_AWARD.length/2+1,true);
  v.setUint32(table+code.length,CAPTURE_HUD_MARK,true);
  v.setUint32(0xfb0,0x2004000+table+size,true);
  v.setUint32(0xfb4,0x2004000+out.length,true);
  v.setUint32(0x773f0,addr+size,true);
  v.setUint32(out.length-16,addr,true);
  v.setUint32(out.length-12,size,true);

  const bv=new DataView(battle.buffer,battle.byteOffset,battle.byteLength);
  const status=0x21efbd8-0x21dda60,draw=0x21f1458-0x21dda60;
  insist(dword(battle,status)===0xf9caf7ac && dword(battle,draw)===0xb089b530 &&
    dword(battle,draw+4)===0x24361c05,"No se reconoce la marca de captura del combate.");
  bbDexBranch(battle,status,0x21efbd8,addr+CAPTURE_HUD_OFF.status);
  bv.setUint32(draw,0x47184b00,true);
  bv.setUint32(draw+4,addr+CAPTURE_HUD_OFF.draw+1,true);
  // Boundless's field reads the expanded dispatch table in the SDK autoload area.
  for(const [id,update,free,drawIcon,eraseIcon] of [
    [0,0x219861d,0x21985fd,"gear","freeGear"],
    [3,0x21986d9,0x21986b9,"noGear","freeNoGear"],
    [5,0x21986d9,0x21986b9,"noGear","freeNoGear"],
    [8,0x219861d,0x21985fd,"gear","freeGear"]
  ]){
    const p=0x9abc0+0x2213ed8-0x21fd080+28*id;
    insist((id===0 || dword(arm,p-4)===id) && dword(arm,p+4)===update && dword(arm,p+16)===free,
      "No se reconoce la pantalla inferior del juego.");
    v.setUint32(p+4,addr+CAPTURE_HUD_OFF[drawIcon]+1,true);
    v.setUint32(p+16,addr+CAPTURE_HUD_OFF[eraseIcon]+1,true);
  }
  fitBootHeap(out);
  ed.replaceCode("arm9",out);
  await ed.reserveBattleArm(0x93ca4);
  return ed.result();
}

const BATTLE157_TAG=0x37354242;
const BATTLE_TYPES_ES=["Normal","Lucha","Volador","Veneno","Tierra","Roca","Bicho","Fantasma","Acero",
  "Fuego","Agua","Planta","Eléctrico","Psíquico","Hielo","Dragón","Siniestro","Hada"];
const BATTLE_TYPE_GLYPHS={
  A:"7814141478",B:"7c54545428",C:"3844444444",D:"7c44444438",E:"7c545444",F:"7c141404",
  G:"3844545434",H:"7c1010107c",I:"447c44",K:"7c102844",L:"7c404040",M:"7c0810087c",
  N:"7c0810207c",O:"3844444438",P:"7c14141408",R:"7c14143448",S:"4854545424",
  T:"04047c0404",U:"3c4040403c",W:"7c2010207c",Y:"0408700804","?":"0804541408"
};

function localizeBattlePanels(arm){
  const region=extensionRegions(arm).find(({start,size})=>dword(arm,start+size-4)===BATTLE157_TAG);
  if(!region)return false;

  const start=region.start, moves=start+((TYPES157_SIZE+3)&~3);
  insist(moves+MOVE_INFO157_SIZE<=start+region.size-4 &&
    word(arm,start)===0xb5f0 && word(arm,moves)===0xb5f0,"No se reconoce el panel de combate.");
  let changed=false;
  function label(at,original,english,capacity=original.length+1){
    const matches=text=>arm[at+text.length]===0 && Array.from(text,(c,i)=>c.charCodeAt(0)===arm[at+i]).every(Boolean);
    if(matches(english))return;
    insist(english.length<capacity && matches(original),"No se reconoce un texto del panel de combate.");
    arm.fill(0,at,at+capacity);
    for(let i=0;i<english.length;i++)arm[at+i]=english.charCodeAt(i);
    changed=true;
  }
  if(![MOVE_PANEL_STYLE_V1,MOVE_PANEL_STYLE_V2,MOVE_PANEL_STYLE_MARK].includes(dword(arm,moves+0x4e0))){
    for(const [offset,original,english] of [
      [0x350,"Tipo ","Type "],[0x358,"Potencia ","Power "],[0x364,"ninguna","none"],
      [0x36c,"según efecto","by effect"],[0x388,"   Precisión ","   Accuracy "],
      [0x398,"sin tirada","no roll"]
    ])label(moves+offset,original,english);
    BB2_TYPE_NAMES.forEach((name,i)=>label(moves+0x3a4+16*i,BATTLE_TYPES_ES[i],name,16));
  }

  // The R shortcut draws type names from 64-byte tiles of bitmap columns.
  // Match the native glyph size and use the original 0xff terminator.
  const typeNames=[...BB2_TYPE_NAMES,"?"];
  typeNames.forEach((name,i)=>{
    const at=start+0x258+64*i,columns=bbDexHex([...name.toUpperCase()].map(c=>BATTLE_TYPE_GLYPHS[c]+"00").join(""));
    insist(columns.length<64,"El nombre de tipo no cabe en las barras de combate.");
    const slot=new Uint8Array(64).fill(0xff);
    slot.set(columns.subarray(0,columns.length-1));
    if(slot.every((value,j)=>arm[at+j]===value))return;
    arm.set(slot,at);
    changed=true;
  });
  return changed;
}

const MOVE_PANEL_STYLE_V1=0x3156504d, MOVE_PANEL_STYLE_V2=0x3256504d, MOVE_PANEL_STYLE_MARK=0x3356504d;
// Assembled from nativo/panel-ataques.s. The gap retains the original print
// helpers and the effect-power list. Neither patch grows the Battle region.
const MOVE_PANEL_FRAME_CODE="10b504680321c9012000124a124b0cc008c008c00cc008c008c00139f7d10f4a002100f00af8102100f007f8232100f004f8572100f001f810bdc808800207230b409b00c0180019202302602030013bfbd17047ccccccccbcbbbcbbdddddddd00000000f0b581b0270004005f49795a502000f049f9060000d1b2e02000002100f046f9112800d9122074a1085c401800f021f82000022100f03af902285bd8000154a1401800f016f855e0";
const MOVE_PANEL_STATS_CODE="042100f044f8300000f0d3f82fa0fff7b6ff2000032100f0cff8002801d12da00ce001280dd11c490888002803d0a04203d00231f8e729a000e02ba0fff79fff01e0fff7a7ff6c2100f021f8300000f0b0f828a0fff793ff200000f0aef8002803d026a0fff78bff09e02000042100f0a3f8fff78fff3000252100f09cf8bf2100f005f8300000f095f801b0f0bd132268e7c04601c0dec002c0dec0202f2053746174757300000000000000202f20506879736963616c0000000000202f205370656369616c0000000000005077722e2000c0466e6f6e6500c046007661726961626c6500c0460062792065666665637400c0464163632e2000c0466e6f20726f6c6c00";
const MOVE_PANEL_STYLE_CALLS=[
  [0x26a,0x02048530], [0x278,0x02021280], [0x290,0x02021280],
  [0x358,0x02048570], [0x366,0x02021280], [0x39e,0x02048570],
  [0x3aa,0x0202174c], [0x3be,0x02021280], [0x3ca,0x02048734], [0x3d6,0x02048564]
];

async function applyMovePanelPalette(editor){
  const graphics=await editor.read("battleGraphics");
  const checkPalette=row=>insist(row?.length===0x228 && dword(row,0)===0x4e434c52,
    "No se reconoce la paleta del menú Lucha.");
  const emptyMove=graphics[0x1cf];
  checkPalette(emptyMove);
  const shades=[13,9,8].map(index=>word(emptyMove,0x28+2*index));
  let changed=false;
  // The text bank has unused magenta entries 11–13 in both ordinary
  // palettes and both Pokéstar equivalents. Keep the existing UI colors.
  for(const id of [0x167,0x168,0x1ed,0x1ee]){
    const palette=graphics[id],at=0x1c8;
    checkPalette(palette);
    insist(word(palette,at+20)===0x2584,"No se reconoce el banco de texto del menú Lucha.");
    for(const [index,color] of shades.entries()){
      const target=at+2*(11+index),current=word(palette,target);
      if(current===color)continue;
      insist(current===0x7c1f,"El banco de texto del menú Lucha ya usa esos colores.");
      putWord(palette,target,color);
      changed=true;
    }
  }
  return changed;
}

async function upgradeMovePanelStyle(editor,arm){
  const battle=extensionRegions(arm).find(({start,size})=>dword(arm,start+size-4)===BATTLE157_TAG);
  if(!battle)return false;
  const moveAt=(TYPES157_SIZE+3)&~3;
  const start=battle.start+moveAt,pc=battle.address+moveAt;
  const revision=dword(arm,start+0x4e0);
  insist(moveAt+0x4e4===battle.size-4 && [0,MOVE_PANEL_STYLE_V1,MOVE_PANEL_STYLE_V2,MOVE_PANEL_STYLE_MARK].includes(revision),
    "No se reconoce el espacio del panel de ataques.");
  const paletteChanged=await applyMovePanelPalette(editor);
  if(revision===MOVE_PANEL_STYLE_MARK)return paletteChanged;

  if(revision!==MOVE_PANEL_STYLE_V2){
    const frame=bbDexHex(MOVE_PANEL_FRAME_CODE);
    if(revision===MOVE_PANEL_STYLE_V1)arm.set(frame.subarray(0,0x64),start+0x1f8);
    else installMovePanelLayout(arm,start,pc,frame);
    for(const offset of [0x1f0,0x1f4,0x324]){
      const ink=word(arm,start+offset);
      insist((ink&31)===10,"No se reconoce el fondo del texto del panel de ataques.");
      putWord(arm,start+offset,(ink&~31)|11);
    }
  }
  // The original name/description renderer reads the Fight heap at 0x2c4.
  // The adjacent 0x2a8 field is a pointer, not a heap ID.
  const heapField=dword(arm,start+0x320);
  insist(heapField===0x2c4 && heapField===dword(arm,start+0x1ec),
    "No se reconoce el campo de memoria del menú Lucha.");
  const view=new DataView(arm.buffer,arm.byteOffset);
  view.setUint32(start+0x3e4,heapField,true);
  view.setUint32(start+0x4e0,MOVE_PANEL_STYLE_MARK,true);
  return true;
}

function installMovePanelLayout(arm,start,pc,frame){
  const hooks=[[0xcc,0x0204713c,0x1f8],[0x102,pc+0x1f8,0x25c]];
  const branch=new Uint8Array(4);
  for(const [offset,target] of hooks){
    bbDexBranch(branch,0,pc+offset,target);
    insist(dword(arm,start+offset)===dword(branch,0),"No se reconoce el dibujo del panel de ataques.");
  }

  const stats=new Uint8Array(0x190);
  stats.set(bbDexHex(MOVE_PANEL_STATS_CODE));
  const types=[...BB2_TYPE_NAMES,"?"],names=0x454-0x350;
  let cursor=names+types.length;
  for(const [index,name] of types.entries()){
    insist(cursor+name.length<stats.length,"El nombre de tipo no cabe en el panel de ataques.");
    stats[names+index]=cursor-names;
    for(const letter of name)stats[cursor++]=letter.charCodeAt(0);
    cursor++; // NUL terminator
  }
  const view=new DataView(stats.buffer);
  view.setUint32(0x3e8-0x350,pc+0x328,true); // Moves whose power is set by the effect
  for(const [offset,target] of MOVE_PANEL_STYLE_CALLS){
    const [code,origin]=offset<0x350?[frame,0x1f8]:[stats,0x350];
    bbDexBranch(code,offset-origin,pc+offset,target);
  }
  arm.set(frame,start+0x1f8);
  arm.set(stats,start+0x350);
  for(const [offset,,entry] of hooks)bbDexBranch(arm,start+offset,pc+offset,pc+entry);
}

function upgradeMoveInfoKey(arm,region){
  if(!region)return false;
  const moveStart=region.start+((TYPES157_SIZE+3)&~3);
  const old=[0x0b00,0x0b28],select=[0x08c0,0x08e8],offsets=[0x46,0x6c];
  if(offsets.every((at,i)=>word(arm,moveStart+at)===select[i]))return false;
  insist(word(arm,moveStart)===0xb5f0 && offsets.every((at,i)=>word(arm,moveStart+at)===old[i]),
    "No se reconoce el atajo de la descripción de movimientos.");
  offsets.forEach((at,i)=>putWord(arm,moveStart+at,select[i]));
  return true;
}
async function battleEdition157(file,enableGifts,options=null,report=null){
  const ed=romEditor(file),arm=await ed.code("arm9"),regions=extensionRegions(arm);
  const installed=regions.find(r=>dword(arm,r.start+r.size-4)===BATTLE157_TAG);
  const moveKey=upgradeMoveInfoKey(arm,installed);
  if(!installed){
    const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000;
    insist(regions[0].address+regions[0].size===address && !(address&3),"No se reconoce el espacio de memoria para la pantalla de combate.");
    const types=await makeTypes157(ed,address),moveAt=(types.length+3)&~3;
    const moves=makeMoveInfo157(await ed.code("ov168"),address+moveAt);
    const size=(moveAt+moves.length+4+31)&~31;
    const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
    out.set(arm.subarray(0,table));out.set(types,table);out.set(moves,table+moveAt);
    out.set(arm.subarray(table),table+size);
    view.setUint32(table+size-4,BATTLE157_TAG,true);
    view.setUint32(out.length-16,address,true);view.setUint32(out.length-12,size,true);
    view.setUint32(0xfb0,0x2004000+table+size,true);view.setUint32(0xfb4,0x2004000+out.length,true);
    view.setUint32(0x773f0,address+size,true);
    fitBootHeap(out);ed.replaceCode("arm9",out);
    await ed.reserveBattleArm();
  }
  const statusHeap=await fitPokemonStatusHeap(ed);
  const gifts=(enableGifts||options?.noExpShare||options?.noXItems) &&
    await randomizeNpcGifts157(ed,options,report,!enableGifts);
  const captureRadar=await installCaptureRadar(ed,arm);
  return !installed||moveKey||statusHeap||gifts||captureRadar?ed.result():null;
}
