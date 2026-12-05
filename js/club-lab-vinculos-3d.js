/* Original de Krueka. Un vínculo didáctico a la vez, sin dependencias. */
(function(){
'use strict';
const rad=Math.PI/180,deg=180/Math.PI,eps=1e-9;
const defaults=Object.freeze({x:2,y:2,z:1,yaw:0,pitch:0,scale:1});
const initialPosition=Object.freeze([-2,0.8,-1]);
const offset=Object.freeze([-1.3,0,.55]);
const rules={
 none:'La flecha mantiene su posición, su giro y su tamaño iniciales.',
 aim:'Apunta al centro del objetivo. Cambian el giro horizontal y el vertical, no la posición ni el tamaño.',
 look:'Sigue la dirección horizontal del objetivo. Esta versión deja la flecha nivelada, aunque cambie la altura.',
 parent:'Conserva su ubicación relativa al objetivo. Cuando el objetivo gira, la flecha gira y su desplazamiento gira con él. En este ejemplo no hereda tamaño.',
 position:'Copia únicamente X, Y y Z. La flecha se superpone al objetivo sin copiar su giro ni su tamaño.',
 rotation:'Copia únicamente los dos giros del objetivo. No cambia de sitio ni de tamaño.',
 scale:'Copia únicamente el tamaño del objetivo de la misma manera en los tres ejes.'
};
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const times=(p,k)=>p.map(v=>v*k);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
function rotate([x,y,z],yaw,pitch){
 const a=yaw*rad,b=pitch*rad;
 const up=y*Math.cos(b)+z*Math.sin(b),forward=z*Math.cos(b)-y*Math.sin(b);
 return [x*Math.cos(a)+forward*Math.sin(a),up,forward*Math.cos(a)-x*Math.sin(a)];
}
function resolve(mode,{x,y,z,yaw,pitch,scale},localOffset=offset){
 const t=[x,y,z],result={position:[...initialPosition],yaw:0,pitch:0,scale:1};
 if(mode==='aim'||mode==='look'){
  const [dx,dy,dz]=sub(t,initialPosition),ground=Math.hypot(dx,dz);
  if(ground>eps)result.yaw=Math.atan2(dx,dz)*deg;
  if(mode==='aim'&&Math.hypot(ground,dy)>eps)result.pitch=Math.atan2(dy,ground)*deg;
 }else if(mode==='parent'){
  result.position=add(t,rotate(localOffset,yaw,pitch));result.yaw=yaw;result.pitch=pitch;
 }else if(mode==='position')result.position=t;
 else if(mode==='rotation'){result.yaw=yaw;result.pitch=pitch;}
 else if(mode==='scale')result.scale=scale;
 return result;
}
if(typeof module!=='undefined'&&module.exports)module.exports={resolve,rotate,defaults,initialPosition,offset};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const ids=Object.keys(defaults),offsetIds=['offsetX','offsetY','offsetZ'];
let lastPose=resolve('none',defaults),frozenPose=null;
const svgNs='http://www.w3.org/2000/svg';
const fmt=new Intl.NumberFormat('es-PY',{maximumFractionDigits:2});
const num=n=>fmt.format(Math.abs(n)<1e-6?0:n);
function svg(tag,attrs,par){
 const n=document.createElementNS(svgNs,tag);
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
 par.append(n);return n;
}
function project([x,y,z]){return [325+(x-z)*27,240+(x+z)*13-y*32];}
function poly(group,points,attrs){return svg('polygon',{points:points.map(p=>project(p).join(',')).join(' '),...attrs},group);}
function line(group,a,b,attrs={}){
 const [x1,y1]=project(a),[x2,y2]=project(b);
 return svg('line',{x1,y1,x2,y2,...attrs},group);
}
function drawGrid(){
 const grid=$('grid');
 for(let i=-5;i<=5;i++){
  line(grid,[-5,0,i],[5,0,i],{stroke:'#284660'});
  line(grid,[i,0,-5],[i,0,5],{stroke:'#284660'});
 }
 for(const [axis,v,c] of [['X',[5,0,0],'#f8a9a8'],['Y',[0,5,0],'#a5e6be'],['Z',[0,0,5],'#9dc3ff']]){
  line(grid,[0,0,0],v,{stroke:c,'stroke-width':2});
  const [x,y]=project(v);
  svg('text',{x:x+5,y:y-4,fill:c},grid).textContent=axis;
 }
}
const flatten=verts=>verts.reduce((a,p)=>add(a,p),[0,0,0]).map(x=>x/verts.length);
const camera=[1,.82,1];
const block=[[-.45,-.38,-.38],[.45,-.38,-.38],[.45,.38,-.38],[-.45,.38,-.38],[-.45,-.38,.38],[.45,-.38,.38],[.45,.38,.38],[-.45,.38,.38]];
const solid=[[3,7,6,2],[1,2,6,5],[0,1,5,4],[0,3,2,1],[4,5,6,7],[0,4,7,3]];
const arrow2=[[-.17,-.65],[.17,-.65],[.17,.12],[.38,.12],[0,.75],[-.38,.12],[-.17,.12]];
const arrow=arrow2.map(([x,z])=>[x,-.18,z]).concat(arrow2.map(([x,z])=>[x,.18,z]));
const arrowFaces=[[0,1,2,3,4,5,6],[7,8,9,10,11,12,13],...arrow2.map((_,i)=>[i,(i+1)%7,7+(i+1)%7,7+i])];
function makeFaces(local,faces,location,yaw,pitch,scale,palette){
 const vertices=local.map(p=>add(location,rotate(times(p,scale),yaw,pitch)));
 return faces.map((indices,i)=>{
  const points=indices.map(j=>vertices[j]);
  return {points,depth:dot(flatten(points),camera),fill:palette[i%palette.length]};
 });
}
function shadow(group,p,c){
 const [cx,cy]=project([p[0],0,p[2]]);
 svg('ellipse',{cx,cy,rx:17,ry:7,fill:c,opacity:.24},group);
 line(group,[p[0],0,p[2]],p,{stroke:c,'stroke-opacity':.65,'stroke-dasharray':'4 4'});
}
function draw(mode,input,s){
 const models=$('models');models.replaceChildren();
 const t=[input.x,input.y,input.z];
 const coords=[project(t),project(s.position)];
 const x0=Math.min(0,...coords.map(p=>p[0]-50)),y0=Math.min(0,...coords.map(p=>p[1]-50));
 const x1=Math.max(650,...coords.map(p=>p[0]+50)),y1=Math.max(390,...coords.map(p=>p[1]+50));
 $('scene').setAttribute('viewBox',[x0,y0,x1-x0,y1-y0].join(' '));
 shadow(models,t,'#c997ff');shadow(models,s.position,'#65dfaa');
 if(mode!=='none')line(models,s.position,t,{stroke:'#f4e6ff','stroke-width':1.6,'stroke-opacity':.62,'stroke-dasharray':'6 5'});
 const targetFaces=makeFaces(block,solid,t,input.yaw,input.pitch,input.scale,['#dfbaff','#ba83f0','#6f419d','#8756c2','#a871dc','#a16fcf']);
 const sourceFaces=makeFaces(arrow,arrowFaces,s.position,s.yaw,s.pitch,s.scale,['#387969','#79eabb','#4ca78c','#5ac7a0','#4c9b8a']);
 for(const f of [...targetFaces,...sourceFaces].sort((a,b)=>a.depth-b.depth))poly(models,f.points,{fill:f.fill,stroke:'#101d30','stroke-width':1.5});
 const end=add(s.position,rotate([0,0,s.scale*.92],s.yaw,s.pitch));
 line(models,s.position,end,{stroke:'#c3ffdf','stroke-width':2.2});
 const [tx,ty]=project(t),[sx,sy]=project(s.position);
 const near=Math.hypot(tx-sx,ty-sy)<95;
 svg('text',{x:Math.min(562,tx+12),y:ty-24,fill:'#e8ceff'},models).textContent='Objetivo';
 svg('text',{x:Math.min(583,Math.max(6,sx+(near?-90:12))),y:sy+(near?30:-17),fill:'#aaffd6'},models).textContent='Flecha';
}
function update(){
 const input=Object.fromEntries(ids.map(k=>[k,Number($(k).value)]));
 const selected=$('mode').value, active=$('active').checked,mode=active?selected:'none';
 $('active').disabled=selected==='none';
 $('parentOffset').hidden=selected!=='parent';
 const localOffset=offsetIds.map(id=>Number($(id).value));
 for(const id of ids)$(id+'Value').textContent=num(input[id])+(['yaw','pitch'].includes(id)?'°':id==='scale'?'×':'');
 offsetIds.forEach((id,i)=>{$(id+'Value').textContent=num(localOffset[i]);$(id).disabled=$('locked').checked;});
 const source=active?resolve(mode,input,localOffset):frozenPose||lastPose;
 lastPose=source;
 $('rule').textContent=(!active?'Vínculo desactivado: la flecha queda en su última posición, giro y tamaño. Elegido: ':'')+rules[selected];
 $('outPosition').textContent=source.position.map(num).join(' / ');
 $('outRotation').textContent=num(source.yaw)+'° / '+num(source.pitch)+'°';
 $('outScale').textContent=num(source.scale)+'×';
 const dist=sub([input.x,input.y,input.z],initialPosition);
 $('status').textContent=(mode==='aim'||mode==='look')&&Math.hypot(dist[0],dist[2])<eps?'Con los centros alineados en X y Z, no hace falta girar en horizontal.':mode==='none'?'La línea verde indica hacia dónde apunta la flecha.':'La línea punteada conecta ambos objetos; la línea verde indica hacia dónde apunta la flecha.';
 draw(mode,input,source);
}
drawGrid();
for(const k of ids)$(k).addEventListener('input',update);
for(const k of offsetIds)$(k).addEventListener('input',update);
$('locked').addEventListener('change',update);
$('active').addEventListener('change',()=>{frozenPose=$('active').checked?null:lastPose;update();});
$('mode').addEventListener('change',()=>{
 if($('mode').value==='none'){$('active').checked=true;frozenPose=null;}
 update();
});
$('reset').addEventListener('click',()=>{
 for(const k of ids)$(k).value=defaults[k];
 offsetIds.forEach((k,i)=>{$(k).value=offset[i];});
 $('active').checked=true;$('locked').checked=true;frozenPose=null;
 $('mode').value='none';update();$('mode').focus();
});
update();
}());
