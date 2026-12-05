function spoilerText(value){
  if(uiLanguage==="es" || typeof value!=="string")return value;
  const known=outputText(value);
  if(known!==value)return known;
  for(const [a,b] of Object.entries({"Puesto ":"Slot ","Bloque ":"Block ","Hueco ":"Slot "," · grupo ":" · group ","Guion ":"Script ","Pide ":"Requests ","Ficha ":"Entry ","Objeto #":"Item #","Nv. ":"Lv. "," especies":" species"," candidatos":" candidates"," variantes de combate":" battle variants"," registros propios":" individual counters"," ud.":" units"," · dos evoluciones":" · three-stage line"," PB":" BP"," (mapa ":" (map ","Canje del casino ":"Game Corner exchange ","Regalo de Burgh":"Burgh’s gift","Racha del casino":"Game Corner winning streak"}))value=value.replaceAll(a,b);
  return value;
}

async function generate(file,o){
  o={...DEFAULT_RULE_OPTIONS,...o};
  const r={wild:0,moves:0,teams:0,trainers:0,partySkipped:0,protected:0,memberSkipped:0,moveSkipped:0,lines:[],warnings:[]};
  const editor=romEditor(file),read=editor.read;
  const needWild=o.wild!=="off" || o.level!==0;
  let slots=[];
  if(needWild || o.pool==="seen")slots=wildSlots(await read("wild"));
  const seen=new Set(slots.map(s=>s.id));
  const basePool=(o.pool==="seen"?Array.from(new Set(Array.from(seen,id=>id&2047))).sort((a,b)=>a-b):BASE_IDS).filter(id=>DEX[id]&&(!o.rare||!mon(id)[4]));
  if(o.grottoSpecies)await randomizeGrottoSpecies(editor,basePool,o,r);
  let dynamicPool=null;
  if(needWild){
    const regional=o.forms?Array.from(seen).filter(id=>id>=2048 && DEX[id] && (!o.rare||!mon(id)[4])):[];
    if(o.wild==="dynamic"){
      dynamicPool=[...basePool,...regional];
      if(o.level)editWild(slots,[],{...o,wild:"off"},r);
    }else editWild(slots,[...basePool,...regional],o,r);
  }
  if(o.abilities||o.tripleAbilities||abilityFiltersOn(o)||o.tmCompat||o.noEV){
    const extra=o.tmCompat?await editor.bytes(0x0e206c90,0x0e207ec8):null;
    const module=o.tripleAbilities?await editor.bytes(TRANSFORM_MODULE,TRANSFORM_MODULE+0x6000):null;
    const transforms=module?module.subarray(TRANSFORM_RULES,TRANSFORM_END):
      o.abilities||abilityFiltersOn(o)?await editor.bytes(0x0adf3bd4,0x0adf4552):null;
    const pairs=editPersonal(await read("stats"),o,r,extra,transforms);
    if(pairs)installBattleAbilityPairs(module,pairs);
  }
  let moves;
  if(o.moveMode!=="off" || (o.trainer!=="off" && o.trainer!=="dynamic" && o.adapt))moves=await read("moves");
  if(o.moveMode!=="off" && o.moveMode!=="individual")movesEdit(moves,await read("stats"),o,r);
  if(o.trainer!=="off" && o.trainer!=="dynamic"){
    const mega=await trainerMegaCatalog(editor),allowed=new Set(basePool);
    mega.candidates=mega.candidates.filter(x=>allowed.has(x.id));
    trainerEdit(await read("info"),await read("parties"),moves,basePool,o,r,mega);
  }
  if(o.starters || o.statics){
    await editEvents(editor,{...o,starters:false},r,basePool);
    if(o.starters){
      r.starters=3;
      if(o.starterDynamic){
        r.lines.push([ui("Starter","Inicial"),"",ui("Bianca’s case","Maletín de Bel"),"",
          ui("Rerolled in-game","Sorteo dentro del juego"),ui("Lv. 5","Nv. 5")]);
      }else{
        r.starterIDs=seededStarterIDs(await read("evolutions"),basePool,o.seed);
        r.starterIDs.forEach((id,i)=>r.lines.push(["Inicial",i+1,"Maletín de Bel","",label(id),"Nv. 5"]));
      }
    }
  }
  if(o.trades)editTrades({trades:await read("trades"),story:await read("story"),text:await read("text"),pool:basePool},o,r);
  if(o.fieldItems || o.shopTms || o.noHeal || o.noMail || o.noMegaStones || o.noExpShare || o.noXItems)await applyItemOptions(editor,o,r);
  await applyBaseCompatibility(editor);
  if(o.noEV){
    disableEVItems(await read("items"),r);
    editNoEVNative(await editor.code("arm9"),r);
  }
  if(o.ballPrice || o.shopTms)await applyBallPrice(file,editor,o,r);
  if(o.shinyRate)setShinyRate(await editor.code("arm9"),r,o.shinyDenominator);
  if(o.nuzlocke || dynamicPool){
    const arm=await editor.code("arm9"),overlay=o.nuzlocke?await editor.code("ov167"):null;
    if(overlay)editNuzlockeNative(arm,overlay,r);
    const progress=dynamicPool?progressPayload(dynamicPool,await editor.code("ov36"),o,r):null;
    editor.replaceCode("arm9",addCaptureClauses(arm,overlay,progress));

  }
  if(o.nuzlocke){
    await checkBellScript(editor);
    patchNuzlockeStart(await editor.code("arm9"));
  }
  if(!o.partyDex)await installHabitatFix(editor);
  await installDex(editor,o.dexAbilities!==false,r);
  await installAspertiaUpdate(editor);

  if(o.trainer==="dynamic" || o.trainerItems)editor.replaceCode("arm9",trainerRuntime(await editor.code("arm9"),basePool,o,r));
  if(o.moveMode==="individual")await installIndividualMoves(editor,o,r);
  if(o.partyDex)await installHabitatFix(editor,await installPartyDex(editor,r));
  await editor.growArm();
  if(o.badgeEggs || o.formNpc || o.mythicRewards)await addCenterExtras(editor,basePool,o,r);
  await rememberRuleOptions(editor,o);
  if(o.finalEvos)r.lines.push(["Evoluciones","","Creación de encuentros y regalos","Desde nivel 50","Última etapa de la misma familia","Se aplica al nivel real del encuentro"]);
  const generated=editor.result(),modern=await applyWipeEdition(generated,o.ballPrice,o.badgeEggs);
  r.lines.push(["Centros Pokémon","","Mostradores especiales","Surtido local","Caramelo Raro, Cápsula y Parche Habilidad","1 / 15.000 / 15.000 ₽"]);
  if(o.nuzlocke)r.lines.push(["Nuzlocke","","Wipe de equipo y PC","","5 capturas normales",o.badgeEggs?"Se pierde el siguiente huevo de medalla":"Sin premios de huevo activados"]);
  const updated=await encounterEdition(modern||generated,o.starters?basePool:null,false,r.starterIDs??null,o);
  const current=updated||modern||generated;
  const prior=await expeditionEdition(current)||current;
  const fieldRom=await fieldEdition154(prior,o.fieldItems,r,o.replaceDuplicateTms)||prior;
  const banned=(o.banOhko&&await banOhkoEdition(fieldRom,r))||fieldRom;
  const battle=await battleEdition157(banned,o.fieldItems,o,r)||banned;
  const mega=o.trainer==="dynamic" || o.trainerItems ? await trainerMegaEdition(battle) : null;
  if(mega)r.lines.push(["Megaevolución de entrenador","","Sorteo al cargar el equipo","","Megapiedra compatible","Se respetan las etapas por medallas"]);
  const capture=o.nuzlocke?await captureHudEdition(mega||battle):null;
  const currentRom=capture||mega||battle;
  const reroll=o.replaceDuplicateTms && await tmDuplicateEdition(currentRom,o);
  const gyms=o.fieldItems && await gymTmEdition(reroll||currentRom,o.seed,r,o.replaceDuplicateTms);
  const prepared=gyms||reroll||currentRom,megaDex=await megaDexEdition(prepared,r);
  const candies=o.batchCandy && await candyBatchEdition(megaDex||prepared,r);
  const final=candies||megaDex||prepared;
  const staticCapture=o.nuzlocke && (o.staticCapture || o.grottoCapture) && await staticCaptureEdition(final,r,o.staticCapture===true,o.grottoCapture===true);
  const shinyEditor=romEditor(staticCapture||final);
  await installWildShinyRerolls(shinyEditor);
  const compatible=shinyEditor.result();
  const rom=o.fieldItems&&o.dynamicFieldItems?await dynamicFieldEdition(compatible,file,o,r):compatible;
  const battleRules=romEditor(rom);
  await editEventPrizes(battleRules,o,r);
  await fixAuraWheelTables(battleRules);
  await installBattleRules(battleRules);
  await installVialShortcut(battleRules);
  await installVialFirstCenter(battleRules);
  await localizeGame(battleRules);
  delete r.dynamicFieldLog;
  return {rom:battleRules.result(),r};
}
