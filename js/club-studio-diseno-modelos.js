/* Diseño 3D editable en Studio: piezas propias y formato de intercambio del Club. */
(function(){
'use strict';
if(window.StudioDisenoModelos)return;
const ID='diseno-3d',FILE='modelo-3d.json',PALETTE=['#2783de','#46a171','#e7a33e','#e56458','#9b70d2','#f4d95c'];
const names=['Azul','Verde','Ocre','Coral','Violeta','Amarillo'];
const catalog=[
 {id:'casa',title:'Casa',icon:'⌂',text:'Paredes, ventanas y techo escalonado.'},
 {id:'edificio',title:'Edificio',icon:'▥',text:'Una torre con pisos, ventanales y terraza.'},
 {id:'urbano',title:'Personaje urbano',icon:'♟',text:'Ropa, cara y gorra para una escena de ciudad.'},
 {id:'guardian',title:'Guardián',icon:'◈',text:'Un personaje de fantasía con armadura.'},
 {id:'vacio',title:'Desde cero',icon:'＋',text:'Cuatro capas vacías para tu propia idea.'}
];
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=(x,y,z)=>x+':'+y+':'+z;
function model(raw){
 if(!raw||typeof raw.titulo!=='string'||raw.titulo.length>80||!Array.isArray(raw.bloques)||raw.bloques.length>256)throw Error('El diseño no tiene el formato del Club.');
 const used=new Set(),bloques=raw.bloques.map(b=>{
  if(!b||![b.x,b.y,b.z].every(Number.isInteger)||b.x<0||b.x>=8||b.y<0||b.y>=8||b.z<0||b.z>=4||!PALETTE.includes(b.color))throw Error('El diseño tiene un bloque fuera de la cuadrícula o de la paleta.');
  const k=key(b.x,b.y,b.z);if(used.has(k))throw Error('Hay dos bloques en la misma casilla.');used.add(k);
  return {x:b.x,y:b.y,z:b.z,color:b.color};
 });
 return {titulo:raw.titulo.trim()||'Mi diseño 3D',bloques:bloques.sort((a,b)=>a.z-b.z||a.y-b.y||a.x-b.x)};
}
function template(id){
 const item=catalog.find(k=>k.id===id);if(!item)throw Error('Plantilla no disponible.');
 const cells=new Map();
 const at=(x,y,z,i)=>cells.set(key(x,y,z),{x,y,z,color:PALETTE[i]});
 const shape=(x1,x2,y1,y2,z,i,edge=false)=>{for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)if(!edge||x===x1||x===x2||y===y1||y===y2)at(x,y,z,i);};
 if(id==='casa'){
  shape(1,6,2,6,0,2);
  shape(1,6,2,6,1,2,true);for(const x of [2,5])at(x,6,1,0);
  at(3,6,1,4);at(4,6,1,4);
  shape(1,6,1,6,2,3);shape(2,5,2,5,3,3);at(5,3,3,2);
  for(let x=2;x<=5;x++)at(x,7,0,1);
 }else if(id==='edificio'){
  shape(1,6,1,6,0,2);shape(2,5,2,5,1,0);shape(2,5,2,5,2,0);shape(2,5,2,5,3,0);
  for(let z=1;z<=3;z++){for(const [x,y] of [[2,2],[5,2],[2,5],[5,5]])at(x,y,z,4);for(const x of [3,4])at(x,5,z,5);}
  at(3,3,3,1);at(4,3,3,1);at(3,4,3,2);at(4,4,3,2);
 }else if(id==='urbano'||id==='guardian'){
  const guard=id==='guardian';
  for(const [x,y] of [[3,4],[5,4],[3,5],[5,5]])at(x,y,0,guard?4:0);
  shape(2,6,4,4,1,guard?4:3);shape(3,5,3,4,1,guard?4:3);
  at(4,4,1,5);
  shape(3,5,3,4,2,2);at(3,4,2,guard?0:2);at(5,4,2,guard?0:2);
  shape(3,5,3,4,3,guard?4:0);at(4,5,3,guard?5:0);at(3,5,3,guard?4:0);
  if(guard){at(2,5,1,4);at(1,5,1,0);at(1,5,2,5);}
 }
 return model({titulo:id==='vacio'?'Mi diseño 3D':item.title,bloques:[...cells.values()]});
}
function svg(data,angle=0){
 const light=(color,m)=>'#'+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*m).toString(16).padStart(2,'0')).join('');
 const p=(x,y,z)=>[240+(x-y)*23,109+(x+y)*10.5-z*23].join(',');
 const poly=(points,fill)=>'<polygon points="'+points.join(' ')+'" fill="'+fill+'" stroke="#192c41" stroke-opacity=".25" stroke-width=".6"/>';
 let out='<svg viewBox="0 0 480 290" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+escape('Vista giratoria: '+data.titulo)+'"><defs><linearGradient id="kd-bg" x2="0" y2="1"><stop stop-color="#1c3851"/><stop offset="1" stop-color="#101b2d"/></linearGradient></defs><rect width="480" height="290" rx="16" fill="url(#kd-bg)"/>';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++)out+=poly([p(x,y,0),p(x+1,y,0),p(x+1,y+1,0),p(x,y+1,0)],(x+y)%2?'#435d73':'#4d6880');
 const cells=data.bloques.map(b=>{
  let {x,y}=b;for(let i=0;i<angle;i++)[x,y]=[7-y,x];return {...b,x,y};
 }).sort((a,b)=>(a.x+a.y+a.z)-(b.x+b.y+b.z)||a.z-b.z||a.x-b.x);
 for(const {x,y,z,color} of cells){
  out+=poly([p(x,y+1,z+1),p(x+1,y+1,z+1),p(x+1,y+1,z),p(x,y+1,z)],light(color,.78));
  out+=poly([p(x+1,y,z+1),p(x+1,y+1,z+1),p(x+1,y+1,z),p(x+1,y,z)],light(color,.58));
  out+=poly([p(x,y,z+1),p(x+1,y,z+1),p(x+1,y+1,z+1),p(x,y+1,z+1)],color);
 }
 return out+'</svg>';
}
function html(data){
 return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(data.titulo)+'</title><style>body{margin:0;background:#111e30;color:#eef7ff;font:16px system-ui;padding:14px}main{max-width:810px;margin:auto}p{color:#bed2e5}svg{display:block;width:100%;height:auto}h1{font-size:clamp(21px,4vw,42px);margin:.3em 0}small{letter-spacing:.1em;color:#97d6f1}</style><main><small>KRUEKA · DISEÑO 3D</small><h1>'+escape(data.titulo)+'</h1><p>'+data.bloques.length+' bloques editables · 8 × 8 × 4</p>'+svg(data)+'</main></html>';
}
function filesFor(raw){
 const data=model(raw);
 return {'index.html':html(data),[FILE]:JSON.stringify(data,null,2),'tipo-club.txt':'dibujos','LEEME.md':'# Diseño 3D\nEditá colores y capas en Mi creación. Descargá Diseño JSON para importar el modelo como pieza en Mundo 3D.'};
}
function isDesign(s){return [ID,'dibujos'].includes(s?.files?.['tipo-club.txt'])&&typeof s.files[FILE]==='string';}
function read(s){return model(JSON.parse(s.files[FILE]));}
function json(data){return JSON.stringify(model(data),null,2);}
const identity=(s)=>({student:s.sid(),device:s.did(),project:s.projectId,access:window.KruekaStudioAccess?.session?.token||null});
const same=(s,o,project=true)=>s.cloudReady&&s.sid()===o.student&&s.did()===o.device&&(!project||s.projectId===o.project)&&(window.KruekaStudioAccess?.session?.token||null)===o.access;
async function sendToNewWorld(s,o,data,dialog){
 const tool=window.Krueka3DToolbox;
 if(!tool?.captureDesign3DTarget||!tool?.openDesign3D||!tool?.initialWorld)throw Error('Usá Descargar diseño JSON y luego Importar diseño 3D en el Mundo 3D.');
 if(!same(s,o)||!dialog.isConnected||s.busy||!isDesign(s))throw Error('El diseño o la sesión ya no está abierta.');
 if(!data.bloques.length)throw Error('Agregá al menos un bloque antes de llevar el diseño al juego.');
 const newFiles=tool.initialWorld(),gameConfig=newFiles['game-config.js'];
 await s.startProject(newFiles,'Mundo de '+data.titulo.slice(0,69));
 if(!same(s,o,false))return;
 if(s.projectId===o.project||s.files['game-config.js']!==gameConfig)throw Error('No se pudo abrir un mundo nuevo. Tu diseño no se modificó.');
 s.showTab('create');
 const destination=tool.captureDesign3DTarget(s);
 if(!destination||!tool.openDesign3D(s,data,destination))throw Error('El mundo se creó. Usá Importar diseño 3D para ubicar tu modelo guardado.');
}
function choose(studio){
 if(studio.busy||!studio.cloudReady)return;
 const modal=studio.dialog('Diseño 3D','<p>Elegí un molde. Cada opción crea un diseño separado y lo podés modificar sin cambiar el molde original.</p><div class="ks-kit-grid">'+catalog.map(k=>'<button type="button" class="ks-kit" data-design-template="'+k.id+'"><span aria-hidden="true">'+k.icon+'</span><b>'+k.title+'</b><small>'+k.text+'</small></button>').join('')+'</div>');
 modal.querySelectorAll('[data-design-template]').forEach(button=>button.onclick=()=>start(studio,button.dataset.designTemplate));
 return modal;
}
async function start(studio,which='vacio'){
 if(studio.busy||!studio.cloudReady)return;
 const before=identity(studio),data=template(which);
 await studio.startProject(filesFor(data),data.titulo);
 if(same(studio,before,false)&&studio.projectId!==before.project&&isDesign(studio))studio.showTab('create');
}
function render(s,el){
 let data;
 try{data=read(s);}catch(e){el.replaceChildren();const p=document.createElement('p');p.textContent=e.message;el.append(p);return;}
 const owner=identity(s);let layer=0,angle=0,color=0,erase=false,mirror=false,previewPending=null;
 el.innerHTML=`<section id="kd-editor" class="ks-settings">
 <style>#kd-editor .kd-row{display:flex;flex-wrap:wrap;gap:.38rem;align-items:center;margin:.4rem 0}#kd-editor .kd-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;max-width:430px}#kd-editor .kd-grid button{width:100%;padding:0;min-width:0;aspect-ratio:1;min-height:26px;border:1px solid #7891a8;border-radius:6px;background:var(--kd-cell,#29435d);color:white}#kd-editor .kd-grid button:focus-visible{outline:3px solid #f9d45d;outline-offset:1px;position:relative;z-index:1}#kd-editor .kd-grid button[data-below=true]:empty::after{content:'·';font-size:1.2rem;color:#b2d0e8}#kd-editor .kd-grid button[data-filled=true]{border-color:#e7f1fa}#kd-editor .kd-swatches button{border:2px solid #7891a8;padding:0;width:30px;height:30px;border-radius:8px;color:#081627;background:var(--kd-chip);font-weight:bold}#kd-editor [aria-pressed=true]{outline:2px solid #f4ce64;outline-offset:1px}#kd-editor .kd-preview svg{width:100%;max-height:250px;display:block;margin:.35rem auto}#kd-editor #kd-status{min-height:1.4em}</style>
 <div class="ks-section-label">DISEÑO 3D · MOLDES EDITABLES</div><h2>Modelá por capas</h2>
 <p>Elegí altura, color y casilla. Girá tu diseño antes de llevarlo al juego.</p>
 <label>Nombre del modelo<input id="kd-title" maxlength="80" required></label>
 <div class="kd-row" role="group" aria-label="Altura de los bloques"><b>Capa</b>${[0,1,2,3].map(i=>'<button type="button" class="ks-btn" data-kd-layer="'+i+'" aria-label="Capa '+(i+1)+'">'+(i+1)+'</button>').join('')}<button type="button" class="ks-btn" id="kd-copy-layer" title="Copia los bloques sin reemplazar los de arriba">Copiar capa arriba</button></div>
 <div class="kd-row kd-swatches" role="group" aria-label="Color de los bloques">${PALETTE.map((c,i)=>'<button type="button" data-kd-color="'+i+'" style="--kd-chip:'+c+'" aria-label="'+names[i]+'"></button>').join('')}</div>
 <div class="kd-row" role="group" aria-label="Edición"><button type="button" class="ks-btn" id="kd-paint">Pintar</button><button type="button" class="ks-btn" id="kd-erase">Borrar</button><button type="button" class="ks-btn" id="kd-mirror" title="Repetí cada cambio del otro lado de X">Simetría X</button></div>
 <div id="kd-grid" class="kd-grid" role="group" aria-label="Cuadrícula de 8 por 8. Usá flechas para recorrer y Enter para editar."></div>
 <div class="kd-row"><strong>Vista previa</strong><button type="button" class="ks-btn" id="kd-turn">↻ Girar vista</button><span id="kd-counter"></span></div><div class="kd-preview" id="kd-preview"></div>
 <div class="kd-row"><button type="button" class="ks-btn primary" id="kd-save">Guardar diseño</button><button type="button" class="ks-btn" id="kd-download">Descargar diseño JSON</button><button type="button" class="ks-btn" id="kd-use">Usar en un videojuego</button></div>
 <p>En Diseño 3D editás bloque por bloque. En el juego movés, escalás y girás el modelo como una sola pieza.</p>
 <p id="kd-status" role="status"></p></section>`;
 const root=el.querySelector('#kd-editor'),get=selector=>root.querySelector(selector),grid=get('#kd-grid'),title=get('#kd-title'),status=get('#kd-status');
 const active=()=>root.isConnected&&same(s,owner)&&!s.busy&&isDesign(s);
 title.value=data.titulo;
 const cells=Array.from({length:64},(_,i)=>{const b=document.createElement('button');b.type='button';b.dataset.kdCell=String(i);b.tabIndex=i===0?0:-1;grid.append(b);return b;});
 function focus(index){for(const [i,b] of cells.entries())b.tabIndex=i===index?0:-1;}
 function paint(){
  const positions=new Map(data.bloques.map(b=>[key(b.x,b.y,b.z),b]));
  for(const [i,cell] of cells.entries()){
   const x=i%8,y=Math.floor(i/8),b=positions.get(key(x,y,layer)),below=layer>0&&positions.has(key(x,y,layer-1));
   cell.dataset.filled=String(!!b);cell.dataset.below=String(!!below);
   cell.style.setProperty('--kd-cell',b?.color||'#29435d');
   cell.setAttribute('aria-label','Columna '+(x+1)+', fila '+(y+1)+(b?' · '+names[PALETTE.indexOf(b.color)]:' · Vacía'));
  }
  root.querySelectorAll('[data-kd-layer]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.kdLayer)===layer)));
  root.querySelectorAll('[data-kd-color]').forEach(b=>{const on=Number(b.dataset.kdColor)===color&&!erase;b.setAttribute('aria-pressed',String(on));b.textContent=on?'✓':'';});
  get('#kd-erase').setAttribute('aria-pressed',String(erase));get('#kd-paint').setAttribute('aria-pressed',String(!erase));
  get('#kd-mirror').setAttribute('aria-pressed',String(mirror));
  get('#kd-preview').innerHTML=svg(data,angle);
  get('#kd-counter').textContent=data.bloques.length+' bloques · vista '+(angle+1)+'/4';
  const copy=get('#kd-copy-layer'),canCopy=layer<3&&data.bloques.some(b=>b.z===layer);
  copy.dataset.limitReached=String(!canCopy);copy.disabled=!active()||!canCopy;
  for(const sel of ['#kd-use','#kd-download']){const button=get(sel);button.dataset.limitReached=String(!data.bloques.length);button.disabled=!active()||!data.bloques.length;}
 }
 function commit(next){
  if(!active())return false;
  try{
   const clean=model(next),updated=filesFor(clean);
   if(updated[FILE]===s.files[FILE])return true;
   const approved=s.validFiles({...s.files,...updated});
   s.checkpoint();s.files=approved;s.title=clean.titulo;data=clean;
   const heading=document.getElementById('ks-title');if(heading)heading.value=s.title;
   s.changed();clearTimeout(previewPending);
   previewPending=setTimeout(()=>{if(active()&&s.preview==='index.html')s.renderPreview();},240);
   return true;
  }catch(e){status.textContent=e.message;return false;}
 }
 function updateName(){
  if(!title.value.trim()){title.value=data.titulo;return;}
  if(commit({...data,titulo:title.value}))title.value=data.titulo;
 }
 title.onchange=()=>{updateName();paint();};
 root.querySelectorAll('[data-kd-layer]').forEach(b=>b.onclick=()=>{if(active()){layer=Number(b.dataset.kdLayer);paint();}});
 root.querySelectorAll('[data-kd-color]').forEach(b=>b.onclick=()=>{if(active()){color=Number(b.dataset.kdColor);erase=false;paint();}});
 get('#kd-paint').onclick=()=>{if(active()){erase=false;paint();}};
 get('#kd-erase').onclick=()=>{if(active()){erase=true;paint();}};
 get('#kd-mirror').onclick=()=>{if(active()){mirror=!mirror;paint();}};
 get('#kd-copy-layer').onclick=()=>{
  if(!active()||layer>=3)return;
  const to=layer+1,upper=new Set(data.bloques.filter(b=>b.z===to).map(b=>key(b.x,b.y,to)));
  const source=data.bloques.filter(b=>b.z===layer),added=source.filter(b=>!upper.has(key(b.x,b.y,to))).map(b=>({...b,z:to}));
  if(!added.length){status.textContent='Las casillas de destino ya están ocupadas. No se cambió nada.';return;}
  if(commit({...data,bloques:[...data.bloques,...added]})){
   layer=to;paint();status.textContent=added.length+' bloques copiados sin reemplazar los que estaban arriba.';
  }
 };
 get('#kd-turn').onclick=()=>{if(active()){angle=(angle+1)%4;paint();}};
 grid.onclick=e=>{
  const b=e.target.closest('[data-kd-cell]');if(!active()||!b)return;
  const i=Number(b.dataset.kdCell),x=i%8,y=Math.floor(i/8);
  const columns=new Set(mirror?[x,7-x]:[x]);
  const bloques=data.bloques.filter(p=>!columns.has(p.x)||p.y!==y||p.z!==layer);
  if(!erase)for(const col of columns)bloques.push({x:col,y,z:layer,color:PALETTE[color]});
  focus(i);if(commit({...data,bloques})){status.textContent='';paint();}
 };
 grid.onkeydown=e=>{
  const b=e.target.closest('[data-kd-cell]');if(!active()||!b)return;
  const i=Number(b.dataset.kdCell),d={ArrowLeft:i%8?-1:0,ArrowRight:i%8<7?1:0,ArrowUp:i>=8?-8:0,ArrowDown:i<56?8:0}[e.key];
  if(d===undefined)return;e.preventDefault();focus(i+d);cells[i+d].focus();
 };
 get('#kd-save').onclick=async()=>{
  if(!active())return;updateName();const ok=await s.save();if(active())status.textContent=ok?'Diseño guardado en Krueka.':'No se pudo guardar. Descargá una copia antes de salir.';
 };
 get('#kd-download').onclick=()=>{
  if(active()&&data.bloques.length){updateName();s.downloadBlob(json(data),'diseno-3d-krueka.json','application/json');}
 };
 get('#kd-use').onclick=()=>{
  if(!active()||!data.bloques.length)return;
  updateName();const snapshot=model(data),tools=window.Krueka3DToolbox;
  if(!tools?.captureDesign3DTarget||!tools?.openDesign3D){status.textContent='Descargá el JSON y usá Importar diseño 3D en tu juego.';return;}
  const modal=s.dialog('Usar en un videojuego','<p>Se abrirá un mundo nuevo. Krueka conserva este diseño en Mis proyectos; colocar el modelo no cambia el original.</p><button type="button" class="ks-btn primary" id="kd-new-game">Abrir un mundo nuevo</button><p id="kd-game-status" role="status"></p>');
  const go=modal.querySelector('#kd-new-game'),note=modal.querySelector('#kd-game-status');
  go.onclick=async()=>{go.disabled=true;try{await sendToNewWorld(s,owner,snapshot,modal);}catch(e){if(modal.isConnected){note.textContent=e.message;go.disabled=false;}else{const box=document.getElementById('k3d-scene-feedback');if(box)box.textContent=e.message;}}};
 };
 paint();
}
window.StudioDisenoModelos={ID,model,template,svg,filesFor,isDesign,choose,start,render};
})();
