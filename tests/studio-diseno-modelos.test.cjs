const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const scope={};scope.window=scope;
vm.runInNewContext(fs.readFileSync(require.resolve('../js/club-studio-diseno-modelos.js'),'utf8'),scope);
const D=scope.StudioDisenoModelos;
test('seis diseños originales multicapas y seis colores exportan JSON nativo sin duplicados',()=>{
 const limits=new Set(['#2783de','#46a171','#e7a33e','#e56458','#9b70d2','#f4d95c']);
 const pics=new Set();
 for(const key of ['casa','edificio','urbano','guardian','cofre','robot']){
  const model=D.template(key),files=D.filesFor(model),out=JSON.parse(files['modelo-3d.json']);
  assert.equal(files['tipo-club.txt'],'dibujos');assert.equal(D.isDesign({files}),true);
  assert.deepEqual(Object.keys(out),['titulo','bloques']);
  assert.ok(out.bloques.length>10&&new Set(out.bloques.map(b=>b.z)).size===4);
  assert.ok(out.bloques.every(b=>limits.has(b.color)));
  assert.equal(new Set(out.bloques.map(b=>JSON.stringify([b.x,b.y,b.z]))).size,out.bloques.length);
  pics.add(D.svg(model,0));
 }
 assert.equal(pics.size,6);assert.equal(D.template('vacio').bloques.length,0);
});
test('formas reutilizables: tamaños, espejo sin repeticiones y recorte dentro del tablero',()=>{
 const take=(...args)=>JSON.parse(JSON.stringify(D.stampCells(...args)));
 assert.deepEqual(take('cell',0,0),{cells:[0],clipped:false});
 assert.deepEqual(take('bar',3,3,true),{cells:[26,27,28,29],clipped:false});
 assert.deepEqual(take('square',0,0,true),{cells:[0,1,6,7,8,9,14,15],clipped:true});
 assert.equal(take('square',3,3).cells.length,9);
 const disk=take('disk',3,3);
 assert.equal(disk.cells.length,21);assert.equal(disk.clipped,false);
 for(const x of [0,7])for(const y of [0,7]){
  const {cells,clipped}=take('disk',x,y,true);
  assert.equal(clipped,true);
  assert.ok(cells.every(c=>c>=0&&c<64));
  assert.equal(new Set(cells).size,cells.length);
  assert.ok(cells.every(c=>cells.includes(Math.floor(c/8)*8+7-c%8)));
 }
 assert.throws(()=>D.stampCells('foo',0,0),/forma/);
 assert.throws(()=>D.stampCells('cell',8,0),/casilla/);
});
test('rotar cambia la perspectiva, no los datos; rechaza posiciones o colores inválidos y escapa título',()=>{
 const data=D.template('guardian'),original=JSON.stringify(data);
 assert.notEqual(D.svg(data),D.svg(data,1));assert.equal(JSON.stringify(data),original);
 const first=data.bloques[0];
 assert.throws(()=>D.model({...data,bloques:[first,first]}),/misma casilla/);
 assert.throws(()=>D.model({...data,bloques:[{...first,x:8}]}),/fuera de la cuadrícula/);
 assert.throws(()=>D.model({...data,bloques:[{...first,color:'#000000'}]}),/fuera de la cuadrícula/);
 const files=D.filesFor({...data,titulo:'"><script>alert(1)</script>'});
 assert.doesNotMatch(files['index.html'],/<script>/);assert.match(files['index.html'],/&lt;script&gt;/);
});
test('los componentes coloreables mantienen las mismas caras marcadas aunque se gire la vista',()=>{
 const data=D.template('robot'),b=data.bloques[0],key=b.x+':'+b.y+':'+b.z;
 const hits=(...args)=>(D.svg(data,...args).match(/data-ka-roof="true"/g)||[]).length;
 assert.ok(hits(0,{paintRoof:true})>3,'se conserva el contrato de la casa inicial');
 assert.equal(hits(0,{}),0);
 for(const angle of [0,1,2,3])assert.equal(hits(angle,{paintTarget:[key]}),3);
 assert.equal(hits(0,{paintRoof:true,paintTarget:[]}),0,'una máscara vacía no convierte el techo en objetivo');
});
