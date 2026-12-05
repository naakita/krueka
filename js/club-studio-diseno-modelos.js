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
const starters=[
 {id:'cofre',title:'Cofre',icon:'▣',text:'Un objeto con cuerpo, tapa, bandas y cierre.'},
 {id:'robot',title:'Robot',icon:'✦',text:'Un personaje con pies, brazos, ojos y antena.'}
];
const brushes=[
 {id:'cell',label:'Bloque',radius:0,hint:'Una sola casilla.'},
 {id:'bar',label:'Barra',radius:1,hint:'Tres casillas en fila.'},
 {id:'square',label:'Cuadrado',radius:1,hint:'Tres por tres casillas.'},
 {id:'disk',label:'Disco',radius:2,hint:'Una silueta redonda de hasta cinco casillas de ancho.'}
];
const guideSource='https://tufuturo.americana.edu.py/online/licendisenoanimacion.html';
const guideModelSource='https://fundacioncarlosslim.org/capacitate-para-el-empleo-ofrece-el-curso-creacion-de-modelos-3d-para-entornos-virtuales/';
const classes=[
 {title:'Forma',goal:'Construí una pieza que se reconozca por su silueta.',jump:['Ir a las formas','[data-kd-brush="cell"]'],
  steps:[[10,'Elegí un objeto, un personaje o un edificio. Dibujá en papel las partes grandes de tu pieza: por ejemplo, tapa y cuerpo para un cofre, o cabeza y brazos para un robot.'],[25,'En Desde cero, elegí una capa y usá las formas Barra, Cuadrado o Disco. Colocá primero las partes grandes. Subí de capa para dar volumen y agregá detalles con Bloque.'],[15,'Usá Girar vista y borrá o agregá dos bloques para que desde otro lado también se entienda.'],[10,'Poné un nombre inventado y guardá. Mostrale la pieza a un compañero durante tres segundos sin decirle qué es.']],
  proof:'Tu compañero reconoce la pieza y vos señalás qué dos cambios de forma hiciste.',
  teacher:'Mostrá cómo un disco copiado hacia arriba forma un cilindro de bloques. Cada pareja decide cuál forma necesita, en vez de repetir una casa.'},
 {title:'Capas y simetría',goal:'Hacé dos lados parecidos y agregá un detalle propio.',jump:['Ir a Simetría X','#kd-mirror'],
  steps:[[10,'Abrí tu diseño guardado. Buscá dos partes parecidas, como brazos, manijas o columnas.'],[25,'Prendé Simetría X y usá Bloque o Barra de un lado. Mirá qué pasó del otro lado. Apagala antes de agregar un detalle de un solo lado.'],[15,'Elegí una capa con bloques, del 1 al 3, y usá Copiar capa arriba. Luego cambiá algo solo en la capa superior. La copia no pisa casillas ocupadas.'],[10,'Girá la vista, mostrá la diferencia y guardá.']],
  proof:'Se ven dos detalles espejados y otro de un solo lado. Mostrás qué quedó en dos alturas.',
  teacher:'Hacé que señalen primero dónde aparecerá el bloque espejo. Si la capa de arriba está llena, que prueben otra zona.'},
 {title:'Color, luz y render',goal:'Distinguí pintar un bloque de cambiar cómo se ve al iluminarlo.',jump:['Ir a Girar vista','#kd-turn'],
  steps:[[10,'Elegí tres colores: uno para la base, otro para el detalle y otro para lo que querés que se vea primero.'],[25,'Pintá el cierre, los ojos, el techo o la parte que quieras destacar. Compará la cara de arriba y la del costado de un bloque: mismo color, distinta sombra.'],[15,'Girá la vista y tocá Cambiar luz. Mirá qué lado queda más oscuro sin usar la paleta. Elegí desde dónde se reconoce mejor tu pieza.'],[10,'Guardá y explicá qué cambió en la vista y por qué el color del bloque sigue siendo el mismo.']],
  proof:'En tu pieza señalás un ejemplo de color y otro de sombra, sin confundirlos con una textura.',
  teacher:'«Render es la imagen que vemos de la pieza». Cambiar luz modifica el sombreado de la vista, no el diseño. La textura es el aspecto o relieve de un material, por ejemplo madera; este editor no crea mapas de textura.'},
 {title:'Del diseño al mundo',goal:'Colocá una copia como parte de un juego, sin perder el original.',jump:['Ir a Usar en un videojuego','#kd-use'],
  steps:[[10,'Guardá una pieza con al menos un bloque. Imaginá qué indica o para qué sirve en el mapa; para equipos lentos, usá pocas piezas en un mundo chico.'],[25,'Usá en un videojuego, tocá Abrir un mundo nuevo y elegí dónde colocarla. Dejá libre la salida del personaje. Seleccioná Colocar y probar.'],[15,'Volvé al editor del mundo. Elegí la pieza, probá girarla o cambiar su posición en el panel derecho y usá Altura Y a cero para comprobar que la base queda apoyada. Guardá con Guardar proyecto.'],[10,'En Mis proyectos, volvé a tu Diseño 3D. Comprobá que el modelo original no se movió ni cambió.']],
  proof:'Mostrás dos proyectos: el diseño editable y su copia dentro del mundo.',
  teacher:'Primero demostrá con una pieza chica. El mundo mueve la pieza entera. Para usar otro mundo, descargá el JSON e importalo allí con Importar diseño 3D.'},
 {title:'Colisión y regla',goal:'Transformá tu pieza en una señal que responde cuando te acercás.',
  steps:[[10,'Abrí el mundo de la clase anterior. Seleccioná tu pieza y buscá Usar como obstáculo sólido en el panel. Sin marcar funciona como decoración.'],[20,'Probá caminar a través de la pieza. Volvé al editor, marcá la casilla, elegí Aplicar cambios y probá el mismo camino: ahora bloquea incluso sus huecos.'],[20,'Abrí Reglas visuales: Cuando → Hacer. Elegí Nueva regla: Me acerco a una pieza, seleccioná tu pieza por su nombre, elegí Mostrar un mensaje y aplicá. Podés escribir «La salida está cerca».'],[10,'Con Probar mundo, quedate lejos y después acercate. Verificá que el mensaje sale solo al acercarte, no por pasar cerca de otra pieza. Guardá.']],
  proof:'Demostrás cuándo atraviesa o choca el personaje y cuándo sí y cuándo no sale el mensaje.',
  teacher:'No cambies a la vez la regla y la colisión: así se sabe qué causó cada efecto. Si bloquea la salida, mové la pieza a un costado.'},
 {title:'Prueba y muestra',goal:'Hacé que otra persona pruebe tu mapa antes de mostrarlo.',
  steps:[[10,'Abrí tu mundo, guardá y prepará una frase: «Quiero que el jugador encuentre…».'],[20,'Usá Probar mundo. Un compañero juega sin instrucciones extra; mirá si reconoce la pieza y si entiende el mensaje.'],[20,'Corregí solo una cosa: ubicación, color de una nueva copia o texto de la regla. Probá de nuevo el mismo recorrido y guardá.'],[10,'Mostrá el diseño original y el juego. Contá qué problema había y cómo supiste que lo resolviste.']],
  proof:'Otra persona puede reproducir tu prueba. Explicás un cambio y su efecto en el juego.',
  teacher:'Pedí pruebas, no una obra perfecta: «Antes ocurrió ___, cambié ___ y ahora ocurre ___».',
  optional:'Siguiente ruta: bocetá tres poses en papel y mostrales el orden a tus compañeros. Girar la vista no anima el modelo; este editor no importa esqueletos ni anima tu pieza.'}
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
 const item=[...catalog,...starters].find(k=>k.id===id);if(!item)throw Error('Plantilla no disponible.');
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
 }else if(id==='cofre'){
  shape(1,6,2,6,0,2);shape(1,6,2,6,1,2,true);
  shape(1,6,2,6,2,2);shape(1,6,3,5,3,2);
  for(const x of [2,5]){for(const z of [0,1,2])at(x,6,z,4);for(const y of [3,4,5])at(x,y,3,4);}
  at(3,6,2,5);at(4,6,2,5);at(4,6,1,5);
 }else if(id==='robot'){
  for(const x of [2,5])for(const y of [4,5])at(x,y,0,0);
  shape(2,5,3,4,1,0);at(3,4,1,3);at(4,4,1,3);at(1,4,1,4);at(6,4,1,4);at(1,5,1,4);at(6,5,1,4);
  shape(2,5,3,4,2,0);at(2,4,2,5);at(5,4,2,5);at(3,3,3,3);at(4,3,3,3);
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
function stampCells(brush,x,y,mirror=false){
 const shape=brushes.find(b=>b.id===brush);
 if(!shape||![x,y].every(n=>Number.isInteger(n)&&n>=0&&n<8))throw Error('Elegí una forma y una casilla del plano.');
 const cells=new Set(),{radius}=shape;
 let clipped=false;
 for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
  if((brush==='bar'&&dy!==0)||(brush==='disk'&&dx*dx+dy*dy>5))continue;
  const col=x+dx,row=y+dy;
  if(col<0||col>=8||row<0||row>=8){clipped=true;continue;}
  cells.add(row*8+col);
  if(mirror)cells.add(row*8+7-col);
 }
 return {cells:[...cells].sort((a,b)=>a-b),clipped};
}
function svg(data,angle=0,preview={}){
 const light=(color,m)=>'#'+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*m).toString(16).padStart(2,'0')).join('');
 const p=(x,y,z)=>[240+(x-y)*23,109+(x+y)*10.5-z*23].join(',');
 const paintable=Array.isArray(preview.paintTarget)?new Set(preview.paintTarget):null;
 const poly=(points,fill,target=false)=>'<polygon '+(target?'data-ka-roof="true" ':'')+'points="'+points.join(' ')+'" fill="'+fill+'" stroke="#192c41" stroke-opacity=".25" stroke-width=".6"/>';
 let out='<svg viewBox="0 0 480 290" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+escape('Vista giratoria: '+data.titulo)+'"><defs><linearGradient id="kd-bg" x2="0" y2="1"><stop stop-color="#1c3851"/><stop offset="1" stop-color="#101b2d"/></linearGradient></defs><rect width="480" height="290" rx="16" fill="url(#kd-bg)"/>';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++)out+=poly([p(x,y,0),p(x+1,y,0),p(x+1,y+1,0),p(x,y+1,0)],(x+y)%2?'#435d73':'#4d6880');
 const cells=data.bloques.map(b=>{
  let {x,y}=b;
  const target=paintable?paintable.has(key(x,y,b.z)):preview.paintRoof&&b.z>=2;
  for(let i=0;i<angle;i++)[x,y]=[7-y,x];return {...b,x,y,target};
 }).sort((a,b)=>(a.x+a.y+a.z)-(b.x+b.y+b.z)||a.z-b.z||a.x-b.x);
 for(const {x,y,z,color,target} of cells){
  out+=poly([p(x,y+1,z+1),p(x+1,y+1,z+1),p(x+1,y+1,z),p(x,y+1,z)],light(color,preview.flipLight ? .58 : .78),target);
  out+=poly([p(x+1,y,z+1),p(x+1,y+1,z+1),p(x+1,y+1,z),p(x+1,y,z)],light(color,preview.flipLight ? .78 : .58),target);
  out+=poly([p(x,y,z+1),p(x+1,y,z+1),p(x+1,y+1,z+1),p(x,y+1,z+1)],color,target);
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
 const toolbox=window.Krueka3DToolbox;
 const urban=toolbox?.coastalBuildings||[];
 const urbanCards=urban.map(b=>'<button type="button" class="ks-kit" data-coastal-design="'+b.id+'"><img alt="" width="248" height="175" style="display:block;width:100%;height:auto;border-radius:8px" src="assets/club/costa-'+b.id.slice(6)+'.webp"><b>'+b.name+'</b><small>'+b.description+'</small></button>').join('');
 const card=(k,attribute)=>'<button type="button" class="ks-kit" '+attribute+'="'+k.id+'"><span aria-hidden="true">'+k.icon+'</span><b>'+k.title+'</b><small>'+k.text+'</small></button>';
 const modal=studio.dialog('Diseño 3D',
  '<h3>Construcción por capas</h3><p>Creá tu propio modelo desde cero o tomá como base un objeto, un personaje o un edificio. Tu copia no cambia el molde.</p><div class="ks-kit-grid">'+
  card(catalog.find(k=>k.id==='vacio'),'data-design-template')+starters.map(k=>card(k,'data-design-starter')).join('')+catalog.filter(k=>k.id!=='vacio').map(k=>card(k,'data-design-template')).join('')+'</div>'+
  (urbanCards?'<h3>Edificios de Costa del Futuro</h3><p>Elegí un edificio para cambiar su color y tamaño. Se abre una copia en un Mundo 3D nuevo.</p><div class="ks-kit-grid">'+urbanCards+'</div>':''));
 modal.querySelectorAll('[data-coastal-design]').forEach(button=>button.onclick=()=>toolbox.newCoastalModel(studio,button.dataset.coastalDesign));
 modal.querySelectorAll('[data-design-template]').forEach(button=>button.onclick=()=>start(studio,button.dataset.designTemplate));
 modal.querySelectorAll('[data-design-starter]').forEach(button=>button.onclick=()=>start(studio,button.dataset.designStarter));
 return modal;
}
async function start(studio,which='vacio'){
 if(studio.busy||!studio.cloudReady)return;
 const before=identity(studio),data=template(which);
 await studio.startProject(filesFor(data),data.titulo);
 if(same(studio,before,false)&&studio.projectId!==before.project&&isDesign(studio))studio.showTab('create');
}
function guide(){
 return '<details class="kd-guide" id="kd-guide"><summary><strong>Guía de Diseño 3D</strong> · 6 clases de 60 min</summary><p>Una pieza, un mundo. Trabajá solo o en pareja en Krueka, sin instalar nada ni crear cuentas externas.</p><div class="kd-row" role="group" aria-label="Elegir clase">'+
 classes.map((c,i)=>'<button type="button" class="ks-btn" data-kd-class="'+i+'" aria-controls="kd-class-panel">'+(i+1)+'. '+c.title+'</button>').join('')+
 '</div><div id="kd-class-panel" role="region" aria-labelledby="kd-class-title"></div><p class="kd-guide-source">Referencias para docentes: <a href="'+guideModelSource+'" target="_blank" rel="noopener noreferrer">Creación de modelos 3D (Capacítate para el empleo)</a> y <a href="'+guideSource+'" target="_blank" rel="noopener noreferrer">Diseño y Animación Digital (Universidad Americana)</a>. Guía original de Krueka, sin aval ni afiliación institucional.</p></details>';
}
function classPanel(c,i){
 return '<h3 id="kd-class-title">Clase '+(i+1)+' · '+c.title+'</h3><p>'+c.goal+'</p><ol>'+c.steps.map(([min,step])=>'<li><strong>'+min+' min:</strong> '+step+'</li>').join('')+
 '</ol><p><b>Lo lograste si:</b> '+c.proof+'</p><p><b>Para el profe:</b> '+c.teacher+'</p>'+
 (c.optional?'<p><b>Opcional:</b> '+c.optional+'</p>':'')+
 (c.jump?'<button type="button" class="ks-btn" data-kd-jump>'+c.jump[0]+'</button><span class="kd-jump-status" role="status"></span>':'');
}
function render(s,el){
 let data;
 try{data=read(s);}catch(e){el.replaceChildren();const p=document.createElement('p');p.textContent=e.message;el.append(p);return;}
 const owner=identity(s);let layer=0,angle=0,color=0,erase=false,mirror=false,brush='cell',anchor=null,flipLight=false,previewPending=null;
 el.innerHTML=`<section id="kd-editor" class="ks-settings">
 <style>#kd-editor .kd-row{display:flex;flex-wrap:wrap;gap:.38rem;align-items:center;margin:.4rem 0}#kd-editor .kd-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;max-width:430px}#kd-editor .kd-grid button{width:100%;padding:0;min-width:0;aspect-ratio:1;min-height:26px;border:1px solid #7891a8;border-radius:6px;background:var(--kd-cell,#29435d);color:white}#kd-editor .kd-grid button:focus-visible{outline:3px solid #f9d45d;outline-offset:1px;position:relative;z-index:1}#kd-editor .kd-grid button[data-below=true]:empty::after{content:'·';font-size:1.2rem;color:#b2d0e8}#kd-editor .kd-grid button[data-filled=true]{border-color:#e7f1fa}#kd-editor .kd-swatches button{border:2px solid #7891a8;padding:0;width:30px;height:30px;border-radius:8px;color:#081627;background:var(--kd-chip);font-weight:bold}#kd-editor [aria-pressed=true]{outline:2px solid #f4ce64;outline-offset:1px}#kd-editor .kd-preview svg{width:100%;max-height:250px;display:block;margin:.35rem auto}#kd-editor #kd-status{min-height:1.4em}#kd-editor .kd-guide{border:1px solid #66829d;border-radius:9px;padding:.6rem;margin:.65rem 0}#kd-editor .kd-guide summary{cursor:pointer}#kd-editor .kd-guide p{margin:.45rem 0}#kd-editor .kd-guide ol{padding-inline-start:1.6rem;margin:.55rem 0}#kd-editor .kd-guide li{margin:.36rem 0}#kd-editor .kd-guide-source{font-size:.85em}</style>
 <style>#kd-editor .kd-grid button[data-kd-stamp]{box-shadow:inset 0 0 0 2px #ffe883}#kd-editor .kd-shape-note{min-height:1.2em;color:inherit;font-size:.86em;margin:.15rem 0 .5rem}</style>
 <div class="ks-section-label">DISEÑO 3D · MOLDES EDITABLES</div><h2>Modelá por capas</h2>
 <p>Elegí altura, color y forma. Tocá el plano para construir un objeto, personaje o edificio.</p>
 ${guide()}
 <label>Nombre del modelo<input id="kd-title" maxlength="80" required></label>
 <div class="kd-row" role="group" aria-label="Altura de los bloques"><b>Capa</b>${[0,1,2,3].map(i=>'<button type="button" class="ks-btn" data-kd-layer="'+i+'" aria-label="Capa '+(i+1)+'">'+(i+1)+'</button>').join('')}<button type="button" class="ks-btn" id="kd-copy-layer" title="Copia los bloques sin reemplazar los de arriba">Copiar capa arriba</button></div>
 <div class="kd-row kd-swatches" role="group" aria-label="Color de los bloques">${PALETTE.map((c,i)=>'<button type="button" data-kd-color="'+i+'" style="--kd-chip:'+c+'" aria-label="'+names[i]+'"></button>').join('')}</div>
 <div class="kd-row" role="group" aria-label="Edición"><button type="button" class="ks-btn" id="kd-paint">Pintar</button><button type="button" class="ks-btn" id="kd-erase">Borrar</button><button type="button" class="ks-btn" id="kd-mirror" title="Repetí cada cambio del otro lado de X">Simetría X</button></div>
 <div class="kd-row" role="group" aria-label="Formas" aria-describedby="kd-shape-note"><b>Forma</b>${brushes.map(b=>'<button type="button" class="ks-btn" data-kd-brush="'+b.id+'">'+b.label+'</button>').join('')}</div>
 <p class="kd-shape-note" id="kd-shape-note"></p>
 <div id="kd-grid" class="kd-grid" role="group" aria-label="Cuadrícula de 8 por 8. Usá flechas para recorrer y Enter para editar."></div>
 <div class="kd-row"><strong>Vista previa</strong><button type="button" class="ks-btn" id="kd-turn">↻ Girar vista</button><button type="button" class="ks-btn" id="kd-light" title="Cambia la sombra de la vista, sin repintar la pieza">Cambiar luz</button><span id="kd-counter"></span></div><div class="kd-preview" id="kd-preview"></div>
 <div class="kd-row"><button type="button" class="ks-btn primary" id="kd-save">Guardar diseño</button><button type="button" class="ks-btn" id="kd-download">Descargar diseño JSON</button><button type="button" class="ks-btn" id="kd-use">Usar en un videojuego</button></div>
 <p>Estos modelos se construyen con bloques. En el juego se mueven, escalan y giran como una sola pieza; no tienen articulaciones ni animaciones propias.</p>
 <p id="kd-status" role="status"></p></section>`;
 const root=el.querySelector('#kd-editor'),get=selector=>root.querySelector(selector),grid=get('#kd-grid'),title=get('#kd-title'),status=get('#kd-status');
 const active=()=>root.isConnected&&same(s,owner)&&!s.busy&&isDesign(s);
 const lessons=[...root.querySelectorAll('[data-kd-class]')],lessonPanel=get('#kd-class-panel');
 function openLesson(i){
  const lesson=classes[i];if(!lesson)return;
  lessons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
  lessonPanel.innerHTML=classPanel(lesson,i);
  const jump=lessonPanel.querySelector('[data-kd-jump]');
  if(jump)jump.onclick=()=>{
   const control=get(lesson.jump[1]);
   if(!active()||!control||control.disabled){
    const help=lessonPanel.querySelector('[role="status"]');
    if(help)help.textContent=i===3?'Antes de llevarlo al juego, agregá al menos un bloque.':'Volvé a abrir tu diseño para utilizar la herramienta.';
    return;
   }
   get('#kd-guide').open=false;
   control.focus({preventScroll:true});
   control.scrollIntoView({block:'nearest'});
  };
 }
 lessons.forEach((button,i)=>button.onclick=()=>openLesson(i));
 openLesson(0);
 title.value=data.titulo;
 const cells=Array.from({length:64},(_,i)=>{const b=document.createElement('button');b.type='button';b.dataset.kdCell=String(i);b.tabIndex=i===0?0:-1;grid.append(b);return b;});
 function focus(index){for(const [i,b] of cells.entries())b.tabIndex=i===index?0:-1;}
 function showStamp(){
  const footprint=new Set(anchor===null||brush==='cell'?[]:stampCells(brush,anchor%8,Math.floor(anchor/8),mirror).cells);
  for(const [i,b] of cells.entries())b.toggleAttribute('data-kd-stamp',footprint.has(i));
 }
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
  root.querySelectorAll('[data-kd-brush]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kdBrush===brush)));
  get('#kd-shape-note').textContent=brushes.find(b=>b.id===brush).hint+(brush!=='cell'?' La forma se centra donde tocás.':'');
  showStamp();
  get('#kd-light').setAttribute('aria-pressed',String(flipLight));
  get('#kd-preview').innerHTML=svg(data,angle,{flipLight});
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
 root.querySelectorAll('[data-kd-brush]').forEach(b=>b.onclick=()=>{if(active()){brush=b.dataset.kdBrush;paint();}});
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
 get('#kd-light').onclick=()=>{if(active()){flipLight=!flipLight;paint();status.textContent='Cambió la sombra de la vista. Los colores del modelo siguen iguales.';}};
 grid.onclick=e=>{
  const b=e.target.closest('[data-kd-cell]');if(!active()||!b)return;
  const i=Number(b.dataset.kdCell),x=i%8,y=Math.floor(i/8);
  const footprint=stampCells(brush,x,y,mirror),changed=new Set(footprint.cells);
  const bloques=data.bloques.filter(p=>p.z!==layer||!changed.has(p.y*8+p.x));
  if(!erase)for(const cell of changed)bloques.push({x:cell%8,y:Math.floor(cell/8),z:layer,color:PALETTE[color]});
  focus(i);if(commit({...data,bloques})){
   status.textContent=brush==='cell'?'':(erase?'Borraste en ':'Pintaste ')+changed.size+' casillas en la capa '+(layer+1)+'.'+(footprint.clipped?' El borde recortó la forma.':'');
   paint();
  }
 };
 const follow=e=>{const cell=e.target.closest('[data-kd-cell]');if(cell&&active()){anchor=Number(cell.dataset.kdCell);showStamp();}};
 grid.onpointerover=grid.onfocusin=follow;
 grid.onpointerleave=()=>{anchor=null;showStamp();};
 grid.onfocusout=e=>{if(!grid.contains(e.relatedTarget)){anchor=null;showStamp();}};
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
window.StudioDisenoModelos={ID,model,template,svg,filesFor,isDesign,choose,start,render,stampCells, palette:()=>PALETTE.map((hex,i)=>({hex,name:names[i]})), curriculum:()=>classes.map(c=>({title:c.title,goal:c.goal,proof:c.proof,steps:c.steps.map(step=>[...step])}))};
})();
