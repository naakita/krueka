'use strict';

const TERRAIN_SIDE = 7;
const LAST = TERRAIN_SIDE - 1;
const MAX_HEIGHT = 6;
const INITIAL_HEIGHT = 2;
const LEAF_COLORS = Object.freeze({green: '#6eab4c', gold: '#d4983b', pine: '#448d79'});

function makeTerrain() {
  return {
    format: 'krueka-terreno-v1',
    side: TERRAIN_SIDE,
    heights: Array(TERRAIN_SIDE ** 2).fill(INITIAL_HEIGHT),
    trees: Array(TERRAIN_SIDE ** 2).fill(null),
    holes: Array(LAST ** 2).fill(false),
    wind: 0,
    windMode: 'directional'
  };
}

function readTerrain(obj) {
  const n = TERRAIN_SIDE ** 2;
  if (!obj || obj.format !== 'krueka-terreno-v1' || obj.side !== TERRAIN_SIDE ||
      !Array.isArray(obj.heights) || !Array.isArray(obj.trees) ||
      obj.heights.length !== n || obj.trees.length !== n ||
      !obj.heights.every(h => Number.isInteger(h) && h >= 0 && h <= MAX_HEIGHT) ||
      !obj.trees.every(t => t === null || Object.hasOwn(LEAF_COLORS, t)) ||
      (Object.hasOwn(obj, 'holes') && (!Array.isArray(obj.holes) ||
        obj.holes.length !== LAST ** 2 || !obj.holes.every(h => typeof h === 'boolean'))) ||
      (Object.hasOwn(obj, 'windMode') && !['directional','radial'].includes(obj.windMode)) ||
      ![0, 1, 2].includes(obj.wind)) throw new Error('El terreno no tiene el formato válido de esta práctica.');
  return {format: 'krueka-terreno-v1', side: TERRAIN_SIDE, heights: [...obj.heights], trees: [...obj.trees], holes: obj.holes ? [...obj.holes] : Array(LAST ** 2).fill(false), wind: obj.wind, windMode: obj.windMode || 'directional'};
}

function faceTool(action) { return action === 'hole' || action === 'fill'; }

function brushFootprint(x, y, side, diameter = 1, shape = 'round', angle = 0, spacing = 1) {
  if (![LAST, TERRAIN_SIDE].includes(side) || !Number.isInteger(x) || !Number.isInteger(y) ||
      x < 0 || y < 0 || x >= side || y >= side) return [];
  if (![1,3,5].includes(diameter)) diameter=1;
  if (![0,45,90,135].includes(angle)) angle=0;
  if (![1,2].includes(spacing)) spacing=1;
  const range=(diameter-1)/2, major=diameter/2;
  const oval=shape==='oval', minor=oval?major*0.54:major;
  const rad=(oval?angle:0)*Math.PI/180, cos=Math.cos(rad), sin=Math.sin(rad);
  const points=[];
  for(let dy=-range;dy<=range;dy++) for(let dx=-range;dx<=range;dx++) {
    if(dx%spacing || dy%spacing || x+dx<0 || y+dy<0 || x+dx>=side || y+dy>=side) continue;
    const u=dx*cos+dy*sin, v=-dx*sin+dy*cos;
    if((u/major)**2+(v/minor)**2<=1+1e-10) points.push((y+dy)*side+x+dx);
  }
  return points;
}

function changeTerrain(model, idx, action, leaf, before=model.heights) {
  if(faceTool(action)) {
    if(!Number.isInteger(idx) || idx<0 || idx>=LAST**2) return false;
    const target=action==='hole';
    if(model.holes[idx]===target) return false;
    model.holes[idx]=target;
    return true;
  }
  if(!Number.isInteger(idx) || idx<0 || idx>=TERRAIN_SIDE**2) return false;
  const i = idx % TERRAIN_SIDE, j = Math.floor(idx / TERRAIN_SIDE);
  const previousHeight = model.heights[idx];
  switch (action) {
    case 'raise': model.heights[idx] = Math.min(MAX_HEIGHT, previousHeight + 1); break;
    case 'lower': model.heights[idx] = Math.max(0, previousHeight - 1); break;
    case 'flatten': model.heights[idx] = INITIAL_HEIGHT; break;
    case 'smooth': {
      const samples = [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]
        .filter(([x,y]) => x >= 0 && x <= LAST && y >= 0 && y <= LAST)
        .map(([x,y]) => before[y * TERRAIN_SIDE + x]);
      model.heights[idx] = Math.round((previousHeight + samples.reduce((a,b) => a+b, 0)) / (samples.length+1));
      break;
    }
    case 'tree': {
      if (!Object.hasOwn(LEAF_COLORS, leaf)) return false;
      model.trees[idx] = model.trees[idx] === leaf ? null : leaf;
      return true;
    }
    default: return false;
  }
  return previousHeight !== model.heights[idx];
}

function windVector(mode,x,y,strength,time) {
  const amplitude=Number(strength)*(0.11+Math.sin(time/380)*0.06);
  if(mode!=='radial') return [amplitude,0];
  const dx=x-LAST/2,dy=y-LAST/2,distance=Math.hypot(dx,dy);
  if(distance===0) return [0,0];
  const f=amplitude/(distance*(1+0.38*distance));
  return [dx*f,dy*f];
}

function terrainFaces(model) {
  const faces=[];
  for (let j=0;j<LAST;j++) for (let i=0;i<LAST;i++) {
    if(model.holes?.[j*LAST+i]) continue;
    faces.push([[i,j],[i,j+1],[i+1,j]],[[i+1,j],[i,j+1],[i+1,j+1]]);
  }
  return faces;
}

function terrainObj(model) {
  const out = ['# Krueka: malla de suelo, sin vegetacion, color ni animacion', 'o Terreno_Krueka'];
  for (let j=0;j<TERRAIN_SIDE;j++) for (let i=0;i<TERRAIN_SIDE;i++) {
    out.push(`v ${i} ${(model.heights[j*TERRAIN_SIDE+i]*0.4).toFixed(1)} ${j}`);
  }
  for(const tri of terrainFaces(model)) out.push('f '+tri.map(([x,y])=>y*TERRAIN_SIDE+x+1).join(' '));
  return out.join('\n')+'\n';
}

function startTerrainLab() {
  const el=id=>document.getElementById(id);
  const grid=el('grid'), ctx=el('scene').getContext('2d'), status=el('status');
  let terrain=makeTerrain(), history=[], selected=24, angle=0, frame=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons=[];
  const isFace=()=>faceTool(el('tool').value);
  const gridSide=()=>isFace()?LAST:TERRAIN_SIDE;
  const footprint=()=>brushFootprint(selected%TERRAIN_SIDE,Math.floor(selected/TERRAIN_SIDE),gridSide(),
    Number(el('diameter').value),el('shape').value,Number(el('rotation').value),Number(el('spacing').value));
  const heights=['#415b6f','#436674','#477c64','#4c8357','#7c9057','#9b985d','#ad9e6e'];
  function point(i,j,height) {
    let a=i, b=j;
    for(let spin=0;spin<angle;spin++) [a,b]=[LAST-b,a];
    return [400+(a-b)*51, 175+(a+b)*24-height*24, a+b, a];
  }
  function path(points,fill,stroke) {
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
  }
  function draw(time=0) {
    ctx.clearRect(0,0,800,540);
    const gradient=ctx.createLinearGradient(0,0,0,540);
    gradient.addColorStop(0,'#203d62');gradient.addColorStop(1,'#0d2137');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,800,540);
    const border=[[0,0],[LAST,0],[LAST,LAST],[0,LAST]];
    const base=border.map(([x,y])=>point(x,y,-.8));
    path(base.map(([x,y])=>[x,y+9]), '#071725');
    path(base, '#253d4a', '#66958e');
    const p=(i,j)=>point(i,j,terrain.heights[j*TERRAIN_SIDE+i]);
    const surface=[];
    for(const triangle of terrainFaces(terrain)){
      const pts=triangle.map(([x,y])=>p(x,y));
      const h=Math.round(triangle.reduce((sum,[x,y])=>sum+terrain.heights[y*TERRAIN_SIDE+x],0)/3);
      surface.push({depth:pts.reduce((sum,v)=>sum+v[2],0)/3,render:()=>path(pts,heights[h],'#8fae92')});
    }
    for(let i=0;i<buttons.length;i++){
      const x=i%TERRAIN_SIDE,y=Math.floor(i/TERRAIN_SIDE),xy=p(x,y);
      if(terrain.trees[i]) {
        const color=LEAF_COLORS[terrain.trees[i]];
        const [dx,dy]=windVector(terrain.windMode,x,y,terrain.wind,time);
        const [sx,sy]=p(x,y);
        const displaced=point(x+dx,y+dy,terrain.heights[y*TERRAIN_SIDE+x]);
        const sway=displaced[0]-sx, drift=displaced[1]-sy;
        surface.push({depth:xy[2]+.05,render:()=>{
          const [px,py]=xy;
          ctx.fillStyle='#694634';ctx.fillRect(px-3,py-29,6,30);
          path([[px-16,py-18],[px-17+sway,py-38+drift],[px-5+sway,py-54+drift],[px+8+sway,py-53+drift],[px+20+sway,py-36+drift],[px+17,py-18]],color,'#243e35');
          path([[px+sway,py-51+drift],[px+16+sway,py-35+drift],[px+17,py-18],[px-2,py-24]],'#10352249');
        }});
      }
    }
    surface.sort((a,b)=>a.depth-b.depth).forEach(t=>t.render());
    const col=selected%TERRAIN_SIDE, row=Math.floor(selected/TERRAIN_SIDE);
    let [x,y]=p(col,row);
    if(isFace()){
      const selectedFace=[p(col,row),p(col+1,row),p(col+1,row+1),p(col,row+1)];
      x=selectedFace.reduce((sum,v)=>sum+v[0],0)/4;
      y=selectedFace.reduce((sum,v)=>sum+v[1],0)/4;
    }
    ctx.beginPath();ctx.ellipse(x,y,11,5,0,0,2*Math.PI);
    ctx.fillStyle='#f7e2a3';ctx.fill();
    ctx.beginPath();ctx.ellipse(x,y,12,6,0,0,2*Math.PI);
    ctx.strokeStyle='#1c374a';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#d6ebed';ctx.font='21px system-ui';ctx.fillText('Vista '+(angle+1)+' de 4',25,42);
    if(terrain.wind && !reduce.matches && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function refresh(message) {
    status.textContent=message;
    const side=gridSide(), faces=isFace(), brush=new Set(footprint());
    grid.classList.toggle('faces',faces);
    el('rotation').disabled=el('shape').value!=='oval';
    buttons.forEach((b,i)=>{
      const y=Math.floor(i/TERRAIN_SIDE), x=i%TERRAIN_SIDE, si=y*side+x;
      b.hidden=x>=side||y>=side;
      if(b.hidden){b.tabIndex=-1;return;}
      const tree=terrain.trees[i], hole=faces&&terrain.holes[si];
      b.textContent=faces?(hole?'○':'■'):String(terrain.heights[i])+(tree?'♣':'');
      b.setAttribute('aria-label',`Fila ${y+1}, columna ${x+1}: `+(faces?(hole?'hueco abierto':'suelo firme'):`altura ${terrain.heights[i]}${tree?', con árbol':''}`));
      b.classList.toggle('tree',!faces&&Boolean(tree));b.classList.toggle('hole',hole);
      b.classList.toggle('brushed',brush.has(si));b.classList.toggle('selected',i===selected);b.tabIndex=i===selected?0:-1;
    });
    const relief=Math.max(...terrain.heights)-Math.min(...terrain.heights);
    const trees=terrain.trees.filter(Boolean).length, holes=terrain.holes.filter(Boolean).length;
    el('scene').setAttribute('aria-label',`Vista isométrica del terreno, lado ${angle+1}, diferencia de altura ${relief}, árboles ${trees}, huecos ${holes}.`);
    el('brush-help').textContent=`La guía punteada señala ${brush.size} ${brush.size===1?'casilla':'casillas'} del pincel. `+(faces?'Estás editando caras del suelo.':'Estás editando puntos de altura.');
    el('undo').disabled=!history.length;
    el('wind').value=String(terrain.wind);
    el('wind-mode').value=terrain.windMode;
    cancelAnimationFrame(frame); draw();
  }
  function checkpoint(previous) {
    history.push(previous); if(history.length>30) history.shift();
  }
  for (let i=0;i<TERRAIN_SIDE**2;i++) {
    const b=document.createElement('button');b.type='button';
    b.addEventListener('click',()=>{
      selected=i;const backup=readTerrain(terrain), action=el('tool').value, leaf=el('leaf').value;
      const changes=footprint().reduce((sum,cell)=>sum+Number(changeTerrain(terrain,cell,action,leaf,backup.heights)),0);
      if(changes) checkpoint(backup);
      const coord=`Fila ${Math.floor(i/TERRAIN_SIDE)+1}, columna ${i%TERRAIN_SIDE+1}`;
      refresh(coord+`: ${changes} ${changes===1?'casilla cambiada':'casillas cambiadas'}.`);
    });
    b.addEventListener('keydown',event=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      let x=i%TERRAIN_SIDE,y=Math.floor(i/TERRAIN_SIDE), limit=gridSide()-1;
      x=Math.max(0,Math.min(limit,x+(event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0)));
      y=Math.max(0,Math.min(limit,y+(event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0)));
      selected=y*TERRAIN_SIDE+x;
      refresh('Elegiste fila '+(y+1)+', columna '+(x+1)+'.');
      buttons[selected].focus();
    });
    grid.append(b);buttons.push(b);
  }
  for(const control of ['tool','diameter','shape','rotation','spacing'])el(control).addEventListener('change',()=>{
    const limit=gridSide()-1;
    selected=Math.min(limit,Math.floor(selected/TERRAIN_SIDE))*TERRAIN_SIDE+Math.min(limit,selected%TERRAIN_SIDE);
    refresh('Pincel actualizado. Tocá el mapa para aplicarlo.');
  });
  el('wind').addEventListener('change',()=>{
    checkpoint(readTerrain(terrain));terrain.wind=Number(el('wind').value);
    refresh(terrain.wind?'Viento activado en la vista.':'Viento apagado.');
  });
  el('wind-mode').addEventListener('change',()=>{
    checkpoint(readTerrain(terrain));terrain.windMode=el('wind-mode').value;
    refresh(terrain.windMode==='radial'?'Viento esférico: sale desde el centro.':'Viento direccional: una sola dirección.');
  });
  el('undo').addEventListener('click',()=>{if(history.length){terrain=history.pop();refresh('Último cambio deshecho.');}});
  el('reset').addEventListener('click',()=>{checkpoint(readTerrain(terrain));terrain=makeTerrain();refresh('Práctica restablecida. Podés deshacer.');});
  el('orbit').addEventListener('click',()=>{angle=(angle+1)%4;refresh('Giraste la vista; el terreno no cambió.');});
  reduce.addEventListener('change',()=>refresh('La vista respeta la preferencia de movimiento.'));
  document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);if(!document.hidden) draw();});
  function saveAs(name,type,value) {
    const url=URL.createObjectURL(new Blob([value],{type}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  el('save').addEventListener('click',()=>saveAs('krueka-terreno.json','application/json',JSON.stringify(terrain,null,2)));
  el('obj').addEventListener('click',()=>saveAs('krueka-suelo.obj','text/plain',terrainObj(terrain)));
  el('load').addEventListener('change',async event=>{
    const file=event.target.files[0];if(!file) return;
    event.target.value='';
    if(file.size>8192){refresh('El archivo supera el tamaño de 8 KB.');return;}
    try{
      const next=readTerrain(JSON.parse(await file.text()));
      checkpoint(readTerrain(terrain));terrain=next;refresh('Terreno reabierto. Podés deshacer.');
    } catch {
      refresh('No se pudo abrir: elegí un JSON válido descargado en este laboratorio.');
    }
  });
  refresh('Elegí una herramienta y editá una casilla.');
}

if(typeof module==='object') module.exports={makeTerrain,readTerrain,changeTerrain,brushFootprint,windVector,terrainFaces,terrainObj};
else startTerrainLab();
