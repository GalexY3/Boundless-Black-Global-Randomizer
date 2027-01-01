// Run the real HTML installers against synthetic, in-memory overlay and FAT
// fixtures. No ROM, party data, state or save file is read or written.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
function engine(file,stop){
 const source=fs.readFileSync(file,'utf8').split('<script>').pop().split(stop)[0];
 return new Function(source+';return {installChallengeAI,bbBlzUnpack,bbDexBranch,dword,CHALLENGE_ENTRY,CHALLENGE_MARK,CHALLENGE_CODE,ENGINE,RIVAL_RULES_MARK,RIVAL_RULES_ENTRY}')();
}
const gen=engine('Randomizador-Boundless.html','const fields=Object.keys(baseline)');
const up=engine('actualizar.html','const el=id=>');
assert.equal(gen.ENGINE,"1.7.59");
assert.equal(up.ENGINE,gen.ENGINE);
assert.equal(gen.CHALLENGE_CODE,up.CHALLENGE_CODE);
assert.deepEqual(gen.CHALLENGE_ENTRY,up.CHALLENGE_ENTRY);
assert.equal(gen.CHALLENGE_MARK,0x79594143);
assert.equal(up.CHALLENGE_MARK,gen.CHALLENGE_MARK);
const put=(a,i,n)=>new DataView(a.buffer,a.byteOffset).setUint32(i,n,true);
const base=0x217f600,battleBase=0x21998c0,at=0x28e0,size=0x8040,oldSize=0x7240;
const ref57={"switchChoice": 11360, "replacements": 15676, "setupHook": 18080, "scoreHook": 18096, "gentle": 1208};
const ref55={switchChoice:11360,replacements:15544,setupHook:17948,scoreHook:17964,gentle:1208};
const ref54={switchChoice:11408,replacements:15048,setupHook:16324,scoreHook:16340,gentle:1200};
const ref53={switchChoice:11360,replacements:15012,setupHook:16288,scoreHook:16304,gentle:1208};
const ref50={"switchChoice": 11668, "replacements": 15544, "setupHook": 16388, "scoreHook": 16404, "gentle": 1172};
const ref49={"switchChoice": 11612, "replacements": 15188, "setupHook": 16032, "scoreHook": 16048, "gentle": 1172};
const ref48={"switchChoice": 11612, "replacements": 15332, "setupHook": 16176, "scoreHook": 16192, "gentle": 1172};
const ref47={"switchChoice": 11516, "replacements": 15228, "setupHook": 16072, "scoreHook": 16088, "gentle": 1184};
const ref46={switchChoice:10684,replacements:16012,setupHook:16892,scoreHook:16908,gentle:1068};
const ref30={switchChoice:9248,replacements:13156,setupHook:14176,scoreHook:14192,gentle:1184};
const selectors=[0x217f90c,0x217fae4];
function fixture(version,gentle=false,broken=false){
 const entry=new Uint8Array(32),other=new Uint8Array(32),files=new Uint8Array(5296);
 const header=new Uint8Array(512),battle=new Uint8Array(0x20000);
 const table=0xc367c+(gentle?8:0),arm=new Uint8Array(table+96+(gentle?16:0));
 const address=0x2232080,hook=address+gen.RIVAL_RULES_ENTRY.RivalScoreMoves+1;
 put(arm,0xfb0,0x2004000+table);put(arm,0xfb4,0x2004000+arm.length);
 put(arm,0x773f0,address+(gentle?8:0));
 if(gentle){
  put(arm,table-4,gen.RIVAL_RULES_MARK);
  put(arm,table+96,address);put(arm,table+100,8);
 }
 let ai=new Uint8Array(version>=57?size:version===55?0x7c40:version?oldSize:0x28c0),lo=0x1040000,hi=lo+(version>=57?0x6c00:version===55?0x6800:version===30?0x5800:0x6000),dest;
 const ref=version>=57?ref57:version===55?ref55:version===54?ref54:version===53?ref53:version===50?ref50:version===49?ref49:version===48?ref48:version===47?ref47:version===46?ref46:ref30;
 const patch=(buf,pc,origin,key)=>gen.bbDexBranch(buf,pc-origin,pc,base+at+ref[key]);
 put(entry,4,base);put(entry,8,ai.length);put(entry,12,32);put(entry,24,7);
 put(entry,28,(broken?0x4000000:0x3000000)+hi-lo);put(other,4,battleBase);
 put(header,72,0x363a00);put(header,76,files.length);
 put(files,56,lo);put(files,60,hi);
 if(version){
  put(ai,ai.length-4,version===58?0x5d494143:version>=57?0x5c494143:version===55?0x5a494143:version===54?0x59494143:version===53?0x58494143:version===50?0x55494143:version===49?0x54494143:version===48?0x53494143:version===47?0x52494143:version===46?0x51494143:genMark30());
  put(ai,at+ref.gentle,gentle?hook:0);
  patch(battle,0x21b4eda,battleBase,'switchChoice');
  patch(battle,0x21b5ffc,battleBase,'replacements');
  patch(ai,base+0x1e2,base,'setupHook');
  for(const pc of selectors)patch(ai,pc,base,'scoreHook');
 }else{
  put(battle,0x21b4eda-battleBase,0xfb1bf000);put(battle,0x21b5ffc-battleBase,0xfe26f7ff);
  put(ai,0x1e2,0x21046c20);
  for(const pc of selectors){
   if(gentle)gen.bbDexBranch(ai,pc-base,pc,address+gen.RIVAL_RULES_ENTRY.RivalAIHook);
   else put(ai,pc-base,0x21006868);
  }
 }
 const ed={
  code:async name=>({ov170:ai,ov167:battle,arm9:arm})[name],
  overlay:async n=>n===170?{entry,lo,hi}:{entry:other},
  ndsHeader:async()=>header,
  bytes:async(a,b)=>{
   if(a===0x363a00)return files;
   assert.equal(b-a,0x6c00);
   return dest=new Uint8Array(b-a).fill(255);
  },
  updateHeader:async n=>{
   lo=gen.dword(files,56);hi=gen.dword(files,60);
   assert.equal(hi,n);assert.equal(hi-lo,0x6c00);assert.equal(entry[31],3);
   ai=up.bbBlzUnpack(dest).decoded;
  }
 };
 return {ed,battle,entry,check(){
  assert.equal(ai.length,size);
  assert.equal(gen.dword(ai,size-4),gen.CHALLENGE_MARK);
  assert.equal(gen.dword(ai,at+gen.CHALLENGE_ENTRY.gentle),gentle?hook:0);
  const bytes=Buffer.from(gen.CHALLENGE_CODE,'hex');
  put(bytes,gen.CHALLENGE_ENTRY.gentle,gentle?hook:0);
  assert.deepEqual(Buffer.from(ai.subarray(at,at+bytes.length)),bytes);
  assert(ai.subarray(at+bytes.length,size-4).every(x=>x===0));
  return Buffer.from(ai);
 }};
}
function genMark30(){
 return Number(fs.readFileSync('Randomizador-Boundless.html','utf8').match(/CHALLENGE_30=(0x[0-9a-f]+)/i)[1]);
}
(async()=>{
 for(const version of [0,30,46,47,48,49,50,53,54,55,57,58])for(const gentle of [false,true]){
  const f=fixture(version,gentle,version>=46);
  await (version?up:gen).installChallengeAI(f.ed);
  const once=f.check();
  await up.installChallengeAI(f.ed);
  assert.deepEqual(f.check(),once);
  f.entry[31]=4;
  await up.installChallengeAI(f.ed);
  assert.equal(f.entry[31],3);
  assert.deepEqual(f.check(),once);
 }
 for(const v of [0,30,46,47,48,49,50,53,54,55,57,58]){
  const f=fixture(v);
  f.battle[0x21b4eda-battleBase]^=1;
  await assert.rejects(up.installChallengeAI(f.ed),/no coincide/);
 }
 console.log('OK: both HTML installers, clean/1.7.30/1.7.46/1.7.47/1.7.48/1.7.49/1.7.50/1.7.53/1.7.54-beta.1/1.7.55/1.7.57 trial/1.7.58, gentle AI, BLZ, idempotency, header repair and unknown hooks');
})().catch(e=>{console.error(e);process.exitCode=1;});

