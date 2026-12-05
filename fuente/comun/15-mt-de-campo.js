// Shared tile interaction 2504. Get the tile the player is looking at so a bin
// approached from a different side always has the same contents.
const FIELD_TM_DEST=0x1f400000, FIELD_TM_SPACE=0x200000;
const FIELD_TM_BIN_BANK=1237, FIELD_TM_BIN_ENTRY=4;
const FIELD_TM_EMPTY="2e00a600470538000400023200390027022b000100c5020b0030002f000200";
const FIELD_TM_MARK=0x34354d54; // TM54, after the last VMHalt.

// Tile positions for scripts using the shared bin interaction on both supported bases.
// Zone, X and Z are kept intact until the bin's save bit has been found.
const FIELD_TM_BIN_TILES=[
  [3,1,4],[4,1,4],[6,768,596],[9,13,8],[10,2,7],[11,13,8],[12,14,5],[13,13,8],[14,7,9],
  [14,10,9],[15,3,12],[17,6,5],[22,11,9],[23,11,9],[24,11,9],[25,1,7],[26,11,5],[27,2,1],
  [30,9,20],[30,19,4],[32,9,17],[34,5,42],[42,13,8],[46,4,4],[46,13,10],[46,13,14],[48,4,4],
  [48,13,10],[48,13,14],[50,4,4],[50,13,10],[50,13,14],[51,9,2],[52,90,2],[52,100,2],[53,9,0],
  [53,9,1],[55,4,4],[55,13,10],[55,13,14],[57,1,4],[64,44,11],[64,64,11],[67,4,7],[68,4,7],
  [69,4,7],[70,4,7],[71,4,7],[72,4,7],[73,4,7],[74,4,7],[76,22,15],[76,38,15],[76,54,15],
  [77,27,9],[78,18,15],[88,13,8],[89,14,5],[90,1,4],[91,2,1],[92,2,1],[94,13,8],[95,14,5],
  [104,1,17],[105,1,2],[105,1,3],[106,9,5],[110,1,8],[111,2,23],[112,1,8],[116,1,8],[117,1,4],
  [118,1,8],[119,1,5],[120,426,178],[124,5,11],[126,5,11],[128,5,11],[130,5,11],[131,2,1],[132,1,4],
  [133,2,1],[135,5,11],[149,22,5],[159,9,2],[162,1,4],[163,1,4],[164,1,4],[165,1,4],[166,1,4],
  [167,1,4],[168,1,4],[169,1,4],[170,1,4],[171,1,4],[172,1,4],[173,1,4],[174,1,4],[177,1,4],
  [179,1,4],[183,1,4],[184,1,4],[185,1,4],[186,1,4],[187,1,4],[188,1,4],[189,1,4],[190,1,4],
  [191,203,453],[191,208,453],[191,217,455],[191,217,463],[192,27,23],[199,28,26],[204,1,8],[215,1,4],[216,1,4],
  [217,1,4],[218,1,4],[219,1,4],[220,1,4],[221,1,4],[222,1,4],[223,1,4],[224,1,4],[225,1,4],
  [226,1,4],[227,1,4],[229,1,4],[235,290,756],[235,290,757],[235,290,758],[235,290,759],[237,7,4],[251,2,1],
  [255,4,11],[255,64,32],[255,65,35],[256,1,4],[257,1,4],[258,1,4],[259,1,4],[260,1,4],[261,1,4],
  [262,1,4],[264,1,4],[265,1,4],[266,1,4],[267,1,4],[268,1,4],[269,1,4],[270,1,4],[271,1,4],
  [272,1,4],[275,1,4],[276,1,4],[293,426,178],[296,203,453],[296,208,453],[296,217,455],[296,217,463],[308,370,168],
  [313,601,425],[315,664,176],[318,2,1],[320,2,1],[326,396,532],[327,13,8],[328,1,8],[332,11,5],[336,1,4],
  [343,1,4],[344,1,4],[348,370,168],[351,13,8],[352,1,4],[353,1,4],[354,1,4],[355,1,4],[356,1,4],
  [357,1,4],[358,1,4],[359,1,4],[360,1,4],[361,1,4],[362,1,4],[363,1,4],[364,1,4],[366,2,1],
  [369,2,1],[371,9,2],[372,9,2],[373,9,2],[375,9,2],[377,1,8],[378,601,425],[379,2,1],[380,10,4],
  [381,5,14],[384,14,6],[386,1,4],[388,1,8],[390,12,7],[392,3,2],[393,2,8],[394,1,7],[395,8,8],
  [396,12,2],[397,776,660],[399,13,8],[400,14,5],[401,13,8],[402,14,5],[403,13,8],[404,7,9],[404,10,9],
  [405,1,8],[406,664,176],[408,9,2],[409,9,2],[410,9,2],[411,9,2],[414,9,3],[415,1,4],[416,1,4],
  [417,1,4],[418,16,56],[418,19,48],[419,1,8],[420,1,8],[421,1,8],[426,1,4],[427,33,715],[428,0,3],
  [428,11,5],[429,0,4],[431,0,4],[433,0,4],[438,9,2],[439,123,678],[441,1,5],[442,1,5],[447,2,1],
  [448,196,664],[448,201,645],[448,229,668],[449,1,5],[451,1,5],[453,9,2],[459,11,6],[466,10,5],[467,10,5],
  [468,10,5],[469,10,5],[470,10,5],[471,15,3],[476,1,4],[477,1,4],[494,12,14],[496,9,10],[497,9,10],
  [513,1,6],[513,10,1],[519,14,5],[520,13,8],[521,14,5],[522,13,8],[523,14,5],[524,13,8],[525,14,5],
  [568,2,12],[569,6,1],[569,13,7],[570,6,1],[570,13,7],[571,6,1],[571,13,7],[572,6,1],[572,13,7],
  [574,29,2],[586,6,5],[597,3,12],[599,1,4],[603,1,17],[606,27,9],[608,11,6],[634,9,2],[1035,2,1],
  [1047,9,2],[1056,9,2],[1057,2,1],[1058,2,1],[1059,9,2],[1060,9,2],[1078,9,2],[1097,2,1],[1101,2,1],
  [1121,2,1],[1127,9,2],[1131,2,1],[1154,9,2],[1231,9,2]
];
// At most 76 bins have a prize for any seed. Allocate six saved work values,
// with 14 bits each so a mask is always a literal script operand.
const FIELD_TM_BIN_WORK=0x4197;
const FIELD_TM_BIN_FIX_DEST=0x1f200000;
const FIELD_TM_BIN_FIX_MARK=0x35354d54; // TM55

function fieldTmBinScript(salt,reroll=false,persistent=true){
  const bytes=[],labels=new Map(),branches=[];
  const words=(...nums)=>nums.forEach(n=>bytes.push(n&255,n>>>8));
  const mark=name=>labels.set(name,bytes.length);
  function jump(target,condition,opcode=30){
    words(condition===undefined?opcode:31);
    if(condition!==undefined)bytes.push(condition);
    branches.push([bytes.length,target]);bytes.push(0,0,0,0);
  }
  function when(variable,op,value,target){words(25,variable,value);jump(target,op);}
  const item=0x8000,qty=0x8001,x=0x8002,z=0x8003,dir=0x8004;
  words(46,166,1351,211,item,104,x,z,110,dir); // Pause, SE, zone, grid position, facing.
  when(dir,1,0,"north");when(dir,1,1,"south");when(dir,1,2,"west");
  words(38,x,1);jump("tile");
  mark("north");words(39,z,1);jump("tile");
  mark("south");words(38,z,1);jump("tile");
  mark("west");words(39,x,1);
  mark("tile");
  if(persistent){
    const rewards=FIELD_TM_BIN_TILES.filter(([zone,tx,tz])=>
      (zone*109+tx*43+tz*79+salt)%595<119);
    insist(rewards.length<=84,"Se agotó el espacio guardado para las papeleras.");
    rewards.forEach(([zone,tx,tz],i)=>{
      const next="bin"+(i+1),work=FIELD_TM_BIN_WORK+Math.floor(i/14),bit=1<<(i%14);
      when(item,5,zone,next);when(x,5,tx,next);when(z,5,tz,next);
      words(41,dir,work,18,dir,bit);
      when(dir,5,0,"empty");
      jump("award",undefined,4);
      when(0x8010,1,0,"end");
      words(19,work,bit);jump("end");
      mark(next);
    });
    jump("empty");
    mark("award");words(40,0x8010,0);
  }
  // One in five tiles has a TM. All operations are the game's unsigned 16-bit arithmetic.
  words(45,item,595,43,item,109,45,item,595);
  words(45,x,595,43,x,43,38,item,x,45,item,595);
  words(45,z,595,43,z,79,38,item,z,38,item,salt,45,item,595);
  if(!persistent)when(item,4,119,"empty");
  // Map indices 0..118 to Boundless's non-contiguous TM01..119 item numbers.
  when(item,0,92,"early");when(item,0,95,"unova");
  words(38,item,929);jump("check");
  mark("unova");words(38,item,526);jump("check");
  mark("early");words(38,item,328);
  mark("check");
  if(reroll){
    words(TM_REWARD_COMMAND,item,item);
    when(item,1,0,persistent?"skipAward":"empty");
  }else{
    words(185,item,qty);
    when(qty,5,0,persistent?"skipAward":"empty"); // Legacy script: an already owned TM left the bin empty.
  }
  words(40,qty,1,28,2805); // Common award: checks bag space, adds, prints the actual TM and move.
  if(persistent)words(5);else jump("end");
  mark("empty");words(56,4);bytes.push(2);words(50,57);
  if(persistent){
    jump("end");
    mark("skipAward");words(56,4);bytes.push(2);words(50,57,5);
  }
  mark("end");words(551,43,1,709,11,48,47,2); // Original bin records, unlock and finish.
  const code=Uint8Array.from(bytes),view=new DataView(code.buffer);
  for(const [at,target] of branches)view.setInt32(at,labels.get(target)-at-4,true);
  return code;
}
function fieldTmBinPatch(bank){
  if(bank.length<6)return null;
  const marker=dword(bank,bank.length-4);
  if(marker!==FIELD_TM_MARK && marker!==FIELD_TM_BIN_FIX_MARK)return null;
  const p=4*FIELD_TM_BIN_ENTRY,start=p+4+dword(bank,p),salt=word(bank,bank.length-6);
  insist(salt<595,"La semilla de las papeleras no es válida.");
  const persistent=marker===FIELD_TM_BIN_FIX_MARK;
  for(const reroll of [false,true]){
    const script=fieldTmBinScript(salt,reroll,persistent);
    if(start+script.length===bank.length-6 && script.every((b,i)=>bank[start+i]===b))
      return {start,salt,reroll,persistent};
  }
  throw new Error("El guion de MT de las papeleras tiene otro formato.");
}
function installFieldTmBins(bank,salt,start=bank.length,reroll=false){
  const p=4*FIELD_TM_BIN_ENTRY,old=p+4+dword(bank,p);
  if(start===bank.length){
    const expected=bbDexHex(FIELD_TM_EMPTY);
    insist(bbEventStarts(bank).length===8 && expected.every((b,i)=>bank[old+i]===b),"No se reconoce el guion de las papeleras normales.");
  }
  const script=fieldTmBinScript(salt,reroll),result=new Uint8Array(start+script.length+6),v=new DataView(result.buffer);
  result.set(bank.subarray(0,start));v.setUint32(p,start-p-4,true);result.set(script,start);
  v.setUint16(result.length-6,salt,true);v.setUint32(result.length-4,FIELD_TM_BIN_FIX_MARK,true);
  return result;
}
async function upgradeFieldTmBins(editor){
  const scripts=await editor.read("scripts"),bank=scripts[FIELD_TM_BIN_BANK],patch=fieldTmBinPatch(bank);
  if(!patch || patch.persistent)return false;
  scripts[FIELD_TM_BIN_BANK]=installFieldTmBins(bank,patch.salt,patch.start,patch.reroll);
  await editor.checkFreeFiles(FIELD_TM_BIN_FIX_DEST,FIELD_TM_SPACE);
  await editor.relocate("scripts",FIELD_TM_BIN_FIX_DEST,scripts,FIELD_TM_SPACE,true);
  return true;
}
// One-time NPCs using global 2800 save seven local variables, fix an item,
// quantity and collection flag, show their own dialogue, then restore the locals.
function fieldTmRecords(scripts){
  const records=bbPickupRecords(scripts),vars=range(7).map(i=>0x8000+i);
  const before=vars.flatMap(v=>[9,v]),after=[204,0x8006,28,2800,...vars.slice().reverse().flatMap(v=>[10,v])];
  function matches(row,at,pattern){return pattern.every((v,i)=>word(row,at+2*i)===v);}
  scripts.forEach((a,member)=>{
    for(let p=0;p+100<=a.length;p++){
      if(a[p]!==9 || !matches(a,p,before) || !matches(a,p+64,after))continue;
      if(!vars.slice(0,6).every((v,i)=>word(a,p+28+i*6)===42 && word(a,p+30+i*6)===v))continue;
      if(word(a,p+44)>=0x4000)continue; // Preserve rewards whose event flag is chosen dynamically.
      records.push({a,at:p+32,member,type:"Regalo de un personaje"});
      p+=99;
    }
  });
  return records;
}
async function applyFieldTmRewards(editor,report=null,reroll=true){
  const scripts=await editor.read("scripts"),bank=scripts[FIELD_TM_BIN_BANK];
  if(fieldTmBinPatch(bank))return false;
  const items=await editor.read("items"),info=items.map((_,id)=>bbItemInfo(items,id));
  insist(BB_TM_ITEMS.length===119 && BB_TM_ITEMS.every(id=>info[id]?.pocket===2&&info[id].key),"La ROM no contiene las 119 MT reutilizables de Boundless.");
  const groups=[[],[],[]];
  let hash=2166136261;
  for(const rec of fieldTmRecords(scripts)){
    const {a,at,member}=rec,id=word(a,at);
    // The old generators deliberately protected key items, HMs, Bianca's ten
    // Balls, and story gifts. Also leave every multi-item reward at its full original count.
    if(word(a,at+6)!==1 || !bbOrdinary(id,info[id]) || bbMegaStone(id) || info[id].reusable || isFixedLegendGift(rec,id))continue;
    if(member===872 && id===58 && (at===102||at===106))continue;
    const group=member===1240?0:member===1241?1:2;
    groups[group].push(rec);
    for(const v of [member,at,id])hash=Math.imul(hash^v,16777619);
  }
  const rng=generator(hash>>>0,"MT-regalos-mapa"),salt=rng(595);
  const bag=shuffle(BB_TM_ITEMS.slice(),rng);
  let cursor=0;
  for(const group of groups){
    // About one in five ordinary single rewards in each source class. Draw
    // without replacement within a cycle, retaining all pre-existing TM rewards.
    for(const rec of shuffle(group,rng).slice(0,Math.round(group.length/5))){
      const {member,a,at,type}=rec,id=word(a,at),tm=bag[cursor++%bag.length];
      putWord(a,at,tm);
      if(report)report.lines.push(["MT de campo",member,type+" · "+at.toString(16),bbItemName(id),bbItemName(tm),"Recompensa final"]);
    }
  }
  if(report){
    report.fieldTms=cursor;
    report.lines.push(["MT de papeleras","","Papeleras normales","","Una MT o papelera vacía",reroll?"Una ubicación siempre ofrece la misma MT. Si ya está en la mochila, se sortea un objeto normal.":"Si la MT ya está en la mochila, la papelera queda vacía."]);
  }
  scripts[FIELD_TM_BIN_BANK]=installFieldTmBins(bank,salt);
  const head=await editor.ndsHeader();
  // The FAT also protects other new archives if optional features were enabled in a different order.
  for(const p of [0x20,0x30,0x1c0,0x1d0]){
    const start=dword(head,p),end=start+dword(head,p+12);
    insist(end<=FIELD_TM_DEST || start>=FIELD_TM_DEST+FIELD_TM_SPACE,"El espacio reservado para los guiones de MT está ocupado.");
  }
  await editor.checkFreeFiles(FIELD_TM_DEST,FIELD_TM_SPACE);
  await editor.relocate("scripts",FIELD_TM_DEST,scripts,FIELD_TM_SPACE,true);
  return true;
}

const DYNAMIC_FIELD_MARK=0x314d5944;

const TM_DUPLICATE_CODE="f0b581b00e0005000f4fb8470400283728003100b84705000c49014019200001326a926810580022094b9847002806d0084d2888084988474000401945882580002001b0f0bdc046e9481502ffff000039850002decafade49570002";
const TM_DUPLICATE_MARK=0x314d5444;
const TM_DUPLICATE_LEGACY_MARK=0x324d5444;
const TM_REWARD_COMMAND=137;
const TM_COMMAND_FLAGS=0x1aeb9, TM_COMMAND_HANDLER=0x1b39c, TM_LEGACY_HANDLER=0x02236d9d;

// Gym TMs share the duplicate-reward command with field items. The five
// Johto TMs also have an explicit capacity check and a retry path.
const GYM_TM_REWARDS=[
  [978,1116,410,171,[[9,/TM83/, "By the way, TMs can be used as many times as you want!"]]],
  [1004,824,336,182,[[4,/Use this TM!/,"Take this!",true],[5,/Venoshock/,"Your prize is in your Bag."]]],
  [976,592,403,36,[[4,/Struggle Bug/,"I hope your prize comes in handy!"]]],
  [126,1044,399,73,[[3,/this move I like/,"a gift",true],[4,/Volt Switch/,"Keep shining out there!"]]],
  [194,445,405,108,[]],
  [216,458,389,127,[[3,/this TM/,"this",true]]],
  [242,1764,409,140,[[16,/It's a TM I'm particularly fond of\..{4}It's called Dragon Tail\./,"I hope it serves you well.",true],[17,/Dragon Tail/,"You've earned it."]]],
  [946,368,382,190,[[3,/got a TM for you/,"got you a prize",true],[4,/Scald/,"Hope this prize helps, yo!"]]],
  [1505,261,1035,784,[[4,/Roost/,"There are Pokémon Gyms in cities and towns ahead.\nTry Azalea Town next."]],337],
  [1535,325,416,799,[[4,/U-turn/,"Good luck on the rest of your journey!"]],401],
  [1457,311,1025,760,[[4,/Focus Punch/,"Chuck: You've earned this prize fair and square!"]],387],
  [1435,427,1029,749,[[6,/Iron Tail/,"Jasmine: I hope your prize comes in handy..."]],495],
  [1627,593,1038,845,[[6,/Dragon Pulse/,"Clair: Use your prize well, if you want to."]],669]
];
const GYM_TM_SCRIPT_DEST=0x1f600000;
function gymTmDialogue(bank,entries){
  for(const [index,pattern,replacement,keepContext] of entries){
    const message=tradeMessage(bank,index);
    insist(pattern.test(message.value),"No se reconoce el diálogo del premio de gimnasio.");
    // Keep the badge and obedience information in the introductions.
    message.write(keepContext?message.value.replace(pattern,replacement):replacement.replace("\n","\ufffe"));
  }
}
function gymTmJohto(row,at,retry,original,item,reroll){
  const check=at-33;
  const matches=(p,values)=>values.every((v,i)=>word(row,p+2*i)===v);
  insist(matches(check,[183,original,1,0x8012]) && word(row,retry)===31 &&
    retry+7+(dword(row,retry+3)|0)===check &&
    matches(at-4,[40,0x8000,original,40,0x8001,1]),"No se reconoce la entrega de MT de Johto.");
  if(!reroll){
    putWord(row,check+2,item);
    putWord(row,at,item);
    return row;
  }

  // Both entry paths already reach this check. Call a helper that chooses the
  // final reward and checks that same item. Leave the failure jump and claim
  // flag in their original position.
  const next=new Uint8Array(row.length+16);
  next.set(row);
  putWord(next,check,4);
  new DataView(next.buffer).setUint32(check+2,row.length-check-6,true);
  putWord(next,check+6,351);
  [TM_REWARD_COMMAND,0x8022,item,183,0x8022,1,0x8012,5].forEach((value,i)=>putWord(next,row.length+i*2,value));
  putWord(next,at-4,42);
  putWord(next,at,0x8022);
  return next;
}
async function gymTmEdition(file,seed=null,report=null,reroll=true){
  const ed=romEditor(file),scripts=await ed.read("scripts");
  if(GYM_TM_REWARDS.every(([member,at,id,,,retry])=>{
    const row=scripts[member],item=word(row,at),opcode=word(row,at-4);
    if(retry&&reroll)return word(row,at-33)===4&&item===0x8022;
    return item!==id&&BB_TM_INDEX.has(item)&&opcode===(retry?40:reroll?TM_REWARD_COMMAND:42)&&
      (!retry||word(row,at-31)===item);
  }))return null;

  if(seed===null){
    let hash=2166136261;
    for(const row of await ed.read("wild"))for(const value of row)hash=Math.imul(hash^value,16777619);
    seed=hash>>>0;
  }
  const story=await ed.read("story"),originals=new Set(GYM_TM_REWARDS.map(([, ,id])=>id));
  const items=shuffle(BB_TM_ITEMS.filter(id=>!originals.has(id)),generator(seed,"MT-lideres"));
  for(const [i,[member,at,id,bank,dialogue,retry]] of GYM_TM_REWARDS.entries()){
    const item=items[i],row=scripts[member],opcode=word(row,at-4);
    insist(word(row,at)===id && (retry?opcode===40:opcode===42||opcode===TM_REWARD_COMMAND) &&
      npcAwardMatches157(row,at,1,2805,opcode),"No se reconoce la MT original del gimnasio "+member+".");
    if(retry)scripts[member]=gymTmJohto(row,at,retry,id,item,reroll);
    else{
      putWord(row,at-4,reroll?TM_REWARD_COMMAND:42);
      putWord(row,at,item);
    }
    gymTmDialogue(story[bank],dialogue);
    if(report)report.lines.push(["MT de gimnasio",member,"Premio de líder",bbItemName(id),bbItemName(item),"1 ud."]);
  }
  const head=await ed.ndsHeader();
  for(const p of [0x20,0x30,0x1c0,0x1d0]){
    const start=dword(head,p),end=start+dword(head,p+12);
    insist(end<=GYM_TM_SCRIPT_DEST || start>=GYM_TM_SCRIPT_DEST+FIELD_TM_SPACE,"El espacio reservado para los premios de gimnasio está ocupado.");
  }
  await ed.checkFreeFiles(GYM_TM_SCRIPT_DEST,FIELD_TM_SPACE);
  await ed.relocate("scripts",GYM_TM_SCRIPT_DEST,scripts,FIELD_TM_SPACE,true);
  return ed.result();
}

const TM_REWARD_POOL_OFFSET=(TM_DUPLICATE_CODE.length/2+1)&~1;
function installedTmRewardPool(arm,regions=extensionRegions(arm)){
  const region=regions.find(r=>[TM_DUPLICATE_MARK,TM_DUPLICATE_LEGACY_MARK].includes(dword(arm,r.start+r.size-4)));
  if(!region)return null;
  const at=region.start+TM_REWARD_POOL_OFFSET,count=word(arm,at);
  insist(count>1&&at+2+count*2<=region.start+region.size-4,"No se reconoce la lista de objetos de las MT repetidas.");
  return {at,ids:range(count).map(i=>word(arm,at+2+2*i))};
}
async function tmDuplicateEdition(file,options=null){
  const ed=romEditor(file),arm=await ed.code("arm9"),regions=extensionRegions(arm);
  const installed=installedTmRewardPool(arm,regions);
  const items=await ed.read("items"),info=items.map((_,id)=>bbItemInfo(items,id));
  if(installed){
    const {at,ids}=installed;
    const pool=ids.filter(id=>!info[id]?.reusable&&!optionalRewardFilter(id,options??{}));
    if(pool.length===ids.length)return null;
    insist(pool.length>1,"Faltan los objetos de campo para sustituir las MT repetidas.");
    arm.fill(0,at+2,at+2+ids.length*2);
    putWord(arm,at,pool.length);
    pool.forEach((id,i)=>putWord(arm,at+2+i*2,id));
    return ed.result();
  }

  const scripts=await ed.read("scripts");
  const fields=bbPickupRecords(scripts).filter(r=>r.member===1240||r.member===1241)
    .filter(r=>!isFixedLegendGift(r,word(r.a,r.at))).map(r=>word(r.a,r.at));
  // Older randomized ROMs do not store the field filters. Infer them from the
  // existing table, as with the NPC reward update.
  const noHeal=options?.noHeal??!fields.some(id=>info[id]?.healing);
  const noMail=options?.noMail??!fields.some(bbMail);
  const pool=ordinaryRewardPool(info,{...options,noHeal,noMail});
  insist(pool.length>1,"Faltan los objetos de campo para sustituir las MT repetidas.");

  // The drop, hidden-item and gift scripts all set the item before the regular
  // reward checks. Command 137 takes the same two operands as that assignment.
  for(const {a,at} of fieldTmRecords(scripts)){
    if(BB_TM_INDEX.has(word(a,at)))putWord(a,at-4,TM_REWARD_COMMAND);
  }
  const bank=scripts[FIELD_TM_BIN_BANK];
  const binPatch=fieldTmBinPatch(bank);
  if(binPatch)bank.set(fieldTmBinScript(binPatch.salt,true,binPatch.persistent),binPatch.start);

  const overlay=await ed.code("ov12"),ovMeta=await ed.overlay(12);
  const previous=dword(overlay,TM_COMMAND_HANDLER);
  const legacy=overlay[TM_COMMAND_FLAGS]===7 && previous===TM_LEGACY_HANDLER;
  insist(dword(ovMeta.entry,4)===0x021503c0 &&
    ((overlay[TM_COMMAND_FLAGS]===0&&previous===0)||legacy),
    "El comando de guion de las MT ya está ocupado.");

  const payload=bbDexHex(TM_DUPLICATE_CODE),poolOffset=TM_REWARD_POOL_OFFSET;
  const size=(poolOffset+2+2*pool.length+7)&~3;
  const table=dword(arm,0xfb0)-0x2004000,address=dword(arm,0x773f0);
  insist(regions[0].address+regions[0].size===address && address+size<=0x2240000,
    "No hay espacio para el sorteo de MT repetidas.");
  const marker=payload.findIndex((_,p)=>dword(payload,p)===0xdefacade);
  insist(marker>=0,"No se reconoce la tabla nativa de objetos.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));
  out.set(payload,table);
  out.set(arm.subarray(table),table+size);
  view.setUint32(table+marker,address+poolOffset,true);
  putWord(out,table+poolOffset,pool.length);
  pool.forEach((id,i)=>putWord(out,table+poolOffset+2+2*i,id));
  view.setUint32(table+size-4,legacy?TM_DUPLICATE_LEGACY_MARK:TM_DUPLICATE_MARK,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,address+size,true);
  view.setUint32(out.length-16,address,true);
  view.setUint32(out.length-12,size,true);

  overlay[TM_COMMAND_FLAGS]=7;
  new DataView(overlay.buffer,overlay.byteOffset).setUint32(TM_COMMAND_HANDLER,address|1,true);
  fitBootHeap(out);
  ed.replaceCode("arm9",out);
  await ed.reserveBattleArm(0x944a4);
  return ed.result();
}

// The native reader derives its starting key from the actual message index.
function repairVialEntry154(bank,value){
  const index=113,section=dword(bank,12),entry=section+4+8*index;
  const start=section+dword(bank,entry),capacity=word(bank,entry+4);
  insist(capacity>=value.length+1 && start+2*capacity<=bank.length,"El texto del Pokévial no cabe en esta ROM.");
  let key=(index+3)*0x2983&65535;
  for(let i=0;i<capacity;i++){
    const c=i>=value.length?0xffff:value[i]==="\n"?0xfffe:value.charCodeAt(i);
    putWord(bank,start+2*i,c^key);key=(key<<3|key>>>13)&65535;
  }
}
