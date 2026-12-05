const CANDY_BATCH_TAG=0x31444e43; // CND1
const CANDY_BATCH_CODE="b0b50400a32080002558686c052810d128005430018832290bd1c07f002808d1206b062805d2e16b200000f017f8012803d8094920008847b0bd0649c874012008748874286811c1206b0860200000f039f8b0bd00c0fadecdb21902f0b581b0002923d00c0005004c210026114b20003200984700281ad10f492000884704000e4880470700401e632800d3642732210b4a280090473e1b864200d30600a74200d80026002c02d1260000e00026300001b0f0bdf9cc010261d401021941210235e61902f0b5a3b006904d480278501e411e884180004b4941580d884f20830007a8002d0cd0891c002607af3d80bf1c8c1c761c0d88002da4466146f6d100e000260699c9180591710007ab3e4c5c52012a0ed03a4949780a291ad3cd2212040a394a43d20e0923db4353435918313210e0334dab7830220a2b0fd3cd2109040a3b5943c90e0924e4434c43e318313105e030222e3007ab9a8514e0110007ace18213432383e9780a2909d3cd2212040a394a43d20e0923db435343591831321e3007ab9a8330220a43028005988569286803280ad01d4c22009032069f380029009047032238002900a047069c2188701c174e32003c32904707a9154a070004909047144a200029009047a86a0690124ca0476868b047010005980068112292010097019002923834012706983a003b00a0476f6270360498b04723b0f0bd10c0fade00decadeffff00006df71902f58404021586040285fa1902451c0202f0b581b00400a32080002158414d2a7b042a09d8012090401923184204d03e492000884701b0f0bd207b0228f7d1486c052809d10b0054331888322804d1281f00680e68864202d00020a881e7e7db7f002b03d00020a8813049e1e7052a19d16a682263ca6469682f4a90470100e0632000fff7e3fe002820d0697b884200d2687324206874062028732c602000fff709ffc7e72868a042d6d1214fb84781070cd401263040297b06290bd100281cd1687c401e68740006b4d116e00020a8811849ade700280ed14837b8474106b446614611d40921c94302060ad4c2060ad480069fd508e0a87b6873200000f01ef898e7093100e00a21aa7b8818012800dc3000e97b884200db080090428ad0a873bce7c04604c0fade09bb1902cdb21902fdde0302f5dd190209ff0102b0b504000c4d28000c380460e06b0b498847287102202870552080002158084a200090470749200088472878022801d100202880b0bdc04610c0fade61d40102fdf71902cdb21902b0b50400322908d1114d2878022804d128000c380068a04203d00e4a20009047b0bde06b0c4988472979491c88420bd13221084a200090476878401e6870000602d003202870b0bd00202880b0bdc04610c0fade49e6190261d4010210b504000949884709480178032908d1a3218900615809680200103a12688a4200d010bd0521017010bdc04619de190210c0fadef0b581b00c000500174e307c032822d13068216881421ed15421615a32291ad1e16cb268914216d1226d052a15d0092a11d10e4a90470090052100273a000c4b9847b0816f2100983a00094b984704213174f08101e000203082064a28002100904701b0f0bdc04600c0fade09ff0102f9cc0102cdb91502f0b581b00c000500154e307c04281ed1002c1ad030686168814216d1a17ab2688a4212d10f4a90470700052100220e4b00919847b18988420fd16f2100223800094b9847f189884207d100203082074a28002100904701b0f0bd00983074f6e700c0fade09ff0102f9cc0102a5c31502";
const CANDY_BATCH_FUNCTIONS={CandyPick:0,CandySelectFrame:544,CandyDebit:916,CandyLevelDone:1008,CandyPartyResult:1060,CandyEvolutionResult:1180};
async function candyBatchEdition(file,report=null){
  const ed=romEditor(file),arm=await ed.code("arm9"),regions=extensionRegions(arm);
  if(regions.some(r=>dword(arm,r.start+r.size-4)===CANDY_BATCH_TAG))return null;
  const party=await ed.code("ov165"),field=await ed.code("ov12");
  const hooks=[
    [0x219bd3c,0xfac6f7ff,"CandyPick"],
    [0x2199f00,0xfe02f001,"CandySelectFrame"],
    [0x219b400,0xf922f003,"CandyDebit"],
    [0x21a0c80,0xf8caf7fd,"CandyLevelDone"]
  ];
  const callbacks=[[0x216cba4,0x215b9cd,"CandyPartyResult"],[0x216ccac,0x215c3a5,"CandyEvolutionResult"]];
  const partyBase=0x2199a00,fieldBase=0x21503c0;
  insist(dword((await ed.overlay(165)).entry,4)===partyBase &&
    dword((await ed.overlay(12)).entry,4)===fieldBase &&
    hooks.every(([pc,old])=>dword(party,pc-partyBase)===old) &&
    callbacks.every(([pc,old])=>dword(field,pc-fieldBase)===old) &&
    dword(arm,0xb1c58)===0xb5104b0c,
    "No se reconocen el menú de equipo y el límite de nivel de los Caramelos Raros.");

  const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000,code=bbDexHex(CANDY_BATCH_CODE);
  const stateAt=code.length,stringsAt=stateAt+24,promptAt=stringsAt+8;
  const select="Caramelos: 00/00\ufffeArriba/Abajo  A: usar  B: salir";
  const repeat="Caramelos pendientes: 00\ufffeA: seguir   B: parar";
  const repeatAt=promptAt+2*(select.length+1),size=(repeatAt+2*(repeat.length+1)+7)&~3;
  insist(regions.length && regions[0].address+regions[0].size===address && address+size<=0x2240000,
    "No hay espacio para el menú de Caramelos Raros.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));
  out.set(code,table);
  out.set(arm.subarray(table),table+size);
  let patchedState=false,patchedStrings=false;
  for(let i=0;i<code.length;i+=4){
    const value=dword(code,i);
    if(value>=0xdefac000 && value<0xdefac018){
      view.setUint32(table+i,address+stateAt+value-0xdefac000,true);
      patchedState=true;
    }else if(value===0xdecade00){
      view.setUint32(table+i,address+stringsAt,true);
      patchedStrings=true;
    }
  }
  insist(patchedState&&patchedStrings,"No se reconocen los datos del menú de Caramelos Raros.");
  view.setUint32(table+stringsAt,address+promptAt,true);
  view.setUint32(table+stringsAt+4,address+repeatAt,true);
  for(const [at,prompt] of [[promptAt,select],[repeatAt,repeat]]){
    for(let i=0;i<prompt.length;i++)putWord(out,table+at+2*i,prompt.charCodeAt(i));
    putWord(out,table+at+2*prompt.length,0);
  }
  for(const [pc,,name] of hooks)bbDexBranch(party,pc-partyBase,pc,address+CANDY_BATCH_FUNCTIONS[name]);
  const fieldView=new DataView(field.buffer,field.byteOffset,field.byteLength);
  for(const [pc,,name] of callbacks)fieldView.setUint32(pc-fieldBase,(address+CANDY_BATCH_FUNCTIONS[name])|1,true);
  view.setUint32(table+size-4,CANDY_BATCH_TAG,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,address+size,true);
  view.setUint32(out.length-16,address,true);
  view.setUint32(out.length-12,size,true);
  fitBootHeap(out);
  ed.replaceCode("arm9",out);
  if(report)report.lines.push(["Caramelo Raro","","Menú del equipo","","Uso consecutivo","A confirma la cantidad y B detiene la tanda"]);
  return ed.result();
}

const INFO154_TAG=0x34353142;
const MEGA_DEX_TEXT=0x1f800000,MEGA_DEX_TAG=0x3258444d,MEGA_DEX_LEGACY_TAG=0x3158444d; // MDX2 / MDX1
const MEGA_DEX_BANK_MARK=0x3141474d;
const MEGA_DEX_CODE="f8b51c4b98470400082109020c422fd0a86800282cd0a889184a904228d2164a125c002a24d07c26b600a85900281fd00068836812495b1a934204d20133934202d3104a02e000230f4ad218002002212b880e4fb84700280ad00700a8590c4b9847af5128000b4b984728000a4b98472000f8bd01c0dec002c0dec03e0400004d474131f0010000f40100005d870402d587040255e819024de31902";
function megaAbilityPanel(name,first,second,hidden){
  const suffix=name.match(/ [XYZ]$/)?.[0]||"";
  const variant=name.match(/\((Male|Female)\)$/)?.[1]||name.match(/^Mega (Curly|Droopy|Stretchy) /)?.[1]||"";
  const badge="MEGA"+suffix,variantTag=variant.toUpperCase();
  if(second===undefined){
    const rows=[dexAbilityRow("1",first,false,badge)];
    if(variantTag)rows.push(dexTextX(168)+DEX_ACCENT_COLOR+variantTag);
    return rows.join("\n");
  }
  return [
    dexAbilityRow("1",first,false,badge),
    dexAbilityRow("2",second,false,variantTag),
    dexAbilityRow("HIDDEN",hidden,true)
  ].join("\n");
}

async function upgradeAbilityPanels(editor){
  const text=await editor.read("text");
  if(![500,503].includes(text.length)||tradeMessage(text[496],1).value.startsWith(DEX_LABEL_COLOR))return false;
  const stats=await editor.read("stats");
  text[496]=dexAbilitySummary(text,stats);
  if(text.length===503){
    const {banks}=megaDexCards(stats,await editor.bytes(0x0adf3bd4,0x0adf4552),text[442],
      await hasBattleAbilityPairs(editor));
    text.splice(500,3,...banks);
  }
  // Existing versions store the message archive in one of these two slots.
  const fat=0x3648d0+(2-127)*8,entry=await editor.bytes(fat,fat+8),address=dword(entry,0);
  const capacity=address===MEGA_DEX_TEXT?0x800000:address===0x1e800000?0x780000:0;
  insist(capacity,"No se reconoce el archivo de fichas de la Pokédex.");
  await editor.relocate("text",address,text,capacity);
  return true;
}

function megaDexCards(stats,transforms,entries,paired=false){
  const count=word(entries,2),pages=range(3).map(()=>Array(count).fill(""));
  const counts=new Uint8Array(1086),cards=new Map(),speciesByRecord=new Map();
  insist(count===1271 && transforms.length===BATTLE_FORM_SOURCE.length*18,"No se reconocen las fichas Mega de Boundless.");
  for(const species of BASE_IDS){
    const row=stats[species];
    if(!personalRecord(row))continue;
    speciesByRecord.set(species,species);
    const first=word(row,28);
    if(first)for(let form=1;form<row[32];form++)speciesByRecord.set(first+form-1,species);
  }
  BATTLE_FORM_SOURCE.forEach(([packed],i)=>{
    const name=label(packed);
    if(!name.startsWith("Mega "))return;
    const species=packed&2047,at=i*18,ability=word(transforms,at+6);
    insist(word(transforms,at)===species && speciesByRecord.has(species) && ability>0,
      "No se reconoce la habilidad de "+name+".");
    const list=cards.get(species)||[];
    const form=packed>>>11;
    const abilities=paired?personalAbilities(battleFormPersonal(stats,species,form)):null;
    list.push({name,ability,abilities,form});
    cards.set(species,list);
  });
  for(const [species,list] of cards){
    insist(list.length<=pages.length && species<counts.length,"Hay más fichas Mega de las que caben.");
    list.sort((a,b)=>a.form-b.form);
    counts[species]=list.length;
  }
  function fill(species,index){
    const list=cards.get(species);
    if(!list)return;
    list.forEach(({name,ability,abilities},i)=>{
      if(abilities){
        const [first,second,hidden]=abilities.map(id=>PERSONAL_ABILITY_NAMES[id]||("N.º "+id));
        pages[i][index]=megaAbilityPanel(name,first,second,hidden);
        return;
      }
      pages[i][index]=megaAbilityPanel(name,PERSONAL_ABILITY_NAMES[ability]||("No. "+ability));
    });
  }
  for(const species of BASE_IDS)fill(species,species<=649?species:species+23);
  BB_DEX_FORM_ROWS.forEach((row,i)=>fill(speciesByRecord.get(row),i<82?651+i:1109+i-82));
  return {banks:tagMegaDexBanks(pages.map(page=>bbMessageBank(page))),counts};
}
function megaDexRoutine(address,originalInput){
  const code=bbDexHex(MEGA_DEX_CODE),literals=new DataView(code.buffer);
  for(const [sentinel,value] of [[0xc0dec001,originalInput],[0xc0dec002,address+code.length]]){
    const at=code.findIndex((_,i)=>!(i&3)&&dword(code,i)===sentinel);
    insist(at>=0,"No se reconoce el código de las fichas Mega.");
    literals.setUint32(at,value,true);
  }
  return code;
}

function tagMegaDexBanks(banks){
  banks.forEach((bank,i)=>new DataView(bank.buffer,bank.byteOffset,bank.byteLength).setUint32(8,MEGA_DEX_BANK_MARK+i,true));
  return banks;
}

function upgradeMegaDexCycle(arm,region){
  const {start,address,size}=region;
  const legacyCodeSize=160,legacyLiterals=start+120,countsSize=1086;
  insist(dword(arm,start)===0x4b1db5f8 &&
    dword(arm,legacyLiterals+4)===address+legacyCodeSize &&
    dword(arm,legacyLiterals+8)===countsSize &&
    dword(arm,legacyLiterals+12)===500,
    "No se reconoce el selector anterior de fichas Mega.");
  const routine=megaDexRoutine(address,dword(arm,legacyLiterals));
  insist(routine.length+countsSize<=size-4,"No cabe el nuevo selector de fichas Mega.");
  arm.copyWithin(start+routine.length,start+legacyCodeSize,start+legacyCodeSize+countsSize);
  arm.set(routine,start);
  new DataView(arm.buffer,arm.byteOffset,arm.byteLength).setUint32(start+size-4,MEGA_DEX_TAG,true);
}

async function megaDexEdition(file,r=null){
  const ed=romEditor(file),arm=await ed.code("arm9"),regions=extensionRegions(arm);
  const text=await ed.read("text");
  const installed=regions.find(({start,size})=>[MEGA_DEX_TAG,MEGA_DEX_LEGACY_TAG].includes(dword(arm,start+size-4)));
  if(installed){
    insist(text.length===503,"Faltan los bancos de fichas Mega.");
    const restyled=await upgradeAbilityPanels(ed);
    const legacy=dword(arm,installed.start+installed.size-4)===MEGA_DEX_LEGACY_TAG;
    if(legacy){
      upgradeMegaDexCycle(arm,installed);
      tagMegaDexBanks((await ed.read("text")).slice(500,503));
    }
    return legacy||restyled?ed.result():null;
  }
  if(text.length!==500)return null; // The player disabled the Pokédex ability panel.
  const info=regions.find(region=>dword(arm,region.start+region.size-4)===INFO154_TAG);
  const hook=0x203defc-0x2004000,callOffset=0x20,originalInput=0x7e;
  insist(info && dword(arm,hook)===0x47184b00 && dword(arm,hook+4)===info.address+1 &&
    dword(arm,info.start+callOffset)===0xf82df000,"No se reconoce el lector de fichas de la Pokédex.");
  const paired=await hasBattleAbilityPairs(ed);
  const stats=await ed.read("stats");
  const {banks,counts}=megaDexCards(stats,await ed.bytes(0x0adf3bd4,0x0adf4552),text[442],paired);
  if(!tradeMessage(text[496],1).value.startsWith(DEX_LABEL_COLOR))text[496]=dexAbilitySummary(text,stats);
  const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000;
  const code=megaDexRoutine(address,info.address+originalInput+1);
  const size=(code.length+counts.length+7)&~3;
  insist(regions[0].address+regions[0].size===address && address+size<=0x2240000,
    "No queda espacio para las fichas Mega.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,table));
  out.set(code,table);
  out.set(counts,table+code.length);
  out.set(arm.subarray(table),table+size);
  bbDexBranch(out,info.start+callOffset,info.address+callOffset,address);
  view.setUint32(table+size-4,MEGA_DEX_TAG,true);
  view.setUint32(0xfb0,0x2004000+table+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,address+size,true);
  view.setUint32(out.length-16,address,true);
  view.setUint32(out.length-12,size,true);
  fitBootHeap(out);
  ed.replaceCode("arm9",out);
  await ed.checkFreeFiles(MEGA_DEX_TEXT,0x800000);
  await ed.relocate("text",MEGA_DEX_TEXT,[...text,...banks],0x800000);
  if(r)r.lines.push(["Pokédex","","Megaevoluciones","","Habilidad efectiva","Pulsa Y en INFO tras capturar la especie"]);
  return ed.result();
}
async function fieldEdition154(file,enableTms,report=null,reroll=true){
  const ed=romEditor(file),arm=await ed.code("arm9"),regions=extensionRegions(arm);
  const installed=regions.some(r=>dword(arm,r.start+r.size-4)===INFO154_TAG);
  if(!installed){
    const vial=regions.find(r=>r.size===VIAL_SIZE && dword(arm,r.start+r.size-4)===VIAL_TAG);
    insist(vial,"Falta la versión anterior del Pokévial.");
    const address=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000;
    insist(regions[0].address+regions[0].size===address && !(address&3),"Distribución de memoria de Boundless desconocida.");
    const texts=await ed.read("text");
    repairVialEntry154(texts[64],"Pokévial");
    repairVialEntry154(texts[63],"Cargas: 0/0\nCura al equipo en pie.\nRecarga en un Centro Pokémon.");
    const dex=texts.length===500?makeDex154(arm,address):new Uint8Array();
    const pocket=await installPocket154(ed,arm,vial,address+dex.length);
    const size=(dex.length+pocket.length+4+31)&~31;
    const out=new Uint8Array(arm.length+size+16),v=new DataView(out.buffer);
    out.set(arm.subarray(0,table));out.set(dex,table);out.set(pocket,table+dex.length);
    out.set(arm.subarray(table),table+size);
    v.setUint32(table+size-4,INFO154_TAG,true);v.setUint32(out.length-16,address,true);
    v.setUint32(out.length-12,size,true);v.setUint32(0xfb0,0x2004000+table+size,true);
    v.setUint32(0xfb4,0x2004000+out.length,true);v.setUint32(0x773f0,address+size,true);
    fitBootHeap(out);ed.replaceCode("arm9",out);
  }
  const editedTms=enableTms && await applyFieldTmRewards(ed,report,reroll);
  return !installed||editedTms?ed.result():null;
}
