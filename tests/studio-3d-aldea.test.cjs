const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..','js'),c={};c.window=c;
for(const file of ['club-studio-kits.js','club-studio-3d.js','club-studio-3d-toolbox.js'])vm.runInNewContext(fs.readFileSync(path.join(dir,file),'utf8'),c);
const tool=c.Krueka3DToolbox,mesh=c.Studio3D.villageMesh;
test('cuatro moldes distintos, con detalle acotado y sin depender de imágenes',()=>{
 const pieces=tool.library().filter(p=>p.category==='aldea');
 assert.equal(pieces.length,4);
 const signatures=new Set();
 for(const p of pieces){
  const part=tool.parsePiece(JSON.stringify(p)).objects[0];
  const count=(o,details)=>{
   const geometry=[],push=(...a)=>geometry.push(a);
   mesh(o,{x:0,z:0},push,push,details);return geometry;
  };
  const hires=count(part,true);
  assert.ok(hires.length>10&&hires.length<45);
  assert.ok(count(part,false).length<hires.length);
  signatures.add(JSON.stringify(count({...part,color:'#ffffff'},true)));
  assert.notEqual(JSON.stringify(hires),JSON.stringify(count({...part,color:'#446677',size:2,height:3},true)));
  const state=c.Studio3D.normalise({objects:[part]});
  assert.equal(state.objects[0].type,part.type);
  const obj=tool.exportObj(state);
  assert.match(obj,/_pieza_12/);
  const vertices=obj.split('\n').filter(x=>x.startsWith('v ')).length;
  assert.ok(obj.split('\n').filter(x=>x.startsWith('f ')).every(face=>face.slice(2).split(' ').every(n=>Number(n)>0&&Number(n)<=vertices)));
 }
 assert.equal(signatures.size,4);
});
test('Aldea completa se agrega como ambiente o se abre como reto sin romper las rutas',()=>{
 const p=tool.library().find(p=>p.category==='ambiente'&&p.name==='Aldea del Molino');
 const seed=c.StudioKits.read(tool.initialWorld());
 const next=tool.mergePiece(seed,tool.parsePiece(JSON.stringify(p)));
 assert.equal(next.objects[0].id,seed.objects[0].id);
 assert.equal(tool.validate(next).ok,true);
 assert.equal(next.objects.filter(o=>o.type.startsWith('village-')).length,6);
 const cfg=c.StudioKits.read(tool.starterWorld('riverside'));
 assert.equal(tool.validate(cfg).ok,true);
 assert.equal(cfg.objects.filter(o=>o.type==='crystal').length,3);
 const blocked=tool.validate({...seed,objects:[...seed.objects,{...p.objects[0],x:0,z:11}]});
 assert.equal(blocked.ok,false);
});
