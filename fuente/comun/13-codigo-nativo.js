const RECOVERY_CODE="f8b584b0040035480568002d4dd034482858a04249d12800fdf718f9002844dd6768062f41d800200090019026000836002f0fd0300000f03df8002807d0b088000400d431e00098002800d10096dc36013fede72800e2f585f9002825d00290002502982900d2f5d5fe00281dd006001e27300000f01ef8002806d0b088000413d50198002800d101968836013ff0d10135282de5d3009a002a02d1019a002a03d091884904490c91802000eaf5a4fe04b0f8bd10b50400a9210022e7f564fe002808d02000aa210022e7f55dfe002801d1012010bd002010bd00bfdc71200294010000084909681b290bd1322e01d10120704705498e4202d001318e4201d103487047034b18473c84210202030000983a0000c1360102";
const RECOVERY_CALLS=[[24, 35856972], [86, 33649508], [102, 33586708], [172, 33684984], [188, 33672584], [202, 33672584]];
const CLERK_PRICE_OFFSET=228;
// Add the last SDK autoload section after the Pokédex code, independent of the
// family's and dynamic encounters' sizes. Relative BL calls use its actual address.
function recoveryPayload(address){
  const code=bbDexHex(RECOVERY_CODE);
  for(const [offset,target] of RECOVERY_CALLS)bbDexBranch(code,offset,address+offset,target);
  const out=new Uint8Array((code.length+31)&~31);out.set(code);return out;
}
function installRecoveryCode(arm,shop){
  const base=0x2004000,table=dword(arm,0xfb0)-base,arena=dword(arm,0x773f0);
  const last=arm.length-16,prior=dword(arm,last),size=dword(arm,last+4);
  const nuz=dword(arm,0x19e88)===0xf84cf7ea;
  const blank=bbDexHex(RECOVERY_CODE),extent=(blank.length+31)&~31;
  function verifyHook(code,offset,pc,target){
    const branch=new Uint8Array(4);bbDexBranch(branch,0,pc,target);
    return dword(code,offset)===dword(branch,0);
  }
  const shopCall=0x2d1de,shopPC=0x21ac7de,healCall=0x1cf10,healPC=0x2020f10;
  insist(arena===prior+size && dword(arm,0xfb4)===base+arm.length && table>0xc367c,"Formato de memoria de la ROM desconocido.");
  if(size===extent && recoveryPayload(prior).every((b,i)=>arm[table-size+i]===b)){
    insist(verifyHook(shop,shopCall,shopPC,prior+CLERK_PRICE_OFFSET) &&
      verifyHook(arm,healCall,healPC,nuz?prior:0x201fdf8),"La instalación de la tienda o el rescate está incompleta.");
    return null;
  }
  insist(word(arm,0x91f8)===0xb500 && size===((bbDexHex(BB_DEX_MODE_CODE).length+84+bbDexHex(BB_DEX_MESSAGE_CODE).length+31)&~31)
    && verifyHook(shop,shopCall,shopPC,0x20136c0) && verifyHook(arm,healCall,healPC,0x201fdf8),
    "No se reconocen las rutinas de curación y de compra de esta ROM.");
  const code=recoveryPayload(arena),out=new Uint8Array(arm.length+extent+16);
  out.set(arm.subarray(0,table));out.set(code,table);out.set(arm.subarray(table),table+extent);
  const v=new DataView(out.buffer);
  v.setUint32(0x773f0,arena+extent,true);v.setUint32(0xfb0,base+table+extent,true);
  v.setUint32(0xfb4,base+out.length,true);v.setUint32(out.length-16,arena,true);v.setUint32(out.length-12,extent,true);
  if(nuz)bbDexBranch(out,healCall,healPC,arena);
  bbDexBranch(shop,shopCall,shopPC,arena+CLERK_PRICE_OFFSET);
  return out;
}
async function installAspertiaUpdate(editor){
  const arm=await editor.code("arm9"),overlay=await editor.code("ov36");
  const installed=installRecoveryCode(arm,overlay);
  if(installed)editor.replaceCode("arm9",installed);
  // The second local clerk in Aspertia uses script entry 2 and shop 21.
  // Retail converts this to archive member 27. Eggs may have shifted the script.
  const scripts=await editor.read("scripts"),center=scripts[870];
  const clerk=8+dword(center,4);
  const signature=bbDexHex("2a00008015002a00018001001c007e27");
  insist(signature.every((b,i)=>center[clerk+16+i]===b),"No se reconoce el mostrador especial de Ciudad Engobe.");
  const shops=await editor.read("shops"),counts=(await editor.read("shopCounts"))[0],row=shops[27];
  const n=counts[27];
  insist(n>0 && n*2<=row.length,"Inventario especial desconocido.");
  const ids=Array.from({length:n},(_,i)=>word(row,2*i));
  const next=[...ids.filter(id=>![4,50,770,771].includes(id)),50,770,771];
  const changed=next.length!==n || next.some((id,i)=>id!==ids[i]);
  if(changed){
    const bytes=new Uint8Array(Math.max(row.length,2*next.length));
    next.forEach((id,i)=>putWord(bytes,i*2,id));
    if(bytes.length===row.length)row.set(bytes);
    else await editor.relocateShopStock(shops.map((old,i)=>i===27?bytes:old));
    counts[27]=next.length;
  }
  // Buy for 1 without a profitable sell-back loop.
  const candy=(await editor.read("items"))[50],sellChanged=word(candy,0)!==0;
  if(sellChanged)putWord(candy,0,0);
  return !!installed || changed || sellChanged;
}

// SDK ARM9 autoload entries after the six built-in descriptors have contiguous
// data immediately before the table. Later updates may append another entry.
function extensionRegions(arm){
  const table=dword(arm,0xfb0)-0x2004000,end=dword(arm,0xfb4)-0x2004000;
  insist(end===arm.length && table>=0xc367c && (end-table)%16===0 && end-table>=96 && end-table<=512,"Tabla de memoria de Boundless desconocida.");
  const rows=[];let start=table;
  for(let p=end-16;p>=table+96;p-=16){
    const size=dword(arm,p+4),address=dword(arm,p);
    start-=size;
    insist(size>0 && !(size&3) && start>=0xc367c && address>=0x2232080 && address+size<=0x2240000,"Sección adicional de Boundless desconocida.");
    rows.push({address,size,start});
  }
  return rows;
}
function recoveryRegion(arm){
  return extensionRegions(arm).find(({address,size,start})=>{
    const expected=recoveryPayload(address);
    return size===expected.length && expected.subarray(0,0xa2).every((b,i)=>arm[start+i]===b) &&
      expected.subarray(0xa6,CLERK_PRICE_OFFSET).every((b,i)=>arm[start+0xa6+i]===b);
  });
}

const TRAINER_CODE="1a99f8b586b004000d000e0040a7e078002875d0062873d80090217803296fd80220084008300122114200d00830019002903a7808231a4207d02a00e378d18800295dd11218013bf9d130480068002856d0e2f58ffc002852d0d7f5a1fc072800d907200390387805210840052808d120780121084204d0884320700298083802900020029b295a315202309842fad338780121084210d003988000c01981880491c088d0f550fb04994018400039006031085ab0800020f08002213878084216d02078084213d03089002810d00398022803d3052803d3f87802e0787800e0b878d0f531fb400039002431085a308101982d1802983618009801380090c0d12000e4f7cbff06b0f8bd00bfdc712002";
const TRAINER_CALLS=[[82, 33651060], [90, 33606048], [164, 33576776], [226, 33576776], [258, 35758236]];
// One SDK autoload region after recovery. A fixed capacity allows changing the
// options of an installed seed without moving the game's existing descriptors.
const TRAINER_REGION=0xa00, TRAINER_MARK=0x334e5254;
const TRAINER_ITEMS=[149,150,151,152,153,156,155,157,158,219,222,233,238,239,240,241,242,243,244,245,246,247,248,249,250,251,232,266,267,275];
const TRAINER_HOOK=0x2c934,TRAINER_PC=0x2030934;
const TRAINER_MEGA_MARK=0x3147454d,TRAINER_MEGA_HOOK=0x90;
const TRAINER_MEGA_CODE="0eb584b05ca00090019509980290200031003a000b9b00f00df804b0002803d00ebc01bc5c3000470ebc01bc8646387801217047f0b5c9b005931300007800220892800700d48ee0039350984e9f3a0008ca049302920a89cb8807938c88122866d10320c601b44262d1079800285fd1019206944f9b00240a22ec360125985ab042ac46604600d02000921c122a84466446f4d10028069c019a49d003980078c00742d0049800283fd0069401240394059884400591488808900a3700231d0007930499781e0078044218d00898322802d33878002812d0b81f00881a1a56425641069a9042039a00d03200002a06d1079e720009ab9d52761c0796030008376d1ca942ded107980028059c0dd019498847400009a9085ac000029a115aa18010180179e18040882081012008901ae0049b58425841160052427241024312d135003e0008362a00079d301f0088a04206d1b01e0088904202d13078854205d008365b1ef1d1089849b0f0bd002b95d1f9e7c04649570002";
function trainerMegaKey(id,form,stone){return id+"/"+form+"/"+stone;}
async function trainerMegaCatalog(editor){
  const [data,evo,stats]=await Promise.all([
    editor.bytes(0x0adf3bd4,0x0adf4552),editor.read("evolutions"),editor.read("stats")
  ]);
  const final=finalEvolutionMap(evo,stats),rows=[];
  BATTLE_FORM_SOURCE.forEach(([packed],i)=>{
    if(!label(packed).startsWith("Mega "))return;
    const p=i*18,id=word(data,p),stone=word(data,p+2),form=data[p+8];
    if(id===384 && stone===0)return; // Rayquaza uses Dragon Ascent.
    insist(id===(packed&2047) && (stone>=639&&stone<=730),
      "No se reconoce la tabla de megapiedras de esta ROM.");
    const base=id+2048*form;
    rows.push({id,stone,form,final:(final.get(base)??base)===base});
  });
  rows.sort((a,b)=>a.id-b.id||a.form-b.form||a.stone-b.stone);
  return {
    rows,
    source:new Set(rows.map(({id,form,stone})=>trainerMegaKey(id,form,stone))),
    // Los equipos aleatorios sortean formas base. Las formas especiales siguen
    // siendo reconocidas si ya eran la mega del entrenador.
    candidates:rows.filter(r=>r.form===0)
  };
}
function trainerMegaRegion(arm){
  return extensionRegions(arm).find(r=>dword(arm,r.start+r.size-4)===TRAINER_MEGA_MARK);
}
function patchTrainerMegaBranch(block,addr,megaAddr){
  bbDexBranch(block,TRAINER_MEGA_HOOK,addr+TRAINER_MEGA_HOOK,megaAddr);
}
async function trainerMegaEdition(file){
  const editor=romEditor(file),arm=await editor.code("arm9"),trainer=trainerInstalled(arm);
  if(!trainer)return null;
  const prior=trainerMegaRegion(arm);
  const cfg=arm.subarray(trainer.start+trainerCode(trainer.address).length,trainer.start+trainer.size-4);
  if(!(cfg[0]&3))return null;
  const catalog=await trainerMegaCatalog(editor);
  const bands=PROGRESS_BANDS.map((_,i)=>{
    const start=word(cfg,4+i*4),length=word(cfg,6+i*4);
    insist(96+2*(start+length)<=cfg.length,"El sorteo de entrenadores tiene una tabla de medallas inválida.");
    return new Set(Array.from({length},(_,i)=>word(cfg,96+2*(start+i))));
  });
  const code=bbDexHex(TRAINER_MEGA_CODE),rows=catalog.rows;
  insist(rows.length<=128 && code.length%4===0,"La rutina de megapiedras excede su capacidad.");
  const block=new Uint8Array(code.length+8+rows.length*8),view=new DataView(block.buffer);
  block.set(code);
  view.setUint32(code.length,rows.length,true);
  rows.forEach(({id,form,stone,final},i)=>{
    const p=code.length+4+8*i;
    putWord(block,p,id);putWord(block,p+2,stone);block[p+4]=form;
    block[p+5]=form===0?bands.reduce((flags,set,i)=>flags|(Number(set.has(id))<<i),0):0;
    block[p+6]=Number(final);
  });
  view.setUint32(block.length-4,TRAINER_MEGA_MARK,true);
  if(prior){
    insist(prior.size===block.length,"La tabla instalada de megapiedras tiene otro formato.");
    if(block.every((value,i)=>value===arm[prior.start+i]))return null;
    arm.set(block,prior.start);
    return editor.result();
  }
  const base=0x2004000,where=dword(arm,0xfb0)-base,addr=dword(arm,0x773f0);
  const regions=extensionRegions(arm);
  insist(regions[0].address+regions[0].size===addr,"No se reconoce la memoria de entrenadores.");
  const out=new Uint8Array(arm.length+block.length+16);
  out.set(arm.subarray(0,where));out.set(block,where);out.set(arm.subarray(where),where+block.length);
  const layout=new DataView(out.buffer);
  layout.setUint32(0xfb0,base+where+block.length,true);
  layout.setUint32(0xfb4,base+out.length,true);
  layout.setUint32(0x773f0,addr+block.length,true);
  layout.setUint32(out.length-16,addr,true);
  layout.setUint32(out.length-12,block.length,true);
  patchTrainerMegaBranch(out.subarray(trainer.start),trainer.address,addr);
  fitBootHeap(out);
  editor.replaceCode("arm9",out);
  await editor.reserveBattleArm(0x934a4);
  return editor.result();
}
function trainerCode(address){
  const code=bbDexHex(TRAINER_CODE);
  for(const [offset,target] of TRAINER_CALLS)bbDexBranch(code,offset,address+offset,target);
  return code;
}
function trainerInstalled(arm){
  const row=extensionRegions(arm).find(x=>x.size===TRAINER_REGION && dword(arm,x.start+x.size-4)===TRAINER_MARK);
  if(!row)return null;
  const call=new Uint8Array(4);
  bbDexBranch(call,0,TRAINER_PC,row.address);
  const code=trainerCode(row.address),mega=trainerMegaRegion(arm);
  if(mega)patchTrainerMegaBranch(code,row.address,mega.address);
  const rules=battleRulesRegion(arm);
  if(rules)patchTrainerAuraBranch(code,row.address,rules.address);
  insist(dword(call,0)===dword(arm,TRAINER_HOOK) && code.every((b,i)=>arm[row.start+i]===b),
    "La instalación del sorteo de entrenadores está incompleta.");
  return row;
}
function trainerRuntime(arm,pool,o,r){
  const base=0x2004000,table=dword(arm,0xfb0)-base,last=arm.length-16;
  const installed=trainerInstalled(arm);
  const addr=installed?installed.address:dword(arm,0x773f0);
  insist(dword(arm,0xfb4)===base+arm.length && table>=0xc367c &&
    (installed || (addr===dword(arm,last)+dword(arm,last+4) && dword(arm,TRAINER_HOOK)===0xfbb2f1e9 && word(arm,TRAINER_HOOK-2)===0x981c)),
    "Esta ROM usa otra rutina para preparar los equipos.");
  const code=trainerCode(addr),block=new Uint8Array(TRAINER_REGION),cfg=block.subarray(code.length);
  const mega=installed&&trainerMegaRegion(arm);
  if(mega)patchTrainerMegaBranch(code,addr,mega.address);
  const rules=battleRulesRegion(arm);
  if(rules)patchTrainerAuraBranch(code,addr,rules.address);
  block.set(code);
  const species=o.trainer==="dynamic";
  cfg[0]=(species?1:0)|(o.trainerItems?2:0)|(species&&o.adapt?4:0)|(o.protect?8:0);
  cfg.set([7,26,30],1);
  TRAINER_ITEMS.forEach((id,i)=>putWord(cfg,36+2*i,id));
  if(species){
    const ids=shuffle([...new Set(pool)],generator(o.seed,"equipos por medallas")).sort((a,b)=>mon(a)[1]-mon(b)[1]);
    insist(ids.length<=1025 && ids.every(id=>BASE_IDS.includes(id)),"La lista de especies de los entrenadores no es válida.");
    PROGRESS_BANDS.forEach(([min,max],i)=>{
      const first=ids.findIndex(id=>mon(id)[1]>=min),count=ids.filter(id=>mon(id)[1]>=min && mon(id)[1]<=max).length;
      insist(first>=0 && count,"Tus filtros dejan una etapa sin rivales posibles.");
      putWord(cfg,4+4*i,first);putWord(cfg,6+4*i,count);
      r.lines.push(["Entrenadores por medallas",i,"Sorteo al cargar el equipo",min,max,count+" especies"]);
    });
    ids.forEach((id,i)=>putWord(cfg,96+2*i,id));
  }
  if(o.trainerItems)r.lines.push(["Objetos equipados de entrenadores","","Sorteo en cada combate","0–1 medallas: bayas","2–4: también potenciadores","5 o más: también equipo de combate"]);
  const out=installed?arm.slice():new Uint8Array(arm.length+TRAINER_REGION+16);
  const where=installed?installed.start:table;
  new DataView(block.buffer).setUint32(TRAINER_REGION-4,TRAINER_MARK,true);
  if(installed && block.every((b,i)=>arm[where+i]===b))return arm;
  if(!installed){
    out.set(arm.subarray(0,table));out.set(arm.subarray(table),table+TRAINER_REGION);
    const v=new DataView(out.buffer);
    v.setUint32(0x773f0,addr+TRAINER_REGION,true);v.setUint32(0xfb0,base+table+TRAINER_REGION,true);
    v.setUint32(0xfb4,base+out.length,true);v.setUint32(out.length-16,addr,true);v.setUint32(out.length-12,TRAINER_REGION,true);
    bbDexBranch(out,TRAINER_HOOK,TRAINER_PC,addr);
  }
  out.set(block,where);return out;
}

const WIPE_AWARD="34b5184804682000e1f500fd002822d0022109024518144b2868984202d02b600020686005202871e8880130010c00d1e8800f4900290ed02000e1f5abf9002809d00a49e3f526f9002804d00188082901d20131018034bc02bc8e4691884904704700bfdc71200242575031ae41000000000000", WIPE_AWARD_CALLS=[[8, 33651212], [58, 33649556], [68, 33657492]];
const WIPE_GET="10b500280bd0e1f501fd002807d002210902401802680249914200d0002010bd42575031", WIPE_GET_CALLS=[[6, 33651212]];

const WIPE_CAPTURE_CODE="01b5206f00f0fcff030003bc8e460022ea60002b11d01a79002a0ed0052a0cd80433eb600430f1084018072216400122b24028606a60024b18470430f108704745212302e368002b06d01a78002a01d0013a1a700022e260206801787047";
const WIPE_CAPTURE_SIZE=96;
// An SDK autoload record stores generation choices only when they differ
// from the historical behavior. It never contains executable code.
const RULE_OPTIONS_MARK=0x31504f52;
const DEFAULT_RULE_OPTIONS={soloEvos:true,finalEvos:true,banOhko:true,replaceDuplicateTms:true,batchCandy:true};
const RULE_OPTION_KEYS=Object.keys(DEFAULT_RULE_OPTIONS);
const REWARD_FILTERS_MARK=0x100, REWARD_FILTER_KEYS=["noHeal","noMail","noXItems"];
function savedRuleOptions(arm){
  const block=extensionRegions(arm).find(r=>r.size===8&&dword(arm,r.start+4)===RULE_OPTIONS_MARK);
  if(!block)return {...DEFAULT_RULE_OPTIONS};
  const flags=dword(arm,block.start),mask=(1<<RULE_OPTION_KEYS.length)-1;
  insist((flags&mask)>0 && !(flags&~(mask|0xf00)) && (!(flags&0xe00)||flags&REWARD_FILTERS_MARK),"Los ajustes de reglas tienen otro formato.");
  const options=Object.fromEntries(RULE_OPTION_KEYS.map((key,i)=>[key,!(flags&(1<<i))]));
  if(flags&REWARD_FILTERS_MARK)REWARD_FILTER_KEYS.forEach((key,i)=>{options[key]=!!(flags&(REWARD_FILTERS_MARK<<(i+1)));});
  return options;
}
async function rememberRuleOptions(editor,options){
  const disabled=RULE_OPTION_KEYS.reduce((mask,key,i)=>options[key]===false?mask|(1<<i):mask,0);
  if(!disabled)return;
  const arm=await editor.code("arm9"),regions=extensionRegions(arm);
  const at=dword(arm,0xfb0)-0x2004000,addr=dword(arm,0x773f0),size=8;
  insist(regions[0]?.address+regions[0].size===addr && addr+size<=0x2240000,"Falta espacio para guardar las reglas.");
  const out=new Uint8Array(arm.length+size+16),view=new DataView(out.buffer);
  out.set(arm.subarray(0,at));out.set(arm.subarray(at),at+size);
  // With the duplicate-TM command disabled, the updater has no native
  // reward pool to tell it which filters were selected.
  const filters=options.replaceDuplicateTms===false
    ?REWARD_FILTER_KEYS.reduce((mask,key,i)=>options[key]?mask|(REWARD_FILTERS_MARK<<(i+1)):mask,REWARD_FILTERS_MARK)
    :0;
  view.setUint32(at,disabled|filters,true);
  view.setUint32(at+4,RULE_OPTIONS_MARK,true);
  view.setUint32(0xfb0,0x2004000+at+size,true);
  view.setUint32(0xfb4,0x2004000+out.length,true);
  view.setUint32(0x773f0,addr+size,true);
  view.setUint32(out.length-16,addr,true);
  view.setUint32(out.length-12,size,true);
  fitBootHeap(out);
  editor.replaceCode("arm9",out);
}

const STATIC_CAPTURE_MARK=0x31544353; // SCT1
const STATIC_CAPTURE_OFF={read:0,stamp:0x34,alternate:0x3c,key:0x58,rescue:0x70,rescueLink:0x94};
// GameData -> validated wipe record, with remaining catches in byte 4.
function captureInstall(arm,getterAddr,payloadAddr){
  insist(!(payloadAddr&3),"La rutina de captura necesita una dirección alineada.");
  const out=new Uint8Array(WIPE_CAPTURE_SIZE);
  out.set(bbDexHex(WIPE_CAPTURE_CODE));
  bbDexBranch(out,4,payloadAddr+4,getterAddr);
  for(const [pc,expected,target] of [[0x22320ca,0x8f13004,0],[0x223223a,0x78016820,68]]){
    const offset=0xc367c+pc-0x2232080;
    const branch=new Uint8Array(4);bbDexBranch(branch,0,pc,payloadAddr+target);
    if(pc===0x22320ca){
      const statics=extensionRegions(arm).find(r=>dword(arm,r.start+r.size-4)===STATIC_CAPTURE_MARK);
      if(statics){
        bbDexBranch(branch,0,pc,statics.address+STATIC_CAPTURE_OFF.rescue);
        insist(dword(arm,offset)===dword(branch,0),"No se reconoce la regla de rescate de los encuentros estáticos.");
        continue;
      }
    }
    insist(dword(arm,offset)===expected || dword(arm,offset)===dword(branch,0),
      "No se reconoce la cláusula de capturas Nuzlocke de esta ROM.");
    arm.set(branch,offset);
  }
  return out;
}

// [city zone, local script, specialist entry, encoded shop number]. The
// ordinary badge clerk uses 255. The native money-shop loader adds six to
// the specialist number; White Forest and Black City share one inventory.
const CITY_CLERKS=[
  [1,2,2,13],[8,16,2,1],[20,40,2,2],[41,82,2,3],
  [65,130,2,4],[99,198,2,5],[109,218,2,6],[115,230,2,7],[122,244,2,8],
  [398,796,2,0],[407,814,3,11],[413,826,2,12],[425,850,2,13],
  [435,870,2,21],[443,886,2,24],[454,908,2,22],[460,920,5,25],[472,944,2,23]
];
const CITY_PRICE_CODE="0949096801238b400849194209d0322e01d1012070470649711a012901d805487047054b184700bf3c842102c07f0ef802030000983a0000c1360102";
const CITY_BALL_CODE="01220ce00388013b0f2b05d9f53bf63b082b01d9542b00d14260083001390029f0dc00207047";
const CITY_BALL_STOCK="f8b5051c28880e1c7af628fa071c0024002e06dde000285a7af620fa641cb442f8db381cf8bd";
function cityPriceHook(arm,ov){
  const table=dword(arm,0xfb0)-0x2004000,hook=0x2d1de;
  // Find the SDK section actually targeted by the clerk price call. Other
  // versions may have added trainers or other autoload regions after it.
  let data=table;
  for(let desc=arm.length-16;desc>=table;desc-=16){
    const addr=dword(arm,desc),size=dword(arm,desc+4);
    data-=size;
    if(size!==288)continue;
    const expected=new Uint8Array(4);
    bbDexBranch(expected,0,0x21ac7de,addr+CLERK_PRICE_OFFSET);
    if(dword(ov,hook)!==dword(expected,0))continue;
    const at=data+CLERK_PRICE_OFFSET,newCode=bbDexHex(CITY_PRICE_CODE);
    if(newCode.every((v,i)=>arm[at+i]===v))return false;
    const oldCode=recoveryPayload(addr).subarray(CLERK_PRICE_OFFSET);
    insist(oldCode.every((v,i)=>arm[at+i]===v),"La rutina de precios del mostrador tiene otro formato.");
    arm.set(newCode,at);return true;
  }
  throw new Error("No se ha localizado la rutina de precios de los Centros Pokémon.");
}
async function applyCityShops(editor,cheapBalls=true){
  const scripts=await editor.read("scripts"),stores=new Set();
  for(const [,sc,number,shop] of CITY_CLERKS){
    const row=scripts[sc],p=4*number+dword(row,4*number-4),v=p+16;
    insist(dword(row,v)===0x8000002a && word(row,v+4)===shop && dword(row,v+6)===0x8001002a &&
      [1,2].includes(word(row,v+10)) && dword(row,v+12)===0x277e001c,"No se reconoce el guion del mostrador "+sc+".");
    stores.add(shop+6);
  }
  const rows=await editor.read("shops"),counts=(await editor.read("shopCounts"))[0];
  const ov=await editor.code("ov36"),arm=await editor.code("arm9");
  let changed=cityPriceHook(arm,ov);
  const items=await editor.read("items");
  if(cheapBalls){
    const balls=items.flatMap((row,id)=>row.length>13&&row[13]===4?[id]:[]);
    insist(balls.length===26&&balls.every(bbIsBall),"La ROM tiene otras clases de Ball.");
    const at=0x2d038,newCode=bbDexHex(CITY_BALL_CODE);
    if(!newCode.every((v,i)=>ov[at+i]===v)){
      insist(bbPriceCodeMatches(ov,at,CITY_BALL_STOCK),"No se reconoce el cálculo final del precio de las Balls.");
      ov.set(newCode,at);changed=true;
    }
    for(const id of balls)if(word(items[id],0)!==0){putWord(items[id],0,0);changed=true;}
    rows.forEach((row,shop)=>{
      const n=counts[shop],p=(2*n+5)&~3;
      if(2*n+2>row.length || word(row,2*n)!==65535)return;
      insist(p+4*n<=row.length,"Formato desconocido en la tienda "+shop+".");
      const view=new DataView(row.buffer,row.byteOffset,row.length);
      for(let i=0;i<n;i++)if(bbIsBall(word(row,2*i)) && dword(row,p+4*i)!==1){
        view.setUint32(p+4*i,1,true);changed=true;
      }
    });
  }
  const edits=new Map(),goods=[50,770,771];
  for(const id of stores){
    const row=rows[id],n=counts[id];insist(n>0 && 2*n<=row.length,"Inventario especial desconocido.");
    const old=Array.from({length:n},(_,i)=>word(row,2*i));
    const kept=old.filter(item=>item!==4 && !goods.includes(item));
    // The shop chooses its UI using only the *first* item's TM status.
    // Lead mixed TM inventories with a non-TM so every item uses its own name.
    const next=BB_TM_INDEX.has(kept[0])?[50,...kept,770,771]:[...kept,...goods];
    if(next.length===n && next.every((v,i)=>v===old[i]))continue;
    insist(next.length<=45 && (2*n+2>row.length || word(row,2*n)!==65535),"El formato de este mostrador requiere otra versión.");
    const bytes=new Uint8Array(Math.max(row.length,next.length*2));
    next.forEach((item,i)=>putWord(bytes,2*i,item));
    if(bytes.length===row.length)row.set(bytes);
    else edits.set(id,bytes);
    counts[id]=next.length;changed=true;
  }
  if(edits.size)await editor.relocateShopStock(rows.map((row,i)=>edits.get(i)||row));
  return changed||edits.size>0;
}

const WIPE_SIZE=256,WIPE_TAG=0x31505a4e;
function placeWipeRoutine(hex,calls,address){
  const code=bbDexHex(hex);
  for(const [p,target] of calls)bbDexBranch(code,p,address+p,target);
  return code;
}
function installWipeRules(arm,eggs){
  if(dword(arm,0x19e88)===0x8800308e)return arm;
  insist(dword(arm,0x19e88)===0xf84cf7ea,"No se reconoce la versión de las reglas Nuzlocke.");
  const rescue=recoveryRegion(arm);
  insist(rescue,"Falta la rutina de rescate del equipo y del PC.");
  const all=extensionRegions(arm),existing=all.find(x=>x.size===WIPE_SIZE && dword(arm,x.start+x.size-4)===WIPE_TAG);
  const arena=dword(arm,0x773f0),table=dword(arm,0xfb0)-0x2004000;
  const addr=existing?.address??arena;
  const award=placeWipeRoutine(WIPE_AWARD,WIPE_AWARD_CALLS,addr);
  award[award.length-4]=eggs?1:0;
  const get=placeWipeRoutine(WIPE_GET,WIPE_GET_CALLS,addr+award.length);
  const block=new Uint8Array(WIPE_SIZE);block.set(award);block.set(get,award.length);
  const off=award.length+get.length;
  insist(off+WIPE_CAPTURE_SIZE<=WIPE_SIZE-4,"Las reglas de rescate exceden su espacio.");
  const out=existing?arm.slice():new Uint8Array(arm.length+WIPE_SIZE+16);
  if(!existing){
    insist(all[0].address+all[0].size===arena,"No se reconoce el espacio libre para el rescate.");
    out.set(arm.subarray(0,table));out.set(arm.subarray(table),table+WIPE_SIZE);
    const v=new DataView(out.buffer);v.setUint32(0x773f0,arena+WIPE_SIZE,true);
    v.setUint32(0xfb0,0x2004000+table+WIPE_SIZE,true);v.setUint32(0xfb4,0x2004000+out.length,true);
    v.setUint32(out.length-16,addr,true);v.setUint32(out.length-12,WIPE_SIZE,true);
  }
  block.set(captureInstall(out,addr+award.length,addr+off),off);
  new DataView(block.buffer).setUint32(WIPE_SIZE-4,WIPE_TAG,true);
  const hook=rescue.start+0xa2,branch=new Uint8Array(4);
  bbDexBranch(branch,0,rescue.address+0xa2,addr);
  insist(dword(arm,hook)===(existing?dword(branch,0):0x04498891),"El punto de rescate tras un wipe es desconocido.");
  if(existing){
    insist(block.every((b,i)=>arm[existing.start+i]===b),"La cláusula instalada no coincide con los huevos de esta ROM.");
    return arm;
  }
  out.set(branch,hook);out.set(block,table);return out;
}
async function applyWipeEdition(file,cheapBalls,eggs){
  const editor=romEditor(file),arm=await editor.code("arm9");
  if(eggs===undefined){
    const badgeDialogue=(await editor.read("story"))[BADGE_EGG_BANK];
    eggs=!!badgeDialogue && word(badgeDialogue,2)===EGG_DIALOGUE.length;
  }
  const shops=await applyCityShops(editor,cheapBalls);
  const current=await editor.code("arm9"),updated=installWipeRules(current,eggs);
  if(updated!==current)editor.replaceCode("arm9",updated);
  const inventory=await removeTrainingSources(editor);
  const equipped=equipmentRuntime(updated,await editor.code("ov167"),await editor.code("ov36"));
  if(equipped!==updated)editor.replaceCode("arm9",equipped);
  return shops||inventory||updated!==current||equipped!==updated?editor.result():null;
}

const EQUIP_CODE="05b405a00288002a04d08a4201d00230f8e79b2105bc70472d002e002f00300031003400a900aa00ab00ac00ad00ae00d700210122012301240125012601350236023702380239023a023703000000bf08b5fff7d5ffd2f5cff808bd08b5fff7cfff0d00140008bd08b5fff7c9ff05000e0008bd10b5040016a10a88002a10d0a24201d00231f8e728680068002806d1300006210022e6f52ffe002810d1002010bd2868006800280ad00849601a102804d92000102187f7e5fb10bd012010bd10bc02bc8e46024b184700bf24020000f1dc1902d600db00e6000f0113011d021e02210222022302e6022f033303340335033603000000bf78682968496a4968884200d908007047";
const EQUIP_CALLS=[[86, 33587704], [150, 33672440], [182, 35379332]];
const EQUIP_OFF={"filter": 0, "space": 80, "add": 92, "first": 104, "equipment": 116, "count": 248};
const EV_GEAR=new Set([45, 46, 47, 48, 49, 52, 169, 170, 171, 172, 173, 174, 215, 289, 290, 291, 292, 293, 294, 565, 566, 567, 568, 569, 570, 823]);

// Signature or event objects, using the IDs from Boundless (including its
// additional Mega and Gigantamax forms). Key items from story scripts stay put.
// Plates 298–313 and Pixie Plate 798 are ordinary type boosters.
const LEGEND_GEAR=new Set([
  112,116,117,118,119,135,136,225,
  441,452,453,454,455,458,466,474,482,483,503,532,534,535,536,574,616,617,628,629,638,
  645,646,667,668,681,694,695,711,713,726,748,
  ...range(26).map(i=>772+i),799,800,801,802,804,805,810,863,878,880,886,1002,1004
]);
function excludedRandomItem(id){return id===113||EV_GEAR.has(id)||LEGEND_GEAR.has(id);}

const FIXED_LEGEND_GIFTS=[[1240,4914,299],[1240,4940,311],[1240,5512,804],[1240,6292,135],[1240,10036,298],[1240,10062,300],[1240,10088,301],[1240,10140,303],[1240,10166,304],[1240,10218,306],[1240,10244,307],[1240,10270,308],[1240,10296,309],[1240,10322,302],[1240,10348,312],[1240,10374,313],[1240,10556,305],[1240,10582,310],[1240,11492,112],[1240,11518,136],[16,294,466],[34,2456,668],[34,2545,667],[556,1989,617],[556,2027,616],[752,410,638],[780,1835,1004],[792,1663,886],[854,8130,1002]];
function isFixedLegendGift(rec,id){return FIXED_LEGEND_GIFTS.some(([bank,off,item])=>bank===rec.member && item===id && (off===rec.at || off+4===rec.at));}

// Persist battle equipment decisions after the two parties have been matched by slot.
// The fight itself still uses the native item's single activation.
function equipmentRuntime(arm,battle,shop){
  const cap=288,mark=0x37495145,table=dword(arm,0xfb0)-0x2004000;
  const regions=extensionRegions(arm);
  const prior=regions.find(x=>x.size===cap && dword(arm,x.start+cap-4)===mark);
  const address=prior?.address??dword(arm,0x773f0);
  const out=prior?arm:new Uint8Array(arm.length+cap+16),payload=new Uint8Array(cap);
  payload.set(bbDexHex(EQUIP_CODE));
  for(const [off,target] of EQUIP_CALLS)bbDexBranch(payload,off,address+off,target);
  new DataView(payload.buffer).setUint32(cap-4,mark,true);
  if(prior)insist(payload.every((b,i)=>b===arm[prior.start+i]),"El código de los objetos equipados tiene otra versión.");
  else{
    insist(regions[0].address+regions[0].size===address,"La memoria de los objetos equipados está ocupada.");
    out.set(arm.subarray(0,table));out.set(payload,table);out.set(arm.subarray(table),table+cap);
    const v=new DataView(out.buffer);
    v.setUint32(0x773f0,address+cap,true);v.setUint32(0xfb0,0x2004000+table+cap,true);
    v.setUint32(0xfb4,0x2004000+out.length,true);v.setUint32(out.length-16,address,true);v.setUint32(out.length-12,cap,true);
  }
  function patch(a,off,old,next){
    const expected=prior?next:bbDexHex(old);
    insist(expected.every((b,i)=>a[off+i]===b),"El control de objetos de esta ROM tiene otro formato.");
    if(!prior)a.set(next,off);
  }
  for(const [a,base,pc,hex,key] of [
    [out,0x2004000,0x200823a,"fff7ddff","space"],
    [out,0x2004000,0x200824e,"0d1c141c","add"],
    [out,0x2004000,0x2008280,"051c0e1c","first"],
    [battle,0x21998c0,0x219dc92,"82f6b1f8","count"],
    [battle,0x21998c0,0x219dcc6,"1ff0ddfd","equipment"]
  ]){
    const bl=new Uint8Array(4);bbDexBranch(bl,0,pc,address+EQUIP_OFF[key]);patch(a,pc-base,hex,bl);
  }
  patch(battle,0x219dc8e-0x21998c0,"33d1",bbDexHex("33d8"));
  // Boundless points to a 45-entry BP list in its ARM9 autoload, including
  // three additional Mega stones. The second list still points to the TM shop.
  const start=0xb5f84,countOff=0x51318;
  insist(dword(shop,0x55b60)===0x2218444 && shop[countOff+1]===18,"No se reconoce la tienda de PB.");
  if(!prior){
    insist(shop[countOff]===45,"El tamaño de la tienda de PB no coincide.");
    let kept=0;
    for(let i=0;i<45;i++){
      if(EV_GEAR.has(word(out,start+8*i)))continue;
      out.copyWithin(start+8*kept,start+8*i,start+8*i+8);kept++;
    }
    insist(kept===33,"La oferta de entrenamiento en la tienda de PB tiene otro formato.");
    out.fill(0,start+kept*8,start+45*8);shop[countOff]=kept;
  }else insist(shop[countOff]===33,"Los objetos de PB de esta ROM tienen otro formato.");
  return out;
}

async function removeTrainingSources(editor){
  const shops=await editor.read("shops"),counts=(await editor.read("shopCounts"))[0];
  let changed=false;
  for(const [idx,row] of shops.entries()){
    const n=counts[idx],ids=Array.from({length:n},(_,i)=>word(row,i*2));
    if(!ids.some(id=>EV_GEAR.has(id)))continue;
    const priced=2*n+2<=row.length && word(row,2*n)===65535,prices=(2*n+5)&~3;
    const stock=ids.map((id,i)=>({id,price:priced?dword(row,prices+i*4):0})).filter(x=>!EV_GEAR.has(x.id));
    if(!stock.length)stock.push({id:155,price:10});
    bbWriteStock(row,counts,idx,stock,priced);changed=true;
  }
  for(const row of await editor.read("stats")){
    if(!personalRecord(row))continue;
    for(const off of [12,14,16])if(EV_GEAR.has(word(row,off))){putWord(row,off,0);changed=true;}
  }
  const info=await editor.read("info"),teams=await editor.read("parties");
  for(let i=1;i<info.length;i++){
    const h=info[i],row=teams[i];
    if(h.length===20){
      for(const off of [4,6,8,10,18]){
        if(!EV_GEAR.has(word(h,off)))continue;
        putWord(h,off,off===18?155:0);changed=true;
      }
    }
    if(h[0]>3||!(h[0]&2)||!h[3])continue;
    const stride=h[0]&1?18:10;
    insist(h[3]<=6 && row.length>=h[3]*stride && row.length<=h[3]*stride+3,"Formato inesperado del equipo "+i+".");
    for(let j=0;j<h[3];j++)if(EV_GEAR.has(word(row,j*stride+8))){putWord(row,j*stride+8,0);changed=true;}
  }
  for(const row of await editor.read("trades")){
    if(row.length===108 && EV_GEAR.has(dword(row,76))){putWord(row,76,0);changed=true;}
  }
  for(const rec of bbPickupRecords(await editor.read("scripts"))){
    const id=word(rec.a,rec.at);
    if(!EV_GEAR.has(id) && (!LEGEND_GEAR.has(id)||isFixedLegendGift(rec,id)))continue;
    putWord(rec.a,rec.at,155);changed=true;
  }
  return changed;
}

const FINAL_CODE="322a11d3642a0fd830b5cb02c31848a42588002d07d09d4201d00434f8e76388d90a5805400d30bd704700bf04b5208861792279fff7e4ff2080617104bd00bf0fb506000d006868a968ea68fff7d8ff6860a9600fbd00bfffb5239c259dee78062e15d82f78032f12d801203840c00002210f403f180837002e09d0a088e1886288fff7bdffa080e180e419013ef3e7ffbc012800bd00bf0eb508000021fff7afff00900ebc01bc8646280010b4024ca44610bc604700bf65c40102f8b590b004000d0016006f460023e058f85004333c2bfad33888c10a4005400dfff790ffcb02c3183a88934205d03b801a22e8f51aff2023f8543800290032002cf7a9fa10b0f8bd0fb5020038000021fff778ff07000fbc0990200000bd00bf012e02d01a9b320070470024004b18473f0a2002";
const FINAL_OFF={"map": 0, "wild": 44, "gift": 64, "train": 88, "roam": 152, "facility": 188, "rematch": 260, "actualtrade": 284, "table": 304};
const FINAL_CALLS=[[238, 33681180], [252, 35006024]];

function soloEvolutionRules(rows){
  let changed=false;
  for(const a of rows){
    if(a.length!==42)continue;
    const list=[];
    for(let p=0;p<42;p+=6){const m=word(a,p),n=word(a,p+2),to=word(a,p+4);if(m)list.push([m,n,to]);}
    if(!list.some(([m])=>[5,6,7,21,22,34,35,38,41,42,43].includes(m)))continue;
    const edits=[],originalCord=[];
    function add(m,n,to){if(!edits.some(x=>x[0]===m&&x[1]===n&&x[2]===to))edits.push([m,n,to]);}
    for(const [m,n,to] of list){
      if(m===6){add(19,n,to);add(20,n,to);originalCord.push([m,n,to]);}
      else if(m===5||m===7){add(4,37,to);originalCord.push([m,n,to]);}
      else if(m===21||m===22)add(4,35,to);
      else if(m===34)add(4,n&255,to);
      else if(m===35)add(4,n,to);
      else if(m===38)add(4,30,to);
      else if(m===41)add(8,n,to);
      else if(m===43)add(4,n,to);
      else if(m===42)add(8,107,to); // Sylveon: Shiny Stone, independent of randomized moves.
      else add(m,n,to);
    }
    // Slowpoke must be able to choose King's Rock even above its Slowbro level.
    // The original trade descriptors still power Boundless's offline Linking Cord.
    const edited=originalCord.length?[...edits.filter(x=>x[0]===19||x[0]===20),...edits.filter(x=>x[0]!==19&&x[0]!==20),...originalCord]:edits;
    if(list.length===edited.length&&list.every((row,i)=>row.every((n,j)=>n===edited[i][j])))continue;
    insist(edited.length<=7,"No caben las evoluciones alternativas de esta especie.");
    a.fill(0);edited.forEach((row,i)=>row.forEach((v,j)=>putWord(a,6*i+2*j,v)));changed=true;
  }
  return changed;
}
function finalEvolutionMap(evo,stats){
  const edges=new Map(),keys=new Set(BASE_IDS);
  for(const id of BASE_IDS)for(let f=1;f<Math.min(stats[id][32],32);f++)keys.add(id+2048*f);
  for(const key of Object.keys(DEX).map(Number))keys.add(key);
  for(const key of keys){
    const id=key&2047,f=key>>>11,a=stats[id],first=word(a,28);
    const record=f&&first&&f<a[32]?first+f-1:id,targets=new Set();
    for(let p=0;p<42;p+=6){
      const row=evo[record];if(!row||!word(row,p))continue;
      const raw=word(row,p+4),dest=raw&2047;
      if(!DEX[dest]||dest===id)continue;
      let form=raw>>>12;
      if(!form && f && keys.has(dest+2048*f)){
        const srcName=DEX[key]?.[0]||"",dstName=DEX[dest+2048*f]?.[0]||"";
        const regional=["Alolan ","Galarian ","Hisuian ","Paldean "];
        if(regional.some(r=>srcName.startsWith(r)&&dstName.startsWith(r))||(!first && f<stats[dest][32]))form=f;
      }
      targets.add(keys.has(dest+form*2048)?dest+form*2048:dest);
    }
    edges.set(key,[...targets]);
  }
  const memo=new Map();
  function end(key,seen=new Set()){
    if(memo.has(key))return memo.get(key);
    const children=edges.get(key)||[];
    if(!children.length)return key;
    insist(!seen.has(key),"Ciclo inesperado en las evoluciones de Boundless.");seen.add(key);
    const dest=children[generator(String(key),"evolución final")(children.length)];
    const final=end(dest,seen);memo.set(key,final);return final;
  }
  for(const k of keys)end(k);
  return memo;
}

const BEL_SCENE_CODE="70b53548006877f6b5fa0400334d354e2000290079f62efa00883080023601352f488542f4d9aef6f7f870bdf0b586b00b9c200093f6e6ff05000022009201920292039201210491059426497300c95a002394f601f804002800aaf647fe200006b0f0bdf8b584b015001e0093f66cfc07001c496200895a0022002300920192029293f69bfc010038002a003300abf651fa04b0f8bd00bf30b502880a8002300231114c0f250288d20822400a8002300231013df7d130bd70b50400150084f677fa2800002106227ff618f802002000002184f651fb70bddc712002a2410000a441000094fa1902630c0000";
const BEL_EDITS=[[162, "b1f689f8", "02f07dff"], [2000, "aef6e4f8", "02f0fcfb"], [7334, "acf629fc", "01f0adf9"], [7366, "00992b880979381c05aaacf614fc", "029880190499891901f0b3f90ae0"], [6634, "85f6b1fd", "01f035fb"]];

const BEL_SEQUENCE=bbDexHex("a401a7014b01530124804a01a501a701");
async function installBelScene(editor){
  const {lo,hi,entry}=await editor.overlay(316);
  const original=bbBlzUnpack(await editor.bytes(lo,hi)).decoded;
  insist(dword(entry,4)===0x219ce80 && dword(entry,8)===0x2fa0 && dword(entry,12)===0 &&
    dword(entry,28)===0x300274c && original.length===0x2fa0,"El módulo del maletín de Bel tiene otro formato.");
  const code=bbDexHex(BEL_SCENE_CODE),size=Math.ceil((original.length+code.length)/32)*32;
  const scene=new Uint8Array(size);scene.set(original);scene.set(code,original.length);
  for(const [p,old,patch] of BEL_EDITS){
    insist(bbDexHex(old).every((v,i)=>original[p+i]===v),"La animación de Bel ya fue modificada por otra herramienta.");
    scene.set(bbDexHex(patch),p);
  }
  const packed=bbBlzPack(scene,hi-lo,0,0x3000),check=bbBlzUnpack(packed).decoded;
  insist(check.length===size && scene.every((b,i)=>b===check[i]),"No se ha podido verificar la escena de Bel.");
  const dest=OFFER_ARCHIVE+0xf0000;
  await editor.checkFreeFiles(dest,packed.length);
  const target=await editor.bytes(dest,dest+packed.length);
  insist(target.every(b=>b===255),"El espacio para copiar el maletín de Bel está ocupado.");
  target.set(packed);
  const h=await editor.ndsHeader(),at=dword(h,72)+8*316,fat=await editor.bytes(at,at+8);
  const view=new DataView(fat.buffer,fat.byteOffset,8);
  view.setUint32(0,dest,true);view.setUint32(4,dest+packed.length,true);
  const meta=new DataView(entry.buffer,entry.byteOffset,32);
  meta.setUint32(8,size,true);meta.setUint32(28,0x03000000+packed.length,true);
  await editor.updateHeader(dest+packed.length);
}

// Three unused persistent event work slots. They retain the offers for Bianca's later dialogue.
const OFFER_WORK=[0x41a2,0x41a3,0x41a4],OFFER_BANK=854,OFFER_ARCHIVE=0x1e600000;
function seededStarterIDs(evolutions,pool,seed){
  const eligible=bb2TwoEvolutionRoots(evolutions,pool);
  insist(eligible.length>=3,"La selección necesita tres especies con dos evoluciones.");
  return shuffle(eligible,generator(seed,"iniciales-dos-evoluciones")).slice(0,3);
}

function appendStarterChoice(original,eligible,seeded){
  const bytes=[],labels=new Map(),branches=[];
  function w(...v){for(const n of v)bytes.push(n&255,n>>>8&255);}
  function mark(name){labels.set(name,bytes.length);}
  function jump(op,name,condition){w(op);if(condition!==undefined)bytes.push(condition);branches.push([bytes.length,name]);bytes.push(0,0,0,0);}
  function compare(work,value,name,mode=1,other=false){w(other?26:25,work,value);jump(31,name,mode);}
  const pick=0x8025;
  if(seeded){
    OFFER_WORK.forEach((v,i)=>w(40,v,seeded[i]));
  }else{
    OFFER_WORK.forEach((v,i)=>{
      mark("pick"+i);w(203,pick,eligible.length);jump(4,"lookup");
      for(let j=0;j<i;j++)compare(pick,OFFER_WORK[j],"pick"+i,1,true);
      w(42,v,pick);
    });
  }
  bytes.push(...BEL_SEQUENCE);w(5);
  if(!seeded){
    mark("lookup");
    eligible.slice(0,-1).forEach((id,i)=>compare(pick,i,"species"+i));
    w(40,pick,eligible.at(-1),5);
    eligible.slice(0,-1).forEach((id,i)=>{mark("species"+i);w(40,pick,id,5);});
  }
  const choice=Uint8Array.from(bytes),view=new DataView(choice.buffer);
  for(const [at,label] of branches)view.setInt32(at,labels.get(label)-at-4,true);
  const out=new Uint8Array(original.length+choice.length);
  out.set(original);
  out.set(choice,original.length);
  putWord(out,0x564,4);
  new DataView(out.buffer).setInt32(0x566,original.length-0x56a,true);
  return out;
}

function starterChoiceProgram(original,eligible,legacy,seeded){
  const bytes=Array.from(original),labels=new Map(),branches=[];
  function w(...v){for(const n of v)bytes.push(n&255,n>>>8&255);}
  function mark(name){labels.set(name,bytes.length);}
  function jump(op,name,condition){w(op);if(condition!==undefined)bytes.push(condition);branches.push([bytes.length,name]);bytes.push(0,0,0,0);}
  function compare(work,value,name,mode=1,other=false){w(other?26:25,work,value);jump(31,name,mode);}
  // Old saves may enter any event in Aspertia after already choosing a starter.
  // Initialize its three dialogue references with the species from that ROM.
  for(let p=0;word(original,p)!==0xfd13;p+=4){
    insist(p+4<original.length,"Cabecera de iniciales desconocida.");
    const target=dword(original,p)+p+4,stub=bytes.length;
    jump(4,"legacy");w(30);const delta=target-bytes.length-4;
    for(let i=0;i<4;i++)bytes.push(delta>>>(i*8)&255);
    for(let i=0;i<4;i++)bytes[p+i]=(stub-p-4)>>>(i*8)&255;
  }
  mark("legacy");compare(OFFER_WORK[0],0,"done",5);
  OFFER_WORK.forEach((v,i)=>w(40,v,legacy[i]));mark("done");w(5);
  const pick=0x8025,a=Uint8Array.from(bytes),v=new DataView(a.buffer);
  for(const [p,n] of branches)v.setInt32(p,labels.get(n)-p-4,true);
  insist(BEL_SEQUENCE.every((byte,i)=>a[0x564+i]===byte),"La selección de Bianca tiene otro formato.");
  a.fill(0,0x564,0x574);
  BB2_STARTER_SLOTS.forEach((s,i)=>{
    insist(word(a,s.set)===40 && word(a,s.set+2)===pick,"No se reconoce la entrega de Bianca.");
    putWord(a,s.set,42);putWord(a,s.set+4,OFFER_WORK[i]);
    for(const p of s.words){insist(word(a,p)===87 && word(a,p+3)===legacy[i],"Diálogo de Bianca desconocido.");putWord(a,p+3,OFFER_WORK[i]);}
  });
  return appendStarterChoice(a,eligible,seeded);
}
async function dynamicStarters(editor,pool,seeded=null,rerollFixed=false){
  const scripts=await editor.read("scripts"),a=scripts[OFFER_BANK];
  const installed=word(a,0x564)===4 && BB2_STARTER_SLOTS.every((s,i)=>word(a,s.set)===42 && word(a,s.set+4)===OFFER_WORK[i]);
  if(installed){
    const choice=0x56a+(dword(a,0x566)|0);
    const menu=bbDexHex("ae0001010000002480570000a241");
    const fixed=word(a,choice)===40;
    if(fixed){
      const ids=OFFER_WORK.map((v,i)=>{
        const offset=choice+6*i;
        insist(word(a,offset)===40 && word(a,offset+2)===v,"El maletín de semilla no se reconoce.");
        return word(a,offset+4);
      });
      insist(new Set(ids).size===3 && ids.every(id=>BASE_IDS.includes(id)),"Los iniciales de la semilla no son válidos.");
    }else insist(word(a,choice)===203,"No se reconoce el sorteo al abrir el maletín.");
    const start=choice+(fixed?18:93);
    const ready=BEL_SEQUENCE.every((v,i)=>a[start+i]===v) && word(a,start+16)===5;
    if(fixed&&rerollFixed){
      insist(ready||menu.every((v,i)=>a[start+i]===v),"No se reconoce el menú de iniciales instalado.");
      const eligible=bb2TwoEvolutionRoots(await editor.read("evolutions"),pool);
      insist(eligible.length>=3,"La selección necesita tres especies con dos evoluciones.");
      scripts[OFFER_BANK]=appendStarterChoice(a,eligible,null);
      await relocateExpandedScripts(editor,scripts);
      if(ready)return true;
    }else{
      if(ready)return false;
      insist(menu.every((v,i)=>a[start+i]===v),"No se reconoce el menú de iniciales instalado.");
      a.set(BEL_SEQUENCE,start);putWord(a,start+16,5);
    }
  }else{
    const eligible=bb2TwoEvolutionRoots(await editor.read("evolutions"),pool);
    insist(eligible.length>=3,"La selección necesita tres especies con dos evoluciones.");
    const legacy=BB2_STARTER_SLOTS.map(s=>word(a,s.set+4));
    insist(legacy.every(id=>BASE_IDS.includes(id)),"Iniciales de origen desconocidos.");
    const entries=scripts.slice();entries[OFFER_BANK]=starterChoiceProgram(a,eligible,legacy,seeded);
    await editor.checkFreeFiles(OFFER_ARCHIVE,0xf0000);
    await editor.relocate("scripts",OFFER_ARCHIVE,entries,0xf0000);
  }
  const bank=(await editor.read("story"))[169],color=String.fromCharCode(0xf000,0xbd02,0);
  const field=i=>String.fromCharCode(0xf000,0x101,1,i);
  for(const s of BB2_STARTER_SLOTS)tradeMessage(bank,s.msg).write(color+field(0)+"-type Pokémon"+String.fromCharCode(0xfffe)+color+field(1));
  await installBelScene(editor);
  return true;
}

// DS mode has a 4 MiB main arena. OS_GetInitArenaHi returns 0x023e0000.
// In both supported builds, SDK startup plus GFL's first heap consume at most
// 0x7c60 bytes from the 32-byte-aligned end of the autoload sections, before
// it requests the large second heap. Leave another 1 KiB for the arena.
function fitBootHeap(arm){
  const regions=extensionRegions(arm);
  if(!regions.some(r=>[0x314f5645,RULE_OPTIONS_MARK].includes(dword(arm,r.start+r.size-4))))return false;
  const end=dword(arm,0x773f0),normal=0x1a3e00,at=0x8ae70;
  const budget=address=>Math.min(normal,Math.floor((0x23e0000-Math.ceil(address/32)*32-0x7c60-0x400)/32)*32);
  const size=budget(end),current=dword(arm,at);
  insist(regions[0].address+regions[0].size===end && dword(arm,0x77358)===0x23e0000 &&
    dword(arm,at-8)===0x6000 && dword(arm,at-4)===0 && dword(arm,at+4)===0 &&
    dword(arm,at-16)===0x48ae00 && size>=0x19f000,
    "La distribución de memoria al arrancar difiere de Boundless.");
  // An update can append the trainer section after an already repaired game.
  insist(current===normal || current===size || current===budget(end-0xa00) || ([0x314c4956,0x34353142,0x354f484b,0x37354242,TRAINER_MEGA_MARK,INDIVIDUAL_MOVES_MARK,PARTY_DEX_MARK,CAPTURE_HUD_MARK,TM_DUPLICATE_MARK,TM_DUPLICATE_LEGACY_MARK,MEGA_DEX_TAG,CANDY_BATCH_TAG,STATIC_CAPTURE_MARK,RULE_OPTIONS_MARK,WILD_SHINY_RETRY_MARK,DYNAMIC_FIELD_MARK,BATTLE_RULES_MARK,VIAL_Y_MARK,VIAL_REGISTER_MARK,VIAL_FIRST_CENTER_MARK,VIAL_SHORTCUT_TABLE_MARK].includes(dword(arm,regions[0].start+regions[0].size-4)) && current===budget(end-regions[0].size)),
    "El tamaño de memoria de esta ROM fue modificado por otra herramienta.");
  if(current===size)return false;
  new DataView(arm.buffer,arm.byteOffset,arm.byteLength).setUint32(at,size,true);
  return true;
}

function finalEncounterCode(arm,map,field,gifts){
  const tag=0x314f5645,rows=[...map].sort((a,b)=>a[0]-b[0]);
  const n=FINAL_OFF.table+4*rows.length+8,block=new Uint8Array(n);
  block.set(bbDexHex(FINAL_CODE));rows.forEach(([k,v],i)=>{putWord(block,FINAL_OFF.table+4*i,k);putWord(block,FINAL_OFF.table+4*i+2,v);});
  new DataView(block.buffer).setUint32(n-4,tag,true);
  const regs=extensionRegions(arm),table=dword(arm,0xfb0)-0x2004000,prev=regs.find(r=>dword(arm,r.start+r.size-4)===tag);
  const addr=prev?.address??dword(arm,0x773f0),out=prev?arm:new Uint8Array(arm.length+n+16);
  for(const [off,pc] of FINAL_CALLS)bbDexBranch(block,off,addr+off,pc);
  if(prev)insist(prev.size===n && block.every((b,i)=>b===arm[prev.start+i]),"La tabla de evoluciones instalada no coincide con esta ROM.");
  else{
    insist(regs[0].address+regs[0].size===addr && addr+n<=0x2240000,"No hay memoria para las evoluciones de encuentro.");
    out.set(arm.subarray(0,table));out.set(block,table);out.set(arm.subarray(table),table+n);
    const v=new DataView(out.buffer);v.setUint32(0x773f0,addr+n,true);v.setUint32(0xfb0,0x2004000+table+n,true);
    v.setUint32(0xfb4,0x2004000+out.length,true);v.setUint32(out.length-16,addr,true);v.setUint32(out.length-12,n,true);
  }
  for(const [a,base,pc,hex,name] of [
    [out,0x21fd080-0x9abc0,0x2200a7c,"1a9b3200","actualtrade"],[field,0x217f600,0x21a0dca,"20886179","wild"],[field,0x217f600,0x21a0f16,"7bf6a5fa","roam"],
    [gifts,0x21503c0,0x216221c,"00f014fa","facility"],[gifts,0x21503c0,0x216246c,"00f0ecf8","facility"],
    [gifts,0x21503c0,0x2168b28,"0890201c","rematch"],[gifts,0x21503c0,0x21572b4,"061c0d1c","gift"],[out,0x2004000,0x2030938,"c0460128","train"]]){
    const dest=new Uint8Array(4);bbDexBranch(dest,0,pc,addr+FINAL_OFF[name]);
    insist((prev?dest:bbDexHex(hex)).every((b,i)=>a[pc-base+i]===b),"El código de creación de Pokémon tiene otro formato ("+name+").");
    if(!prev)a.set(dest,pc-base);
  }
  // N's released Pokémon use a separate fixed table and never enter the ordinary wild constructor.
  const ns=0x21d018c-0x217f600;
  insist(dword(field,0x21a0f68-0x217f600)===0x21d018c,"No se reconoce la tabla de encuentros de N.");
  for(let i=0;i<14;i++){
    const p=ns+8*i,species=word(field,p+2),level=field[p+4],next=map.get(species);
    insist(BASE_IDS.includes(species)&&level>=1&&level<=100,"Ficha de encuentro de N desconocida.");
    if(level>=50&&next)putWord(field,p+2,next&2047);
  }
  return out;
}
async function finalTrades(editor,map){
  const trades=await editor.read("trades");let changed=false;
  for(const [i,row] of trades.entries()){
    const species=dword(row,4),form=dword(row,8),level=dword(row,12);
    const next=map.get(species+2048*form);
    if(!next||level<50||level>100)continue;
    const id=next&2047,name=label(species),target=label(id),data=TRADE_MESSAGES[i];
    if(data){
      const bank=(await editor.read("story"))[data[0]];
      for(const ix of data[1]){
        const msg=tradeMessage(bank,ix);if(!msg.value.includes(name))continue;
        const full=msg.value.split(name).join(target);
        msg.write(full.length<msg.capacity?full:target+"?");
      }
    }
    const nick=tradeMessage((await editor.read("text"))[37],dword(row,0x64));
    if(nick.value===name && target.length<nick.capacity)nick.write(target);
    putWord(row,4,id);putWord(row,8,next>>>11);putWord(row,0x30,255);changed=true;
  }
  return changed;
}
async function encounterEdition(file,starterPool,keepStarterSetting=false,seededStarters=null,rules=DEFAULT_RULE_OPTIONS){
  const ed=romEditor(file),evo=await ed.read("evolutions"),changed=rules.soloEvos && soloEvolutionRules(evo);
  const arm=await ed.code("arm9");
  let next=arm,trades=false;
  if(rules.finalEvos){
    const map=finalEvolutionMap(evo,await ed.read("stats"));
    next=finalEncounterCode(arm,map,await ed.code("ov36"),await ed.code("ov12"));
    trades=await finalTrades(ed,map);
    if(next!==arm)ed.replaceCode("arm9",next);
  }
  const heapAdjusted=fitBootHeap(next);
  // Releases 1.5.x already recorded whether a dynamic choice was installed.
  if(keepStarterSetting && next===arm && word((await ed.read("scripts"))[OFFER_BANK],0x564)!==4)starterPool=null;
  const starters=starterPool?await dynamicStarters(ed,starterPool,seededStarters):false;
  return heapAdjusted||next!==arm||trades||changed||starters?ed.result():null;
}
