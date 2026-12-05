const SAVE_KEY="bb2-cuadernos-1",caps=[15,21,28,34,38,45,53,58,74,null],leaders=["Cheren","Roxie","Burgh","Elesa","Clay","Skyla","Drayden","Marlon","Iris"];
const normalize=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().replace(/\s+/g," ").toLowerCase();

const newBook=(name,seedText)=>({id:seed(),name,seed:seedText,badges:0,strict:settings().nuzlocke,dupes:true,entries:[]});
const model={books:[],current:""};
function validText(s,max){return typeof s==="string" && s.trim().length>0 && s.length<=max;}
function validateBook(b){
  insist(b&&validText(b.name,80)&&validText(b.seed,100)&&Number.isInteger(b.badges)&&b.badges>=0&&b.badges<=9&&typeof b.dupes==="boolean"&&Array.isArray(b.entries)&&b.entries.length<=2500,"Cuaderno no válido.");
  const zones=new Set();
  for(const e of b.entries){
    insist(e&&validText(e.zone,80)&&validText(e.species,80)&&typeof e.nick==="string"&&e.nick.length<=80&&["Vivo","Debilitado","Perdido"].includes(e.fate),"Entrada no válida.");
    if(e.shiny!==undefined)insist(typeof e.shiny==="boolean","Marca shiny no válida.");
    if(e.shiny)continue;
    const k=normalize(e.zone);insist(!zones.has(k),"El cuaderno contiene dos encuentros en la misma zona.");zones.add(k);
  }
}
const speciesFamilies=new Map();
for(const [packed,entry] of Object.entries(DEX)){
  let species=Number(packed)&2047,member=FAMILY_NEXT[species],root=species;
  while(member && member!==species){root=Math.min(root,member);member=FAMILY_NEXT[member];}
  speciesFamilies.set(normalize(entry[0]),root);
}
function familyOf(name){return speciesFamilies.get(normalize(name))??normalize(name);}
function current(){return model.books.find(b=>b.id===model.current);}
function saveBook(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(model));}
  catch{status("bookNotice","El almacenamiento local no está disponible. Exporta el cuaderno para conservarlo.",true);}
}
function draw(){
  const b=current();$("runs").replaceChildren(...model.books.map(x=>new Option(x.name,x.id)));$("runs").value=b.id;
  $("bookSeed").textContent=outputText("Semilla del cuaderno: ")+b.seed;$("dupes").disabled=b.strict===true;$("dupes").checked=b.strict===true || b.dupes;$("skipDuplicate").disabled=!$("dupes").checked;$("badges").value=b.badges;
  $("cap").textContent=b.badges===9?outputText("Liga superada · Sin tope de nivel."):outputText("Tope actual: nivel ")+caps[b.badges]+ui(" until you beat "," hasta vencer a ")+leaders[b.badges]+".";
  $("starter").textContent=["Primera Poké Ball","Segunda Poké Ball","Tercera Poké Ball"].map(outputText)[generator(b.seed,"inicial")(3)];
  const n=f=>b.entries.filter(e=>e.fate===f).length;
  $("recordCount").textContent=b.entries.length+ui(" areas · "," zonas · ")+n("Vivo")+ui(" active · "," vivos · ")+n("Debilitado")+ui(" retired · "," debilitados · ")+n("Perdido")+ui(" lost"," perdidos");
  const list=$("records");list.replaceChildren();
  for(const [i,e] of b.entries.entries()){
    const row=document.createElement("div");row.className="entry";
    const loc=document.createElement("strong"),pk=document.createElement("div"),state=document.createElement("small"),acts=document.createElement("div");acts.className="line";
    loc.textContent=e.zone;pk.textContent=e.species+(e.nick?" · "+e.nick:"");state.textContent=outputText(e.fate)+(e.shiny?" · Shiny":"");pk.append(state);
    if(e.fate==="Vivo"){
      const faint=document.createElement("button");faint.textContent=outputText("Marcar baja");faint.onclick=()=>{
        if(confirm("¿Registrar la baja de "+(e.nick||e.species)+"?")){e.fate="Debilitado";saveBook();draw();}
      };acts.append(faint);
    }
    const del=document.createElement("button");del.textContent=outputText("Corregir entrada");del.onclick=()=>{
      if(confirm("¿Retirar esta entrada del cuaderno para corregirla?")){
        b.entries.splice(i,1);saveBook();draw();$("zone").value=e.zone;$("species").value=e.species;$("nick").value=e.nick;$("bookShiny").checked=Boolean(e.shiny);$("fate").value=e.fate==="Perdido"?"Perdido":"Vivo";$("zone").focus();
      }
    };acts.append(del);row.append(loc,pk,acts);list.append(row);
  }
}
function openBook(){
  if(!model.books.length){
    try{
      const stored=localStorage.getItem(SAVE_KEY);
      if(stored){
        const obj=JSON.parse(stored);insist(Array.isArray(obj.books)&&obj.books.length,"Sin cuadernos válidos.");
        for(const b of obj.books){validateBook(b);insist(validText(b.id,100),"Identificador de cuaderno no válido.");}
        model.books=obj.books;model.current=obj.books.some(b=>b.id===obj.current)?obj.current:obj.books[0].id;
      }
    }catch{status("bookNotice","No se ha podido recuperar el guardado del navegador. Puedes importar una copia JSON.",true);}
    if(!model.books.length){
      const b=newBook("Partida 1",settings().seed||seed());model.books.push(b);model.current=b.id;saveBook();
    }
  }
  draw();
}
function tab(book){
  $("book").hidden=!book;$("game").hidden=book;$("tabBook").setAttribute("aria-pressed",String(book));$("tabGame").setAttribute("aria-pressed",String(!book));
  if(book)openBook();
}
$("tabBook").onclick=()=>tab(true);$("tabGame").onclick=()=>tab(false);
$("badges").replaceChildren(...caps.map((_,i)=>new Option(i===9?"Liga superada":i===0?"Sin medallas":i+" medalla"+(i===1?"":"s"),i)));
const names=Array.from(new Set(Object.values(DEX).map(m=>m[0]))).sort();
$("speciesList").replaceChildren(...names.map(name=>new Option(name,name)));
$("badges").onchange=()=>{current().badges=Number($("badges").value);saveBook();draw();};
$("dupes").onchange=()=>{current().dupes=$("dupes").checked;saveBook();draw();};
$("runs").onchange=()=>{model.current=$("runs").value;saveBook();draw();};
$("newRun").onclick=()=>{
  const s=settings().seed||seed(),name=prompt("Nombre del nuevo cuaderno (semilla "+s+")","Partida "+(model.books.length+1));
  if(!name?.trim())return;
  const b=newBook(name.trim().slice(0,80),s);model.books.push(b);model.current=b.id;saveBook();draw();
};
$("entryForm").onsubmit=ev=>{
  ev.preventDefault();const b=current(),zone=$("zone").value.trim(),species=$("species").value.trim(),nick=$("nick").value.trim(),fate=$("fate").value;
  if(!zone||!species){status("bookNotice","Escribe la zona y la especie.",true);return;}
  const shiny=$("bookShiny").checked;
  if(fate==="Duplicado"){
    if(shiny || !($("dupes").checked)){status("bookNotice","Para pasar un duplicado, elige un encuentro normal con la regla de familias activa.",true);return;}
    const known=b.entries.some(e=>e.fate!=="Perdido" && familyOf(e.species)===familyOf(species));
    status("bookNotice",known?"Puedes seguir buscando. Ya tienes registrada esa familia y este encuentro no gasta la ruta.":"Encuentro omitido. Si ya capturaste esa familia en el juego, puedes seguir buscando.");
    $("entryForm").reset();return;
  }
  if(!shiny && b.entries.some(e=>!e.shiny && normalize(e.zone)===normalize(zone))){status("bookNotice","Ya gastaste el encuentro normal de esta zona. Aún puedes registrar un shiny.",true);return;}
  b.entries.push({zone,species,nick,fate,shiny});status("bookNotice","Encuentro registrado.");saveBook();draw();$("entryForm").reset();
};
$("exportBook").onclick=()=>{const b=current();jsonDownload("BB2-cuaderno-"+safeName(b.name)+".json",{format:"bb2-book",version:1,book:b});};
listenFile("bookFile","importBook",async f=>{
  const d=await getJSON(f);insist(d.format==="bb2-book" && d.version===1,"Selecciona un cuaderno exportado por esta herramienta.");validateBook(d.book);
  const b=d.book;b.id=seed();model.books.push(b);model.current=b.id;status("bookNotice","Cuaderno importado como partida independiente.");saveBook();draw();
},"bookNotice");
