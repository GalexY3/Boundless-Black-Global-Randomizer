const UPGRADE_HEADER="147ca80fbef43c1aa6c911a775475998621bde5dc5ea37f16321419bdc3b30f1";
async function upgradeSeed(file){
  insist(file.size===512*1024*1024,"Se necesita una ROM .nds de Boundless de 512 MiB.");
  const editor=romEditor(file),head=await editor.ndsHeader();
  const orig=head.slice();
  for(const [lo,hi] of [[32,36],[44,48],[128,132],[144,148],[350,352]])orig.fill(0,lo,hi);
  const sum=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",orig)),x=>x.toString(16).padStart(2,"0")).join("");
  insist(sum===UPGRADE_HEADER && bbHeaderCRC(head)===word(head,350),"La cabecera no coincide con una copia válida de Boundless 1.0 o 1.0.1.");
  const armAt=dword(head,32),armLen=dword(head,44);
  insist((armAt===0x1d0da000&&armLen===0x900a4)||(armAt===0x1dc00000&&[0x920a4,0x92ca4,0x934a4,0x93ca4,0x944a4].includes(armLen)),"El ejecutable tiene otro formato.");
  const fatAt=dword(head,72),fat=new DataView(await file.slice(fatAt,fatAt+dword(head,76)).arrayBuffer());
  const textFat=0x3648d0+(2-127)*8;
  const textFrom=fat.getUint32(textFat-fatAt,true);
  const habitatChanged=await installHabitatFix(editor);
  const packedArm=new Uint8Array(await file.slice(armAt,armAt+armLen).arrayBuffer());
  const arm=bbBlzUnpack(packedArm).decoded;
  if(recoveryRegion(arm))return null;
  const bellChanged=patchNuzlockeStart(arm);
  if(bellChanged){
    await checkBellScript(editor);
    await editor.code("arm9");
    editor.replaceCode("arm9",arm);
  }
  let dexInstalled=textFrom===0x1e000000 || textFrom===MEGA_DEX_TEXT;
  if(!dexInstalled && textFrom===72320512 && armAt===0x1dc00000){
    // Old boot repairs also moved ARM9. Inspect the 1.4 hook itself when
    // abilities were disabled and the text bank is still in its original place.
    const table=dword(arm,0xfb0)-0x2004000;
    const mode=bbDexHex(BB_DEX_MODE_CODE);
    const descriptors=(arm.length-table)/16;
    // 1.4.2 places the rescue after the dex. Check the preceding descriptor too.
    let data=table;
    for(let j=0;j<Math.min(descriptors,2);j++){
      data-=dword(arm,arm.length-12-j*16);
      if(word(arm,0x91f8)===0xb500 && word(arm,0x91fe)===0xbd00 && mode.every((b,i)=>arm[data+i]===b))dexInstalled=true;
    }
  }
  if(dexInstalled){
    const rescueChanged=await installAspertiaUpdate(editor);
    return habitatChanged||bellChanged||rescueChanged?{rom:editor.result(),updated:0}:null;
  }
  insist(textFrom===72320512,"El archivo de textos ya fue modificado por otra herramienta.");
  const shops=await editor.read("shops"),counts=(await editor.read("shopCounts"))[0],items=await editor.read("items");
  let updated=0;
  for(const [id,length,priced] of [[8,16,false],[19,16,false],[21,8,false],[27,14,false],[30,14,false],[81,68,true],[87,28,true]]){
    const row=shops[id];
    if(counts[id]!==1 || word(row,0)!==155)continue;
    insist(row.length===length && (!priced || word(row,2)===65535),"Formato inesperado en el puesto "+id+".");
    const stock=BB_SHOP_ESSENTIALS.map(item=>({id:item,price:item===4 && word(items[4],0)===0?1:0}));
    bbWriteStock(row,counts,id,stock,priced);updated++;
  }
  await installDex(editor,true,{lines:[]});
  await installAspertiaUpdate(editor);
  if(armAt===0x1d0da000)await editor.growArm();
  return {rom:editor.result(),updated};
}
// All supported installs of the trainer runtime follow the 1.4.2 corrections.
function setBattleRules(editor,arm,battle){
  const pool=BASE_IDS.filter(id=>!mon(id)[4]);
  const options={seed:"Boundless-Añil",trainer:battle.species?"dynamic":"off",trainerItems:battle.items,adapt:true,protect:false};
  const next=trainerRuntime(arm,pool,options,{lines:[]});
  if(next===arm)return false;
  editor.replaceCode("arm9",next);return true;
}
async function updateWithBattles(file,battle){
  const result=await upgradeSeed(file);
  if(!battle)return result;
  const editor=romEditor(result?.rom||file),arm=await editor.code("arm9");
  if(!battle.species && !battle.items && !trainerInstalled(arm))return result;
  if(!setBattleRules(editor,arm,battle))return result;
  return {rom:editor.result(),updated:result?.updated||0};
}
async function upgradeFormNpc(file){
  const ed=romEditor(file),story=await ed.read("story");
  const bank=[BADGE_EGG_BANK,BADGE_EGG_BANK+1].find(i=>hasFormNpcDialogue(story[i]));
  if(bank===undefined)return null;
  const center=story[FORM_NPC_CENTER_BANK],first=13,legacyMenu=word(center,2)===first;
  if(!legacyMenu && [FORM_NPC_MESSAGES[0],englishGameLine(FORM_NPC_MESSAGES[0])].includes(tradeMessage(center,first).value))return null;
  const [scripts,entities,stats]=await Promise.all(["scripts","entities","stats"].map(name=>ed.read(name)));
  const row=scripts[870],actors=entities[166];
  const old=legacyMenu?formNpcScript(bank):bbDexHex("2e00740034000d000200360007010000108020800000");
  const startActor=8+20*actors[4],endActor=startActor+36*actors[5];
  let pointer=-1;
  for(let p=startActor;p<endActor;p+=36){
    if(word(actors,p)<32 || word(actors,p+2)!==20 || word(actors,p+28)!==9 || word(actors,p+30)!==12)continue;
    const entry=(word(actors,p+10)-1)*4;
    if(entry<0 || entry+4>row.length)continue;
    const dest=entry+4+dword(row,entry);
    if(old.every((value,i)=>row[dest+i]===value)){pointer=entry;break;}
  }
  insist(pointer>=0,"No se reconoce el guion anterior del NPC de cambio de forma.");
  let menu;
  if(legacyMenu){
    menu=formNpcMenu(story,stats);
  }else{
    const question=tradeMessage(center,first);
    insist(question.value==="Elige un Pokémon de tu equipo.","No se reconoce el saludo anterior del NPC de cambio de forma.");
    question.write(FORM_NPC_MESSAGES[0]);
    const catalog=formNpcCatalog(stats),ids=new Map();
    for(let i=first+FORM_NPC_MESSAGES.length;i<word(center,2);i++)ids.set(tradeMessage(center,i).value,i);
    insist(catalog.every(({forms})=>forms.every(([,form])=>ids.has(form))),"Faltan nombres de formas para el selector.");
    menu={catalog,ids,first};
  }
  const body=teamFormNpcScript(menu),updated=new Uint8Array(row.length+body.length);
  const last=bbEventStarts(row).at(-1);
  const eggAt=word(row,last)===46 && word(row,last+2)===116 &&
    word(row,last+4)===215 && word(row,last+6)===0x8010?last:row.length;
  updated.set(row.subarray(0,eggAt));updated.set(body,eggAt);
  updated.set(row.subarray(eggAt),eggAt+body.length);
  const view=new DataView(updated.buffer);
  for(let entry=0;entry+4<=row.length && word(row,entry)!==0xfd13;entry+=4){
    const offset=dword(row,entry);
    if(entry+4+offset>=eggAt)view.setUint32(entry,offset+body.length,true);
  }
  view.setUint32(pointer,eggAt-pointer-4,true);
  scripts[870]=updated;
  const dest=0x1dd10000,capacity=0x1d0000;
  await ed.checkFreeFiles(dest,capacity);
  await ed.relocate("scripts",dest,scripts,capacity,true);
  if(legacyMenu)await ed.relocate("story",0x1d900000,story,0x300000);
  return ed.result();
}

async function englishGameEdition(file){
  const ed=romEditor(file);
  const restyled=await upgradeAbilityPanels(ed);
  const localized=await localizeGame(ed);
  return restyled||localized?ed.result():null;
}
async function updateEdition(file,battle,fieldTms=true,npcGifts=true,starterReroll=false){
  // The earlier standalone MT patch also shipped on ROMs with private battle
  // hooks. Update its registered command directly so those hooks are preserved.
  const existing=romEditor(file),overlay=await existing.code("ov12"),arm=await existing.code("arm9");
  const rules=savedRuleOptions(arm);
  if(overlay[TM_COMMAND_FLAGS]===7){
    const previous=dword(overlay,TM_COMMAND_HANDLER)===TM_LEGACY_HANDLER;
    if(previous||extensionRegions(arm).some(r=>dword(arm,r.start+r.size-4)===TM_DUPLICATE_LEGACY_MARK)){
      const reroll=rules.replaceDuplicateTms && await tmDuplicateEdition(file);
      const gyms=fieldTms && await gymTmEdition(reroll||file,null,null,rules.replaceDuplicateTms);
      const compatibility=await baseCompatibilityEdition(gyms||reroll||file,starterReroll);
      const upgradedNpc=await upgradeFormNpc(compatibility||gyms||reroll||file);
      const megaDex=await megaDexEdition(upgradedNpc||compatibility||gyms||reroll||file);
      const localized=await englishGameEdition(megaDex||upgradedNpc||compatibility||gyms||reroll||file);
      const rom=localized||megaDex||upgradedNpc||compatibility||gyms||reroll;
      return rom?{rom,updated:0}:null;
    }
  }
  const base=await updateWithBattles(file,battle);
  const modern=await applyWipeEdition(base?.rom||file,true);
  const encounters=await encounterEdition(modern||base?.rom||file,BASE_IDS.filter(id=>!mon(id)[4]),true,null,rules);
  const expedition=await expeditionEdition(encounters||modern||base?.rom||file);
  const changes=await fieldEdition154(expedition||encounters||modern||base?.rom||file,fieldTms,null,rules.replaceDuplicateTms);
  const ban=rules.banOhko && await banOhkoEdition(changes||expedition||encounters||modern||base?.rom||file);
  const current=ban||changes||expedition||encounters||modern||base?.rom||file;
  const eggs=await repairBadgeRewards(current);
  const battleInfo=await battleEdition157(eggs||current,npcGifts,rules);
  const mega=await trainerMegaEdition(battleInfo||eggs||current);
  const capture=await captureHudEdition(mega||battleInfo||eggs||current);
  const prepared=capture||mega||battleInfo||eggs||current;
  const reroll=rules.replaceDuplicateTms && await tmDuplicateEdition(prepared);
  const gyms=fieldTms && await gymTmEdition(reroll||prepared,null,null,rules.replaceDuplicateTms);
  const megaDex=await megaDexEdition(gyms||reroll||prepared);
  const candies=rules.batchCandy && await candyBatchEdition(megaDex||gyms||reroll||prepared);
  const final=candies||megaDex||gyms||reroll||prepared,compatibility=await baseCompatibilityEdition(final,starterReroll);
  const upgradedNpc=await upgradeFormNpc(compatibility||final);
  const localized=await englishGameEdition(upgradedNpc||compatibility||final);
  return localized||upgradedNpc||compatibility||candies||megaDex||gyms||reroll||capture||mega||battleInfo||eggs||ban||changes||expedition||encounters||modern
    ?{rom:localized||upgradedNpc||compatibility||final,updated:base?.updated||0}:base;
}

const el=id=>document.getElementById(id),link=el("download");let url;
function reset(){el("battleOptions").hidden=el("keep").checked;link.hidden=true;if(url)URL.revokeObjectURL(url);url=null;el("status").textContent="";el("apply").disabled=!el("rom").files[0];}
for(const name of ["rom","npcGifts","fieldTms","starterReroll","keep","species","items"])el(name).onchange=reset;
el("apply").onclick=async()=>{
 reset();const file=el("rom").files[0];if(!file)return;
 for(const name of ["rom","npcGifts","fieldTms","starterReroll","keep","species","items","apply"])el(name).disabled=true;
 el("status").textContent=outputText("Preparando la copia…");
 try{const result=await updateEdition(file,el("keep").checked?null:{species:el("species").checked,items:el("items").checked},el("fieldTms").checked,el("npcGifts").checked,el("starterReroll").checked);
 if(!result){el("status").textContent=outputText("Esta ROM ya tiene los ajustes seleccionados.");return;}
 url=URL.createObjectURL(result.rom);link.href=url;link.download=file.name.replace(/(?:-v1[.](?:4[.][345678]|5[.][0123456789]|6[.][0123456789]|7[.][0-9]+))?[.]nds$/i,"")+"-v"+ENGINE+".nds";link.hidden=false;
 el("status").textContent=outputText("ROM preparada para continuar la partida.");
 }catch(e){el("status").textContent=uiError(e);}finally{for(const name of ["rom","npcGifts","fieldTms","starterReroll","keep","species","items","apply"])el(name).disabled=false;}
};
