/* node nativo/test-challenge-load.cjs <clean .nds> [generator.html]
 * node nativo/test-challenge-load.cjs --updated <existing Challenge .nds>
 * No ROMs are written. The second form tests the updater, not generation. */
const fs=require("node:fs"),assert=require("node:assert/strict");
function engine(file,stop,api){
  const source=fs.readFileSync(file,"utf8").split("<script>").pop().split(stop)[0];
  return new Function(source+";return {"+api+"}")();
}
(async()=>{
  const updated=process.argv[2]==="--updated",name=process.argv[updated?3:2];
  if(!name)throw Error("Usage: node nativo/test-challenge-load.cjs [--updated] input.nds");
  const gen=engine((!updated&&process.argv[3])||"Randomizador-Boundless.html","const fields=Object.keys(baseline)","generate,club,romEditor");
  const up=engine("actualizar.html","const el=id=>","validateUpdatedRom,updateEdition");
  const file=await fs.openAsBlob(name);
  const rom=updated?file:(await gen.generate(file,{...gen.club,challengeAI:true,seed:"loader"})).rom;
  await up.validateUpdatedRom(rom);
  const ed=gen.romEditor(rom),{entry,entryOffset}=await ed.overlay(170);
  assert.equal(entry[31],3);
  assert.equal(Buffer.from(await ed.code("ov170")).readUInt32LE(0x2680),0x80010);
  const pos=entryOffset+31;
  let input=new Blob([rom.slice(0,pos),Uint8Array.of(4),rom.slice(pos+1)]);
  await assert.rejects(up.validateUpdatedRom(input),/IA de combate/);
  for(let i=0;i<2;i++){
    const result=await up.updateEdition(input,null,...Array(20).fill(false),[],false,false);
    input=result.rom;
    await up.validateUpdatedRom(input);
    const code=await gen.romEditor(input).code("ov170");
    assert.equal(Buffer.from(code).readUInt32LE(code.length-4),0x5a494143);
    assert.equal((await gen.romEditor(input).overlay(170)).entry[31],3);
  }
  console.log("OK: Challenge load flags, damaged header rejection, automatic repair and second update");
})();
