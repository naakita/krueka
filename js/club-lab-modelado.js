/* Deterministic closed prism mesh. This lab does not use any network or storage. */
(function(root){
 'use strict';
 const MAX_RINGS=8, UP=0.5, MIN_RADIUS=.34, MAX_RADIUS=2.3;
 const bound=(val,min,max)=>Math.min(max,Math.max(min,val));
 const initial=(sides=4)=>({sides:[3,4,6].includes(sides)?sides:4,rings:[{y:0,s:1},{y:1,s:1}],divided:false,openCap:false,invertCap:false});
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
    const next=bound(corner[i]+(action==='cornerIn'?-.08:.08),.86,1.14);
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
 if(typeof module==='object'&&module.exports){module.exports={initial,edit,geometry,obj};return;}
 const doc=root.document,$=id=>doc.getElementById(id);
 const svg=$('mesh-view');
 if(!svg)return;
 let model=initial(),history=[],selected=false,yaw=-.32,pitch=.55;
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
  const ground=$('mesh-ground'),g=$('mesh-faces'),dots=$('mesh-points');
  ground.replaceChildren();g.replaceChildren();dots.replaceChildren();
  const s=51*Math.min(1,2.4/Math.max(maxHeight,...model.rings.map(r=>r.s)));
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),center=maxHeight*.48;
  const projection=([x,y,z])=>{
   const ry=y-center, rz=x*sy+z*cy;
   return [240+(x*cy-z*sy)*s,176-(ry*cp-rz*sp)*s,ry*sp+rz*cp];
  };
  for(let a=-3;a<=3;a++){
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
   const polygon=add(g,'polygon',{points:points(p),fill:active?'#ffbe78':'hsl(166 46% '+brightness+'%)',stroke:active?'#ffe4b4':mode==='faces'?'#103f45':'#d8ffef','stroke-width':mode==='faces'?.8:1.5,'data-kind':f.kind});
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
 svg.addEventListener('click',e=>{if(e.target.getAttribute('data-kind')==='cap')select(true);});
 $('inspect').addEventListener('change',render);
 $('local-target').addEventListener('change',render);
 $('primitive').addEventListener('change',e=>{model=initial(Number(e.target.value));history=[];initTargets();select(false);say('Figura inicial cambiada.');});
 $('reset').addEventListener('click',()=>{model=initial(model.sides);history=[];initTargets();yaw=-.32;pitch=.55;select(false);say('Figura restablecida.');});
 $('undo').addEventListener('click',()=>{if(!history.length)return;model=history.pop();render();say('Deshiciste el último cambio de la malla.');});
 const labels={extrude:'Extruiste la tapa. Aparecieron nuevas paredes.',scaleIn:'Angostaste la tapa sin agregar caras.',scaleOut:'Ensanchaste la tapa sin agregar caras.',divide:'Dividiste la tapa en triángulos. La forma exterior no cambió.',bevel:'Agregaste una franja inclinada en el borde de arriba: un bisel local.',cornerIn:'Acercaste al centro la parte elegida de la tapa.',cornerOut:'Alejaste del centro la parte elegida de la tapa.',hole:next=>next.openCap?'Quitaste la tapa. Contá las aristas libres del hueco.':'Cerraste el hueco. Volvieron a cero las aristas libres.',flip:next=>next.invertCap?'Invertiste la normal al cambiar el orden de los vértices. Desde arriba no se dibuja esa cara, pero no la borraste.':'Restauraste la orientación de la tapa.'};
 for(const action of Object.keys(labels))$(action).addEventListener('click',()=>{
  if(!selected)return;const next=edit(model,action,currentTarget());if(!next)return;
  history.push(model);if(history.length>24)history.shift();model=next;render();say(typeof labels[action]==='function'?labels[action](next):labels[action]);
 });
 for(const [id,dy,dp] of [['turnLeft',-.24,0],['turnRight',.24,0],['turnUp',0,.17],['turnDown',0,-.17]])$(id).addEventListener('click',()=>{
  yaw+=dy;pitch=bound(pitch+dp,.1,1.35);render();say('Cambió la vista. La geometría está igual.');
 });
 $('download').addEventListener('click',()=>{
  const link=doc.createElement('a'),url=root.URL.createObjectURL(new Blob([obj(model)],{type:'text/plain'}));
  link.href=url;link.download='malla-krueka.obj';doc.body.append(link);link.click();link.remove();
  root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
  say('Descargaste la geometría del modelo en formato OBJ.');
 });
 render();
})(typeof globalThis==='undefined'?this:globalThis);
