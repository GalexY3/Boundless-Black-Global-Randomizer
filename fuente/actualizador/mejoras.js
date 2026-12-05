async function upgradePokemonGifts(editor){
  const scripts=await editor.read("scripts"),read=([bank,original,battles,extended,,assign])=>{
    const pos=battles[0]??extended[0]??assign[0],value=word(scripts[bank],pos+(battles.length||extended.length?2:4));
    return value!==original&&BASE_IDS.includes(value)?value:0;
  };
  const pool=[...new Set(BB2_FIXED_EVENTS.map(read).filter(Boolean))];
  // The old cart did not save its generation options. Distinct changed
  // encounters identify the existing option and carry over its species filters.
  if(pool.length<2)return false;
  const fixed=finishStaticShuffle(scripts);
  const gifts=await editPokemonGifts(editor,scripts,(domain,original)=>{
    const eligible=pool.filter(id=>id!==original);
    const salt=(original===25?eligible:pool).join(",");
    return ()=>eligible[generator(salt,domain)(eligible.length)];
  });
  return gifts||fixed;
}

async function upgradeGrottoSprites(editor){
  const rows=await grottoRows(editor);
  // These early grottos have identical Black 2 and White 2 species lists in
  // both base versions. The randomizer only replaces the Black 2 half.
  const randomized=rows.slice(0,3).some(row=>[0,26,52].some(at=>[0,2,4,6].some(i=>
    word(row,at+i)!==word(row,at+i+78))));
  return randomized && await installGrottoFollowerSprites(editor);
}

async function repairStaticCaptureConstructor(ed){
  const arm=await ed.code("arm9");
  const region=extensionRegions(arm).find(r=>dword(arm,r.start+r.size-4)===STATIC_CAPTURE_MARK);
  if(!region)return false;
  const entry=region.address+STATIC_CAPTURE_OFF.stamp;
  const dispatch=0x9abc0+0x221836c-0x21fd080,constructor=0x021a18d5,createBattle=0x021686b9;
  const target=region.start+0x88,pc=0x21a19ec,at=pc-0x217f600;
  const field=await ed.code("ov36"),jump=new Uint8Array(4);
  bbDexBranch(jump,0,pc,entry);
  if(dword(arm,dispatch)===constructor && dword(arm,target)===createBattle && dword(field,at)===dword(jump,0))return false;
  insist(dword(arm,dispatch)===(entry|1) && dword(arm,target)===constructor && dword(field,at)===0xfe64f7c6,
    "No se reconoce el parche anterior del registro de capturas.");
  const view=new DataView(arm.buffer,arm.byteOffset,arm.byteLength);
  view.setUint32(dispatch,constructor,true);
  view.setUint32(target,createBattle,true);
  field.set(jump,at);
  return true;
}

async function baseCompatibilityEdition(file,starterReroll=false){
  const ed=romEditor(file);
  const base=await applyBaseCompatibility(ed);
  const shiny=await installWildShinyRerolls(ed);
  const statics=await repairStaticCaptureConstructor(ed);
  const grottos=await upgradeGrottoSprites(ed);
  const bins=await upgradeFieldTmBins(ed);
  const gifts=await upgradePokemonGifts(ed);
  const mythic=await upgradeMythicRewards(ed);
  const prizes=await editEventPrizes(ed);
  const aura=await fixAuraWheelTables(ed);
  const battle=await installBattleRules(ed);
  const vialY=await installVialShortcut(ed);
  const vialFirstCenter=await installVialFirstCenter(ed);
  const arm=await ed.code("arm9");
  const moveKey=upgradeMoveInfoKey(arm,extensionRegions(arm).find(({start,size})=>dword(arm,start+size-4)===BATTLE157_TAG));
  const starters=starterReroll&&await dynamicStarters(ed,BASE_IDS.filter(id=>!mon(id)[4]),null,true);
  return starters||moveKey||base||shiny||statics||grottos||bins||gifts||mythic||prizes||aura||battle||vialY||vialFirstCenter?ed.result():null;
}

function formNpcScript(bank){
  const out=[],labels=new Map(),branches=[];
  const words=(...args)=>args.forEach(v=>out.push(v&255,v>>>8));
  const label=name=>labels.set(name,out.length);
  const jumpIfFalse=name=>{
    words(31);out.push(255); // VMJumpIf CMP_STACK consumes the value and jumps if it is false.
    branches.push([out.length,name]);out.push(0,0,0,0);
  };
  const message=line=>words(61,bank,line,0,0);
  const answer=0x8010;
  words(46,116); // Pause actors and face the player.
  // Retail arrival flags for Opelucid and Nacrene, and the original appliance/meteorite events.
  for(const [prompt,locked,arrival,global,next] of [
    [0,1,0x09b1,10315,"deoxys"],[2,3,0x09ab,10270,"close"]
  ]){
    message(prompt);words(71,answer,9,answer,8,1,17,1); // YesNoWindow, then compare the result with Yes.
    jumpIfFalse(next);
    words(16,arrival);jumpIfFalse("locked"+locked); // VMStackPushFlag.
    // Close the actor's window and let the global event manage its own movement lock and text bank.
    words(62,47,28,global,2);
    label("locked"+locked);message(locked);words(50,62,48,47,2);
    label(next);
  }
  words(62,48,47,2);
  const bytes=Uint8Array.from(out),view=new DataView(bytes.buffer);
  for(const [at,name] of branches)view.setInt32(at,labels.get(name)-at-4,true);
  return bytes;
}

async function upgradeMythicRewards(editor){
  const story=await editor.read("story");
  const bank=story.findIndex((row,i)=>i>=941 && word(row,2)===MYTHIC_REWARD_FIGHTS.length+3 &&
    tradeMessage(row,0).value===MYTHIC_REWARD_DIALOGUE[0] &&
    tradeMessage(row,1).value===MYTHIC_REWARD_DIALOGUE[1].replace("\n","\ufffe"));
  if(bank<0)return false;
  const [scripts,entities]=await Promise.all([editor.read("scripts"),editor.read("entities")]);
  const items=MYTHIC_REWARD_FIGHTS.map(([,name,member,,victory],i)=>{
    const row=scripts[member],start=victory+6+dword(row,victory+2);
    insist(word(row,victory)===30 && start<row.length,"No se reconoce el premio guardado de "+name+".");
    const available=row.subarray(start),candidate=range(Math.min(available.length-6,100)).find(p=>
      word(available,p)===181&&word(available,p+4)===1&&word(available,p+6)===0x8010);
    insist(candidate!==undefined,"No se reconoce el objeto asignado a "+name+".");
    const id=word(available,candidate+2),itemSet=Array(MYTHIC_REWARD_FIGHTS.length).fill(id);
    const expected=mythicRewardScript(bank,itemSet,i);
    insist(expected.every((b,p)=>available[p]===b),"El premio anterior de "+name+" no coincide.");
    return id;
  });
  const center=entities[166],row=scripts[870],collector=mythicRewardScript(bank,items);
  const first=8+20*center[4],end=first+36*center[5];
  const npc=range(center[5]).map(i=>first+36*i).find(at=>{
    if(word(center,at)<32 || word(center,at+2)!==20 || word(center,at+28)!==9 || word(center,at+30)!==15)return false;
    const p=(word(center,at+10)-1)*4,start=p+4+dword(row,p);
    return collector.every((b,i)=>row[start+i]===b);
  });
  insist(npc!==undefined,"No se reconoce el NPC anterior de premios de combate.");
  MYTHIC_REWARD_FIGHTS.forEach(([, ,member],i)=>{
    scripts[member]=patchMythicRetry(scripts[member],i,bank,items);
  });
  // Keep the NARC member allocated in place. Move the actor and trigger records
  // before the padding, and update the counted size used by the map loader.
  center.copyWithin(npc,npc+36);
  center.fill(0,center.length-36);
  center[5]--;
  const size=new DataView(center.buffer,center.byteOffset,4);
  size.setUint32(0,size.getUint32(0,true)-36,true);
  tradeMessage(story[bank],1).write(MYTHIC_REWARD_DIRECT.replace("\n","\ufffe"));
  const dest=0x1f000000,capacity=0x200000;
  await editor.checkFreeFiles(dest,capacity);
  await editor.relocate("scripts",dest,scripts,capacity,true);
  return true;
}
