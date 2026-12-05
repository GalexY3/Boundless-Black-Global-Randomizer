const FIELD_PROGRESS_CODE="f8b5040015006ef775f80600002e1dd0022e1bd82068e4f52dffd9f541ff072800d9072080000a4f3c1837006088d2f50bfe2188401840000649085ac10a69714005400d28801435013fefd13000f8bda02b2302c02b2302";
const FIELD_PROGRESS_HOOKS=[[136800, 4291360767, 4283363473]];
const PROGRESS_BANDS=[[0,400],[0,400],[0,440],[350,480],[375,520],[420,560],[440,600],[460,800]];
function progressPayload(pool,overlay,o,r){
  // Shuffle ties so the seed contributes to the game RNG's choice in every band.
  const ids=shuffle([...new Set(pool)],generator(o.seed,"progresivo")).sort((a,b)=>mon(a)[1]-mon(b)[1]);
  const out=new Uint8Array(192+2*ids.length);
  out.set(Uint8Array.from(FIELD_PROGRESS_CODE.match(/../g),h=>parseInt(h,16)));
  for(const [i,[min,max]] of PROGRESS_BANDS.entries()){
    const first=ids.findIndex(id=>mon(id)[1]>=min),count=ids.filter(id=>mon(id)[1]>=min&&mon(id)[1]<=max).length;
    insist(first>=0 && count,"Los filtros dejan una etapa sin Pokémon posibles.");
    putWord(out,160+4*i,first);putWord(out,162+4*i,count);
    r.lines.push(["Salvajes progresivos",i,"Medallas · estadísticas base",min,max,count+" candidatos"]);
  }
  ids.forEach((id,i)=>putWord(out,192+2*i,id));
  const v=new DataView(overlay.buffer,overlay.byteOffset,overlay.byteLength);
  for(const [off,old,next] of FIELD_PROGRESS_HOOKS){
    insist(v.getUint32(off,true)===old,"No se reconoce el sorteo de encuentros de Boundless.");
    v.setUint32(off,next,true);
  }
  return out;
}

// Zone IDs of the Black 2 city and town Pokémon Centers. Bind to each current
// zone's entity and script files in the hack, including its altered NPC lists.
const EGG_CENTERS=[1,8,20,41,65,99,109,115,122,398,407,413,425,435,443,454,460,472];
const HATCHABLE_BASES=new Set([1,4,7,10,13,16,19,21,23,27,29,32,37,41,43,46,48,50,52,54,56,58,60,63,66,69,72,74,77,79,81,83,84,86,88,90,92,95,96,98,100,102,104,108,109,111,114,115,116,118,120,123,127,128,129,131,133,137,138,140,142,147,152,155,158,161,163,165,167,170,172,173,174,175,177,179,187,190,191,193,194,198,200,203,204,206,207,209,211,213,214,215,216,218,220,222,223,225,227,228,231,234,235,236,238,239,240,241,246,252,255,258,261,263,265,270,273,276,278,280,283,285,287,290,293,296,298,299,300,302,303,304,307,309,311,312,313,314,316,318,320,322,324,325,327,328,331,333,335,336,337,338,339,341,343,345,347,349,351,352,353,355,357,359,360,361,363,366,369,370,371,374,387,390,393,396,399,401,403,406,408,410,412,415,417,418,420,422,425,427,431,433,434,436,438,439,440,441,442,443,446,447,449,451,453,455,456,458,459,479,495,498,501,504,506,509,511,513,515,517,519,522,524,527,529,531,532,535,538,539,540,543,546,548,550,551,554,556,557,559,561,562,564,566,568,570,572,574,577,580,582,585,587,588,590,592,594,595,597,599,602,605,607,610,613,615,616,618,619,621,622,624,626,627,629,631,632,633,636,710,713,716,719,721,723,725,728,730,733,737,739,741,743,745,747,749,751,753,755,758,760,762,764,766,768,769,771,773,775,777,779,780,782,784,787,788,791,794,796,798,801,803,805,807,809,812,815,817,818,819,821,823,825,827,829,831,834,838,840,843,845,847,848,849,851,854,857,858,860,862,864,865,866,867,869,871,873,874,877,878,879,880,881,882,883,886,887,890,891,893,894,896,898,901,907,909,910,913,915,916,918,920,922,925,926,928,929,930,931,932,933,934,937,939,940,941,942,945,946,947,949,950,963,977,979,982,985,988,991,994,997,1022,1027,1033,1050,1068]);
const EGG_WORK=0x41ae;
const EGG_DIALOGUE=["Gana una medalla y te daré un Huevo.","¡Aquí tienes tu Huevo de medalla!","Deja un hueco libre en tu equipo.\nTe guardaré el Huevo.","No quedan premios de medalla.","No tienes Huevos pendientes.\nVuelve con otra medalla."];
function bbMessageBank(lines,first=0){
  const count=lines.length,header=4+8*count;
  const chars=lines.map(s=>[...s].map(c=>c==="\n"?0xfffe:c.charCodeAt(0)).concat(0xffff));
  const size=(header+chars.reduce((n,c)=>n+2*c.length,0)+3)&~3;
  const out=new Uint8Array(16+size),v=new DataView(out.buffer);
  putWord(out,0,1);putWord(out,2,count);v.setUint32(4,size,true);v.setUint32(12,16,true);v.setUint32(16,size,true);
  let p=header;
  chars.forEach((row,i)=>{
    v.setUint32(20+8*i,p,true);putWord(out,24+8*i,row.length);
    let key=((first+i+3)*0x2983)&65535;
    for(const c of row){putWord(out,16+p,c^key);p+=2;key=((key<<3)|(key>>>13))&65535;}
  });
  return out;
}
// Overlay 12, PokemonPartyAddEgg (command 271). The reserved form operand
// requests one hatch cycle for new badge eggs. See nativo/huevos-medalla.s.
const FAST_BADGE_EGG_FORM=0x80;
async function installFastBadgeEggs(editor){
  const base=0x21503c0,address=0x21571ea;
  const offset=address-base,field=await editor.code("ov12");
  const original=bbDexHex(
    "6f213a1c051cc5f694fd0198c0f6b9f8211cb1f6d8fc071c281c8d213a1cc5f688fd"+
    "381cf1f6a9f9281c05210022c5f66efd071c281c6f210022c5f668fd011c38040904"+
    "000c090c221cc9f61ef8071c1521c9f636f80590381cc9f62ef8059a281c0921c5f665fd");
  const patched=bbDexHex(
    "051c802f059703d06f213a1cc5f691fd0398211cb1f6d7fc071c281c8d213a1cc5f687fd"+
    "381cf1f6a8f90598802814d0281c6f210022c5f66afd0104090c0498221cc9f622f8071c"+
    "1521c9f63af80590381cc9f632f8059a00e00122281c0921c5f667fdc046c046");
  const matches=bytes=>bytes.every((value,i)=>field[offset+i]===value);
  if(matches(patched))return;
  insist(matches(original),"No se reconoce la rutina de eclosión de los huevos de medalla.");
  field.set(patched,offset);
}

function eggScript(species,bank,layout,fast=false){
  const out=[],labels=new Map(),branches=[];
  const words=(...args)=>args.forEach(v=>out.push(v&255,v>>>8));
  const label=n=>labels.set(n,out.length);
  function jump(n,conditional=false){words(conditional?31:30);if(conditional)out.push(255);branches.push([out.length,n]);out.push(0,0,0,0);}
  // VMJumpIf 255 branches when the comparison is false. Test the opposite
  // predicate so each named destination is taken when EQ or GE is true.
  function compare(v,other,mode,target,isVar=false){
    const opposite=mode===1?5:0; // NE for EQ, LT for GE
    words(9,v,isVar?9:8,other,17);
    if(layout)layout.legacyComparisons.push([out.length,mode]);
    words(opposite);jump(target,true);
  }
  const scratch=0x8010;
  words(46,116,215,scratch); // Pause, face player, get badge count.
  compare(scratch,0,1,"none");compare(EGG_WORK,8,4,"all");compare(EGG_WORK,scratch,4,"wait",true);
  species.forEach((id,i)=>compare(EGG_WORK,i,1,"egg"+i));
  jump("wait");
  species.forEach((id,i)=>{label("egg"+i);if(layout)layout.speciesOffsets.push(out.length+4);words(271,scratch,id,fast?FAST_BADGE_EGG_FORM:0);jump("result");});
  label("result");compare(scratch,0,1,"full");words(38,EGG_WORK,1);jump("success");
  for(const [name,msg] of [["none",0],["success",1],["full",2],["all",3],["wait",4]]){
    label(name);words(61,bank,msg,0,0);jump("end");
  }
  label("end");words(50,62,48,47,2);
  const bytes=Uint8Array.from(out),view=new DataView(bytes.buffer);
  for(const [at,name] of branches)view.setInt32(at,labels.get(name)-at-4,true);
  return bytes;
}
function appendLocalEvent(a,script){
  let p=0;const starts=[];
  while(p+4<=a.length && word(a,p)!==0xfd13){
    const dest=p+4+dword(a,p);insist(dest<a.length,"Entrada de guion del Centro no válida.");
    starts.push(dest);p+=4;
  }
  insist(starts.length && word(a,p)===0xfd13 && starts.every(x=>x>=p+2),"Cabecera de guion inesperada en el Centro.");
  const at=(a.length+7)&~3,out=new Uint8Array(at+script.length),view=new DataView(out.buffer);
  out.set(a.subarray(p),p+4);starts.forEach((dest,i)=>view.setUint32(i*4,dest+4-i*4-4,true));
  view.setUint32(p,at-(p+4),true);out.set(script,at);
  return {out,number:starts.length+1};
}

const FORM_NPC_DIALOGUE=[
  "¿Quieres cambiar la forma de Rotom?",
  "Visita Ciudad Caolín para desbloquear\nel cambio de forma de Rotom.",
  "¿Quieres cambiar la forma de Deoxys?",
  "Visita Ciudad Esmalte para desbloquear\nel cambio de forma de Deoxys."
];
const BADGE_EGG_BANK=941;

function hasFormNpcDialogue(bank){
  return bank && word(bank,2)===FORM_NPC_DIALOGUE.length &&
    FORM_NPC_DIALOGUE.every((line,i)=>[line,englishGameLine(line)].some(v=>tradeMessage(bank,i).value===v.replaceAll("\n","\ufffe")));
}

const FORM_NPC_CENTER_BANK=172;
const FORM_NPC_MESSAGES=[
  "¿Quieres cambiar la forma?",
  "Elige la forma que quieres usar.",
  "Ese Pokémon no tiene otra\nforma disponible aquí.",
  "Visita Ciudad Caolín para\ncambiar la forma de Rotom.",
  "Visita Ciudad Esmalte para\ncambiar la forma de Deoxys.",
  "¡Tu Pokémon ha cambiado de forma!",
  "Cancelar"
];
const FORM_NPC_REGIONS={Alolan:"Alola",Galarian:"Galar",Hisuian:"Hisui",Paldean:"Paldea"};
const FORM_NPC_LABELS={
  201:[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ","!","?"],
  386:["Normal","Ataque","Defensa","Velocidad"],
  412:["Tronco Planta","Tronco Arena","Tronco Basura"],
  413:["Tronco Planta","Tronco Arena","Tronco Basura"],
  422:["Mar Oeste","Mar Este"],423:["Mar Oeste","Mar Este"],
  479:["Normal","Calor","Lavado","Frío","Ventilador","Corte"],
  550:["Raya Roja","Raya Azul","Raya Blanca"],
  585:["Primavera","Verano","Otoño","Invierno"],586:["Primavera","Verano","Otoño","Invierno"],
  716:["Flor Roja","Flor Amarilla","Flor Naranja","Flor Azul","Flor Blanca"],
  717:["Flor Roja","Flor Amarilla","Flor Naranja","Flor Azul","Flor Blanca","Flor Eterna"],
  718:["Flor Roja","Flor Amarilla","Flor Naranja","Flor Azul","Flor Blanca"],
  724:["Diurna","Nocturna","Crepuscular"],
  885:range(20).map(i=>"Motivo "+(i+1)),
  929:["Apasionado","Animado","Plácido","Refinado"],
  962:["Estilo Brusco","Estilo Fluido"]
};
// Forms that require a held item, a move, a partner, or an active battle.
// Changing a fusion directly could leave the original partner stored in the save.
const FORM_NPC_RESERVED={
  351:[1,2,3],421:[1],483:[1],484:[1],487:[1],492:[1],493:range(18),555:[1,3],
  646:[1,2],647:[1],648:[1],649:range(5),712:[3],865:[1,2],873:[1],890:[1],
  903:[1],928:range(8),938:[1],939:[1],945:[1],970:range(18),1008:[4],
  1048:[1,2],1051:[1,2,3],1054:[1,2,3],1084:[1,2]
};
function formNpcCatalog(stats){
  const transformed=new Set(BATTLE_FORM_SOURCE.map(([id])=>id)),catalog=[];
  for(const species of BASE_IDS){
    const row=stats[species];
    if(!personalRecord(row) || row[32]<2)continue;
    const first=word(row,28),reserved=FORM_NPC_RESERVED[species]||[];
    const forms=range(row[32]).flatMap(form=>{
      const packed=species+2048*form;
      if(transformed.has(packed)||reserved.includes(form)||
        (form && first && !personalRecord(stats[first+form-1])))return [];
      const name=form?DEX[packed]?.[0]:"Forma base";
      const region=name?.match(/^(Alolan|Galarian|Hisuian|Paldean) /)?.[1];
      const breed=name?.match(/\((Combat|Blaze|Aqua) Breed\)/)?.[1];
      const label=FORM_NPC_LABELS[species]?.[form] ||
        (breed?{Combat:"Paldea · Combativa",Blaze:"Paldea · Ardiente",Aqua:"Paldea · Acuática"}[breed]:
          region?"Forma de "+FORM_NPC_REGIONS[region]:name);
      return label?[[form,label]]:[];
    });
    if(forms.length>1)catalog.push({species,forms});
  }
  return catalog;
}
function formNpcMenu(story,stats){
  const row=story[FORM_NPC_CENTER_BANK];
  insist(word(row,2)===13,"No se reconoce el diálogo del Centro Pokémon de Ciudad Engobe.");
  const catalog=formNpcCatalog(stats);
  const original=range(13).map(i=>tradeMessage(row,i).value);
  const lines=[...original,...FORM_NPC_MESSAGES],ids=new Map(FORM_NPC_MESSAGES.map((line,i)=>[line,original.length+i]));
  for(const {forms} of catalog)for(const [,name] of forms){
    if(ids.has(name))continue;
    ids.set(name,lines.length);lines.push(name);
  }
  story[FORM_NPC_CENTER_BANK]=bbMessageBank(lines);
  return {catalog,ids,first:original.length};
}
function teamFormNpcScript({catalog,ids,first}){
  const out=[],labels=new Map(),branches=[];
  const selected=0x8020,species=0x8021,current=0x8022,form=0x8023,result=0x8010,move=0x8024,slot=0x8025;
  const words=(...args)=>args.forEach(v=>out.push(v&255,v>>>8));
  const label=name=>labels.set(name,out.length);
  const branch=(to,condition)=>{
    words(condition===undefined?30:31);
    if(condition!==undefined)out.push(condition);
    branches.push([out.length,to]);out.push(0,0,0,0);
  };
  const ifValue=(work,value,condition,to)=>{words(25,work,value);branch(to,condition);};
  const text=line=>words(52,first+line,2);
  const say=line=>{text(line);words(50,54);};
  words(46,116);text(0);words(71,result); // Keep the text open until Yes, No or B.
  ifValue(result,0,5,"cancelQuestion");
  words(54,263,0,result,selected,0);
  ifValue(result,0,1,"close"); // The party picker writes 1 after choosing a member.
  ifValue(selected,6,4,"close");
  words(254,species,selected,255,current,selected);
  for(const entry of catalog)ifValue(species,entry.species,1,entry.species);
  branch("unsupported");
  for(const entry of catalog){
    label(entry.species);
    const gate=entry.species===479?0x09b1:entry.species===386?0x09ab:0;
    if(gate){words(16,gate);branch(entry.species===479?"lockedRotom":"lockedDeoxys",255);}
    // The form already on the Pokémon must belong to this catalog too.
    for(const [index] of entry.forms)ifValue(current,index,1,"menu"+entry.species);
    branch("unsupported");
    label("menu"+entry.species);
    text(1);
    words(178);out.push(31,1);words(0);out.push(1);words(form);
    for(const [index,name] of entry.forms)words(175,ids.get(name),65535,index);
    words(175,first+6,65535,65534,176,54);
    ifValue(form,32,4,"close"); // Cancel and other menu control values are outside the form range.
    words(26,form,current);branch("close",1);
    branch(entry.species===479?"rotom":"change");
  }
  label("change");words(279,selected,form);branch("changed");
  label("rotom");
  // Use the original appliance command and its move picker for a full moveset.
  words(40,slot,0);ifValue(form,0,1,"rotomChange");
  const rotomMoves=[315,56,59,403,437];
  for(const m of rotomMoves){
    words(277,result,m,selected);
    ifValue(result,1,1,"rotomChange");
  }
  words(264,result,selected);
  ifValue(result,4,0,"rotomChange");
  for(const [i,m] of rotomMoves.entries()){
    ifValue(form,i+1,5,"rotomMove"+i);
    words(40,move,m);branch("forgetMove");
    label("rotomMove"+i);
  }
  branch("close");
  label("forgetMove");words(265,result,slot,selected,move);
  ifValue(result,0,1,"close");ifValue(slot,4,4,"close");
  label("rotomChange");words(284,selected,slot,form);
  label("changed");say(5);branch("close");
  label("unsupported");say(2);branch("close");
  label("lockedRotom");say(3);branch("close");
  label("lockedDeoxys");say(4);branch("close");
  label("cancelQuestion");words(54);
  label("close");words(48,47,2);
  const bytes=Uint8Array.from(out),view=new DataView(bytes.buffer);
  for(const [at,to] of branches){
    insist(labels.has(to),"Falta una rama del selector de formas.");
    view.setInt32(at,labels.get(to)-at-4,true);
  }
  return bytes;
}

function addFormNpc({zones,scripts,entities,story},stats,r){
  const pos=435*48,sc=word(zones,pos+6),ev=word(zones,pos+22);
  insist(sc===870 && ev===166 && word(zones,pos+2)===283 && word(zones,pos+4)===13 &&
    word(zones,pos+10)===FORM_NPC_CENTER_BANK,"No se reconoce el Centro Pokémon de Ciudad Engobe.");
  for(let other=0;other<zones.length;other+=48){
    insist(other===pos || word(zones,other+22)!==ev,"Ciudad Engobe comparte personajes con otro mapa.");
  }
  const menu=formNpcMenu(story,stats);
  const {out,number}=appendLocalEvent(scripts[sc],teamFormNpcScript(menu));
  scripts[sc]=out;
  entities[ev]=addCenterNpc(entities[ev],number,20,[[9,12],[9,15]]);
  r.lines.push(["Cambio de forma","","Centro Pokémon de Ciudad Engobe","",menu.catalog.length+" especies","Selector de formas del equipo"]);
}

const MYTHIC_REWARD_FIGHTS=[
  // Trainer ID, name, script member, battle command offset, victory offset, displaced bytes.
  [823,"Valerie",128,2163,2196,"3c00000412000e0000000000"],
  [833,"Wattson",170,368,401,"3d0000040c0000000000"],
  [869,"Korrina",214,2789,2822,"3c0000042d00140000000000"],
  [855,"Brycen",228,1653,1686,"3c00000408000a0000000000"],
  [859,"Leon",240,9460,9493,"3c0000045c00140000000000"],
  [868,"Clemont",664,3677,3710,"2300d431b800740301001080"],
  [857,"Diantha",700,2055,2088,"3c0000041d00120000000000"],
  [832,"Crasher Wake",774,420,453,"3d000004080000000000"],
  [856,"Misty",824,3494,3527,"3c00000424000a0000000000"],
  [822,"Lt. Surge",910,965,998,"3d0000040c0000000000"],
  [858,"Nessa",930,2413,2446,"3c0000042800110000000000"],
  [867,"Dawn",1132,3821,3854,"3c0000044400260000000000"],
  [834,"Red",1293,32,59,"3d000004010000000000"],
  [1262,"AZ",1371,3817,3850,"6e001280190012800100"],
  [1261,"Cynthia",1769,508,541,"3c0000040d00030000000000"]
];
// One-based interaction script for the corresponding trainer actor.
const MYTHIC_REWARD_ENTRIES=[16,9,23,1,36,15,18,1,17,7,21,39,2,39,4];
const MYTHIC_REWARD_DIRECT="Premio pendiente. Vuelve a hablar\nconmigo cuando tengas sitio.";
const MYTHIC_REWARD_DIALOGUE=[
  "No tienes premios de combate pendientes.",
  "Premio pendiente. Puedes recogerlo en\nel Centro Pokémon de Ciudad Engobe.",
  "Haz sitio en la mochila para\nrecoger este premio."
];
const MYTHIC_REWARD_WORK=[[0x41a8,0x41a9],[0x41aa,0x41ab]];
function mythicRewardSlot(i){
  // Masks are script literals. Values from 0x4000 can address saved work instead.
  const [pending,claimed]=MYTHIC_REWARD_WORK[Math.floor(i/14)];
  return {pending,claimed,mask:1<<(i%14),line:MYTHIC_REWARD_DIALOGUE.length+i};
}
function mythicRewardScript(bank,items,battleIndex=null,retryAt=null){
  const out=[],labels=new Map(),branches=[],scratch=0x8010;
  const words=(...args)=>args.forEach(v=>out.push(v&255,v>>>8));
  const label=name=>labels.set(name,out.length);
  const branch=(name,conditional=false)=>{
    words(conditional?31:30);
    if(conditional)out.push(255);
    branches.push([out.length,name]);out.push(0,0,0,0);
  };
  const branchIf=(nonzero,to)=>{
    words(9,scratch,8,0,17,nonzero?1:5);
    branch(to,true); // VMJumpIf CMP_STACK jumps when the comparison is false.
  };
  const testBit=(work,mask)=>words(41,scratch,work,18,scratch,mask);
  const message=line=>{
    words(60,bank,line,255,0,0); // Use the player actor, which also exists in cutscenes.
    words(50,62);
  };
  const deliver=(i,failure)=>{
    const {claimed,mask,line}=mythicRewardSlot(i);
    words(181,items[i],1,scratch);
    branchIf(false,failure);
    words(19,claimed,mask);
    message(line);
    branch("done");
  };
  if(retryAt!==null){
    const {pending,claimed,mask}=mythicRewardSlot(battleIndex);
    words(9,scratch);
    testBit(pending,mask);branchIf(false,"normal");
    testBit(claimed,mask);branchIf(true,"normal");
    words(46,116);
    deliver(battleIndex,"full");
    label("full");message(2);
    label("done");words(10,scratch,48,47,2);
    label("normal");words(10,scratch);
    labels.set("original",retryAt);
    branch("original");
  }else if(battleIndex===null){
    words(46,116,9,scratch); // Pause, face the player and preserve shared script work.
    for(let i=0;i<items.length;i++){
      const {pending,claimed,mask}=mythicRewardSlot(i),next=i+1;
      testBit(pending,mask);branchIf(false,next);
      testBit(claimed,mask);branchIf(true,next);
      deliver(i,"full");
      label(next);
    }
    message(0);
    branch("done");
    label("full");
    message(2);
    label("done");
    words(10,scratch,48,47,2);
  }else{
    const {pending,claimed,mask}=mythicRewardSlot(battleIndex);
    words(9,scratch);
    testBit(claimed,mask);branchIf(true,"done");
    words(19,pending,mask);
    deliver(battleIndex,"full");
    label("full");
    message(1);
    label("done");
    words(10,scratch);
  }
  const bytes=Uint8Array.from(out),view=new DataView(bytes.buffer);
  for(const [at,name] of branches)view.setInt32(at,labels.get(name)-at-4,true);
  return bytes;
}
function patchMythicVictory(row,fight,body){
  const [trainer,name,,battle,victory,hex]=fight;
  const overwritten=hex.match(/../g).map(pair=>parseInt(pair,16));
  const returnAt=victory+overwritten.length;
  insist(row && word(row,battle)===133 && word(row,battle+2)===trainer &&
    word(row,victory-2)===142 && overwritten.every((v,i)=>row[victory+i]===v),
    "Guion de victoria no reconocido para "+name+".");
  const out=new Uint8Array(row.length+body.length+overwritten.length+6);
  out.set(row);out.set(body,row.length);out.set(overwritten,row.length+body.length);
  const view=new DataView(out.buffer);
  putWord(out,victory,30);view.setInt32(victory+2,row.length-victory-6,true);
  const jumpBack=out.length-6;
  putWord(out,jumpBack,30);view.setInt32(jumpBack+2,returnAt-out.length,true);
  return out;
}
function patchMythicRetry(row,i,bank,items){
  const entry=4*(MYTHIC_REWARD_ENTRIES[i]-1),start=entry+4+dword(row,entry);
  insist(bbEventStarts(row).includes(start)&&word(row,start)===46&&word(row,start+2)===166,
    "No se reconoce la conversación de "+MYTHIC_REWARD_FIGHTS[i][1]+".");
  const body=mythicRewardScript(bank,items,i,start-row.length);
  const out=new Uint8Array(row.length+body.length);
  out.set(row);out.set(body,row.length);
  new DataView(out.buffer).setUint32(entry,row.length-entry-4,true);
  return out;
}
async function addMythicRewards(editor,{scripts},bank,o,r){
  const itemRows=await editor.read("items"),info=itemRows.map((_,id)=>bbItemInfo(itemRows,id));
  const items=shuffle(ordinaryRewardPool(info,o),generator(o.seed,"premios-retos-miticos")).slice(0,MYTHIC_REWARD_FIGHTS.length);
  insist(items.length===MYTHIC_REWARD_FIGHTS.length,"No hay suficientes objetos para los premios de combate.");
  MYTHIC_REWARD_FIGHTS.forEach((fight,i)=>{
    const [,name,member]=fight;
    const victory=patchMythicVictory(scripts[member],fight,mythicRewardScript(bank,items,i));
    scripts[member]=patchMythicRetry(victory,i,bank,items);
    r.lines.push(["Retos míticos","",name,"Primera victoria",bbItemName(items[i]),"Premio adicional"]);
  });
  const [none,,full]=MYTHIC_REWARD_DIALOGUE;
  return bbMessageBank([none,MYTHIC_REWARD_DIRECT,full,...items.map(id=>"¡Premio por la victoria!\n"+bbItemName(id))]);
}

async function addCenterExtras(editor,basePool,o,r){
  const [scripts,story,entities,[zones]]=await Promise.all(
    ["scripts","story","entities","zones"].map(name=>editor.read(name)));
  const tables={scripts,story,entities,zones};
  // Keep the egg bank and the last event entry in the layout used by older ROMs.
  if(o.formNpc)addFormNpc(tables,await editor.read("stats"),r);
  const rewardBank=o.mythicRewards?await addMythicRewards(editor,tables,
    story.length+Number(!!o.badgeEggs)+Number(!!o.formNpc),o,r):null;
  if(o.badgeEggs)await addBadgeEggs(editor,basePool,o,r,tables);
  if(o.formNpc)story.push(bbMessageBank(FORM_NPC_DIALOGUE));
  if(rewardBank)story.push(rewardBank);
  await editor.relocate("entities",0x1d200000,entities);
  await editor.relocate("scripts",0x1d280000,scripts);
  await editor.relocate("story",0x1d400000,story);
}

function addCenterNpc(a,script,model,tiles){
  const split=8+20*a[4]+36*a[5],offset=dword(a,0);
  insist(a.length>=8 && split<=offset+4 && offset+4<=a.length && a.length+36<=0x984,"Formato de personajes del Centro desconocido.");
  const occupied=new Set(),ids=new Set();
  for(let p=8+20*a[4];p<split;p+=36){
    ids.add(word(a,p));occupied.add(word(a,p+28)+"/"+word(a,p+30));
  }
  // Ground-floor tiles occupied by ordinary walking NPCs in other Centers using this same interior.
  const pos=tiles.find(([x,z])=>!occupied.has(x+"/"+z));
  insist(pos,"No hay una casilla libre para el personaje del Centro.");
  let id=32;while(ids.has(id))id++;
  const out=new Uint8Array(a.length+36);out.set(a.subarray(0,split));out.set(a.subarray(split),split+36);
  new DataView(out.buffer).setUint32(0,offset+36,true);out[5]++;
  for(const [n,v] of [[0,id],[2,model],[10,script],[12,1],[28,pos[0]],[30,pos[1]]])putWord(out,split+n,v);
  return out;
}
async function addBadgeEggs(editor,basePool,o,r,{scripts,story,entities,zones}){
  const evo=await editor.read("evolutions"),children=new Set();
  for(const row of evo)for(let p=0;p+6<=row.length;p+=6)if(word(row,p))children.add(word(row,p+4));
  const pool=basePool.filter(id=>HATCHABLE_BASES.has(id)&&!children.has(id)&&!mon(id)[4]);
  insist(pool.length>=8,"Se necesitan ocho especies base para elegir los Huevos.");
  const eggs=shuffle(pool,generator(o.seed,"huevos-medallas")).slice(0,8);
  const fast=o.fastBadgeEggs===true;
  if(fast)await installFastBadgeEggs(editor);
  const newBank=story.length,body=eggScript(eggs,newBank,null,fast);story.push(bbMessageBank(EGG_DIALOGUE));
  const installed=new Map(),eventScripts=new Map();
  for(const zone of EGG_CENTERS){
    const pos=zone*48,sc=word(zones,pos+6),ev=word(zones,pos+22);
    insist(word(zones,pos+2)===283 && word(zones,pos+4)===13,"El Centro no tiene el interior previsto.");
    insist(sc<scripts.length && ev<entities.length,"No se reconoce un Centro Pokémon.");
    if(!installed.has(sc)){
      const {out,number}=appendLocalEvent(scripts[sc],body);scripts[sc]=out;installed.set(sc,number);
    }
    const number=installed.get(sc);
    if(eventScripts.has(ev)){insist(eventScripts.get(ev)===number,"Dos Centros comparten un mapa incompatible.");continue;}
    entities[ev]=addCenterNpc(entities[ev],number,35,[[3,15],[4,15],[9,15],[3,16],[2,15],[9,12]]);eventScripts.set(ev,number);
  }
  eggs.forEach((id,i)=>r.lines.push(["Huevo de medalla",i+1,"Criapokémon", "",label(id),"Un Huevo por medalla · Eclosión "+(fast?"rápida":"normal")]));
}

// Boundless ARM9 (load address 0x02004000), PK5 EV selectors 13...18.
// Verified against the actual decoded image, including its autoloaded ITCM wrappers.
// Slot 13 reads the byte at Block A + 0x10; slots 14...18 read the following bytes.
function editNoEVNative(arm9,r){
  const getter=0x1a114,clamp=0x1a688;
  for(let stat=0;stat<6;stat++){
    const read=getter+stat*4,set=clamp+stat*0x2e;
    // ldrb r4,[r5,#16+stat]; b common_return. The six setters clamp r4 to
    // 252 and then store to the corresponding byte in the decrypted block.
    insist(word(arm9,read)===0x7c2c+stat*0x40 && word(arm9,read+2)===0xe13b-stat*2 &&
      word(arm9,set)===0x2cfc && word(arm9,set+2)===0xd900 && word(arm9,set+4)===0x24fc &&
      word(arm9,set+6)===0xb002 && word(arm9,set+8)===0x7434+stat*0x40 &&
      word(arm9,set+10)===0xbdf8,"El código ARM9 de los EV no coincide con Boundless v1.0.");
  }
  for(let stat=0;stat<6;stat++){
    putWord(arm9,getter+stat*4,0x2400); // movs r4,#0
    arm9.set([0x00,0x24,0xc0,0x46,0xc0,0x46],clamp+stat*0x2e); // movs r4,#0; nop; nop
  }
  r.noEVNative=true;
  r.lines.push(["Sin EV","","Pokémon del juego","Lectura y asignación de EV","0 en las seis estadísticas","Incluye entrenamiento de Galería Unión"]);
}
