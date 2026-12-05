const VIAL_CODE="02290dd1574ca2420ad1584c248804252c4205d0240a03252c406c40524a121901921d00704700bf70b5ebf570ff50480468002c24d02000e2f5ddf8e2f583fa4ea10a88002a1bd0904201d00231f8e72000e2f590fcd7f5a4fc082810d8451c2000e2f578f9040071210422d3f565faa84205d22a1a200071210423d3f5f5f870bd00bf4a6c052a41d18a6c712a3ed18a6b002a3bd1f8b504004d690868e2f55ff907004668062e2dd8083700200090002e28d0b888000422d4a92100f029f800281dd0aa2100f024f8002818d1a02100f01ff8002813d000f01ff800280fd00098002809d12800712101220423d3f59ff9002807d0012000903800ebf5e6fedc37013ed4e70220e0600420f8bd194a104738000022184b184770b50400a121fff7f7ffa0421bd19d21fff7f2ff002816d1002536214919fff7ebff00280ad03a214919fff7e5ff040042214919fff7e0ffa04204d10135042debd3002070bd012070bdba010000f001000030010004dc71200219362102f9cc01020100080014002900410063006d0073007a008e0197019d01a901b301bb01c601cc01d801000000bf";
const VIAL_OFF={"dex": 0, "refill": 40, "bag": 132, "read_param": 274, "needs_heal": 282, "entry_bank": 356};
const VIAL_CALLS=[[42, 33689356], [56, 33649140], [60, 33649988], [82, 33651060], [86, 33606048], [98, 33649492], [108, 33588536], [124, 33587816], [158, 33649500], [238, 33588268], [252, 33689288]];

// Append a replacement entry without re-encoding other messages (some use compressed text).
function vialMessage(bank,index,value){
  const section=dword(bank,12),p=section+4+8*index;
  insist(word(bank,0)===1 && section===16 && index<word(bank,2),"El banco de objetos tiene otro formato.");
  const single=bbMessageBank([value],index),start=16+dword(single,20);
  const length=word(single,24),out=new Uint8Array((bank.length+2*length+3)&~3);
  out.set(bank);out.set(single.subarray(start,start+length*2),bank.length);
  const v=new DataView(out.buffer);v.setUint32(4,out.length-section,true);v.setUint32(section,out.length-section,true);
  v.setUint32(p,bank.length-section,true);putWord(out,p+4,length);
  insist(tradeMessage(out,index).value===value.replaceAll("\n","\ufffe"),"El texto del Pokévial no se ha podido verificar.");
  return out;
}
const DEX_LABEL_COLOR=String.fromCharCode(0xf000,0xbd00,3,2,1,0);
const DEX_TEXT_COLOR=String.fromCharCode(0xf000,0xbd00,3,15,2,0);
const DEX_ACCENT_COLOR=String.fromCharCode(0xf000,0xbd00,3,12,1,0);

function dexTextX(x){
  return String.fromCharCode(0xf000,0xbd05,1,x);
}

function dexAbilityRow(slot,name,accent=false,tag=""){
  // A 224px-wide INFO bitmap. Names and tags use fixed columns independent
  // of glyph widths. The stock Pokédex palette supplies gray, white and gold.
  return DEX_LABEL_COLOR+slot+dexTextX(44)+"|"+dexTextX(55)+
    (name?(accent?DEX_ACCENT_COLOR:DEX_TEXT_COLOR):DEX_LABEL_COLOR)+(name||"None")+
    (tag?dexTextX(168)+DEX_ACCENT_COLOR+tag:"");
}

function dexAbilitySummary(texts,stats){
  const summary=Array(1271).fill("");
  const names=range(word(texts[374],2)).map(id=>tradeMessage(texts[374],id).value);
  function fill(index,record){
    const [first,second,hidden]=personalAbilities(stats[record]);
    summary[index]=[
      dexAbilityRow("L",first?names[first]:""),
      dexAbilityRow("R",second&&second!==first?names[second]:""),
      dexAbilityRow("L+R",hidden?names[hidden]:"",true,"HIDDEN")
    ].join("\n");
  }
  for(const id of BASE_IDS)fill(id<=649?id:id+23,id);
  BB_DEX_FORM_ROWS.forEach((row,i)=>fill(i<82?651+i:1109+i-82,row));
  return bbMessageBank(summary);
}

function dexEffectPages(texts,stats){
  const lines=Array.from({length:3},()=>Array(1271).fill(""));
  function fill(index,record){
    const [a,b,h]=personalAbilities(stats[record]);
    for(const [page,id] of [b===a?0:b,a,h].entries()){
      if(!id){lines[page][index]=page===0?"Sin segunda habilidad":page===2?"Sin habilidad oculta":"Sin habilidad";continue;}
      const name=tradeMessage(texts[374],id).value,desc=tradeMessage(texts[375],id).value.trim();
      const effect=desc.length>1?desc.replaceAll("\ufffe","\n"):"Sin descripción en la ROM.";
      lines[page][index]=name+"\n"+effect;
    }
  }
  for(const id of BASE_IDS)fill(id<=649?id:id+23,id);
  BB_DEX_FORM_ROWS.forEach((row,i)=>fill(i<82?651+i:1109+i-82,row));
  return [dexAbilitySummary(texts,stats),...lines.map(page=>bbMessageBank(page))];
}
const VIAL_TAG=0x314c4956, VIAL_SIZE=(VIAL_CODE.length/2+4+31)&~31;
const VIAL_Y_MARK=0x31594c56; // VLY1
const VIAL_REGISTER_MARK=0x59474552; // REGY
const VIAL_REGISTER_CODE="232903d10621c162012070474b4b1847232802d1002010607047494b18474a6c052a0ad18a6c712a07d18a6b002a04d182690623d36203207047424b1847062807d1080041490022152310b5404ca04710bd3d4b1847f8b504000d003d4b98470600200029003c4b9847070028003b4b9847310000f003f838800020f8bdf8b582b004000091364b984705007121354b9847012832d92000334b98470600334b9847070000240194bc4220d2300021002f4b984700f025f8002816d0009800281ad0019800280ad12800712101222b4b9c461523e047002810d00320019030002100234b9847234b98470134dce70198002804d1012002e0022000e0002002b0f8bd98b50400a92100f014f800280fd02000aa2100f00ef8002809d12000a02100f008f8002803d02700154b984798bd002098bd0022104b184700bf11b01502edb1150219362102e5ef1502642a00006d361502e9590102e948150275511502557301024d8500025d730102f9fd010209ff0102c90e0202f9cc01022d84000201decade";
const VIAL_REGISTER_OFF={"shortcut":0,"shortcut_permissions":16,"bag_result":30,"common_event":62,"vial_command":86,"needs_heal":384};
// Localize only the text added by the randomizer. The original game's message
// banks, script IDs, saved options and random-number namespaces stay intact.
const GAME_ENGLISH_TEXT={"Gana una medalla y te daré un Huevo.":"Earn a badge for an Egg!","¡Aquí tienes tu Huevo de medalla!":"Here is your badge Egg!","Deja un hueco libre en tu equipo.\nTe guardaré el Huevo.":"Make room in your party.\nI'll keep the Egg for you.","No quedan premios de medalla.":"No badge rewards left.","No tienes Huevos pendientes.\nVuelve con otra medalla.":"No Eggs pending.\nEarn another badge and return.","¿Quieres cambiar la forma de Rotom?":"Change Rotom’s form?","Visita Ciudad Caolín para desbloquear\nel cambio de forma de Rotom.":"Visit Opelucid City to unlock\nRotom’s forms.","¿Quieres cambiar la forma de Deoxys?":"Change Deoxys’s form?","Visita Ciudad Esmalte para desbloquear\nel cambio de forma de Deoxys.":"Visit Castelia City to unlock\nDeoxys’s forms.","¿Quieres cambiar la forma?":"Change a Pokémon’s form?","Elige la forma que quieres usar.":"Choose a form.","Ese Pokémon no tiene otra\nforma disponible aquí.":"No other forms are available\nfor this Pokémon here.","Visita Ciudad Caolín para\ncambiar la forma de Rotom.":"Visit Opelucid City to\nunlock Rotom’s forms.","Visita Ciudad Esmalte para\ncambiar la forma de Deoxys.":"Visit Castelia City to\nunlock Deoxys’s forms.","¡Tu Pokémon ha cambiado de forma!":"Your Pokémon changed form!","Cancelar":"Cancel","Forma base":"Base Form","Ataque":"Attack","Defensa":"Defense","Velocidad":"Speed","Tronco Planta":"Plant Cloak","Tronco Arena":"Sandy Cloak","Tronco Basura":"Trash Cloak","Mar Oeste":"West Sea","Mar Este":"East Sea","Calor":"Heat","Lavado":"Wash","Frío":"Frost","Ventilador":"Fan","Corte":"Mow","Raya Roja":"Red-Striped","Raya Azul":"Blue-Striped","Raya Blanca":"White-Striped","Primavera":"Spring","Verano":"Summer","Otoño":"Autumn","Invierno":"Winter","Flor Roja":"Red Flower","Flor Amarilla":"Yellow Flower","Flor Naranja":"Orange Flower","Flor Azul":"Blue Flower","Flor Blanca":"White Flower","Flor Eterna":"Eternal Flower","Diurna":"Midday","Nocturna":"Midnight","Crepuscular":"Dusk","Apasionado":"Baile","Animado":"Pom-Pom","Plácido":"Pa’u","Refinado":"Sensu","Estilo Brusco":"Single Strike","Estilo Fluido":"Rapid Strike","Forma de Alola":"Alolan Form","Forma de Galar":"Galarian Form","Forma de Hisui":"Hisuian Form","Forma de Paldea":"Paldean Form","Paldea · Combativa":"Combat Breed","Paldea · Ardiente":"Blaze Breed","Paldea · Acuática":"Aqua Breed","No tienes premios de combate pendientes.":"No battle rewards pending.","Premio pendiente. Vuelve a hablar\nconmigo cuando tengas sitio.":"Prize pending. Make room in your\nBag, then talk to me again.","Haz sitio en la mochila para\nrecoger este premio.":"Make room in your Bag to\nclaim this reward.","Pokévial":"PokéVial","Cargas: 0/0\nCura al equipo en pie.\nRecarga en un Centro Pokémon.":"Charges: 0/0\nHeals the active party.\nRefill at a Pokémon Center.","Una carga cura al equipo en pie.\nRecárgalo en un Centro Pokémon.\nCapacidad: 1 más tus medallas.":"One charge heals the party.\nRefill at a Pokémon Center.\nCapacity: 1 plus your badges.","Sin segunda habilidad":"No second Ability","Sin habilidad oculta":"No Hidden Ability","Sin habilidad":"No Ability","Sin descripción en la ROM.":"No description available.","Motivo 1":"Pattern 1","Motivo 2":"Pattern 2","Motivo 3":"Pattern 3","Motivo 4":"Pattern 4","Motivo 5":"Pattern 5","Motivo 6":"Pattern 6","Motivo 7":"Pattern 7","Motivo 8":"Pattern 8","Motivo 9":"Pattern 9","Motivo 10":"Pattern 10","Motivo 11":"Pattern 11","Motivo 12":"Pattern 12","Motivo 13":"Pattern 13","Motivo 14":"Pattern 14","Motivo 15":"Pattern 15","Motivo 16":"Pattern 16","Motivo 17":"Pattern 17","Motivo 18":"Pattern 18","Motivo 19":"Pattern 19","Motivo 20":"Pattern 20"};
const NATIVE_ENGLISH_TEXT={"Ver en la Pokédex":"POKEDEX","Datos del Pokémon":"POKEMON INFO","Quedan 0 capturas extra":"Extra: 0 catches","Primer encuentro válido":"First eligible catch","RADAR EN ESPERA":"RADAR OFFLINE","CAPTURA DISPONIBLE":"CATCH AVAILABLE","RADAR NUZLOCKE":"NUZLOCKE RADAR","Aquí no hay Pokémon salvajes":"No wild encounters here","RESCATE ACTIVO":"RECOVERY MODE","SIN ENCUENTROS":"NO ENCOUNTERS","CAPTURA GASTADA":"CATCH USED","Se activa tras el tutorial de Bel":"Unlocks after Bianca's tutorial","Excepción para Pokémon shiny":"Shinies can still be caught","Ubicación actual":"Current location"};
const CANDY_ENGLISH_TEXT={"Caramelos: 00/00￾Arriba/Abajo  A: usar  B: salir":"Rare Candy 00/00￾Up/Down  A: use  B: exit","Caramelos pendientes: 00￾A: seguir   B: parar":"Rare Candies to use:  00￾A: use   B: stop"};
function englishGameLine(value){
  return (GAME_ENGLISH_TEXT[value.replaceAll("\ufffe","\n")]??value.replaceAll("\ufffe","\n"))
    .replace(/^¡Premio por la victoria!\n/,"Victory reward!\n")
    .replace(/^Hab\. /,"Ab. ").replace(/\bOculta\b/g,"Hidden").replace(/Hidden: ninguna/gi,"Hidden: none")
    .replace(/Hidden  Ninguna/g,"Hidden  None");
}
function localizeNativeText(bytes,translations,terminator){
  let changed=false;
  for(const [old,english] of Object.entries(translations)){
    const encoded=[...old].map(c=>c.charCodeAt(0));
    for(let at=0;at+2*(encoded.length+1)<=bytes.length;at+=2){
      if(word(bytes,at)!==encoded[0] || word(bytes,at+encoded.length*2)!==terminator ||
        !encoded.every((c,i)=>word(bytes,at+i*2)===c))continue;
      for(let i=0;i<encoded.length;i++)putWord(bytes,at+i*2,english.charCodeAt(i)||terminator);
      changed=true;break;
    }
  }
  return changed;
}
function localizeGeneratedBank(row,first=0){
  const lines=range(word(row,2)).map(i=>tradeMessage(row,i));
  const next=lines.map((cell,i)=>i>=first?englishGameLine(cell.value):cell.value.replaceAll("\ufffe","\n"));
  if(next.every((line,i)=>line.replaceAll("\n","\ufffe")===lines[i].value))return false;
  if(lines.every(({capacity},i)=>next[i].length<capacity)){
    next.forEach((v,i)=>{if(v.replaceAll("\n","\ufffe")!==lines[i].value)lines[i].write(v.replaceAll("\n","\ufffe"));});
  }else{
    const packed=bbMessageBank(next);
    new DataView(packed.buffer).setUint32(8,dword(row,8),true);
    insist(packed.length<=row.length,"The English text exceeds its reserved message bank.");
    row.fill(0);row.set(packed);
  }
  return true;
}
function repairDexMessageKeys(text){
  let changed=false;
  for(const [bankId,legacyOffset] of [[498,1],[499,2],[501,1],[502,2]]){
    const bank=text[bankId];
    if(!bank)continue;
    const count=word(bank,2),section=dword(bank,12),table=section+4;
    const fail="No se reconoce el banco de descripciones de la Pokédex ("+bankId+").";
    insist(word(bank,0)===1 && count===1271 && table+8*count<=bank.length,fail);
    for(let id=0;id<count;id++){
      const entry=table+8*id,start=section+dword(bank,entry),length=word(bank,entry+4);
      const end=start+2*(length-1),rotation=3*(length-1)%16;
      insist(length>0 && start>=table+8*count && end+2<=bank.length,fail);
      const lastKey=first=>((first<<rotation)|(first>>>(16-rotation)))&0xffff;
      let correct=lastKey(((id+3)*0x2983)&0xffff),old=word(bank,end)^0xffff;
      if(old===correct)continue;
      // Earlier builds passed Array.map's index as the encoder's first ID.
      // Preserve the message offsets, control codes and Mega bank tags.
      insist(old===lastKey(((id+legacyOffset+3)*0x2983)&0xffff),fail);
      for(let pos=end;pos>=start;pos-=2){
        putWord(bank,pos,word(bank,pos)^old^correct);
        old=((old>>>3)|(old<<13))&0xffff;
        correct=((correct>>>3)|(correct<<13))&0xffff;
      }
      changed=true;
    }
  }
  return changed;
}

async function localizeGame(editor){
  const [arm,story,text]=await Promise.all([editor.code("arm9"),editor.read("story"),editor.read("text")]);
  let changed=localizeBattlePanels(arm);
  changed=localizeNativeText(arm,NATIVE_ENGLISH_TEXT,0xffff)||changed;
  changed=localizeNativeText(arm,CANDY_ENGLISH_TEXT,0)||changed;
  if((await editor.overlay(259)).lo===CAPTURE_RADAR_STORAGE){
    const radar=await editor.code("ov259");
    changed=localizeNativeText(radar,NATIVE_ENGLISH_TEXT,0xffff)||changed;
  }
  const center=story[FORM_NPC_CENTER_BANK];
  if(word(center,2)>13 && [FORM_NPC_MESSAGES[0],englishGameLine(FORM_NPC_MESSAGES[0])].includes(tradeMessage(center,13).value))
    changed=localizeGeneratedBank(center,13)||changed;
  for(let bank=BADGE_EGG_BANK;bank<story.length;bank++){
    const row=story[bank],count=word(row,2);
    if(![5,FORM_NPC_DIALOGUE.length,MYTHIC_REWARD_FIGHTS.length+3].includes(count))continue;
    const start=tradeMessage(row,0).value;
    if((count===5&&start===EGG_DIALOGUE[0]) || hasFormNpcDialogue(row) ||
      (count===MYTHIC_REWARD_FIGHTS.length+3&&start===MYTHIC_REWARD_DIALOGUE[0]))
      changed=localizeGeneratedBank(row)||changed;
  }
  const name=tradeMessage(text[64],113),description=tradeMessage(text[63],113);
  for(const entry of [name,description]){
    const next=englishGameLine(entry.value).replaceAll("\n","\ufffe");
    if(next!==entry.value){entry.write(next);changed=true;}
  }
  changed=repairDexMessageKeys(text)||changed;
  for(const bank of text.slice(496,503))changed=localizeGeneratedBank(bank)||changed;
  return await upgradeMovePanelStyle(editor,arm)||changed;
}

const VIAL_SHORTCUT_ID=35, VIAL_COMMAND=0x2f0;
const VIAL_SHORTCUT_TABLE_MARK=0x31545956; // VYT1

function appendVialMessages(bank,lines){
  const count=word(bank,2),section=dword(bank,12),table=section+4;
  insist(word(bank,0)===1 && section===16,"No se reconoce el banco de textos del Pokévial.");
  const newBank=bbMessageBank(lines,count),data=20+8*lines.length,extra=8*lines.length;
  const out=new Uint8Array(bank.length+extra+newBank.length-data),view=new DataView(out.buffer);
  out.set(bank.subarray(0,table+8*count));
  out.set(bank.subarray(table+8*count),table+8*count+extra);
  out.set(newBank.subarray(data),bank.length+extra);
  putWord(out,2,count+lines.length);
  view.setUint32(4,out.length-section,true);view.setUint32(section,out.length-section,true);
  for(let i=0;i<count;i++){
    const at=table+8*i;
    view.setUint32(at,dword(bank,at)+extra,true);
  }
  for(let i=0;i<lines.length;i++){
    const at=table+8*(count+i),entry=20+8*i;
    view.setUint32(at,bank.length+extra+dword(newBank,entry)-data,true);
    putWord(out,at+4,word(newBank,entry+4));
    insist(tradeMessage(out,count+i).value===lines[i].replaceAll("\n","\ufffe"),"No se pudo añadir el texto del Pokévial.");
  }
  return out;
}

function vialUseScript(first){
  const bytes=[],labels=new Map(),branches=[],result=0x8010;
  const words=(...values)=>values.forEach(v=>bytes.push(v&255,v>>>8));
  const label=name=>labels.set(name,bytes.length);
  const when=(value,condition,to)=>{
    words(25,result,value,31);bytes.push(condition);
    branches.push([bytes.length,to]);bytes.push(0,0,0,0);
  };
  const message=line=>words(52,first+line,2);
  const end=()=>words(47,2);
  words(46,VIAL_COMMAND,0,result);
  when(0,1,"empty");when(1,1,"healthy");
  message(0);words(71,result,54);when(0,5,"end");
  words(VIAL_COMMAND,1,result);
  when(0,1,"empty");when(1,1,"healthy");
  message(3);words(50,54);end();
  label("empty");message(1);words(50,54);end();
  label("healthy");message(2);words(50,54);
  label("end");end();
  const script=Uint8Array.from(bytes),view=new DataView(script.buffer);
  for(const [at,to] of branches)view.setInt32(at,labels.get(to)-at-4,true);
  return script;
}

const VIAL_USE_MESSAGES=["Use one PokéVial charge?","The PokéVial has no charges left.",
  "Your Pokémon don't need healing.","Your Pokémon were healed."];

async function relocateVialMessageBanks(editor,story,text){
  const storyFat=0x3648d0+(3-127)*8,storyEntry=await editor.bytes(storyFat,storyFat+8);
  const legacyStory=dword(storyEntry,0)===0x1d900000;
  await editor.relocate("story",legacyStory?0x1d900000:0x1d400000,story,legacyStory?0x300000:0x350000,true);
  const textFat=0x3648d0+(2-127)*8,textEntry=await editor.bytes(textFat,textFat+8),textDest=dword(textEntry,0);
  const capacity=new Map([[0x1e000000,0x800000],[0x1e800000,0x780000],[MEGA_DEX_TEXT,0x800000]]).get(textDest);
  insist(capacity,"No se reconoce el archivo de textos del Pokévial.");
  await editor.relocate("text",textDest,text,capacity,true);

}

// In 1.7.7 only the appended entries used the wrong key. Rekey their original
// data in place so copies of that ROM retain their other messages and settings.
async function repairVialMessageKeys(editor){
  const [story,text]=await Promise.all([editor.read("story"),editor.read("text")]);
  function rekey(bank,lines){
    const first=word(bank,2)-lines.length,section=dword(bank,12);
    let changed=false;
    for(const [i,line] of lines.entries()){
      const id=first+i,entry=section+4+8*id,start=section+dword(bank,entry);
      insist(tradeMessage(bank,id).value===line,"No se reconoce el texto registrado del Pokévial.");
      const old=(i+3)*0x2983&0xffff,now=(id+3)*0x2983&0xffff;
      if(word(bank,start)===(line.charCodeAt(0)^now))continue;
      insist(word(bank,start)===(line.charCodeAt(0)^old),"La clave del Pokévial no coincide.");
      let delta=old^now;
      for(let j=0;j<word(bank,entry+4);j++){
        const at=start+2*j;
        putWord(bank,at,word(bank,at)^delta);
        delta=((delta<<3)|(delta>>>13))&0xffff;
      }
      changed=true;
    }
    return changed;
  }
  const storyChanged=rekey(story[407],VIAL_USE_MESSAGES),textChanged=rekey(text[365],["PokéVial"]);
  return storyChanged||textChanged;
}

// The 14 Boundless entries end immediately before the transition camera's
// up-vector. Preserve shortcut ID 35 in saves by pointing to a dedicated table.
async function installVialShortcutTable(editor){
  const arm=await editor.code("arm9"),base=0x2004000,regions=extensionRegions(arm);
  const oldTable=0x20929f8,limit=0x2034ac0-base,tablePointer=0x2034acc-base;
  const camera=0x2092a14-base,itemEntry=(VIAL_SHORTCUT_ID<<10)|113;
  const source=bbDexHex("c201bf11ba05d109b50dd715d2196d7272727376741e75227e86af89");
  insist(source.every((v,i)=>arm[oldTable-base+i]===v) &&
    dword(arm,0x2034e64-base)===camera+base &&
    dword(arm,camera+4)===0x1000 && dword(arm,camera+8)===0,
    "No se reconocen la tabla de atajos y la cámara de combate.");
  const region=regions.find(({start,size})=>dword(arm,start+size-4)===VIAL_SHORTCUT_TABLE_MARK);
  if(region){
    insist(region.size===36 && dword(arm,tablePointer)===region.address &&
      word(arm,limit)===0x2c0f && dword(arm,camera)===0 &&
      source.every((v,i)=>arm[region.start+i]===v) && word(arm,region.start+source.length)===itemEntry,
      "No se reconoce la tabla de atajos reparada.");
    return false;
  }
  const cameraX=dword(arm,camera),count=word(arm,limit);
  insist(dword(arm,tablePointer)===oldTable &&
    ((count===0x2c0e && cameraX===0) || (count===0x2c0f && cameraX===itemEntry)),
    "No se reconoce el registro del Pokévial que hay que migrar.");

  const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-base,size=36;
  insist(regions[0].address+regions[0].size===address && address+size<=0x2240000,
    "No queda espacio para la tabla de atajos del Pokévial.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));out.set(source,table);out.set(arm.subarray(table),table+size);
  putWord(out,table+source.length,itemEntry);
  putWord(out,limit,0x2c0f);
  view.setUint32(camera,0,true);
  view.setUint32(tablePointer,address,true);
  view.setUint32(table+size-4,VIAL_SHORTCUT_TABLE_MARK,true);
  view.setUint32(out.length-16,address,true);view.setUint32(out.length-12,size,true);
  view.setUint32(0xfb0,base+table+size,true);
  view.setUint32(0xfb4,base+out.length,true);view.setUint32(0x773f0,address+size,true);
  fitBootHeap(out);editor.replaceCode("arm9",out);
  return true;
}

async function installVialShortcut(editor){
  const arm=await editor.code("arm9"),regions=extensionRegions(arm);
  const find=mark=>regions.find(({start,size})=>dword(arm,start+size-4)===mark);
  if(find(VIAL_REGISTER_MARK)){
    const messages=await repairVialMessageKeys(editor);
    return await installVialShortcutTable(editor)||messages;
  }
  const vial=find(VIAL_TAG),info=find(INFO154_TAG);
  if(!vial||!info)return false;
  const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000,code=bbDexHex(VIAL_REGISTER_CODE);
  const size=(code.length+4+31)&~31;
  insist(regions[0].address+regions[0].size===address && address+size<=0x2240000,
    "No queda espacio para el registro del Pokévial.");
  const [field,fieldUi,items,scripts,story,text]=await Promise.all([
    editor.code("ov12"),editor.code("ov36"),...["items","scripts","story","text"].map(key=>editor.read(key))
  ]);
  const legacy=find(VIAL_Y_MARK);
  if(legacy){
    for(const [pc,signature,entry] of [
      [0x218177a,0xf9adf7d9,0],[0x2181be2,0xff79f7d8,0],
      [0x2181792,0xf9b1f7d9,28],[0x2181bfa,0xff7df7d8,28]
    ]){
      const at=pc-0x217f600,old=new Uint8Array(4);
      bbDexBranch(old,0,pc,legacy.address+entry);
      insist(dword(fieldUi,at)===dword(old,0),"No se reconoce el atajo anterior de Y.");
      new DataView(fieldUi.buffer,fieldUi.byteOffset,fieldUi.byteLength).setUint32(at,signature,true);
    }
  }

  const item=items[113];
  insist(word(item,8)===0x23f,"No se reconoce la entrada del Pokévial en la mochila.");
  putWord(item,8,word(item,8)|0x40);

  const base=0x21503c0;
  function replaceCall(pc,oldTarget,entry){
    const at=pc-base,original=new Uint8Array(4);
    bbDexBranch(original,0,pc,oldTarget);
    insist(dword(field,at)===dword(original,0),"No se reconoce una llamada del menú de objetos.");
    bbDexBranch(field,at,pc,address+VIAL_REGISTER_OFF[entry]);
  }
  for(const pc of [0x215ac54,0x215ae80])replaceCall(pc,0x215b010,"shortcut");
  for(const pc of [0x215ac4a,0x215ae8c])replaceCall(pc,0x215b1ec,"shortcut_permissions");
  for(const pc of [0x215aa16,0x215ad6c,0x215af60])replaceCall(pc,0x215efe4,"common_event");
  replaceCall(0x215beec,vial.address+VIAL_OFF.bag,"bag_result");

  // Script 10852 is the third entry of the shared field bank (two in Boundless).
  const global=0x216afb6-base,dispatch=0x216b538-base+4*VIAL_COMMAND,permit=0x216b1f0-base+VIAL_COMMAND;
  insist(word(field,global)===10850 && word(field,global+4)===1285 && word(field,global+8)===407 &&
    dword(field,dispatch)===0 && field[permit]===0 && word(text[365],2)===VIAL_SHORTCUT_ID,
    "No se reconoce el espacio del evento del Pokévial.");
  const fieldView=new DataView(field.buffer,field.byteOffset,field.byteLength);
  fieldView.setUint32(dispatch,(address+VIAL_REGISTER_OFF.vial_command)|1,true);
  field[permit]=1;
  const script=appendLocalEvent(scripts[1285],vialUseScript(word(story[407],2)));
  insist(script.number===3,"La entrada del guion del Pokévial ya está ocupada.");
  scripts[1285]=script.out;
  story[407]=appendVialMessages(story[407],VIAL_USE_MESSAGES);
  text[365]=appendVialMessages(text[365],["PokéVial"]);
  await relocateExpandedScripts(editor,scripts);
  await relocateVialMessageBanks(editor,story,text);


  const constants=new DataView(code.buffer),helper=VIAL_REGISTER_OFF.needs_heal;
  insist(dword(code,helper)===0xdecade01,"Falta la rutina de cura del Pokévial.");
  constants.setUint32(helper,(vial.address+VIAL_OFF.needs_heal)|1,true);
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));out.set(code,table);out.set(arm.subarray(table),table+size);
  view.setUint32(table+size-4,VIAL_REGISTER_MARK,true);
  view.setUint32(out.length-16,address,true);view.setUint32(out.length-12,size,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);view.setUint32(0x773f0,address+size,true);
  fitBootHeap(out);editor.replaceCode("arm9",out);
  await installVialShortcutTable(editor);
  return true;
}

const VIAL_FIRST_CENTER_MARK=0x31564350; // PCV1
const VIAL_FIRST_CENTER_CODE="38b504000d00314b984726a10a88002a1ad0954201d00231f8e720002c4b98472c4b984700280fd020002b4b9847050071212a4b9847002806d1280071210222274b9c461523e04738bd00bff8b5254b9847712c25d168880c2822d3688b2f2803d0a88b2f281cd102351f480468002c17d020001d4b98471d4b9847082810d8461c20001b4b98477121144b9847002803d00138b04200d93000303028833036ae83f8bd0100080014002900410063006d0073007a008e0197019d01a901b301bb01c601cc01d801000000bf29ef15025d730102f9fd010202decade4d85000269820002d5870402dc71200275790102a1c9000255730102";

async function installVialFirstCenter(editor){
  const arm=await editor.code("arm9"),regions=extensionRegions(arm);
  const find=mark=>regions.find(({start,size})=>dword(arm,start+size-4)===mark);
  if(find(VIAL_FIRST_CENTER_MARK))return false;
  const vial=find(VIAL_TAG),info=find(INFO154_TAG);
  if(!vial||!info)return false;
  const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000,code=bbDexHex(VIAL_FIRST_CENTER_CODE);
  const size=(code.length+4+31)&~31;
  insist(regions[0].address+regions[0].size===address && address+size<=0x2240000,
    "No queda espacio para la entrega inicial del Pokévial.");
  const migration=[info.address,info.address+DEX154_SIZE].find(target=>{
    const branch=new Uint8Array(4);
    bbDexBranch(branch,0,vial.address+98,target+POCKET154_OFF.migrate);
    return dword(arm,vial.start+98)===dword(branch,0);
  });
  const ptr=216,pc=0x217f9aa,at=pc-0x217f600,field=await editor.code("ov36");
  const descriptionPc=0x20267e6,descriptionAt=descriptionPc-0x2004000,oldDescription=new Uint8Array(4);
  if(migration!==undefined)bbDexBranch(oldDescription,0,descriptionPc,migration+POCKET154_OFF.description);
  insist(migration!==undefined && dword(code,ptr)===0xdecade02 && dword(field,at)===0xfabdf7df &&
    dword(arm,descriptionAt)===dword(oldDescription,0),
    "No se reconoce la entrada a los Centros Pokémon.");
  new DataView(code.buffer).setUint32(ptr,(migration+POCKET154_OFF.migrate)|1,true);
  bbDexBranch(field,at,pc,address);
  bbDexBranch(arm,descriptionAt,descriptionPc,address+76);
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));out.set(code,table);out.set(arm.subarray(table),table+size);
  view.setUint32(table+size-4,VIAL_FIRST_CENTER_MARK,true);
  view.setUint32(out.length-16,address,true);view.setUint32(out.length-12,size,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);view.setUint32(0x773f0,address+size,true);
  fitBootHeap(out);editor.replaceCode("arm9",out);
  return true;
}

async function expeditionEdition(file){
  const ed=romEditor(file),arm=await ed.code("arm9"),regions=extensionRegions(arm);
  if(regions.some(r=>r.size===VIAL_SIZE && dword(arm,r.start+r.size-4)===VIAL_TAG))return null;
  const base=0x2004000,table=dword(arm,0xfb0)-base,addr=dword(arm,0x773f0);
  const routine=bbDexHex(VIAL_CODE),out=new Uint8Array(arm.length+VIAL_SIZE+16),v=new DataView(out.buffer);
  insist(regions[0].address+regions[0].size===addr,"Distribución de memoria desconocida para el Pokévial.");
  for(const [off,target] of VIAL_CALLS)bbDexBranch(routine,off,addr+off,target);
  out.set(arm.subarray(0,table));out.set(routine,table);out.set(arm.subarray(table),table+VIAL_SIZE);
  v.setUint32(table+VIAL_SIZE-4,VIAL_TAG,true);v.setUint32(0xfb0,base+table+VIAL_SIZE,true);v.setUint32(0xfb4,base+out.length,true);
  v.setUint32(0x773f0,addr+VIAL_SIZE,true);v.setUint32(out.length-16,addr,true);v.setUint32(out.length-12,VIAL_SIZE,true);
  // Only the guard used when replacing a move. Field actions use their own lookup.
  insist(dword(out,0x32000)===0x1c084b01 && dword(out,0x32008)===0x2026b19,"No se reconoce el bloqueo de las MO.");
  out.set(bbDexHex("00207047"),0x32000);
  const icon=0x2090d50-base;
  insist(dword(out,icon+4*113)===0x03fe03fd && dword(out,icon+4*17)===0x00190018,"Tabla de iconos de la mochila desconocida.");
  v.setUint32(icon+4*113,dword(out,icon+4*17),true);
  const field=await ed.code("ov12");
  for(const [pc,old,key] of [[0x215627c,"caf646fe","refill"],[0x215beec,"b7f094fb","bag"]]){
    const off=pc-0x21503c0;
    insist(bbDexHex(old).every((c,i)=>field[off+i]===c),"El uso del Pokévial no coincide con esta ROM.");
    bbDexBranch(field,off,pc,addr+VIAL_OFF[key]);
  }
  const items=await ed.read("items"),it=items[113],texts=await ed.read("text"),stats=await ed.read("stats");
  insist(it.length===36 && it.every(x=>x===0) && tradeMessage(texts[64],113).value==="???","El espacio del Pokévial ya está ocupado.");
  // Important, nonregistrable Medicine, usable only in the field. The stack is the charge counter.
  putWord(it,8,0xbf);it[10]=1;
  texts[64]=vialMessage(texts[64],113,"Pokévial");
  texts[63]=vialMessage(texts[63],113,"Una carga cura al equipo en pie.\nRecárgalo en un Centro Pokémon.\nCapacidad: 1 más tus medallas.");
  if(texts.length===497){
    const dex=regions.find(r=>bbDexHex(BB_DEX_MODE_CODE).every((b,i)=>arm[r.start+i]===b));
    insist(dex,"Falta el selector de fichas de la Pokédex.");
    const old=new Uint8Array(4);bbDexBranch(old,0,0x2048762,dex.address+BB_DEX_MODE_CODE.length/2+84);
    insist(dword(arm,0x44762)===dword(old,0),"El selector de fichas de la Pokédex es distinto.");
    bbDexBranch(out,0x44762,0x2048762,addr+VIAL_OFF.dex);texts.splice(496,1,...dexEffectPages(texts,stats));
  }else insist(texts.length===496,"El archivo de descripciones tiene otro formato.");
  const dest=0x1e800000,cap=0x780000;
  await ed.checkFreeFiles(dest,cap);
  const header=await ed.ndsHeader();
  insist(dword(header,0x80)<=dest && dword(header,0x1d0)+dword(header,0x1dc)<=dest,"El espacio de textos ya está en uso.");
  await ed.relocate("text",dest,texts,cap,true);
  fitBootHeap(out);ed.replaceCode("arm9",out);return ed.result();
}

const POCKET154_HEX="f0b581b0e2f5a6f904000025200029007122d3f5c1fb002822d006007788092f00d90927013720007121d3f585fab84207d23a1a200071210423d3f515f900280ed0002030602000290000aad3f58efc0099d3f511fb200071210022d3f580f90135022dd2d3200001b0f0bd10b504007121d3f561fa012806d92000712101220423d3f5d3f910bd002010bd70b513f6a1fb712c21d168880b281ed3688b2f281bd10e480468002c17d02000e2f562fcd7f576fc082810d8461c3130a8832000e2f548f97121d3f537fa002803d00138b04200d930003030288370bddc712002";
const POCKET154_CALLS=[[4, 33649492], [18, 33589144], [42, 33588536], [58, 33587816], [76, 33589612], [82, 33588856], [92, 33588064], [114, 33588536], [130, 33588268], [142, 33851348], [172, 33651060], [176, 33606048], [192, 33649492], [198, 33588536]];
const POCKET154_OFF={"migrate": 0, "spend": 108, "description": 140};

// The hack has a dedicated pocket table independent of item metadata.
// Stack 1 is the empty vial. Quantities 2 through 10 hold one to nine charges.
async function installPocket154(ed,arm,vial,address){
  const native=bbDexHex(POCKET154_HEX),base=0x2004000;
  for(const [off,target] of POCKET154_CALLS)bbDexBranch(native,off,address+off,target);
  function redirect(off,pc,prior,target){
    const expected=new Uint8Array(4);
    bbDexBranch(expected,0,pc,prior);
    insist(dword(arm,off)===dword(expected,0),"No se reconoce la rutina del Pokévial en esta ROM.");
    bbDexBranch(arm,off,pc,address+target);
  }
  const pocket=0x208f4d0-base,items=await ed.read("items"),id=113;
  insist(arm[pocket+id]===0 && arm[pocket+17]===1 &&
    arm[pocket+428]===4 && word(items[id],8)===0xbf && items[id][10]===1,
    "Los bolsillos de esta mochila tienen otra distribución.");
  arm[pocket+id]=4;putWord(items[id],8,0x23f);
  // Use the pocket migration before the game reads or indexes its contents.
  redirect(0x2034b10-base,0x2034b10,0x2017354,POCKET154_OFF.migrate);
  redirect(vial.start+98,vial.address+98,0x2017354,POCKET154_OFF.migrate);
  redirect(vial.start+238,vial.address+238,0x200842c,POCKET154_OFF.spend);
  redirect(0x20267e6-base,0x20267e6,0x20487d4,POCKET154_OFF.description);
  insist(word(arm,vial.start+94)===0x1c45,"La recarga del Pokévial tiene otro formato.");
  putWord(arm,vial.start+94,0x1c85);
  return native;
}

// The game caches each species' English entry handle when opening the info view.
// Only its native per-frame INFO controller may replace that handle and repaint.
const DEX154_SIZE=160;
function makeDex154(arm, addr){
  const at=0x203defc-0x2004000,old=bbDexHex("08b5fff7ebf9fff7efff08bd");
  insist(!(addr&3) && old.every((v,i)=>arm[at+i]===v),"No se reconoce el lector de botones de la Pokédex.");
  const code=bbDexHex("7346224a93423ad1013b1b88204a934235d16b689a68002a31d0b8b581b01d0000f02df804001b4b9e431b4a104223d07c27bf00082214420ad10422144201d0164f05e007f66cff000a032108403f187c208000285812f6bdfb002002213a002b8812f67bfb7c229200a850280068f7f1fb280068f76af9200001b0b8bd08b507f62af907f62eff08bd00bfbb2b1a02291c0000000300000c030000ba010000");
  for(const [i,to] of [[68, 33808160], [86, 33851348], [98, 33851228], [110, 35252308], [116, 35251020], [128, 33805016], [132, 33808100]])bbDexBranch(code,i,addr+i,to);
  // Preserve the original input API except the single verified INFO return PC.
  arm.set(bbDexHex("004b1847"),at);
  new DataView(arm.buffer,arm.byteOffset,arm.byteLength).setUint32(at+4,addr+1,true);
  return code;
}
