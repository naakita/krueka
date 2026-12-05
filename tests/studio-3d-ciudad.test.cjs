const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx={};ctx.window=ctx;
for(const file of ['club-studio-kits.js','club-studio-3d.js','club-studio-3d-toolbox.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js',file),'utf8'),ctx);
const E=ctx.Studio3D,T=ctx.Krueka3DToolbox;
test('plantilla urbana original: 4 usos, catálogo independiente y sólo motor reconocido',()=>{
 const files=T.starterWorld('mirador'),cfg=ctx.StudioKits.read(files);
 assert.equal(cfg.cityPlan,true);
 assert.equal(cfg.objects.length,47);
 assert.deepEqual([...new Set(cfg.objects.map(o=>o.cityStyle).filter(Boolean))].sort(),['housing','park','shops','tower']);
 assert.ok(E.canUpgradePieceEngine(files['game.js']));assert.ok(E.canUpgradePieceEngine(E.create()['game.js']));
 assert.ok(files['game.js'].length<120000);assert.ok(Object.values(files).join('').length<220000);
 assert.doesNotThrow(()=>new vm.Script(files['game.js']));assert.doesNotThrow(()=>new vm.Script(E.previewFiles(files,true)['game.js']));
 assert.equal(ctx.StudioKits.read(T.starterWorld('district')).cityPlan,undefined);
});
test('carreteras exactas: desconexiones no se cruzan y los autos sólo usan aristas existentes',()=>{
 const roads=ctx.StudioKits.read(T.starterWorld('mirador')).objects.filter(o=>o.type==='road');
 const base=E.cityGraph(roads),next=E.cityGraph(roads.filter(o=>o.x||o.z));assert.equal(base.edges-next.edges,4);
 assert.ok(next.nodes.every(n=>n.links.every(m=>n===m||Math.hypot(n.x-m.x,n.z-m.z)===3)));
 const lopsided=[{id:'a',x:0,z:0},{id:'b',x:0,z:3},{id:'c',x:.5,z:6},{id:'d',x:0,z:-3,transform:{y:1}},{id:'e',x:0,z:0}];
 assert.equal(E.cityGraph(lopsided).edges,1);
 const cars=E.cityTraffic(next),first=cars[0].t;
 for(let i=0;i<500;i++){
  E.advanceCityCars(cars,.06);
  assert.ok(cars.every(c=>c.from.links.includes(c.to)&&c.t>=0&&c.t<1));
  assert.ok(cars.every(c=>{const p=E.cityCarPose(c);return Math.hypot(p.x,p.z)>=3;}));
 }
 assert.notEqual(cars[0].t,first);
});
