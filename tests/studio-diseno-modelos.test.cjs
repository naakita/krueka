const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const scope={};scope.window=scope;
vm.runInNewContext(fs.readFileSync(require.resolve('../js/club-studio-diseno-modelos.js'),'utf8'),scope);
const D=scope.StudioDisenoModelos;
test('cuatro diseños originales multicapas y seis colores exportan JSON nativo sin duplicados',()=>{
 const limits=new Set(['#2783de','#46a171','#e7a33e','#e56458','#9b70d2','#f4d95c']);
 const pics=new Set();
 for(const key of ['casa','edificio','urbano','guardian']){
  const model=D.template(key),files=D.filesFor(model),out=JSON.parse(files['modelo-3d.json']);
  assert.equal(files['tipo-club.txt'],'dibujos');assert.equal(D.isDesign({files}),true);
  assert.deepEqual(Object.keys(out),['titulo','bloques']);
  assert.ok(out.bloques.length>10&&new Set(out.bloques.map(b=>b.z)).size===4);
  assert.ok(out.bloques.every(b=>limits.has(b.color)));
  assert.equal(new Set(out.bloques.map(b=>JSON.stringify([b.x,b.y,b.z]))).size,out.bloques.length);
  pics.add(D.svg(model,0));
 }
 assert.equal(pics.size,4);assert.equal(D.template('vacio').bloques.length,0);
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
