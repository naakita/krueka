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
    wind: 0
  };
}

function readTerrain(obj) {
  const n = TERRAIN_SIDE ** 2;
  if (!obj || obj.format !== 'krueka-terreno-v1' || obj.side !== TERRAIN_SIDE ||
      !Array.isArray(obj.heights) || !Array.isArray(obj.trees) ||
      obj.heights.length !== n || obj.trees.length !== n ||
      !obj.heights.every(h => Number.isInteger(h) && h >= 0 && h <= MAX_HEIGHT) ||
      !obj.trees.every(t => t === null || Object.hasOwn(LEAF_COLORS, t)) ||
      ![0, 1, 2].includes(obj.wind)) throw new Error('El terreno no tiene el formato válido de esta práctica.');
  return {format: 'krueka-terreno-v1', side: TERRAIN_SIDE, heights: [...obj.heights], trees: [...obj.trees], wind: obj.wind};
}

function changeTerrain(model, idx, action, leaf) {
  const i = idx % TERRAIN_SIDE, j = Math.floor(idx / TERRAIN_SIDE);
  const previousHeight = model.heights[idx];
  switch (action) {
    case 'raise': model.heights[idx] = Math.min(MAX_HEIGHT, previousHeight + 1); break;
    case 'lower': model.heights[idx] = Math.max(0, previousHeight - 1); break;
    case 'flatten': model.heights[idx] = INITIAL_HEIGHT; break;
    case 'smooth': {
      const samples = [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]
        .filter(([x,y]) => x >= 0 && x <= LAST && y >= 0 && y <= LAST)
        .map(([x,y]) => model.heights[y * TERRAIN_SIDE + x]);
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

function terrainObj(model) {
  const out = ['# Krueka: malla de suelo, sin vegetacion, color ni animacion', 'o Terreno_Krueka'];
  for (let j=0;j<TERRAIN_SIDE;j++) for (let i=0;i<TERRAIN_SIDE;i++) {
    out.push(`v ${i} ${(model.heights[j*TERRAIN_SIDE+i]*0.4).toFixed(1)} ${j}`);
  }
  for (let j=0;j<LAST;j++) for (let i=0;i<LAST;i++) {
    const a = j*TERRAIN_SIDE+i+1, b=a+1, c=a+TERRAIN_SIDE, d=c+1;
    out.push(`f ${a} ${c} ${b}`, `f ${b} ${c} ${d}`);
  }
  return out.join('\n')+'\n';
}

function startTerrainLab() {
  const el=id=>document.getElementById(id);
  const grid=el('grid'), ctx=el('scene').getContext('2d'), status=el('status');
  let terrain=makeTerrain(), history=[], selected=24, angle=0, frame=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons=[];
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
    for(let j=0;j<LAST;j++)for(let i=0;i<LAST;i++){
      for(const triangle of [[[i,j],[i+1,j],[i,j+1]],[[i+1,j],[i+1,j+1],[i,j+1]]]){
        const pts=triangle.map(([x,y])=>p(x,y));
        const h=Math.round(triangle.reduce((sum,[x,y])=>sum+terrain.heights[y*TERRAIN_SIDE+x],0)/3);
        surface.push({depth:pts.reduce((sum,v)=>sum+v[2],0)/3,render:()=>path(pts,heights[h],'#8fae92')});
      }
    }
    for(let i=0;i<buttons.length;i++){
      const x=i%TERRAIN_SIDE,y=Math.floor(i/TERRAIN_SIDE),xy=p(x,y);
      if(terrain.trees[i]) {
        const color=LEAF_COLORS[terrain.trees[i]], sway=Math.sin(time/380+x+y*.7)*terrain.wind*4;
        surface.push({depth:xy[2]+.05,render:()=>{
          const [px,py]=xy;
          ctx.fillStyle='#694634';ctx.fillRect(px-3,py-29,6,30);
          path([[px-16,py-18],[px-17+sway,py-38],[px-5+sway,py-54],[px+8+sway,py-53],[px+20+sway,py-36],[px+17,py-18]],color,'#243e35');
          path([[px+sway,py-51],[px+16+sway,py-35],[px+17,py-18],[px-2,py-24]],'#10352249');
        }});
      }
    }
    surface.sort((a,b)=>a.depth-b.depth).forEach(t=>t.render());
    const [x,y]=p(selected%TERRAIN_SIDE,Math.floor(selected/TERRAIN_SIDE));
    ctx.beginPath();ctx.ellipse(x,y,11,5,0,0,2*Math.PI);
    ctx.fillStyle='#f7e2a3';ctx.fill();
    ctx.beginPath();ctx.ellipse(x,y,12,6,0,0,2*Math.PI);
    ctx.strokeStyle='#1c374a';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#d6ebed';ctx.font='21px system-ui';ctx.fillText('Vista '+(angle+1)+' de 4',25,42);
    if(terrain.wind && !reduce.matches && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function refresh(message) {
    status.textContent=message;
    buttons.forEach((b,i)=>{
      const tree=terrain.trees[i];
      b.textContent=String(terrain.heights[i])+(tree?'♣':'');
      b.setAttribute('aria-label',`Fila ${Math.floor(i/TERRAIN_SIDE)+1}, columna ${i%TERRAIN_SIDE+1}: altura ${terrain.heights[i]}${tree?', con árbol':''}`);
      b.classList.toggle('tree',Boolean(tree));b.classList.toggle('selected',i===selected);b.tabIndex=i===selected?0:-1;
    });
    const relief=Math.max(...terrain.heights)-Math.min(...terrain.heights);
    const trees=terrain.trees.filter(Boolean).length;
    el('scene').setAttribute('aria-label',`Vista isométrica del terreno, lado ${angle+1}, diferencia de altura ${relief}, árboles ${trees}.`);
    el('undo').disabled=!history.length;
    el('wind').value=String(terrain.wind);
    cancelAnimationFrame(frame); draw();
  }
  function checkpoint(previous) {
    history.push(previous); if(history.length>30) history.shift();
  }
  for (let i=0;i<TERRAIN_SIDE**2;i++) {
    const b=document.createElement('button');b.type='button';
    b.addEventListener('click',()=>{
      selected=i;const backup=readTerrain(terrain);
      const changed=changeTerrain(terrain,i,el('tool').value,el('leaf').value);
      if(changed) checkpoint(backup);
      const coord=`Fila ${Math.floor(i/TERRAIN_SIDE)+1}, columna ${i%TERRAIN_SIDE+1}: altura ${terrain.heights[i]}`;
      refresh(changed ? coord+(terrain.trees[i] ? ', con árbol.' : '.') : coord+'. No hubo cambio.');
    });
    b.addEventListener('keydown',event=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      let x=i%TERRAIN_SIDE,y=Math.floor(i/TERRAIN_SIDE);
      x=Math.max(0,Math.min(LAST,x+(event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0)));
      y=Math.max(0,Math.min(LAST,y+(event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0)));
      selected=y*TERRAIN_SIDE+x;
      refresh('Elegiste fila '+(y+1)+', columna '+(x+1)+'.');
      buttons[selected].focus();
    });
    grid.append(b);buttons.push(b);
  }
  el('wind').addEventListener('change',()=>{
    checkpoint(readTerrain(terrain));terrain.wind=Number(el('wind').value);
    refresh(terrain.wind?'Viento activado en la vista.':'Viento apagado.');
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

if(typeof module==='object') module.exports={makeTerrain,readTerrain,changeTerrain,terrainObj};
else startTerrainLab();
