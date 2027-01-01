const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
function load(f,cut,apis){return vm.runInNewContext(fs.readFileSync(f,'utf8').split('<script>').pop().split(cut)[0]+';({romEditor,word,dword,fieldSupply,bbItemInfo,bbPickupRecords,installedTmRewardPool,cleanAdventureRewards,installedRunStoneTokens,bbItemName,'+apis+'})',{Blob,TextDecoder,TextEncoder,crypto:require('crypto').webcrypto,console,atob,btoa})}
const g=load('Randomizador-Boundless.html','const fields=Object.keys(baseline)','baseline,club,generate,installChallengeAI'),u=load('actualizar.html','const el=id=>','updateEdition,installChallengeAI');
async function check(file){
const ed=g.romEditor(file),s=await ed.read('scripts'),items=await ed.read('items'),info=items.map((_,j)=>g.bbItemInfo(items,j)),arm=await ed.code('arm9'),ai=await ed.code('ov170');
const route=[[748,291,710],[1240,4966,89],[1240,4992,93],[1240,5018,24],[1240,5044,92],[1241,1938,575],[1241,6108,92],[1241,6138,46]];
const ids=route.map(([m,p,id])=>{let v=g.word(s[m],p);assert.notEqual(v,id);return v});
const pool=g.installedRunStoneTokens(arm),tm=g.installedTmRewardPool(arm,s);
const bad=[...g.bbPickupRecords(s,true).map(r=>g.word(r.a,r.at)),...pool?.keys()||[],...tm?.ids||[]].filter(id=>g.fieldSupply(id,info));
console.log('Route',ids,'banned',bad.length,'run',pool?.size,'AI',g.dword(ai,ai.length-4).toString(16));assert.equal(bad.length,0);
assert.equal(await g.cleanAdventureRewards(ed,true,true),false);
}
(async()=>{
const base=await fs.openAsBlob(process.env.BB_ROM||'local/base.nds'),old=await fs.openAsBlob(process.env.BB_RANDOM||'local/random.nds');
for(const mode of process.argv.slice(2)){
 console.log(mode);
 if(mode==='old'){
 const r=await u.updateEdition(old,null,true,true);await check(r.rom);
 const again=await u.updateEdition(r.rom,null,true,true);
 if(again)assert.deepEqual(require('crypto').createHash('sha256').update(new Uint8Array(await again.rom.arrayBuffer())).digest('hex'),require('crypto').createHash('sha256').update(new Uint8Array(await r.rom.arrayBuffer())).digest('hex'));
 }else{
 const result=await g.generate(base,{...g.club,fieldItems:true,dynamicFieldItems:mode!=='static',dynamicFieldByRun:mode==='run',seed:'ruta14',challengeAI:true});
 await check(result.rom);
 }
}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
