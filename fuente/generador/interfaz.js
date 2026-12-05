const $=id=>document.getElementById(id);
const baseline={...DEFAULT_RULE_OPTIONS,dexAbilities:true,partyDex:false,formNpc:false,badgeEggs:false,fastBadgeEggs:false,wild:"area",level:0,forms:true,pool:"all",balance:"bst",rare:true,trainer:"off",trainerItems:false,adapt:true,protect:true,moveMode:"off",abilities:false,tripleAbilities:false,banAbilities:false,banBad:false,banNegative:false,shinyRate:true,shinyDenominator:1024,tmCompat:false,noEV:false,starters:false,starterDynamic:true,statics:false,shopTms:false,mythicRewards:false,fieldItems:false,dynamicFieldItems:false,noHeal:false,noMail:false,noMegaStones:false,noExpShare:false,noXItems:false,ballPrice:false,trades:false,nuzlocke:false,staticCapture:false,grottoCapture:false,grottoSpecies:false};
const club={...baseline,badgeEggs:true,trainer:"dynamic",trainerItems:true,protect:false,moveMode:"type",abilities:true,banAbilities:true,banBad:true,banNegative:true,tmCompat:true,noEV:true,starters:true,statics:true,shopTms:true,fieldItems:true,noHeal:true,noMail:true,noMegaStones:true,ballPrice:true,trades:true,nuzlocke:true};
const presets={
  club,balanced:baseline,
  nuz:{...baseline,wild:"area",balance:"type",banBad:true,banNegative:true,noHeal:true,banAbilities:true,nuzlocke:true,trainer:"global"},
  chaos:{...club,wild:"slot",balance:"any",moveMode:"any",rare:false,trainer:"slot",protect:false,banAbilities:false,banBad:false,banNegative:false,shinyRate:true,nuzlocke:false}
};
const fields=Object.keys(baseline);
const valid={wild:["off","area","global","slot","dynamic"],level:[-20,-10,0,10,20,50],pool:["all","seen"],balance:["bst","type","any"],trainer:["off","global","slot","dynamic"],moveMode:["off","order","type","any","individual"]};
function settings(){
  const o={seed:$("seed").value.trim()};
  for(const k of fields){
    const input=$(k);
    o[k]=input.type==="checkbox"?input.checked:k==="level"||k==="shinyDenominator"?Number(input.value):input.value;
  }
  if(!o.shinyRate && !validShinyDenominator(o.shinyDenominator))o.shinyDenominator=baseline.shinyDenominator;
  return o;
}
function checkSettings(o){
  insist(typeof o?.seed==="string" && o.seed.trim().length>0 && o.seed.length<=100,"La semilla debe tener entre 1 y 100 caracteres.");
  shinyThreshold(o.shinyDenominator);
  for(const k of fields){
    if(k==="shinyDenominator")continue;
    insist(valid[k]?valid[k].includes(o[k]):typeof o[k]==="boolean","Ajuste no válido: "+k);
  }
}
function install(o){
  for(const k of fields){if($(k).type==="checkbox")$(k).checked=o[k];else $(k).value=o[k];}
  if(o.seed!==undefined)$("seed").value=o.seed;
  refresh();
}
function seed(){return Array.from(crypto.getRandomValues(new Uint32Array(2)),v=>v.toString(36)).join("-");}
function safeName(name){return name.replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,48)||"partida";}
function status(id,s,error=false){$(id).textContent=error?uiError({message:s}):outputText(s);$(id).classList.toggle("error",error);}
function jsonDownload(name,data){
  const a=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
async function getJSON(file,max=2000000){insist(file && file.size<=max,"El archivo JSON excede el tamaño admitido.");return JSON.parse(await file.text());}
function listenFile(input,button,action,msg){
  $(button).onclick=()=>$(input).click();
  $(input).onchange=async()=>{
    const f=$(input).files[0];if(!f)return;
    try{await action(f);}catch(e){status(msg,e.message,true);}
    $(input).value="";
  };
}
let activeVersion="",activeFile=null,epoch=0,busy=false,urls=[];
function clearResult(){
  $("result").hidden=true;
  for(const url of urls)URL.revokeObjectURL(url);urls=[];
  for(const k of ["saveRom","log"])$(k).removeAttribute("href");
}
function refreshShinyRate(){
  const input=$("shinyDenominator"),help=$("shinyRateHelp");
  input.disabled=!$("shinyRate").checked;
  if(input.disabled){
    help.textContent=outputText("Se usa la probabilidad original de la ROM base.");
    return;
  }
  try{
    const denominator=input.valueAsNumber,threshold=shinyThreshold(denominator);
    const approx=threshold*denominator!==65536,odds=shinyOdds(threshold);
    help.textContent=ui((approx?"About ":"")+"1 in "+odds+" per roll. Some encounters get multiple rolls.",
      (approx?"Aproximadamente ":"")+"1 entre "+odds+" por tirada. Algunos encuentros hacen varias tiradas.");
  }catch(error){help.textContent=uiError(error);}
}
function refreshOptionHelp(){
  refreshShinyRate();
  for(const id of ["wild","pool","balance","trainer","moveMode"]){
    const select=$(id);
    $(id+"Help").textContent=id==="moveMode"&&select.value==="individual"
      ?ui(select.selectedOptions[0].dataset.help,"Cada ejemplar recibe su propia lista fijada por la semilla. Los ataques iniciales, la subida de nivel, el Recordador y la guardería usan esa lista. Al evolucionar cambia la lista futura y se conservan los ataques aprendidos.")
      :select.selectedOptions[0].dataset.help;
  }
}
function refresh(){
  refreshOptionHelp();
  $("progressInfo").hidden=$("wild").value!=="dynamic";
  clearResult();status("taskStatus","");
  $("trainerBands").hidden=$("trainer").value!=="dynamic";
  $("adapt").disabled=$("trainer").value==="off";
  $("protect").disabled=$("adapt").disabled && !$("trainerItems").checked;
  $("forms").disabled=$("wild").value==="off";
  $("dynamicFieldItems").disabled=!$("fieldItems").checked;
  $("starterDynamic").disabled=!$("starters").checked;
  $("fastBadgeEggs").disabled=!$("badgeEggs").checked;
  $("staticCapture").disabled=$("grottoCapture").disabled=!$("nuzlocke").checked;
  $("generate").disabled=busy||!activeFile;$("exportTables").disabled=!activeFile;
}
$("seed").value=seed();install(presets.club);
$("newSeed").onclick=()=>{$("seed").value=seed();refresh();};
$("seed").oninput=refresh;
$("shinyDenominator").oninput=refreshShinyRate;
$("preset").onchange=()=>{if(presets[$("preset").value])install(presets[$("preset").value]);};
$("options").onchange=()=>{$("preset").value="custom";refresh();};
$("exportSettings").onclick=()=>{
  try{const o=settings();checkSettings(o);jsonDownload("BB2-ajustes-"+safeName(o.seed)+".json",{format:"bb2-settings",version:ENGINE,options:o});status("settingsMsg","Ajustes guardados.");}
  catch(e){status("settingsMsg",e.message,true);}
};
listenFile("settingsFile","loadSettings",async f=>{
  const obj=await getJSON(f,24000);insist(obj.format==="bb2-settings" && [ENGINE,"1.7.9","1.7.8","1.7.7","1.7.6","1.7.5","1.7.4","1.7.3","1.7.2","1.7.1","1.7.0","1.6.9","1.6.8","1.6.7","1.6.6","1.6.5","1.6.4","1.6.3","1.6.2","1.6.1","1.6.0","1.5.9","1.5.8","1.5.7","1.5.6","1.5.5","1.5.4","1.5.3","1.5.2","1.5.1","1.5.0","1.4.8","1.4.7","1.4.6","1.4.5","1.4.4","1.4.3","1.4.2","1.4.1","1.4","1.3","1.2","1.1","1.0"].includes(obj.version),"Archivo de ajustes desconocido.");
  const legacy=obj.version==="1.0";
  const options=legacy?{...baseline,...obj.options,moveMode:obj.options.moves?"order":"off"}:obj.version==="1.1"?{badgeEggs:false,banBad:true,banNegative:true,shinyRate:true,...obj.options}:obj.version==="1.2"?{badgeEggs:false,...obj.options}:obj.options;
  if(obj.options.starterDynamic===undefined)options.starterDynamic=false;
  if(options.trainerItems===undefined)options.trainerItems=false;
  if(options.partyDex===undefined)options.partyDex=false;
  if(options.dexAbilities===undefined)options.dexAbilities=true;
  if(options.tripleAbilities===undefined)options.tripleAbilities=false;
  if(options.formNpc===undefined)options.formNpc=false;
  if(options.mythicRewards===undefined)options.mythicRewards=false;
  if(options.fastBadgeEggs===undefined)options.fastBadgeEggs=false;
  if(options.grottoCapture===undefined)options.grottoCapture=false;
  if(options.grottoSpecies===undefined)options.grottoSpecies=false;
  if(options.staticCapture===undefined)options.staticCapture=false;
  for(const key of RULE_OPTION_KEYS)if(options[key]===undefined)options[key]=DEFAULT_RULE_OPTIONS[key];
  if(options.shinyDenominator===undefined)options.shinyDenominator=baseline.shinyDenominator;
  const previousFilter=obj.options.noMegaMail;
  if(obj.options.noMail===undefined)options.noMail=previousFilter??baseline.noMail;
  if(obj.options.noMegaStones===undefined)options.noMegaStones=previousFilter??baseline.noMegaStones;
  if(options.dynamicFieldItems===undefined)options.dynamicFieldItems=false;
  if(options.noExpShare===undefined)options.noExpShare=false;
  if(options.noXItems===undefined)options.noXItems=false;
  checkSettings(options);install(options);$("preset").value="custom";status("settingsMsg",legacy?"Ajustes 1.0 importados. La versión 1.3 usa su propio sorteo y conserva las estadísticas base.":obj.version==="1.1"?"Ajustes 1.1 importados con los nuevos filtros y la probabilidad shiny de 1/1.024.":"Ajustes cargados.");
},"settingsMsg");
$("rom").onchange=async()=>{
  const file=$("rom").files[0],ticket=++epoch;activeVersion="";activeFile=null;refresh();
  $("progress").hidden=!file;$("progress").value=0;
  if(!file){status("validation","Pendiente de seleccionar archivo.");return;}
  status("validation","Verificando los bloques de la ROM…");
  try{
    const version=await verify(file,n=>{if(epoch!==ticket)throw new Error("Selección sustituida.");$("progress").value=n;});
    if(epoch!==ticket)return;activeFile=file;activeVersion=version;status("validation","ROM v"+version+" verificada · 64 de 64 bloques coinciden.");
  }catch(e){if(epoch===ticket)status("validation",e.message,true);}
  finally{if(epoch===ticket){$("progress").hidden=true;refresh();}}
};
function attach(id,blob,name){
  const u=URL.createObjectURL(blob);urls.push(u);$(id).href=u;$(id).download=name;
}
$("generate").onclick=async()=>{
  const file=activeFile,o=settings(),ticket=epoch,snapshot=JSON.stringify(o);
  if(!file || busy)return;
  busy=true;refresh();status("taskStatus","Generando la copia…");
  try{
    checkSettings(o);const {rom,r}=await generate(file,o);
    if(epoch!==ticket || JSON.stringify(settings())!==snapshot)return;
    const name="Boundless-B2-"+safeName(o.seed);
    attach("saveRom",rom,name+".nds");
    const tsv=[["Randomizador",ENGINE],["ROM de origen",activeVersion],["Ajustes",JSON.stringify(o)],["Zona","Número interno de la tabla de encuentros"],["Tipo","ID","Detalle","Anterior","Nuevo","Nivel u orden"],...r.lines].map(row=>row.map(v=>String(spoilerText(v)).replace(/[\t\r\n]+/g," ")).join("\t")).join("\r\n");
    attach("log",new Blob(["\ufeff",tsv],{type:"text/tab-separated-values;charset=utf-8"}),name+"-spoilers.tsv");
    const counts=[
      [r.wild,"huecos de encuentro"],[r.teams,"equipos"],[r.starters,"iniciales"],[r.statics,"encuentros fijos"],[r.trades,"intercambios"],[r.moves,"repertorios de ataques"],[r.abilities,"fichas de habilidades"],[r.transformAbilities,"habilidades de transformación"],[r.tmCompat,"fichas de MT"],[r.shopTms,"ofertas de MT"],[r.fieldItems,"objetos de campo o regalos"],[r.dynamicFieldItems,"recogidas al interactuar"],[r.shopHeals,"ofertas de curativos retiradas"],[r.noEV,"fichas con EV por derrota eliminados"],[r.evItems,"objetos con ganancia de EV desactivada"]
    ];
    $("summary").textContent=counts.filter(([n])=>n>0).map(([n,k])=>n+" "+outputText(k)).join(" · ")||outputText("Reglas aplicadas.");
    $("details").textContent=outputText("Semilla «")+o.seed+"». "+(r.starterIDs?outputText("Iniciales de Bel: ")+r.starterIDs.map(label).join(", ")+". ":o.starters&&o.starterDynamic?ui("Starters roll when Bianca’s case opens. ","Los iniciales se sortean al abrir el maletín de Bel. "):"")+(o.ballPrice?outputText("Poké Balls a 1 ₽ en tiendas con dinero. Reventa de Balls desactivada. "):"")+(r.partySkipped?outputText("Equipos con formato especial conservados: ")+r.partySkipped+". ":"")+(r.protected?outputText("Equipos con formas protegidas: ")+r.protected+". ":"");
    $("runWarnings").replaceChildren(...(r.warnings||[]).map(s=>{const p=document.createElement("p");p.className="hint";p.textContent=outputText(s);return p;}));
    $("nuzInfo").hidden=!o.nuzlocke;
    if(o.nuzlocke)$("nuzInfo").textContent=outputText("El Nuzlocke empieza al terminar el tutorial de captura de Bell en la Ruta 19. Los shiny son capturas adicionales y puedes huir de las familias ya capturadas.");
    $("result").hidden=false;status("taskStatus","Copia lista para descargar.");
  }catch(e){if(ticket===epoch)status("taskStatus",e.message,true);}
  finally{busy=false;$("generate").disabled=!activeFile;}
};
const optionTabs=Array.from($("options").querySelectorAll('[role="tab"]'));
function selectOptionTab(index,focus){
  optionTabs.forEach((tab,i)=>{
    const selected=i===index;
    tab.setAttribute("aria-selected",String(selected));tab.tabIndex=selected?0:-1;
    $(tab.getAttribute("aria-controls")).hidden=!selected;
    if(selected&&focus)tab.focus();
  });
}
optionTabs.forEach((tab,index)=>{
  tab.onclick=()=>selectOptionTab(index,false);
  tab.onkeydown=event=>{
    const last=optionTabs.length-1;
    const target={ArrowLeft:(index+last)%(last+1),ArrowRight:(index+1)%(last+1),Home:0,End:last}[event.key];
    if(target===undefined)return;
    event.preventDefault();selectOptionTab(target,true);
  };
});

$("exportTables").onclick=async()=>{
  const file=activeFile;if(!file)return;
  try{
    const descriptor={format:"BB2-TABLES",version:1,source:file.name,romVersion:activeVersion,archives:[]};
    const chunks=[];
    for(const [key,[lo,hi]] of Object.entries(ARCHIVES)){
      descriptor.archives.push({key,length:hi-lo});chunks.push(file.slice(lo,hi));
    }
    const header=new TextEncoder().encode(JSON.stringify(descriptor)+"\n");
    const url=URL.createObjectURL(new Blob([header,...chunks],{type:"application/octet-stream"}));
    const a=document.createElement("a");a.href=url;a.download="Boundless-v"+activeVersion+".bb2tables";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);status("diagMsg"," Tablas exportadas.");
  }catch(e){status("diagMsg",e.message,true);}
};
