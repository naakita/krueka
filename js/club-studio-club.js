/* Club Krueka: categorías creativas y galería privada de proyectos aprobados.
 * Reutiliza las sesiones del Club, StudioIA y las RPC de revisión. */
(function(){
'use strict';
if(window.ClubKrueka||!window.StudioIA||!window.StudioKits||!window.StudioCreative)return;
const categories=[
 {id:'juegos',icon:'🎮',name:'Videojuegos',desc:'Creá niveles, personajes y desafíos.',kit:'arcade-web',kits:['arcade-web','arcade-python','stars','race','platform','odyssey3d']},
 {id:'paginas',icon:'🌐',name:'Páginas web',desc:'Creá una página con bloques o código.',kit:'pagina-web'},
 {id:'aplicaciones',icon:'📱',name:'Aplicaciones web',desc:'Creá una aplicación interactiva con bloques y código.',kit:'aplicacion-web'},
 {id:'blogs',icon:'📰',name:'Blogs',desc:'Publicá ideas, novedades y artículos.'},
 {id:'historietas',icon:'💬',name:'Historietas',desc:'Diseñá viñetas y diálogos.'},
 {id:'cuentos',icon:'📖',name:'Cuentos',desc:'Inventá historias y aventuras.'},
 {id:'libros',icon:'📚',name:'Libros',desc:'Escribí tu libro de corrido, agregá imágenes y pasá sus páginas.'},
 {id:'dramas',icon:'🎭',name:'Dramas',desc:'Escribí escenas y personajes.'},
 {id:'animes',icon:'✨',name:'Anime original',desc:'Creá escenas animadas propias.'},
 {id:'flyers',icon:'📣',name:'Flyers y afiches',desc:'Diseñá publicidad y carteles.'},
 {id:'dibujos',icon:'🎨',name:'Dibujos',desc:'Componé ilustraciones digitales.'},
 {id:'diseno-3d',icon:'⬡',name:'Diseño 3D',desc:'Modelá edificios y personajes por capas. Guardá el diseño y usalo en videojuegos.'},
 {id:'animaciones',icon:'🎞️',name:'Animaciones',desc:'Dale movimiento a tus personajes.',kit:'animation'},
 {id:'videos',icon:'🎬',name:'Videos',desc:'Editá escenas y exportá tu trabajo.',kit:'video-edit'}
];
const texts={
 blogs:['Primera publicación','Mi idea favorita','Una noticia del club'],
 historietas:['¡Comienza la aventura!','Un desafío inesperado','La gran solución'],
 cuentos:['Había una vez...','Algo sorprendente ocurrió','Un final inolvidable'],
 libros:[''],
 dramas:['Escena 1: El encuentro','Escena 2: El conflicto','Escena 3: La solución'],
 animes:['Episodio 1: El poder despierta','Episodio 2: El reto','Episodio 3: Nuestra victoria'],
 flyers:['¿Qué ofrecemos?','¿Por qué participar?','¡Te esperamos!'],
 dibujos:['Mi personaje','Mis colores','Mi inspiración']
};
function safe(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function defaultData(id){
 const cat=categories.find(c=>c.id===id)||categories[0];
 return {kind:id,title:({blogs:'Mi blog',historietas:'Mi historieta',cuentos:'Mi cuento',libros:'Mi primer libro',dramas:'Mi obra de teatro',animes:'Mi anime',flyers:'Mi afiche',dibujos:'Mi ilustración'})[id]||cat.name,subtitle:'Una creación original del Club Krueka',art:id==='libros'?'📚':id==='animes'?'⚡':id==='dibujos'?'🦊':id==='dramas'?'🎭':id==='cuentos'?'🏰':id==='flyers'?'🌟':id==='historietas'?'🐱':'💡',color:'#237fc3',panels:id==='libros'?[{title:'',text:''}]:(texts[id]||[]).map((t,i)=>({title:t,text:['Presento mi idea y lo que quiero contar.','Aquí sucede algo interesante. ¿Qué pasará después?','Este es el resultado de mi creación.'][i]}))};
}
function color(value){return /^#[0-9a-f]{6}$/i.test(value||'')?value:'#237fc3';}
function isLongWork(kind){return kind==='cuentos'||kind==='dramas'||kind==='libros';}
function canArrange(kind){return ['cuentos','dramas','animes','historietas','blogs'].includes(kind);}
const partNames={cuentos:'Capítulo',dramas:'Acto',animes:'Escena',historietas:'Viñeta',blogs:'Artículo'};
function normalized(raw){
 const d=raw&&typeof raw==='object'?raw:{};
 const category=categories.find(x=>x.id===d.kind&&Object.hasOwn(texts,x.id))?.id||'cuentos';
 const base=defaultData(category),longWork=isLongWork(category);
 const panels=canArrange(category)&&Array.isArray(d.panels)&&d.panels.length?d.panels:base.panels;
 const baseData={kind:category,title:String(d.title||base.title).slice(0,80),subtitle:String(d.subtitle||base.subtitle).slice(0,140),
  color:color(d.color),art:String(d.art||base.art).slice(0,8),
  panels:panels.map((p,i)=>{
   const input=canArrange(category)?p:d.panels?.[i];
   const text=String(input?.text??p.text??'');
   return {title:String(input?.title??p.title??'').slice(0,95),text:longWork?text:text.slice(0,1200)};
  }),
  tools:d.tools};
 return window.ClubTalleres?ClubTalleres.normalize(baseData):baseData;
}
function build(d){
 d=normalized(d);
 const art=safe(d.art),cat=d.kind;
 const article=d.panels.map((p,i)=>{
  const title=safe(p.title),body=safe(p.text).replace(/\n/g,'<br>');
  return '<article class="panel"><div class="panel-top"><span class="number">0'+(i+1)+'</span><span class="mini-art" aria-hidden="true">'+art+'</span></div><h2>'+title+'</h2><p>'+body+'</p></article>';
 }).join('');
 const note=cat==='animes'?'Escenas originales con movimiento.':cat==='dibujos'?'Arte digital con figuras y colores.':'Una obra original hecha en Krueka.';
 const cls=cat==='historietas'||cat==='dibujos'?'grid-panels':'cards';
 const draw=cat==='dibujos'?'<svg class="artwork" viewBox="0 0 600 250" role="img" aria-label="Ilustración geométrica"><circle cx="300" cy="130" r="100" fill="var(--accent)" opacity=".28"/><path d="M95 206 Q195 25 295 208 Q380 45 500 206" fill="none" stroke="var(--accent)" stroke-width="15" stroke-linecap="round"/><circle cx="190" cy="100" r="35" fill="#ffd36a"/><circle cx="427" cy="105" r="30" fill="#92e4ff"/><text x="300" y="165" text-anchor="middle" font-size="88">'+art+'</text></svg>':'';
 const poster=cat==='flyers'?' poster':'';
 const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe(d.title)+'</title><link rel="stylesheet" href="style.css"></head><body class="'+cat+poster+'"><main><header><small>CLUB KRUEKA · '+safe(cat.toUpperCase())+'</small><h1>'+safe(d.title)+'</h1><p class="sub">'+safe(d.subtitle)+'</p></header><div class="hero" aria-hidden="true">'+art+'</div>'+draw+'<section class="'+cls+'">'+article+'</section><footer>'+safe(note)+' · Creá algo nuevo cada semana.</footer></main><script src="script.js"></script></body></html>';
 const css=':root{--accent:'+d.color+'}*{box-sizing:border-box}body{margin:0;background:#f0f5ff;color:#16324f;font:16px/1.5 system-ui,Arial}main{max-width:940px;margin:0 auto;padding:26px 20px}header{text-align:center;padding:28px 12px}header small{color:var(--accent);font-size:12px;letter-spacing:2px;font-weight:900}h1{font-size:clamp(30px,5vw,55px);margin:10px 0}p.sub{color:#496787;margin:4px 0 12px}.hero{background:linear-gradient(125deg,var(--accent),#142c56);border-radius:24px;text-align:center;padding:14px;font-size:75px;box-shadow:0 12px 35px #102f6030}.cards,.grid-panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:16px;margin:25px 0}.panel{padding:22px;background:#fff;border:1px solid #cadbf1;border-radius:16px;box-shadow:0 6px 16px #20365210;min-height:210px;overflow-wrap:anywhere}.panel-top{display:flex;justify-content:space-between;align-items:center;color:var(--accent);font-weight:800}.mini-art{font-size:36px}.panel h2{font-size:20px}.panel p{white-space:normal;color:#334e66}.historietas .panel{border:3px solid #162e49;border-radius:8px}.historietas h2{background:#f6df63;padding:8px}.animes .mini-art,.animes .hero{animation:bob 1.7s ease-in-out infinite alternate}.flyers .hero{padding:24px;font-size:110px}.flyers main{max-width:740px}.flyers .cards{grid-template-columns:1fr}.flyers .panel{min-height:auto;text-align:center}.artwork{display:block;width:100%;max-height:250px;margin:20px auto;border-radius:18px;background:#dbeaff}footer{text-align:center;margin:30px 0;color:#6b7f92;font-size:12px}@keyframes bob{to{transform:translateY(-9px)}}@media(max-width:600px){main{padding:10px}header{padding:14px}.hero{font-size:60px}.cards{grid-template-columns:1fr}}';
 const files={'index.html':html,'style.css':css,'script.js':'/* Creación del Club Krueka. Editá las escenas desde Mi obra. */','obra.json':JSON.stringify(d,null,2),'tipo-club.txt':cat,'LEEME.md':'# '+d.title+'\nCreá una obra propia, personalizá sus escenas y colores. Probá y enviá al profe para revisión. No uses nombres completos, fotos ni datos privados.'};
 return window.ClubTalleres?ClubTalleres.enhance(d,files):files;
}
const originalCreate=StudioKits.create.bind(StudioKits);
StudioKits.create=function(id){return texts[id]?build(defaultData(id)):originalCreate(id);};
for(const c of categories)if(texts[c.id])StudioKits.catalog.push({id:c.id,icon:c.icon,title:c.name,tag:'CREACIÓN ORIGINAL',description:c.desc,challenge:isLongWork(c.id)?'Escribí tu obra, agregá partes y probá la lectura.':'Escribí tres partes, cambiá el arte y probá el resultado.'});
const paths=StudioCreative.paths;
paths.length=0;
for(const c of categories)paths.push({id:c.id,icon:c.icon,title:c.name,tag:'ELEGÍ TU PRÓXIMA CREACIÓN',color:['blue','mint','violet','gold'][paths.length%4],text:c.desc,first:c.kit||c.id,kits:c.kits||[c.kit||c.id]});
const studio=StudioIA;
let panel=null,work=null,gallery=null,items=[],filter='todos',pending=null,lastId=null;
let galleryLoad=null,activeViewer=null;
const allowed=categories.map(c=>c.id);
function isCreative(s){return allowed.includes(s.files['tipo-club.txt'])&&!!s.files['obra.json'];}
function rpc(s,name,params){
 if(window.KruekaStudioAccess)return KruekaStudioAccess.rpc(name,params);
 return db.rpc(name,params).then(({data,error})=>{if(error)throw error;return data;});
}
function mount(s){
 const p=document.getElementById('krueka-studio');if(!p)return;
 if(p===panel&&gallery?.isConnected)return;
 panel=p;lastId=null;
 const title=p.querySelector('.ks-brand');if(title)title.textContent='✦ Club Krueka';
 const tabs=p.querySelector('.ks-tabs');
 const a=document.createElement('button');a.className='ks-btn';a.dataset.tab='club-work';a.textContent='✏ Mi obra';a.onclick=()=>s.showTab('club-work');tabs.appendChild(a);
 const b=document.createElement('button');b.className='ks-btn';b.dataset.tab='club-gallery';b.textContent='🌟 Galería del Club';b.onclick=()=>s.showTab('club-gallery');tabs.appendChild(b);
 const bar=p.querySelector('.ks-projectbar');
 const fileMenu=document.createElement('details');fileMenu.className='ck-file-menu';
 fileMenu.innerHTML='<summary>Archivos</summary><div></div>';
 bar.append(fileMenu);
 fileMenu.lastElementChild.append(p.querySelector('#ks-import'),p.querySelector('#ks-export'));
 fileMenu.addEventListener('click',e=>{if(e.target.closest('button'))fileMenu.open=false;});
 const resources=document.createElement('details');resources.className='ck-resources';
 resources.innerHTML='<summary>Más</summary><div></div>';
 tabs.append(resources);
 const extras=['learn','academy','club-gallery'];
 for(const tab of extras){
  const item=tabs.querySelector('[data-tab="'+tab+'"]');
  if(item)resources.lastElementChild.append(item);
 }
 resources.addEventListener('click',e=>{if(e.target.closest('button'))resources.open=false;});
 const projects=p.querySelector('#ks-projects');p.querySelector('.ks-top').insertBefore(projects,p.querySelector('.ks-spacer'));
 work=document.createElement('section');work.className='ks-tool ck-editor';work.id='ks-club-work';work.hidden=true;
 work.innerHTML=`<header class="ck-editor-head"><h2></h2><button type="button" class="ks-btn primary" id="ck-test">Ver mi obra →</button></header>
 <form id="ck-form"><label>Nombre de mi obra<input name="title" maxlength="80" required></label>
 <nav class="ck-sections" aria-label="Herramientas de mi obra"><button type="button" data-section="content">Contenido</button><button type="button" data-section="design">Diseño</button><button type="button" data-section="assets">Imágenes</button></nav>
 <div data-pane="content"><div id="ck-draw-first"></div><label id="ck-part-label">Parte que estoy editando<select id="ck-part"></select></label><div id="ck-format"></div><div id="ck-scenes"></div><button type="button" class="ks-btn" id="ck-add-part" hidden></button></div>
 <div data-pane="design" hidden><label>Descripción<input name="subtitle" maxlength="140"></label><div class="ck-row"><label>Color de la obra<input name="color" type="color"></label><label>Símbolo de portada<input name="art" maxlength="8"></label></div><div id="ck-specific-tools"></div></div>
 <div data-pane="assets" hidden></div><p id="ck-status" role="status"></p></form>`;
 work.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>showSection(b.dataset.section));
 work.querySelector('#ck-part').onchange=e=>selectPart(Number(e.target.value));
 p.querySelector('.ks-work').appendChild(work);
 const collect=()=>{
  const form=work.querySelector('#ck-form'),old=read(s);
  return {...old,title:form.elements.title.value,subtitle:form.elements.subtitle.value,
   color:form.elements.color.value,art:form.elements.art.value,
   panels:old.panels.map((_,i)=>({title:form.elements['panel-title-'+i].value,text:form.elements['panel-text-'+i].value}))};
 };
 work.querySelector('#ck-test').onclick=()=>{
  if(!updateCreative(s,collect()))return;
  clearTimeout(pending);
  s.preview='index.html';
  s.renderPreviewOptions();
  s.playCurrent();
 };

 work.querySelector('#ck-add-part').onclick=()=>{
  const d=collect();
  d.panels.push({title:'',text:''});
  if(updateCreative(s,d,true)){
   renderEditor(s);
   selectPart(d.panels.length-1);
   work.querySelector('#ck-scenes fieldset:last-child input').focus();
  }
 };
 work.querySelector('#ck-form').addEventListener('input',event=>{
  if(!isCreative(s)||!event.target.name)return;
  const match=event.target.name.match(/^panel-title-(\d+)$/);
  if(match){
   const index=Number(match[1]),part=partNames[read(s).kind]||'Parte';
   work.querySelector('#ck-part').options[index].text=part+' '+(index+1)+(event.target.value?' · '+event.target.value:'');
  }
  updateCreative(s,collect());
 });
 gallery=document.createElement('section');gallery.id='ks-club-gallery';gallery.className='ks-tool ck-gallery';gallery.hidden=true;
 gallery.innerHTML=`<div class="ck-gallery-heading"><div><h2>🌟 Galería del Club Krueka</h2><p>Descubrí proyectos aprobados. Jugá, leé y explorá obras originales.</p></div><button class="ks-btn" id="ck-reload">↻ Actualizar</button></div>
 <div class="ck-filters" id="ck-filters"></div>
 <div id="ck-gallery-status" class="ck-gallery-status" role="status">Abrí la galería para ver las publicaciones.</div>
 <section id="ck-viewer" class="ck-viewer" aria-labelledby="ck-viewer-title" hidden>
  <div class="ck-viewer-head"><h3 id="ck-viewer-title" tabindex="-1"></h3><button type="button" class="ks-btn" id="ck-close-viewer">Cerrar obra</button></div>
  <iframe id="ck-viewer-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="Juego aprobado del Club"></iframe>
  <form id="ck-feedback" aria-labelledby="ck-feedback-title" autocomplete="off">
   <h4 id="ck-feedback-title">Devolución para el profe</h4>
   <p id="ck-feedback-help">Probá el juego de otro compañero. Contá qué te quedó claro y dónde te costó avanzar. Si no te trabaste, podés decirlo. No incluyas nombres ni otros datos personales.</p>
   <div class="ck-feedback-fields">
    <label>¿Qué entendiste?<textarea name="understood" required maxlength="280" rows="3" aria-describedby="ck-feedback-help" spellcheck="false"></textarea></label>
    <label>¿Dónde te trabaste?<textarea name="stuck" required maxlength="280" rows="3" aria-describedby="ck-feedback-help" spellcheck="false"></textarea></label>
   </div>
   <p>Las respuestas no se publican ni se envían solas. Mostráselas al profe o copialas para entregárselas antes de cerrar.</p>
   <button type="submit" class="ks-btn primary">Copiar para el profe</button>
   <p id="ck-feedback-status" role="status" aria-live="polite"></p>
   <label id="ck-feedback-manual" hidden>Texto listo para copiar<textarea readonly rows="5" spellcheck="false"></textarea></label>
  </form>
 </section>
 <div id="ck-gallery-cards" class="ck-gallery-cards"></div>
 <p class="ck-safety">Las publicaciones se revisan antes de aparecer. No compartas información personal ni imágenes de otras personas.</p>`;
 p.querySelector('.ks-work').appendChild(gallery);
 gallery.querySelector('#ck-reload').onclick=()=>load(s);
 gallery.querySelector('#ck-close-viewer').onclick=()=>closeViewer(true);
 const feedback=gallery.querySelector('#ck-feedback');
 feedback.onsubmit=e=>{e.preventDefault();copyFeedback(s,feedback);};
 feedback.addEventListener('input',e=>{
  if(e.target.name!=='understood'&&e.target.name!=='stuck')return;
  feedback.querySelector('#ck-feedback-status').textContent='';
  const manual=feedback.querySelector('#ck-feedback-manual');manual.hidden=true;manual.querySelector('textarea').value='';
 });
 const chips=[{id:'todos',name:'Todos',icon:'🌟'},...categories.filter(c=>c.id!=='diseno-3d')];
 gallery.querySelector('#ck-filters').replaceChildren(...chips.map(c=>{
  const btn=document.createElement('button');btn.type='button';btn.textContent=c.icon+' '+c.name;btn.dataset.category=c.id;btn.onclick=()=>{closeViewer();filter=c.id;renderCards(s);};return btn;
 }));
}
function read(s){try{return normalized(JSON.parse(s.files['obra.json']||'{}'));}catch(_e){return normalized(defaultData('cuentos'));}}
function updateCreative(s,d,checkpoint=false){
 if(s.busy||!s.cloudReady||!isCreative(s))return false;
 try{
  const files={...s.files,...build(d)};
  s.validFiles(files);
  const title=String(d.title||'Mi creación').slice(0,80);
  if(title===s.title&&Object.keys(files).every(name=>files[name]===s.files[name]))return true;
  if(checkpoint)s.checkpoint();
  s.files=files;s.title=title;
  s.changed();work.querySelector('#ck-status').textContent='Cambios pendientes de guardar…';
  clearTimeout(pending);pending=setTimeout(()=>{if(work&&!work.hidden){s.preview='index.html';s.renderPreviewOptions();s.renderPreview();}},600);
  return true;
 }catch(e){work.querySelector('#ck-status').textContent='No se guardó esta edición. '+e.message;return false;}
}
function arrangePart(s,d,order,focusIndex){
 const priorImages=d.tools?.images||{};
 const perScene=d.tools?.perScene||[];
 const images=Object.fromEntries(order.map((index,i)=>[i,priorImages[index]||'']));
 images.cover=priorImages.cover||'';
 const updated={...d,panels:order.map(index=>d.panels[index]),tools:{...d.tools,images,perScene:order.map(index=>perScene[index])}};
 if(updateCreative(s,updated,true)){
  renderEditor(s);
  selectPart(focusIndex);
  work.querySelectorAll('.ck-scene')[focusIndex]?.querySelector('input')?.focus();
 }
}
function showSection(name){
 work.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==name);
 work.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===name)));
}
function selectPart(index){
 const select=work.querySelector('#ck-part');
 select.selectedIndex=Math.max(0,Math.min(index,select.options.length-1));
 work.querySelectorAll('.ck-scene').forEach((scene,i)=>scene.hidden=i!==select.selectedIndex);
}
function arrangeTools(kind){
 const host=work.querySelector('#ck-specific-tools'),assets=work.querySelector('[data-pane="assets"]');
 const drawing=host.querySelector(':scope > .ct-drawing-box'),format=host.querySelector('.ct-format');
 const canvas=work.querySelector('#ck-draw-first'),textTools=work.querySelector('#ck-format');
 canvas.replaceChildren();textTools.replaceChildren();assets.replaceChildren();
 if(format)textTools.append(format);
 if(drawing)(kind==='dibujos'?canvas:assets).append(drawing);
 for(const child of Array.from(host.children)){
  if(child.matches('.cm-assets,details'))assets.append(child);
 }
 for(const scene of work.querySelectorAll('.ck-scene')){
  const extras=scene.querySelectorAll('.ct-scene-tools,.cm-upload');
  if(!extras.length)continue;
  const details=document.createElement('details');details.className='ck-scene-extra';
  const summary=document.createElement('summary');summary.textContent='Imagen y detalles de esta parte';
  details.append(summary,...extras);scene.append(details);
 }
}
function bookEditor(s){
 const area=work.querySelector('[name="panel-text-0"]'),format=work.querySelector('#ck-format');
 if(!area||!format)return;
 area.classList.add('ck-book-manuscript');
 area.placeholder='Empezá a escribir tu libro aquí. Continuá en el mismo espacio, párrafo tras párrafo…';
 const toolbar=document.createElement('section');toolbar.className='ck-book-toolbar';
 toolbar.innerHTML='<h3>📚 Tu manuscrito</h3><p>Escribí todo seguido, sin dividirlo en capítulos. Dejá una línea en blanco para comenzar otro párrafo. La vista previa organiza el texto automáticamente en páginas.</p><div class="ck-book-publish"><button type="button" class="ks-btn primary" id="ck-book-submit">📤 Terminé mi libro · Enviar para publicar</button><p>Tu docente lo revisará antes de que aparezca en la sección <b>📚 Libros</b> de la Galería del Club.</p><p id="ck-book-submit-message" role="status" aria-live="polite"></p></div><div class="ck-book-upload"><button type="button" class="ks-btn" id="ck-book-insert">＋ Insertar imagen donde estoy escribiendo</button><input type="file" id="ck-book-file" accept="image/png,image/jpeg,image/webp" hidden><span id="ck-book-count" role="status"></span></div><p class="ck-book-hint">Ubicá el cursor en el texto y elegí una imagen. Verás una marca como [[imagen:...]] en el manuscrito; en el libro aparecerá la ilustración en ese lugar, ocupando una página propia.</p><div id="ck-book-images" class="ck-book-images" aria-label="Ilustraciones del libro"></div><p id="ck-book-message" role="status"></p>';
 format.append(toolbar);
 const counter=toolbar.querySelector('#ck-book-count'),message=toolbar.querySelector('#ck-book-message');
 const input=toolbar.querySelector('#ck-book-file'),insert=toolbar.querySelector('#ck-book-insert');
 const submit=toolbar.querySelector('#ck-book-submit'),submitMessage=toolbar.querySelector('#ck-book-submit-message');
 submit.onclick=async()=>{
  if(!area.value.trim()){submitMessage.textContent='Primero escribí el contenido de tu libro.';return;}
  if(s.busy||!s.cloudReady){submitMessage.textContent='Esperá a que termine de guardar tu libro y probá otra vez.';return;}
  submit.disabled=true;submitMessage.textContent='Guardando y enviando el libro al docente…';
  try{
   const sent=await s.submit({stayInWorkshop:true});
   submitMessage.textContent=sent?'✓ Libro enviado. Tu docente debe aprobarlo para que se vea en la Galería del Club.':'No se pudo enviar. Revisá la conexión y volvé a intentarlo; tu libro sigue guardado.';
  }finally{submit.disabled=false;}
 };
 const recount=()=>{const text=area.value.trim();counter.textContent=(text?text.split(/\s+/).length:0)+' palabras · '+area.value.length+' caracteres';};
 function drawImages(){
  const list=toolbar.querySelector('#ck-book-images');list.replaceChildren();
  const data=read(s).tools.bookImages||{},entries=Object.entries(data);
  insert.disabled=entries.length>=8;insert.title=insert.disabled?'Ya agregaste ocho ilustraciones.': 'Elegí una imagen para este lugar del texto';
  for(const [id,src] of entries){
   const card=document.createElement('div');card.className='ck-book-image-card';
   const img=document.createElement('img');img.src=src;img.alt='Ilustración guardada';
   const caption=document.createElement('span');caption.textContent='Ilustración del libro';
   const remove=document.createElement('button');remove.type='button';remove.className='ks-btn';remove.textContent='Quitar';
   remove.onclick=()=>{
    if(!confirm('¿Quitar esta ilustración del libro? Podés recuperarla con Deshacer.'))return;
    const next=read(s);delete next.tools.bookImages[id];
    next.panels[0].text=next.panels[0].text.split('[[imagen:'+id+']]').join('');
    if(updateCreative(s,next,true)){area.value=next.panels[0].text;recount();drawImages();message.textContent='Ilustración quitada del libro.';}
   };
   card.append(img,caption,remove);list.append(card);
  }
 }
 area.addEventListener('input',recount);recount();drawImages();
 insert.onclick=()=>input.click();
 input.onchange=async()=>{
  const file=input.files?.[0];if(!file)return;
  const projectId=s.projectId,start=area.selectionStart,end=area.selectionEnd;
  input.disabled=true;message.textContent='Preparando la ilustración…';
  try{
   if(!window.ClubMedios?.compact)throw Error('No está disponible el editor de imágenes. Actualizá la página.');
   const data=await ClubMedios.compact(file);
   if(!s.cloudReady||s.busy||s.projectId!==projectId||!area.isConnected)throw Error('El proyecto cambió. Volvé a elegir la imagen.');
   const next=read(s),images=next.tools.bookImages||{};
   if(Object.keys(images).length>=8)throw Error('Este libro ya tiene ocho ilustraciones.');
   const id='img'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
   const token='\n\n[[imagen:'+id+']]\n\n',original=next.panels[0].text;
   next.tools.bookImages={...images,[id]:data};
   next.panels[0].text=original.slice(0,start)+token+original.slice(end);
   if(!updateCreative(s,next,true))throw Error('No hay espacio para otra imagen. Guardá una copia o quitá ilustraciones.');
   area.value=next.panels[0].text;area.focus();area.setSelectionRange(start+token.length,start+token.length);
   recount();drawImages();message.textContent='✓ Ilustración insertada y lista para guardar.';
  }catch(e){message.textContent='⚠ '+e.message;}
  finally{input.disabled=false;input.value='';}
 };
}
function renderEditor(s){
 if(!isCreative(s))return;
 const d=read(s),form=work.querySelector('#ck-form');
 const changedProject=lastId!==s.projectId;
 const partIndex=changedProject?0:work.querySelector('#ck-part').selectedIndex;
 if(changedProject){s.checkpoint();lastId=s.projectId;showSection('content');}
 work.querySelector('.ck-editor-head h2').textContent=categories.find(c=>c.id===d.kind).name;
 work.querySelector('#ck-test').textContent=d.kind==='libros'?'Abrir mi libro':'Ver mi obra';
 work.querySelector('[data-section="content"]').textContent=d.kind==='dibujos'?'Dibujar':d.kind==='flyers'?'Mensaje':'Contenido';
 form.elements.title.value=d.title;form.elements.subtitle.value=d.subtitle;
 form.elements.color.value=d.color;form.elements.art.value=d.art;
 const longWork=isLongWork(d.kind),arrange=canArrange(d.kind),part=partNames[d.kind]||'Parte';
 work.querySelector('#ck-part-label').hidden=d.kind==='libros';
 const add=work.querySelector('#ck-add-part');add.hidden=!arrange;add.textContent='＋ Agregar '+part.toLowerCase();
 const wrap=work.querySelector('#ck-scenes');wrap.replaceChildren(...d.panels.map((p,i)=>{
  const section=document.createElement('fieldset');section.className='ck-scene';const lg=document.createElement('legend');lg.textContent=part+' '+(i+1);
  const l1=document.createElement('label');l1.textContent='Título';const input=document.createElement('input');input.name='panel-title-'+i;input.maxLength=95;input.value=p.title;l1.appendChild(input);
  l1.hidden=d.kind==='libros';
  const l2=document.createElement('label');l2.textContent=d.kind==='libros'?'Escribí tu libro acá':'Texto o diálogo';const area=document.createElement('textarea');area.name='panel-text-'+i;if(!longWork)area.maxLength=1200;area.rows=d.kind==='libros'?20:longWork?7:3;area.value=p.text;l2.appendChild(area);
  section.append(lg,l1,l2);
  if(arrange){
   const actions=document.createElement('div');
   actions.className='ck-editor-actions';
   const options=[['↑ Subir',i===0,-1],['↓ Bajar',i===d.panels.length-1,1],['Quitar',d.panels.length===1,0]];
   for(const [label,disabled,direction] of options){
    const button=document.createElement('button');
    button.type='button';button.className='ks-btn';button.textContent=label;button.disabled=disabled;
    button.onclick=()=>{
     const latest=read(s),order=latest.panels.map((_,index)=>index);
     if(direction){
      [order[i],order[i+direction]]=[order[i+direction],order[i]];
     }else{
      if(!confirm('¿Quitar esta parte? Podés recuperarla con Deshacer.'))return;
      order.splice(i,1);
     }
     arrangePart(s,latest,order,Math.min(i+direction,order.length-1));
    };
    actions.append(button);
   }
   const duplicate=document.createElement('button');duplicate.type='button';duplicate.className='ks-btn';duplicate.textContent='Duplicar';
   duplicate.onclick=()=>{
    const latest=read(s),order=latest.panels.map((_,index)=>index);
    order.splice(i+1,0,i);arrangePart(s,latest,order,i+1);
   };
   actions.append(duplicate);section.append(actions);
  }
  return section;
 }));
 if(window.ClubTalleres)ClubTalleres.render(work,s,d,(updated,checkpoint)=>updateCreative(s,updated,checkpoint));
 arrangeTools(d.kind);
 if(d.kind==='libros')bookEditor(s);
 const selector=work.querySelector('#ck-part');
 selector.replaceChildren(...d.panels.map((p,i)=>new Option(part+' '+(i+1)+(p.title?' · '+p.title:''),i)));
 selectPart(partIndex);
 work.querySelector('#ck-status').textContent='Los cambios se guardan en tu proyecto personal.';
}
function closeViewer(returnFocus=false){
 const source=activeViewer?.source;activeViewer=null;
 if(!gallery)return;
 const box=gallery.querySelector('#ck-viewer');if(!box)return;
 box.hidden=true;box.querySelector('iframe').removeAttribute('srcdoc');box.querySelector('#ck-viewer-title').textContent='';
 const feedback=box.querySelector('#ck-feedback');feedback.reset();
 feedback.querySelector('#ck-feedback-status').textContent='';
 const manual=feedback.querySelector('#ck-feedback-manual');manual.hidden=true;manual.querySelector('textarea').value='';
 if(returnFocus&&source?.isConnected)source.focus();
}
function currentGallery(s,request){
 return gallery===request.host&&request.host.isConnected&&!request.host.hidden
  &&s.sid()===request.student&&s.did()===request.device;
}
async function copyFeedback(s,form){
 const request=activeViewer;
 if(!request?.opened||!currentGallery(s,request))return;
 const answers=[form.elements.understood.value.trim(),form.elements.stuck.value.trim()];
 const status=form.querySelector('#ck-feedback-status'),manual=form.querySelector('#ck-feedback-manual');
 if(answers.some(answer=>!answer)){status.textContent='Completá las dos respuestas antes de copiar.';return;}
 const text='Devolución sobre: '+request.title+'\n\n¿Qué entendiste?\n'+answers[0]+'\n\n¿Dónde te trabaste?\n'+answers[1];
 // Clipboard with a user gesture only. No sending, storage or publication.
 try{
  await navigator.clipboard.writeText(text);
  if(activeViewer!==request||!currentGallery(s,request))return;
  manual.hidden=true;manual.querySelector('textarea').value='';
  status.textContent='Copiado. Pegá las respuestas solo en la entrega que te indique tu profe.';
 }catch(_e){
  if(activeViewer!==request||!currentGallery(s,request))return;
  const area=manual.querySelector('textarea');manual.hidden=false;area.value=text;area.focus();area.select();
  status.textContent='El navegador no permitió copiar. Usá Ctrl + C o mantené presionado sobre el texto seleccionado y elegí Copiar.';
 }
}
function renderCards(s){
 if(!gallery)return;
 gallery.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===filter)));
 const list=items.filter(x=>filter==='todos'||x.category===filter),target=gallery.querySelector('#ck-gallery-cards');target.replaceChildren();
 gallery.querySelector('#ck-gallery-status').textContent=list.length?list.length+' creaciones aprobadas para explorar.':'Todavía no hay obras aprobadas en esta categoría.';
 for(const item of list){
  const cat=categories.find(c=>c.id===item.category)||categories[0],card=document.createElement('article');card.className='ck-card';
  const image=document.createElement('div');image.className='ck-card-icon';image.textContent=cat.icon;
  const heading=document.createElement('h3');heading.textContent=String(item.title||'Creación sin título').slice(0,80);
  const meta=document.createElement('small');meta.textContent=cat.name+' · Aprobado';
  const btn=document.createElement('a');btn.className='ks-btn primary';btn.href='club-krueka-obra.html?obra='+encodeURIComponent(item.id);btn.target='_blank';btn.rel='noopener noreferrer';btn.textContent=cat.id==='juegos'?'▶ Jugar en otra pestaña':'👁 Abrir creación ↗';
  card.append(image,heading,meta,btn);
  if(item.category==='juegos'){
   const peer=document.createElement('button');peer.type='button';peer.className='ks-btn ck-peer-play';peer.textContent='Jugar y dar devolución';
   peer.onclick=()=>openViewer(s,item,peer);card.append(peer);
  }
  target.appendChild(card);
 }
}
async function load(s){
 if(!gallery)return;
 closeViewer();
 const request={host:gallery,student:s.sid(),device:s.did()};galleryLoad=request;
 const info=request.host.querySelector('#ck-gallery-status');
 items=[];renderCards(s);info.textContent='Cargando las creaciones aprobadas…';
 try{
  const data=await rpc(s,'club_krueka_galeria',{p_student:request.student,p_device:request.device});
  if(galleryLoad!==request||!currentGallery(s,request))return;
  items=Array.isArray(data)?data.filter(item=>item&&typeof item.id==='string'):[];renderCards(s);
 }catch(_e){
  if(galleryLoad!==request||!currentGallery(s,request))return;
  info.textContent='No se pudo cargar la galería. Revisá tu conexión o volvé a ingresar al Club.';
 }
}
async function openViewer(s,item,source){
 if(!gallery||gallery.hidden||item.category!=='juegos'||!items.includes(item))return;
 closeViewer();
 const title=String(item.title||'').replace(/\s+/g,' ').trim().slice(0,80)||'Juego del Club';
 const request={host:gallery,student:s.sid(),device:s.did(),source,title,opened:false};activeViewer=request;
 const info=request.host.querySelector('#ck-gallery-status');info.textContent='Abriendo el juego aprobado…';
 try{
  const d=await rpc(s,'club_krueka_obra',{p_student:request.student,p_device:request.device,p_project:item.id});
  if(activeViewer!==request||!currentGallery(s,request))return;
  const files=s.validFiles(d?.files);
  if(d?.id!==item.id||typeof files?.['index.html']!=='string')throw Error('Juego no disponible');
  const html=StudioIA.buildPreview.call({files,dirname:StudioIA.dirname,resolve:StudioIA.resolve},'index.html');
  const box=request.host.querySelector('#ck-viewer'),heading=box.querySelector('#ck-viewer-title');
  heading.textContent=title;box.querySelector('iframe').srcdoc=html;
  request.opened=true;box.hidden=false;info.textContent='Juego aprobado abierto. Probalo y después escribí tu devolución.';
  heading.focus();box.scrollIntoView({block:'start'});
 }catch(_e){
  if(activeViewer!==request||!currentGallery(s,request))return;
  info.textContent='No pudimos abrir este juego. Puede que ya no esté disponible. Actualizá la galería o volvé a entrar.';
 }
}
const originalRestore=studio.restore;
studio.restore=function(){
 const before=this.files;
 const result=originalRestore.apply(this,arguments);
 if(this.files!==before&&this.tab==='club-work'&&isCreative(this))renderEditor(this);
 return result;
};
const originalShow=studio.showTab,originalKit=studio.createKit,originalSwitch=studio.switchProject,originalClose=studio.close;
studio.showTab=function(name){
 const result=originalShow.apply(this,arguments);mount(this);
 panel.classList.toggle('ck-art-project',isCreative(this));
 panel.classList.toggle('ck-studio-home',name==='home');
 panel.classList.toggle('ck-work-open',name==='club-work');
 if(name==='home')panel.classList.remove('ks-play-only');
 const codingTab=panel.querySelector('.ks-tabs>[data-tab="programacion"]');
 if(codingTab&&isCreative(this))panel.querySelector('.ck-resources>div').append(codingTab);
 const extraCoding=panel.querySelector('.ck-resources [data-tab="programacion"]');
 if(extraCoding&&!isCreative(this))panel.querySelector('.ks-tabs').prepend(extraCoding);
 work.hidden=name!=='club-work';gallery.hidden=name!=='club-gallery';
 panel.classList.toggle('ck-club-gallery-open',name==='club-gallery');
 if(name==='club-work'){
  if(!isCreative(this)){work.querySelector('#ck-status').textContent='Seleccioná una plantilla de libro, cuento, blog, historieta, drama, anime, flyer o dibujo en Talleres.';work.querySelector('#ck-form').hidden=true;}
  else{work.querySelector('#ck-form').hidden=false;renderEditor(this);}
 }
 if(name==='club-gallery'){filter='todos';load(this);}
 else{galleryLoad=null;closeViewer();}
 return result;
};
studio.createKit=async function(id){
 const previous=this.projectId;await originalKit.apply(this,arguments);
 if(texts[id]&&this.projectId!==previous&&isCreative(this))this.showTab('club-work');
};
studio.switchProject=async function(id){
 await originalSwitch.apply(this,arguments);
 if(this.projectId===id&&window.StudioDisenoModelos?.isDesign(this))this.showTab('create');
 else if(this.projectId===id&&isCreative(this))this.showTab('club-work');
};
studio.close=async function(){clearTimeout(pending);galleryLoad=null;closeViewer();items=[];panel=null;work=null;gallery=null;return originalClose.apply(this,arguments);};
window.ClubKrueka={categories,build,normalized,isCreative,load};
})();
