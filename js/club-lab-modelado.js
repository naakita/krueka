/* Deterministic closed prism mesh. This lab does not use any network or storage. */
(function(root){
 'use strict';
 const MAX_RINGS=8, UP=0.5, MIN_RADIUS=.34, MAX_RADIUS=2.3, MAX_PROJECT_SIZE=32768;
 const FINISHES={jade:166,cielo:201,arcilla:19,uvas:275};
 const START_VIEW={yaw:-.32,pitch:.55,panX:0,panY:0,zoom:1};
 const START_EDITOR={navMode:'orbit',grid:true,inspect:'faces',selected:false,target:'none'};
 const isPreset=p=>p==='cone'||[3,4,6,12].includes(p);
 const inRange=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 const own=(o,key)=>Object.prototype.hasOwnProperty.call(o,key);
 const fields=(o,required,optional=[])=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&
  required.every(k=>own(o,k))&&Object.keys(o).every(k=>required.includes(k)||optional.includes(k));
 const finish=v=>typeof v==='string'&&own(FINISHES,v);
 const bound=(val,min,max)=>Math.min(max,Math.max(min,val));
 function initial(choice=4){
  const cone=choice==='cone',sides=cone?12:[3,4,6,12].includes(Number(choice))?Number(choice):4;
  return {preset:cone?'cone':sides,sides,rings:[{y:0,s:1},{y:1,s:cone?.53:1}],divided:false,openCap:false,invertCap:false,finishes:{side:'jade',cap:'jade'}};
 }
 function edit(model,action,target=null){
  const rings=model.rings.map(r=>({...r,...(r.corner?{corner:[...r.corner]}:{})})), last=rings.at(-1);
  if(action==='hole')return {...model,rings,openCap:!model.openCap,invertCap:false};
  if(model.openCap)return null;
  if(action==='flip')return {...model,rings,invertCap:!model.invertCap};
  if(action==='extrude'||action==='bevel'){
   if(rings.length>=MAX_RINGS||model.invertCap||(action==='bevel'&&last.s<=MIN_RADIUS))return null;
   // A beveled top is an inset ring joined to the previous boundary by a short band.
   const inset=action==='bevel';
   rings.push({...last,y:last.y+(inset?.18:UP),s:inset?Math.max(MIN_RADIUS,last.s*.84):last.s});
  }else if(action==='cornerIn'||action==='cornerOut'){
   if(!target||!Number.isInteger(target.index)||target.index<0||target.index>=model.sides||!['v','e'].includes(target.kind))return null;
   const touched=target.kind==='e'?[target.index,(target.index+1)%model.sides]:[target.index];
   const corner=last.corner||Array(model.sides).fill(1);
   let changed=false;
   for(const i of touched){
    const limit=model.sides>=12?.06:.14;
    const next=bound(corner[i]+(action==='cornerIn'?-.08:.08),1-limit,1+limit);
    changed=changed||next!==corner[i];corner[i]=next;
   }
   if(!changed)return null;last.corner=corner;
  }else if(action==='scaleIn'||action==='scaleOut'){
   const s=bound(last.s*(action==='scaleIn'?.82:1.22),MIN_RADIUS,MAX_RADIUS);
   if(s===last.s)return null;
   last.s=s;
  }else if(action==='divide'){
   if(model.divided||model.invertCap)return null;
   return {...model,rings,divided:true};
  }else return null;
  return {...model,rings};
 }
 function geometry(model){
  const n=model.sides,vertices=[],faces=[];
  for(const ring of model.rings)for(let i=0;i<n;i++){
   const a=(i/n)*2*Math.PI+Math.PI/4,radius=ring.s*(ring.corner?.[i]||1);
   vertices.push([Math.cos(a)*radius,ring.y,Math.sin(a)*radius]);
  }
  const cap=(model.rings.length-1)*n;
  faces.push({indices:Array.from({length:n},(_,i)=>i),kind:'base'});
  for(let offset=0;offset<cap;offset+=n)for(let i=0;i<n;i++){
   const j=(i+1)%n;
   const side=[offset+i,offset+n+i,offset+n+j,offset+j];
   const [a,b,c,d]=side.map(k=>vertices[k]);
   const ab=b.map((v,k)=>v-a[k]),ac=c.map((v,k)=>v-a[k]),ad=d.map((v,k)=>v-a[k]);
   const plane=ab[0]*(ac[1]*ad[2]-ac[2]*ad[1])-ab[1]*(ac[0]*ad[2]-ac[2]*ad[0])+ab[2]*(ac[0]*ad[1]-ac[1]*ad[0]);
   // An asymmetrically edited top can make a former quad non-planar.
   if(Math.abs(plane)>1e-8)faces.push({indices:side.slice(0,3),kind:'side'},{indices:[side[0],side[2],side[3]],kind:'side'});
   else faces.push({indices:side,kind:'side'});
  }
  const top=Array.from({length:n},(_,i)=>cap+i).reverse();
  if(!model.openCap){
   const orient=f=>model.invertCap?f.reverse():f;
   if(model.divided){
    const center=vertices.push([0,model.rings.at(-1).y,0])-1;
    for(let i=0;i<n;i++)faces.push({indices:orient([center,top[i],top[(i+1)%n]]),kind:'cap'});
   }else faces.push({indices:orient(top),kind:'cap'});
  }
  const edgeMap=new Map();
  for(const f of faces)f.indices.forEach((i,p)=>{
   const j=f.indices[(p+1)%f.indices.length],k=[Math.min(i,j),Math.max(i,j)].join(':');
   edgeMap.set(k,(edgeMap.get(k)||0)+1);
  });
  return {vertices,faces,edgeMap};
 }
 const numeric=n=>String(Math.abs(n)<0.0000005?0:Number(n.toFixed(6)));
 function obj(model){
  const {vertices,faces}=geometry(model);
  const description=model.openCap?'malla abierta':model.invertCap?'tapa con normal invertida':'malla cerrada';
  return '# Krueka: '+description+', sin texturas\no prisma-krueka\n'+vertices.map(v=>'v '+v.map(numeric).join(' ')).join('\n')+'\n'+faces.map(f=>'f '+f.indices.map(i=>i+1).join(' ')).join('\n')+'\n';
 }
 function validProject(raw){
  const bad=()=>{throw new Error('No es un proyecto de malla válido de Krueka.')};
  if(!fields(raw,['format','version','model','view','editor'])||raw.format!=='krueka-malla'||raw.version!==1)return bad();
  const m=raw.model,v=raw.view,e=raw.editor;
  if(!fields(m,['preset','rings','divided','openCap','invertCap','finishes'])||!isPreset(m.preset))return bad();
  const base=initial(m.preset);
  if(!Array.isArray(m.rings)||m.rings.length<2||m.rings.length>MAX_RINGS||
   ['divided','openCap','invertCap'].some(k=>typeof m[k]!=='boolean')||(m.openCap&&m.invertCap)||
   !fields(m.finishes,['side','cap'])||!finish(m.finishes.side)||!finish(m.finishes.cap))return bad();
  const lim=base.sides>=12?.06:.14;
  const rings=m.rings.map((ring,i)=>{
   if(!fields(ring,['y','s'],['corner'])||!inRange(ring.y,0,4)||!inRange(ring.s,MIN_RADIUS,MAX_RADIUS))return bad();
   if(i===0&&(ring.y!==0||ring.s!==1||own(ring,'corner'))||i===1&&ring.y!==1)return bad();
   if(i>1&&![.18,UP].some(step=>Math.abs(ring.y-m.rings[i-1].y-step)<1e-8))return bad();
   if(own(ring,'corner')&&(!Array.isArray(ring.corner)||ring.corner.length!==base.sides||!ring.corner.every(x=>inRange(x,1-lim,1+lim))))return bad();
   return {y:ring.y,s:ring.s,...(own(ring,'corner')?{corner:[...ring.corner]}:{})};
  });
  if(!fields(v,['yaw','pitch','panX','panY','zoom'])||!inRange(v.yaw,-Math.PI*2,Math.PI*2)||!inRange(v.pitch,.1,1.35)||
   !inRange(v.panX,-360,360)||!inRange(v.panY,-280,280)||!inRange(v.zoom,.45,3.2))return bad();
  if(!fields(e,['navMode','grid','inspect','selected','target'])||!['orbit','pan'].includes(e.navMode)||
   typeof e.grid!=='boolean'||!['faces','edges','vertices'].includes(e.inspect)||typeof e.selected!=='boolean')return bad();
  const target=typeof e.target==='string'?/^[ve]:(0|[1-9][0-9]?)$/.exec(e.target):null;
  if(e.target!=='none'&&(!target||Number(target[1])>=base.sides))return bad();
  return {model:{...base,rings,divided:m.divided,openCap:m.openCap,invertCap:m.invertCap,finishes:{side:m.finishes.side,cap:m.finishes.cap}},
   view:{yaw:v.yaw,pitch:v.pitch,panX:v.panX,panY:v.panY,zoom:v.zoom},
   editor:{navMode:e.navMode,grid:e.grid,inspect:e.inspect,selected:e.selected,target:e.target}};
 }
 function serializeProject(model,view=START_VIEW,editor=START_EDITOR){
  const {sides,...m}=model;
  const data={format:'krueka-malla',version:1,model:m,view,editor};
  validProject(data);
  return JSON.stringify(data,null,2)+'\n';
 }
 function readProject(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_PROJECT_SIZE)throw new Error('El archivo supera el límite de 32 KB.');
  let raw;
  try{raw=JSON.parse(text);}catch(_e){throw new Error('El archivo no contiene un JSON válido.');}
  return validProject(raw);
 }
 if(typeof module==='object'&&module.exports){module.exports={initial,edit,geometry,obj,serializeProject,readProject};return;}
 const doc=root.document,$=id=>doc.getElementById(id);
 const svg=$('mesh-view');
 if(!svg)return;
 const stage=$('mesh-stage'),startView=START_VIEW;
 let model=initial(),history=[],selected=false,viewState={...startView},navMode='orbit',gridVisible=true,gesture=null,ignoreClick=false;
 function updateView({orbitX=0,orbitY=0,dx=0,dy=0,zoom=1}={}){
  viewState.yaw=(viewState.yaw+orbitX)%(Math.PI*2);
  viewState.pitch=bound(viewState.pitch+orbitY,.1,1.35);
  viewState.panX=bound(viewState.panX+dx,-360,360);
  viewState.panY=bound(viewState.panY+dy,-280,280);
  viewState.zoom=bound(viewState.zoom*zoom,.45,3.2);
  render();
 }
 function resetView(){viewState={...startView};render();}
 const ns='http://www.w3.org/2000/svg';
 function currentTarget(){
  const [kind,index]=$('local-target').value.split(':');
  return {kind,index:Number(index)};
 }
 function initTargets(){
  const control=$('local-target');control.replaceChildren(new Option('Sin elegir','none'));
  for(let i=0;i<model.sides;i++)control.add(new Option('Vértice '+(i+1),'v:'+i));
  for(let i=0;i<model.sides;i++)control.add(new Option('Arista '+(i+1)+'–'+((i+1)%model.sides+1),'e:'+i));
 }
 initTargets();
 function add(group,type,options){
  const el=doc.createElementNS(ns,type);
  for(const [name,value] of Object.entries(options))el.setAttribute(name,value);
  group.append(el);
  return el;
 }
 function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
 const subtract=(a,b)=>a.map((v,i)=>v-b[i]);
 const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
 const points=list=>list.map(p=>p.slice(0,2).map(numeric).join(',')).join(' ');
 function render(){
  const {vertices,faces,edgeMap}=geometry(model),maxHeight=model.rings.at(-1).y;
  const ground=$('mesh-ground'),g=$('mesh-faces'),dots=$('mesh-points'),axes=$('mesh-axes');
  ground.replaceChildren();g.replaceChildren();dots.replaceChildren();axes.replaceChildren();
  const {yaw,pitch,panX,panY,zoom}=viewState;
  const s=51*zoom*Math.min(1,2.4/Math.max(maxHeight,...model.rings.map(r=>r.s)));
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),center=maxHeight*.48;
  const projection=([x,y,z])=>{
   const ry=y-center, rz=x*sy+z*cy;
   return [240+panX+(x*cy-z*sy)*s,176+panY-(ry*cp-rz*sp)*s,ry*sp+rz*cp];
  };
  if(gridVisible)for(let a=-3;a<=3;a++){
   for(const plane of [[[a,0,-3],[a,0,3]],[[-3,0,a],[3,0,a]]]){
    const [p,q]=plane.map(projection);
    add(ground,'line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#6ba0a0','stroke-opacity':a===0?.56:.25,'stroke-width':1});
   }
  }
  const projected=vertices.map(projection),view=[sy*cp,sp,cy*cp],mode=$('inspect').value,shownVertices=new Set();
  const ordered=faces.map(f=>{
   const [a,b,c]=f.indices.map(i=>vertices[i]), normal=cross(subtract(b,a),subtract(c,a));
   const p=f.indices.map(i=>projected[i]),depth=p.reduce((sum,v)=>sum+v[2],0)/p.length;
   return {f,normal,p,depth};
  }).filter(({normal})=>dot(normal,view)>1e-6).sort((a,b)=>a.depth-b.depth);
  for(const {f,normal,p} of ordered){
   const light=dot(normal.map(v=>v/Math.hypot(...normal)),[-.36,.72,.52]),brightness=Math.round(35+Math.max(-.25,light)*22);
   const active=f.kind==='cap'&&selected;
   const polygon=add(g,'polygon',{points:points(p),fill:'hsl('+FINISHES[f.kind==='cap'?model.finishes.cap:model.finishes.side]+' '+(active?58:46)+'% '+(active?brightness+9:brightness)+'%)',stroke:active?'#ffe4b4':mode==='faces'?'#103f45':'#d8ffef','stroke-width':mode==='faces'?.8:1.5,'data-kind':f.kind});
   if(f.kind==='cap')polygon.setAttribute('class','kml-face-cap');
   f.indices.forEach(i=>shownVertices.add(i));
  }
  if(selected&&(model.openCap||model.invertCap)){
   const start=(model.rings.length-1)*model.sides, ids=Array.from({length:model.sides},(_,i)=>start+i);
   const rim=ids.map(i=>projected[i]);
   add(dots,'polyline',{points:points([...rim,rim[0]]),fill:'none',stroke:'#ffd182','stroke-width':2,'stroke-dasharray':'5 4','pointer-events':'none'});
   ids.forEach(i=>shownVertices.add(i));
  }
  const target=currentTarget();
  if(selected&&!model.openCap&&['v','e'].includes(target.kind)){
   const start=(model.rings.length-1)*model.sides;
   const a=projected[start+target.index],b=projected[start+((target.index+1)%model.sides)];
   if(target.kind==='e')add(dots,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#fff4ae','stroke-width':4,'pointer-events':'none'});
   for(const p of target.kind==='e'?[a,b]:[a])add(dots,'circle',{cx:p[0],cy:p[1],r:5,fill:'#fff4ae',stroke:'#102231','stroke-width':1.5,'pointer-events':'none','data-selected-corner':'true'});
  }
  if(mode==='vertices')for(const i of shownVertices){
   const [cx,cy]=projected[i];
   add(dots,'circle',{cx,cy,r:4,fill:'#fff2b2',stroke:'#102231','stroke-width':1.5,'data-vertex':i,'pointer-events':'none'});
  }
  const origin=projection([0,0,0]);
  for(const [letter,color,axis] of [['X','#ff8d87',[1,0,0]],['Y','#91edab',[0,1,0]],['Z','#9cb6ff',[0,0,1]]]){
   const q=projection(axis),x=435+22*(q[0]-origin[0])/s,y=294+22*(q[1]-origin[1])/s;
   add(axes,'line',{x1:435,y1:294,x2:x,y2:y,stroke:color,'stroke-width':2});
   add(axes,'text',{x,y:y-3,fill:color,'font-size':10,'font-weight':700,'text-anchor':'middle'}).textContent=letter;
  }
  for(const option of ['orbit','pan'])$('mode-'+option).setAttribute('aria-pressed',String(option===navMode));
  $('view-grid').setAttribute('aria-pressed',String(gridVisible));
  $('finish-side').value=model.finishes.side;$('finish-cap').value=model.finishes.cap;
  $('view-zoom').textContent=Math.round(zoom*100)+' %';
  $('zoom-in').disabled=zoom>=3.2;$('zoom-out').disabled=zoom<=.45;
  $('vertexTotal').textContent=vertices.length;$('edgeTotal').textContent=edgeMap.size;$('faceTotal').textContent=faces.length;
  $('selection-tag').textContent=model.openCap?'Hueco abierto':model.invertCap?'Normal invertida':selected?(model.divided?'Tapa · dividida':'Tapa seleccionada'):'Sin selección';
  $('boundaryTotal').textContent=[...edgeMap.values()].filter(n=>n===1).length;
  $('select-cap').setAttribute('aria-pressed',String(selected));
  $('select-cap').textContent=selected?'Quitar selección':model.openCap?'Seleccionar borde':'Seleccionar tapa';
  $('hole').textContent=model.openCap?'Cerrar hueco':'Abrir hueco';
  $('flip').textContent=model.invertCap?'Restaurar orientación':'Invertir normal';
  $('local-target').disabled=!selected||model.openCap;
  for(const action of ['extrude','scaleIn','scaleOut','divide','bevel','hole','flip','cornerIn','cornerOut'])$(action).disabled=!selected||!edit(model,action,target);
  $('undo').disabled=history.length===0;
 }
 const say=message=>{$('mesh-status').textContent=message;};
 function select(active){
  selected=active;render();say(active?(model.openCap?'Borde seleccionado. Podés cerrar el hueco.':'Tapa seleccionada. Podés darle altura, ancho o dividirla.'):'Selección quitada.');
 }
 $('select-cap').addEventListener('click',()=>select(!selected));
 svg.addEventListener('click',e=>{if(!ignoreClick&&!e.altKey&&e.target.getAttribute('data-kind')==='cap')select(true);ignoreClick=false;});
 stage.addEventListener('pointerdown',e=>{
  if(gesture||![0,1].includes(e.button))return;
  ignoreClick=false;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,mode:e.altKey&&e.button===0?'orbit':e.button===1?'pan':navMode};
  if(e.button===1)e.preventDefault();
 });
 stage.addEventListener('pointermove',e=>{
  if(!gesture||e.pointerId!==gesture.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.moved&&Math.hypot(dx,dy)<4)return;
  if(!gesture.moved){
   gesture.moved=true;stage.setPointerCapture(e.pointerId);stage.dataset.dragging='true';
  }
  gesture.x=e.clientX;gesture.y=e.clientY;
  const box=svg.getBoundingClientRect(),pixel=1/Math.min(box.width/480,box.height/340);
  if(gesture.mode==='pan')updateView({dx:dx*pixel,dy:dy*pixel});
  else updateView({orbitX:dx*.009,orbitY:dy*.009});
  e.preventDefault();
 });
 function finishGesture(e){
  if(!gesture||e.pointerId!==gesture.id)return;
  ignoreClick=gesture.moved;gesture=null;delete stage.dataset.dragging;
  if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,finishGesture);
 root.addEventListener('pointerup',finishGesture);
 stage.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault();});
 stage.addEventListener('wheel',e=>{
  e.preventDefault();const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?240:1);updateView({zoom:Math.exp(-bound(d,-190,190)*.0024)});
 },{passive:false});
 stage.addEventListener('keydown',e=>{
  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(arrows[e.key]){
   const [x,y]=arrows[e.key];
   if(e.shiftKey)updateView({dx:x*20,dy:y*20});else updateView({orbitX:x*.18,orbitY:-y*.15});
  }else if(['+','=','-'].includes(e.key))updateView({zoom:e.key==='-'?1/1.2:1.2});
  else if(e.key==='0')resetView();
  else return;
  e.preventDefault();
 });
 for(const mode of ['orbit','pan'])$('mode-'+mode).addEventListener('click',()=>{
  navMode=mode;for(const option of ['orbit','pan'])$('mode-'+option).setAttribute('aria-pressed',String(option===mode));
 });
 $('view-grid').addEventListener('click',()=>{gridVisible=!gridVisible;$('view-grid').setAttribute('aria-pressed',String(gridVisible));render();});
 for(const [id,zoom] of [['zoom-in',1.2],['zoom-out',1/1.2]])$(id).addEventListener('click',()=>updateView({zoom}));
 $('view-reset').addEventListener('click',resetView);
 $('inspect').addEventListener('change',render);
 $('local-target').addEventListener('change',render);
 $('primitive').addEventListener('change',e=>{model=initial(e.target.value);history=[];initTargets();select(false);say('Figura inicial cambiada.');});
 $('reset').addEventListener('click',()=>{model=initial(model.preset);history=[];initTargets();viewState={...startView};select(false);say('Figura restablecida.');});
 $('undo').addEventListener('click',()=>{if(!history.length)return;model=history.pop();render();say('Deshiciste el último cambio de la malla.');});
 function pushUndo(){history.push(model);if(history.length>24)history.shift();}
 for(const kind of ['side','cap'])$('finish-'+kind).addEventListener('change',e=>{
  const value=e.target.value;if(!finish(value)||model.finishes[kind]===value)return;
  pushUndo();model={...model,finishes:{...model.finishes,[kind]:value}};render();
  say('Cambió el color '+(kind==='cap'?'de la tapa.':'de los laterales.'));
 });
 const labels={extrude:'Extruiste la tapa. Aparecieron nuevas paredes.',scaleIn:'Angostaste la tapa sin agregar caras.',scaleOut:'Ensanchaste la tapa sin agregar caras.',divide:'Dividiste la tapa en triángulos. La forma exterior no cambió.',bevel:'Agregaste una franja inclinada en el borde de arriba: un bisel local.',cornerIn:'Acercaste al centro la parte elegida de la tapa.',cornerOut:'Alejaste del centro la parte elegida de la tapa.',hole:next=>next.openCap?'Quitaste la tapa. Contá las aristas libres del hueco.':'Cerraste el hueco. Volvieron a cero las aristas libres.',flip:next=>next.invertCap?'Invertiste la normal al cambiar el orden de los vértices. Desde arriba no se dibuja esa cara, pero no la borraste.':'Restauraste la orientación de la tapa.'};
 for(const action of Object.keys(labels))$(action).addEventListener('click',()=>{
  if(!selected)return;const next=edit(model,action,currentTarget());if(!next)return;
  pushUndo();model=next;render();say(typeof labels[action]==='function'?labels[action](next):labels[action]);
 });
 for(const [id,dy,dp] of [['turnLeft',-.24,0],['turnRight',.24,0],['turnUp',0,.17],['turnDown',0,-.17]])$(id).addEventListener('click',()=>{
  updateView({orbitX:dy,orbitY:dp});say('Cambió la vista. La geometría está igual.');
 });
 function download(content,mime,name){
  const link=doc.createElement('a'),url=root.URL.createObjectURL(new Blob([content],{type:mime}));
  link.href=url;link.download=name;doc.body.append(link);link.click();link.remove();
  root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
 }
 $('download').addEventListener('click',()=>{
  download(obj(model),'text/plain','malla-krueka.obj');
  say('Descargaste la geometría del modelo en formato OBJ.');
 });
 $('save-project').addEventListener('click',()=>{
  const editor={navMode,grid:gridVisible,inspect:$('inspect').value,selected,target:$('local-target').value};
  download(serializeProject(model,viewState,editor),'application/json','proyecto-malla-krueka.json');
  say('Descargaste un proyecto editable. Abrí el JSON para continuar otro día.');
 });
 let importSerial=0;
 $('open-project').addEventListener('change',async e=>{
  const file=e.target.files[0],token=++importSerial;e.target.value='';
  if(!file)return;
  if(file.size>MAX_PROJECT_SIZE){say('El archivo supera el límite de 32 KB.');return;}
  try{
   const data=readProject(await file.text());
   if(token!==importSerial)return;
   model=data.model;viewState=data.view;const editor=data.editor;
   navMode=editor.navMode;gridVisible=editor.grid;selected=editor.selected;history=[];
   $('primitive').value=String(model.preset);$('inspect').value=editor.inspect;
   initTargets();$('local-target').value=editor.target;render();
   say('Proyecto abierto. Ya podés seguir editando la malla.');
  }catch(error){
   if(token===importSerial)say(error instanceof Error?error.message:'No se pudo abrir el archivo.');
  }
 });
 render();
})(typeof globalThis==='undefined'?this:globalThis);
