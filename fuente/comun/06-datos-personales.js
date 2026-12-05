// Boundless v1.0 stores ordinary personal records and a lookup table in the same NARC.
// Entry 709 is that lookup table (2172 bytes). Only live 76-byte records can be edited.
const PERSONAL_BROKEN = new Set([23,25,37,71,74,141,185]);
// GlobalConstants in the supplied Universal Pokemon Randomizer ZX 4.6.1.
const ZX_NEGATIVE=new Set([129,112,54,103,100]);
const ZX_BAD=new Set([58,57,107,108,119,118,188,222,223,132,131,140,180,217]);
function abilityFiltersOn(o){return o.banAbilities || o.banBad || o.banNegative;}
function excludedAbility(id,o){
  return (o.banAbilities && PERSONAL_BROKEN.has(id)) || (o.banBad && ZX_BAD.has(id)) ||
    (o.banNegative && ZX_NEGATIVE.has(id));
}
const PERSONAL_SIGNATURE = new Set([
  59,121,122,149,161,176,197,208,209,210,211,225,241,248,258,266,267,278,304,305,306
]);
const PERSONAL_ABILITY_NAMES = {"1":"Stench","2":"Drizzle","3":"Speed Boost","4":"Battle Armor","5":"Sturdy","6":"Damp","7":"Limber","8":"Sand Veil","9":"Static","10":"Volt Absorb","11":"Water Absorb","12":"Oblivious","13":"Cloud Nine","14":"Compoundeyes","15":"Insomnia","16":"Color Change","17":"Immunity","18":"Flash Fire","19":"Shield Dust","20":"Own Tempo","21":"Suction Cups","22":"Intimidate","23":"Shadow Tag","24":"Rough Skin","25":"Wonder Guard","26":"Levitate","27":"Effect Spore","28":"Synchronize","29":"Clear Body","30":"Natural Cure","31":"Lightningrod","32":"Serene Grace","33":"Swift Swim","34":"Chlorophyll","35":"Illuminate","36":"Trace","37":"Huge Power","38":"Poison Point","39":"Inner Focus","40":"Magma Armor","41":"Water Veil","42":"Magnet Pull","43":"Soundproof","44":"Rain Dish","45":"Sand Stream","46":"Pressure","47":"Thick Fat","48":"Early Bird","49":"Flame Body","50":"Run Away","51":"Keen Eye","52":"Hyper Cutter","53":"Pickup","54":"Truant","55":"Hustle","56":"Cute Charm","57":"Plus","58":"Minus","59":"Forecast","60":"Sticky Hold","61":"Shed Skin","62":"Guts","63":"Marvel Scale","64":"Liquid Ooze","65":"Overgrow","66":"Blaze","67":"Torrent","68":"Swarm","69":"Rock Head","70":"Drought","71":"Arena Trap","72":"Vital Spirit","73":"White Smoke","74":"Pure Power","75":"Shell Armor","76":"Air Lock","77":"Tangled Feet","78":"Motor Drive","79":"Rivalry","80":"Steadfast","81":"Snow Cloak","82":"Gluttony","83":"Anger Point","84":"Unburden","85":"Heatproof","86":"Simple","87":"Dry Skin","88":"Download","89":"Iron Fist","90":"Poison Heal","91":"Adaptability","92":"Skill Link","93":"Hydration","94":"Solar Power","95":"Quick Feet","96":"Normalize","97":"Sniper","98":"Magic Guard","99":"No Guard","100":"Stall","101":"Technician","102":"Leaf Guard","103":"Klutz","104":"Mold Breaker","105":"Super Luck","106":"Aftermath","107":"Anticipation","108":"Forewarn","109":"Unaware","110":"Tinted Lens","111":"Filter","112":"Slow Start","113":"Scrappy","114":"Storm Drain","115":"Ice Body","116":"Solid Rock","117":"Snow Warning","118":"Honey Gather","119":"Frisk","120":"Reckless","121":"Multitype","122":"Flower Gift","123":"Bad Dreams","124":"Pickpocket","125":"Sheer Force","126":"Contrary","127":"Unnerve","128":"Defiant","129":"Defeatist","130":"Cursed Body","131":"Healer","132":"Friend Guard","133":"Weak Armor","134":"Heavy Metal","135":"Light Metal","136":"Multiscale","137":"Toxic Boost","138":"Flare Boost","139":"Harvest","140":"Telepathy","141":"Moody","142":"Overcoat","143":"Poison Touch","144":"Regenerator","145":"Big Pecks","146":"Sand Rush","147":"Wonder Skin","148":"Analytic","149":"Illusion","150":"Imposter","151":"Infiltrator","152":"Mummy","153":"Moxie","154":"Justified","155":"Rattled","156":"Magic Bounce","157":"Sap Sipper","158":"Prankster","159":"Sand Force","160":"Iron Barbs","161":"Zen Mode","162":"Victory Star","163":"Turboblaze","164":"Teravolt","165":"Aroma Veil","166":"Flower Veil","167":"Cheek Pouch","168":"Protean","169":"Fur Coat","170":"Magician","171":"Bulletproof","172":"Competitive","173":"Strong Jaw","174":"Refrigerate","175":"Sweet Veil","176":"Stance Change","177":"Gale Wings","178":"Mega Launcher","179":"Grass Pelt","180":"Symbiosis","181":"Tough Claws","182":"Pixilate","183":"Gooey","184":"Aerilate","185":"Parental Bond","186":"Dark Aura","187":"Fairy Aura","188":"Aura Break","189":"Primordial Sea","190":"Desolate Land","191":"Delta Stream","192":"Stamina","193":"Wimp Out","194":"Emergency Exit","195":"Water Compaction","196":"Merciless","197":"Shields Down","198":"Stakeout","199":"Water Bubble","200":"Steelworker","201":"Berserk","202":"Slush Rush","203":"Long Reach","204":"Liquid Voice","205":"Triage","206":"Galvanize","207":"Surge Surfer","208":"Schooling","209":"Disguise","210":"Battle Bond","211":"Power Construct","212":"Corrosion","213":"Comatose","214":"Queenly Majesty","215":"Innards Out","216":"Dancer","217":"Battery","218":"Fluffy","219":"Dazzling","220":"Soul-Heart","221":"Tangling Hair","222":"Receiver","223":"Power of Alchemy","224":"Beast Boost","225":"RKS System","226":"Electric Surge","227":"Psychic Surge","228":"Misty Surge","229":"Grassy Surge","230":"Full Metal Body","231":"Shadow Shield","232":"Prism Armor","233":"Neuroforce","234":"Intrepid Sword","235":"Dauntless Shield","236":"Libero","237":"Ball Fetch","238":"Cotton Down","239":"Propeller Tail","240":"Mirror Armor","241":"Gulp Missile","242":"Stalwart","243":"Steam Engine","244":"Punk Rock","245":"Sand Spit","246":"Ice Scales","247":"Ripen","248":"Ice Face","249":"Power Spot","250":"Mimicry","251":"Screen Cleaner","252":"Steely Spirit","253":"Perish Body","254":"Wandering Spirit","255":"Gorilla Tactics","256":"Neutralizing Gas","257":"Pastel Veil","258":"Hunger Switch","259":"Quick Draw","260":"Unseen Fist","261":"Curious Medicine","262":"Transistor","263":"Dragon's Maw","264":"Chilling Neigh","265":"Grim Neigh","266":"As One","267":"As One","268":"Lingering Aroma","269":"Seed Sower","270":"Thermal Exchange","271":"Anger Shell","272":"Purifying Salt","273":"Well-Baked Body","274":"Wind Rider","275":"Guard Dog","276":"Rocky Payload","277":"Wind Power","278":"Zero to Hero","280":"Electromorphosis","281":"Protosynthesis","282":"Quark Drive","283":"Good as Gold","284":"Vessel of Ruin","285":"Sword of Ruin","286":"Tablets of Ruin","287":"Beads of Ruin","288":"Orichalcum Pulse","289":"Hadron Engine","290":"Opportunist","291":"Cud Chew","292":"Sharpness","293":"Supreme Overlord","294":"Costar","295":"Toxic Debris","296":"Armor Tail","297":"Earth Eater","298":"Mycelium Might","299":"Mind's Eye","300":"Supersweet Syrup","301":"Hospitality","302":"Toxic Chain","304":"Tera Shift","305":"Tera Shell","306":"Teraform Zero","307":"Poison Puppeteer","308":"Piercing Drill","309":"Dragonize","310":"Mega Sol","311":"Spicy Spray","312":"Eelevate","313":"Fire Mane","314":"Aura Guard","400":"Canopy","401":"Deadeye","402":"Boiler","403":"Quicksand","404":"Stun Shock","405":"One Blow","406":"Rapid Flow","407":"Soul Engine","408":"Underdog","409":"Molten Core","410":"Thunder Fist","411":"Storm Commander","412":"Nihil Core","413":"Endless Nightmare"};

function personalRecord(a){
  return a && a.length===76 && a[0] && a[1] && a[2] && a[3] && a[4] && a[5] && a[6]<=17 && a[7]<=17;
}
function extendedAbilities(a){return a[57]===0x42 && a[58]===0x32 && a[59]===1;}
function personalAbilities(a){
  const ext=extendedAbilities(a);
  return [0,1,2].map(j=>a[24+j]+(ext?a[53+j]*256:0));
}
function personalNames(entries){
  const result=new Map();
  for(const packed of Object.keys(DEX).map(Number)){
    const base=packed&2047,form=packed>>>11,a=entries[base];
    if(!personalRecord(a))continue;
    if(!form){result.set(base,DEX[packed][0]);continue;}
    const first=word(a,28);
    if(first && form<a[32] && first+form-1<entries.length)result.set(first+form-1,DEX[packed][0]);
  }
  return result;
}
function personalAbilityPools(entries,o){
  const all=new Set();
  for(const a of entries){
    if(!personalRecord(a))continue;
    for(const id of personalAbilities(a)){
      if(id && PERSONAL_ABILITY_NAMES[id] && !PERSONAL_SIGNATURE.has(id) && !excludedAbility(id,o))all.add(id);
    }
  }
  const extended=[...all].sort((a,b)=>a-b);
  return [extended.filter(id=>id<=255),extended];
}
function changePersonalAbilities(a,pools,o,rng){
  const ext=extendedAbilities(a),old=personalAbilities(a),next=new Map();
  for(const ability of old){
    if(!ability || next.has(ability) || PERSONAL_SIGNATURE.has(ability))continue;
    if(!o.abilities && !excludedAbility(ability,o))continue;
    const options=pools[Number(ext)].filter(id=>!old.includes(id) && !Array.from(next.values()).includes(id));
    if(options.length)next.set(ability,options[rng(options.length)]);
  }
  if(!next.size)return null;
  const after=old.map(id=>next.get(id)??id);
  for(let j=0;j<3;j++){
    a[24+j]=after[j]&255;
    if(ext)a[53+j]=after[j]>>>8;
  }
  const names=list=>list.map(id=>id?(PERSONAL_ABILITY_NAMES[id]||String(id)):"—").join(" / ");
  return [names(old),names(after)];
}
function extraTMOffset(id,index){return 8+(index-95)*194+(id>>>3);}
function personalTM(a,extra,id,index){
  const mask=1<<((index<95?index:id)&7);
  return Boolean((index<95?a[40+(index>>>3)]:extra[extraTMOffset(id,index)])&mask);
}
function setPersonalTM(a,extra,id,index,allowed){
  const target=index<95?a:extra,p=index<95?40+(index>>>3):extraTMOffset(id,index);
  const m=1<<((index<95?index:id)&7);
  if(allowed)target[p]|=m;
  else target[p]&=~m;
}
function checkExtraTMs(extra){
  insist(extra && extra.length===4664 && extra[0]===84 && extra[1]===77 && extra[2]===76 &&
    extra[3]===49 && word(extra,4)===1547 && word(extra,6)===194,
    "La tabla ampliada de compatibilidad de MT no coincide con Boundless v1.0.");
  // Independent cross-check using the author's Pokédex and internal, rather than national, species IDs.
  for(const [id,mask] of [[1,0xd02098],[25,0xd020e2],[151,0xffffff],[713,0x402d80],[962,0x60a002],[1085,0x402000]]){
    let observed=0;
    for(let j=0;j<24;j++)if(personalTM(null,extra,id,95+j))observed|=1<<j;
    insist(observed===mask,"Falló la comprobación de las MT ampliadas de "+label(id)+".");
  }
}
function changePersonalTMs(a,extra,id,rng){
  const flags=range(119).map(j=>personalTM(a,extra,id,j)),after=shuffle(flags.slice(),rng);
  const lost=[],gained=[];
  for(let j=0;j<119;j++){
    if(after[j]===flags[j])continue;
    setPersonalTM(a,extra,id,j,after[j]);
    (after[j]?gained:lost).push("MT"+String(j+1).padStart(2,"0"));
  }
  return lost.length?[lost.join(", "),gained.join(", ")]:null;
}
// The transformation engine has its own u16 ability override and ignores the personal
// ability during a Mega/Gigantamax change. The ROM stores 135 18-byte rows (species,
// held item, weight, ability, and transformation conditions/flags).
const BATTLE_FORM_SOURCE = [[2430,189],[2431,190],[3052,235],[3051,234],[2260,101],[2229,104],[2652,312],[2351,37],[2578,308],[2657,151],[2382,182],[2402,158],[2608,22],[30745,226],[2996,181],[2994,201],[2169,37],[2476,113],[2424,181],[6196,283],[2864,126],[2262,92],[2407,156],[2330,182],[2496,91],[2197,136],[2119,215],[2523,39],[2508,117],[2548,104],[2178,104],[2163,185],[2421,184],[2302,31],[2593,75],[2446,126],[2190,181],[2113,36],[2054,181],[4102,70],[2142,23],[6170,99],[2066,99],[2256,159],[2371,125],[2358,22],[2356,74],[2308,33],[2296,45],[2526,117],[2051,47],[2493,159],[4122,226],[2084,156],[2956,89],[2900,91],[2790,181],[3053,270],[3035,104],[2960,120],[2305,3],[2862,26],[2208,309],[2760,168],[2202,310],[2969,311],[2617,302],[4964,36],[7012,36],[4541,26],[2428,26],[2429,26],[2175,184],[4455,292],[2057,178],[2890,228],[2876,47],[2198,80],[4246,15],[2354,111],[2350,156],[2579,131],[4176,75],[2063,91],[2786,144],[2970,99],[2912,128],[2277,94],[2367,173],[2410,174],[2275,242],[2859,171],[2850,313],[4544,314],[2671,260],[3015,156],[2406,26],[13005,187],[2432,191],[2116,105],[2191,47],[2181,218],[6150,125],[2060,27],[4099,400],[4105,2],[4190,123],[2147,181],[2179,204],[3094,200],[3038,401],[2805,192],[2937,227],[2792,69],[2834,402],[2843,403],[2980,263],[2894,173],[2904,169],[4926,404],[4926,404],[5058,405],[7106,406],[2962,144],[5180,306],[3061,407],[2533,409],[3080,410],[7198,233],[7198,233],[7085,411],[9133,411],[11181,411],[11248,412],[2539,413]];
function changeBattleFormAbilities(data,pool,o,r){
  insist(data && data.length===135*18,"Falta la tabla de habilidades de las transformaciones de Boundless.");
  for(const [row,item] of [[0,535],[4,653],[38,643],[50,642],[104,856],[121,878],[134,695]]){
    const [packed,ability]=BATTLE_FORM_SOURCE[row],p=row*18;
    insist(word(data,p)===(packed&2047) && word(data,p+2)===item && word(data,p+6)===ability,
      "La tabla de transformaciones no coincide con Boundless v1.0.");
  }
  const seen=new Map();
  for(let row=0;row<BATTLE_FORM_SOURCE.length;row++){
    const [packed,documented]=BATTLE_FORM_SOURCE[row],p=row*18,id=word(data,p),item=word(data,p+2),old=word(data,p+6);
    if(id!==(packed&2047) || old!==documented){r.transformAbilitiesSkipped++;continue;}
    if(PERSONAL_SIGNATURE.has(old) || (!o.abilities && !excludedAbility(old,o)))continue;
    const key=[id,item,old].join("/");
    if(!seen.has(key)){
      const candidates=pool.filter(choice=>choice!==old);
      insist(candidates.length>0,"La ROM no contiene habilidades alternativas válidas.");
      seen.set(key,candidates[generator(o.seed,"habilidad-de-transformación/"+key)(candidates.length)]);
    }
    const replacement=seen.get(key);putWord(data,p+6,replacement);r.transformAbilities++;
    r.lines.push(["Habilidad de transformación",row,label(packed),PERSONAL_ABILITY_NAMES[old],PERSONAL_ABILITY_NAMES[replacement],"Objeto #"+item]);
  }
}

// A form with a personal entry has its own three slots. Reserve signature
// abilities and keep the other picks disjoint within each species.
function completePersonalAbilities(entries,pools,o,r,names){
  const families=new Map(),usedBySpecies=new Map();
  for(const species of BASE_IDS){
    const base=entries[species],first=word(base,28);
    if(first)for(let form=1;form<base[32];form++)families.set(first+form-1,species);
  }
  for(let id=1;id<entries.length;id++){
    const a=entries[id];
    if(!personalRecord(a))continue;
    const species=families.get(id)??id;
    const used=usedBySpecies.get(species)??new Set();
    usedBySpecies.set(species,used);
    const old=personalAbilities(a),after=[0,0,0],ext=extendedAbilities(a);
    old.forEach((ability,slot)=>{
      if(PERSONAL_SIGNATURE.has(ability) && !after.includes(ability))after[slot]=ability;
    });
    if(!o.abilities)old.forEach((ability,slot)=>{
      if(!after[slot] && ability && !excludedAbility(ability,o) && !after.includes(ability) && !used.has(ability))after[slot]=ability;
    });
    const rng=generator(o.seed,"tres-habilidades/"+id);
    for(let slot=0;slot<3;slot++){
      if(after[slot])continue;
      const candidates=pools[Number(ext)].filter(ability=>!used.has(ability) && !after.includes(ability));
      insist(candidates.length>0,"No quedan habilidades compatibles para "+(names.get(id)||id)+".");
      after[slot]=candidates[rng(candidates.length)];
    }
    for(let slot=0;slot<3;slot++){
      a[24+slot]=after[slot]&255;
      if(ext)a[53+slot]=after[slot]>>>8;
      used.add(after[slot]);
    }
    const show=list=>list.map(id=>id?(PERSONAL_ABILITY_NAMES[id]||String(id)):"—").join(" / ");
    r.abilities++;
    r.lines.push(["Habilidades",id,names.get(id)||"Ficha "+id,show(old),show(after),"1 / 2 / oculta"]);
  }
}

function battleFormPersonal(entries,species,form){
  const base=entries[species],first=word(base,28);
  const a=form?entries[first+form-1]:base;
  insist((!form || (first && form<base[32])) && personalRecord(a),"No se reconoce la ficha de "+label(species+form*2048)+".");
  return a;
}

const FORM_ABILITY_MARK=0x31424146; // FAB1
const TRANSFORM_MODULE=0x0adf23c8,TRANSFORM_RULES=0x180c,TRANSFORM_END=0x218a;
const TRANSFORM_CODE_SIZE=0x2a5c;
const BATTLE_ABILITY_PAIR_SIZE=BATTLE_FORM_SOURCE.length*12;
const FORM_ABILITY_CODE="40b5200010a60e4bf31aeb1a16d30d4a934213d2122b02d3123b0c36fae7002b0cd1e28a71888a4204d0b1888a4203d0f18840bd318940bd718940bde98840bd7fc1dec07e090000";
function prepareBattleAbilityPairs(entries,data,r){
  const pairs=new Uint8Array(BATTLE_FORM_SOURCE.length*12);
  insist(data.length===BATTLE_FORM_SOURCE.length*18,"No se reconoce la tabla de transformaciones.");
  BATTLE_FORM_SOURCE.forEach(([packed,original],i)=>{
    const at=i*18,species=word(data,at),from=data[at+8],to=data[at+9];
    insist(species===(packed&2047) && to===(packed>>>11) && word(data,at+6)===original,
      "No se reconoce la transformación de "+label(packed)+".");
    const a=personalAbilities(battleFormPersonal(entries,species,from));
    const b=personalAbilities(battleFormPersonal(entries,species,to));
    [...a,...b].forEach((id,j)=>putWord(pairs,i*12+j*2,id));
    putWord(data,at+6,b[0]);
    r.transformAbilities++;
    r.lines.push(["Parejas de habilidades",i,label(packed),label(species+from*2048),
      a.map((id,j)=>PERSONAL_ABILITY_NAMES[id]+" → "+PERSONAL_ABILITY_NAMES[b[j]]).join(" / "),"1 / 2 / oculta"]);
  });
  return pairs;
}

function installBattleAbilityPairs(module,pairs){
  const headerSize=16,code=bbDexHex(FORM_ABILITY_CODE);
  const payloadSize=code.length+pairs.length+4;
  const offset=headerSize+TRANSFORM_CODE_SIZE,dirSize=4*14+2*0x4e;
  insist(dword(module,0)===0x314e4353 && dword(module,4)===TRANSFORM_CODE_SIZE &&
    dword(module,8)===14 && dword(module,12)===0x4e &&
    offset+dirSize+payloadSize<=module.length && module.subarray(offset+dirSize).every(b=>b===0),
    "No se reconoce el módulo de transformaciones.");
  // SCN1 loads code followed by the relocation and export tables. Insert a
  // position-independent routine and its pairs inside that loaded module.
  for(const [hook,following] of [[0x1ae,0xff2df7ff],[0x552,0x82e14b0c]]){
    insist(dword(module,hook)===0x002088e9 && dword(module,hook+4)===following,
      "No se reconoce la aplicación de habilidades de transformación.");
    bbDexBranch(module,hook,hook,offset);
  }
  const view=new DataView(module.buffer,module.byteOffset,module.byteLength);
  const codeView=new DataView(code.buffer),literal=code.length-8;
  insist(dword(code,literal)===0xc0dec17f,"El lector de parejas de habilidades está incompleto.");
  codeView.setUint32(literal,offset+code.length-TRANSFORM_RULES,true);
  module.copyWithin(offset+payloadSize,offset,offset+dirSize);
  module.set(code,offset);module.set(pairs,offset+code.length);
  view.setUint32(offset+payloadSize-4,FORM_ABILITY_MARK,true);
  view.setUint32(4,TRANSFORM_CODE_SIZE+payloadSize,true);
}

async function hasBattleAbilityPairs(editor){
  const header=await editor.bytes(TRANSFORM_MODULE,TRANSFORM_MODULE+16);
  const end=16+TRANSFORM_CODE_SIZE+FORM_ABILITY_CODE.length/2+BATTLE_ABILITY_PAIR_SIZE+4;
  if(dword(header,0)!==0x314e4353 || dword(header,4)!==end-16)return false;
  const tag=await editor.bytes(TRANSFORM_MODULE+end-4,TRANSFORM_MODULE+end);
  return dword(tag,0)===FORM_ABILITY_MARK;
}

function editPersonal(entries,o,r,extraTM,transforms){
  r.abilities=0;r.tmCompat=0;r.noEV=0;r.transformAbilities=0;r.transformAbilitiesSkipped=0;
  const drawAbilities=generator(o.seed,"habilidades"),drawTMs=generator(o.seed,"compatibilidad-MT");
  const names=personalNames(entries),withAbilities=o.abilities || o.tripleAbilities || abilityFiltersOn(o);
  const pools=withAbilities?personalAbilityPools(entries,o):null;
  if(o.tmCompat)checkExtraTMs(extraTM);
  if(o.tripleAbilities)completePersonalAbilities(entries,pools,o,r,names);
  else if(withAbilities)changeBattleFormAbilities(transforms,pools[1],o,r);
  for(let id=1;id<entries.length;id++){
    const a=entries[id];if(!personalRecord(a))continue;
    const name=names.get(id)||"Ficha "+id;
    if(withAbilities && !o.tripleAbilities){
      const change=changePersonalAbilities(a,pools,o,drawAbilities);
      if(change){r.abilities++;r.lines.push(["Habilidades",id,name,...change,"1 / 2 / oculta"]);}
    }
    if(o.tmCompat){
      const change=changePersonalTMs(a,extraTM,id,drawTMs);
      if(change){r.tmCompat++;r.lines.push(["Compatibilidad MT",id,name,...change,"MT retiradas / añadidas"]);}
    }
    if(o.noEV){
      const yieldWord=word(a,10);
      if(yieldWord&0xfff){
        putWord(a,10,yieldWord&0xf000);r.noEV++;
        r.lines.push(["EV por derrota",id,name,range(6).map(j=>(yieldWord>>>(2*j))&3).join("/"),"0/0/0/0/0/0","PS/At/Def/Vel/AtE/DefE"]);
      }
    }
  }
  return o.tripleAbilities?prepareBattleAbilityPairs(entries,transforms,r):null;
}

function listLearnsets(personal){
  const table=new Map(BASE_IDS.map(id=>[id,id]));
  for(const raw of Object.keys(DEX)){
    const code=Number(raw),form=code>>>11,id=code&2047;
    if(!form)continue;
    const info=personal[id];
    if(!info || info.length<33 || form>=info[32])continue;
    const first=word(info,28),record=first+form-1;
    if(first && record<personal.length && !table.has(record))table.set(record,code);
  }
  return table;
}
function movesEdit(entries,personal,o,r){
  const rng=generator(o.seed,"movimientos"),tables=listLearnsets(personal);
  // These attacks can fail outside a species, require another move, or are engine fallbacks.
  const excluded=new Set([117,165,166,214,255,256,353,464,621,AURA_WHEEL]);
  const observed=new Set();
  for(const rec of tables.keys())for(const row of learnset(entries[rec])||[])observed.add(row.move);
  const pool=Array.from(observed).filter(id=>MOVES[id] && MOVES[id][5]>0 && !excluded.has(id) && !OHKO_REPLACEMENTS.has(id)).sort((a,b)=>a-b);
  const openers=pool.filter(id=>{const [,type,category,power,acc,pp]=MOVES[id];return category>0 && power>=35 && power<=70 && acc>=90 && pp>=10 && ![138,252,387,389].includes(id);});
  insist(pool.length>10 && openers.length>0,"La ROM carece de un repertorio verificable para sortear ataques.");
  for(const [rec,code] of tables){
    const a=entries[rec],rows=learnset(a);
    if(!rows){r.moveSkipped++;continue;}
    const next=rows.map(row=>row.move),used=new Set();
    if(o.moveMode==="order"){
      for(const [lo,hi] of [[6,24],[25,49],[50,100]]){
        const ix=range(rows.length).filter(i=>rows[i].lv>=lo && rows[i].lv<=hi && rows[i].move!==AURA_WHEEL);
        const mixed=shuffle(ix.map(i=>rows[i].move),rng);ix.forEach((i,j)=>{next[i]=mixed[j];});
      }
    }else{
      const early=rows.findIndex(row=>row.lv>=1 && row.lv<=5);
      for(let i=0;i<rows.length;i++){
        if(rows[i].move===AURA_WHEEL && (code&2047)===MORPEKO)continue;
        let available=i===early ? openers:pool;
        if(o.moveMode==="type" && rng(100)<65){
          const types=mon(code)[2],themed=available.filter(id=>types.includes(MOVES[id][1]) && !used.has(id) && id!==rows[i].move);
          if(themed.length)available=themed;
        }
        const choices=available.filter(id=>!used.has(id) && id!==rows[i].move);
        if(choices.length){next[i]=choices[rng(choices.length)];used.add(next[i]);}
      }
    }
    let changed=false;
    rows.forEach(({p,move,lv},i)=>{if(move!==next[i]){
      changed=true;putWord(a,p,next[i]);r.lines.push(["Ataque",code,label(code),MOVES[move]?.[0]||move,MOVES[next[i]]?.[0]||next[i],"Nv. "+lv]);
    }});
    if(changed)r.moves++;
  }
}
