const GROTTO_ARCHIVE_START=0x0a78ba00,GROTTO_ARCHIVE_END=0x0a78cc04;
async function grottoRows(editor){
  const archive=await editor.bytes(GROTTO_ARCHIVE_START,GROTTO_ARCHIVE_END);
  const {entries}=narc(archive,"grutas ocultas");
  insist(entries.length===20 && entries.every(row=>row.length===220),"No se reconoce la tabla de grutas ocultas.");
  return entries;
}

const GROTTO_FOLLOWER_COUNT=1225;
const GROTTO_FIRST_OBJCODE=0x228e;
const GROTTO_FIRST_SPRITE=975;
const GROTTO_FOLLOWER_OLD="002310b5094a9900895a88420bd001330f2bf8d1064a0e3b904202d8054b98470300180010bd0023fbe7c0469e872102890200008d911c02f8b50024064da600775bb94202d1ad196888f8bd01340f2cf5d1024ca047f8e79e872102";
const GROTTO_FOLLOWER_CODE="10b50400044b9847002804d12000002100f004f8c00f10bd8d911c02024a904200d10530014b18471a04000011d32002000000000000000010b50c0008001900fff7ecff002803da20000021fff7e6ff0149401810bd00bf8e220000";

async function installGrottoFollowerSprites(editor){
  const arm=await editor.code("arm9");
  const autoload=0x9abc0-0x21fd080,helper=autoload+0x22186e4;
  const spriteRank=autoload+0x220d310,metadata=autoload+0x220ea20;
  const maxModel=0xbe7c,first=GROTTO_FIRST_OBJCODE,last=first+GROTTO_FOLLOWER_COUNT;
  const field=await editor.code("ov12"),modelOffset=0x2167f7a-0x21503c0;
  const old=bbDexHex(GROTTO_FOLLOWER_OLD),code=bbDexHex(GROTTO_FOLLOWER_CODE);
  if(dword(arm,maxModel)===last && dword(field,modelOffset)===0x46c00002 &&
    code.every((value,i)=>arm[helper+i]===value))return false;
  insist(dword(arm,maxModel)===first && old.every((value,i)=>arm[helper+i]===value) &&
    dword(arm,spriteRank)===0xb5f74b22 && dword(arm,metadata)===0x02020001 &&
    dword(field,modelOffset-4)===0x1d084359 && dword(field,modelOffset)===0x0c020400,
    "No se reconoce el sistema de sprites de seguidores de Boundless.");

  // The field's normal model loader reads these configurations. Both sizes
  // use the follower's existing texture at 975 + 2 * rank.
  const [models]=await editor.read("actorModels");
  const gfx=await editor.bytes(0x0cc67200,0x0cc67220);
  const size=28,count=dword(models,0),template=4+1008*size;
  insist(count===1651 && models.length===4+count*size &&
    word(models,template)===0x200b && word(models,template+size)===0x200c &&
    word(models,models.length-size)===first-1 &&
    dword(gfx,0)===0x4352414e && word(gfx,24)>GROTTO_FIRST_SPRITE+2*(GROTTO_FOLLOWER_COUNT-1),
    "No se reconoce la tabla de modelos y gráficos de campo.");

  const out=new Uint8Array(models.length+GROTTO_FOLLOWER_COUNT*size);
  out.set(models);
  new DataView(out.buffer).setUint32(0,count+GROTTO_FOLLOWER_COUNT,true);
  for(let rank=0;rank<GROTTO_FOLLOWER_COUNT;rank++){
    const source=template+((arm[metadata+rank]&128)?size:0),at=models.length+rank*size;
    out.set(models.subarray(source,source+size),at);
    putWord(out,at,first+rank);
    putWord(out,at+16,GROTTO_FIRST_SPRITE+2*rank);
  }
  await editor.relocate("actorModels",0x1d180000,[out],0x80000);
  new DataView(arm.buffer,arm.byteOffset,arm.byteLength).setUint32(maxModel,last,true);
  arm.set(code,helper);
  // Pass the full archive offset to the native reader. The added models
  // extend beyond the field loader's original 16-bit offset.
  putWord(field,modelOffset,0x0002);
  putWord(field,modelOffset+2,0x46c0);
  return true;
}

async function randomizeGrottoSpecies(editor,pool,o,r){
  const [entries,stats]=await Promise.all([grottoRows(editor),editor.read("stats")]);
  const pick=pickSpecies(pool,o.balance,generator(o.seed,"grutas-ocultas"));
  entries.forEach((row,index)=>{
    // The second set of three 26-byte records contains the Black 2 Pokémon.
    // The visible and hidden item records start at byte 156.
    for(let slot=0;slot<3;slot++)for(let group=0;group<4;group++){
      const p=78+26*slot,id=word(row,p+2*group);
      if(!id)continue;
      insist(mon(id) && row[p+8+group]>=row[p+12+group],"Entrada no válida en una gruta oculta.");
      const next=pick(id),ratio=stats[next][18];
      putWord(row,p+2*group,next);
      row[p+20+group]=0;
      if(ratio===254)row[p+16+group]=100;
      if(ratio===0 || ratio===255)row[p+16+group]=0;
      r.lines.push(["Gruta oculta",index+1,"Hueco "+(slot+1)+" · grupo "+(group+1),
        label(id),label(next),"Nv. "+row[p+12+group]+"–"+row[p+8+group]]);
    }
  });
  await installGrottoFollowerSprites(editor);
}

function editWild(slots,pool,o,report){
  const rng=generator(o.seed,"encuentros"),pick=pickSpecies(pool,o.balance,rng),mapping=new Map();
  for(const {a,at,id,zone,season,method,lo,hi} of slots){
    const key=o.wild==="global"?id:zone+"/"+id;
    let next=id;
    if(o.wild!=="off"){
      if(o.wild==="slot") next=pick(id);
      else {if(!mapping.has(key))mapping.set(key,pick(id));next=mapping.get(key);}
      putWord(a,at,next);
    }
    const newLo=clamp(Math.round(lo*(100+o.level)/100)),newHi=clamp(Math.round(hi*(100+o.level)/100));
    a[at+2]=newLo;a[at+3]=newHi;
    if(next!==id || newLo!==lo || newHi!==hi){
      report.wild++;report.lines.push(["Encuentro",zone,"Bloque "+(season+1)+" · "+METHODS[method],label(id),label(next),newLo+"–"+newHi]);
    }
  }
}
function learnset(a){
  if(!a)return null;
  const rows=[];
  for(let p=0;p+3<a.length;p+=4){
    const move=word(a,p),lv=word(a,p+2);
    if(move===65535 && lv===65535)return rows;
    if(!move || move===65535 || lv>100)return null;
    rows.push({p,move,lv});
  }
  return null;
}
function trainerEdit(info,parties,moves,pool,o,r,mega=null){
  const rng=generator(o.seed,"entrenadores"),pick=pickSpecies(pool,o.balance,rng),mapped=new Map();
  const isMega=mega && mega.source;
  const megaPicks=new Map();
  for(let i=1;i<info.length;i++){
    const a=parties[i],t=info[i];if(!a||t.length<4){r.partySkipped++;continue;}
    const flags=t[0],count=t[3];if(!count)continue;
    const custom=!!(flags&1),item=!!(flags&2),stride=8+(custom?8:0)+(item?2:0);
    if(flags>3 || count>6 || a.length<count*stride || a.length>count*stride+3){r.partySkipped++;continue;}
    const team=range(count).map(n=>{
      const p=n*stride,id=word(a,p+4),form=word(a,p+6),lv=word(a,p+2);
      const key=item && trainerMegaKey(id,form,word(a,p+8));
      const dragonAscent=item && custom && id===384 && form===0 &&
        range(4).some(j=>word(a,p+10+2*j)===620);
      return {p,id,form,lv,megaKey:isMega && (dragonAscent?"rayquaza":isMega.has(key)&&key)};
    });
    if(team.some(v=>!DEX[v.id] || v.lv<1 || v.id>=2048 || v.form>31)){r.partySkipped++;continue;}
    const overLevel=team.some(v=>v.lv>100);
    if(overLevel && !team.some(v=>v.megaKey)){r.partySkipped++;continue;}
    if(o.protect && team.some(v=>v.form!==0)){r.protected++;continue;}
    let edited=false;
    for(const {p,id,form,lv,megaKey} of team){
      if(overLevel && !megaKey)continue;
      const old=id+2048*form;
      if(!overLevel && (!mapped.has(old) || o.trainer==="slot"))mapped.set(old,pick(old));
      let next=mapped.get(old)||id;
      let stone=0;
      if(megaKey){
        const tag=o.trainer==="slot"?i+"/"+p:megaKey+"/"+Number(lv>=50);
        const candidates=mega.candidates.filter(x=>x.id!==id && (lv<50 || x.final));
        if(!candidates.length)continue;
        if(!megaPicks.has(tag)){
          const choose=pickSpecies([...new Set(candidates.map(x=>x.id))],o.balance,generator(o.seed,"mega de entrenador/"+tag));
          const species=choose(old);
          const forms=candidates.filter(x=>x.id===species);
          megaPicks.set(tag,forms[generator(o.seed,"piedra de entrenador/"+tag)(forms.length)]);
        }
        ({id:next,stone}=megaPicks.get(tag));
      }
      if(custom && o.adapt){
        const rows=learnset(moves[next]);
        if(!rows){r.memberSkipped++;continue;}
        const valid=[];
        for(const {move,lv:at} of rows){
          if(at>lv || valid.includes(move))continue;
          valid.push(move);
        }
        if(!valid.length){r.memberSkipped++;continue;}
        const known=valid.slice(-4),off=p+8+(item?2:0);
        for(let j=0;j<4;j++)putWord(a,off+2*j,known[j]||0);
      }
      putWord(a,p+4,next);putWord(a,p+6,0);edited=true;r.trainers++;
      if(stone){
        putWord(a,p+8,stone);
        r.lines.push(["Megaevolución de entrenador",i,"Puesto "+(1+p/stride),label(old),label(next),bbItemName(stone)]);
      }
      r.lines.push(["Entrenador",i,"Puesto "+(1+p/stride),label(old),label(next),lv]);
    }
    if(edited)r.teams++;
  }
}
