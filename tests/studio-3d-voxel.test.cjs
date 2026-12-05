const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const context={Club:{proyecto(){}}};context.window=context;
for(const file of ['club-studio-kits.js','club-studio-3d.js','club-studio-3d-toolbox.js','club-diseno-3d.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js',file),'utf8'),context);
const E=context.Studio3D,T=context.Krueka3DToolbox;
const fromWorkshop={titulo:'Torre propia',bloques:[{x:1,y:5,z:0,color:'#2783de'},{x:2,y:5,z:0,color:'#46a171'},{x:1,y:5,z:1,color:'#f4d95c'}]};
test('importación de JSON nativo, un solo objeto con colores y dimensiones',()=>{
 const raw=JSON.stringify(fromWorkshop);
 const original=vm.runInNewContext('Taller3D.validar('+raw+')',context);
 const o=T.parseDesign3D(original);
 assert.equal(o.label,'Torre propia');assert.equal(o.voxelModel.solid,false);
 assert.equal(o.voxelModel.cells.length,256);assert.deepEqual(o.voxelModel.cells.match(/[0-5]/g),['0','1','5']);
 assert.equal(o.size,1);assert.equal(o.height,1);assert.equal(E.voxelGeometry(o).faces.length,14);
 assert.equal(E.voxelGeometry(o).hx,.5);assert.equal(E.voxelGeometry(o).hz,.25);
 assert.equal(Math.max(...E.voxelGeometry(o).faces.flatMap(face=>face.vertices.map(v=>v[1]))),1);
 assert.equal(JSON.stringify(fromWorkshop),raw);
 const cfg=E.normalise({objects:[{...o,id:'mi-torre',transform:{ry:90,sy:1.5}}]});
 const file=context.StudioKits.configFile(cfg),loaded=context.StudioKits.read({'game-config.js':file}).objects[0];
 assert.equal(loaded.voxelModel.cells,o.voxelModel.cells);
 assert.equal(loaded.transform.ry,90);
 const bounds=E.pieceBounds(loaded,{x:0,z:0});
 assert.ok(Math.abs(bounds.hx-.25)<.00001);assert.ok(Math.abs(bounds.hz-.5)<.00001);
 assert.equal(bounds.top,1.5);
});
test('formatos ajenos y coordenadas, paleta, repetición y volumen inválidos',()=>{
 for(const invalid of [{format:'krueka-scene',scene:{}},{...fromWorkshop,bloques:[]},{...fromWorkshop,bloques:Array(257).fill(fromWorkshop.bloques[0])},
  {...fromWorkshop,bloques:[{...fromWorkshop.bloques[0],x:8}]},{...fromWorkshop,bloques:[{...fromWorkshop.bloques[0],color:'#abcdef'}]},
  {...fromWorkshop,bloques:[{...fromWorkshop.bloques[0],z:-1}]},{...fromWorkshop,bloques:[{...fromWorkshop.bloques[0],y:1.5}]},
  {...fromWorkshop,bloques:[fromWorkshop.bloques[0],fromWorkshop.bloques[0]]}])assert.throws(()=>T.parseDesign3D(invalid));
 const o=T.parseDesign3D(fromWorkshop);
 assert.equal(E.normalise({objects:[{...o,voxelModel:{cells:'123'}}]}).objects[0].voxelModel,undefined);
 assert.equal(E.normalise({objects:[{...o,type:'car'}]}).objects[0].voxelModel,undefined);
});
test('motores normales intactos; malla nativa compila en mundos y ciudades',()=>{
 for(const city of [false,true]){
  const regular=E.create(false,city)['game.js'];assert.doesNotMatch(regular,/voxelGeometry/);
  const files=E.create(false,city,true);assert.ok(E.canUpgradePieceEngine(files['game.js']));
  assert.match(files['game.js'],/normaliseVoxels\(window/);assert.match(files['game.js'],/if\(o.voxelModel&&!o.voxelModel.solid\)return false/);
  const o=T.parseDesign3D(fromWorkshop);
  files['game-config.js']=context.StudioKits.configFile(E.normalise({objects:[o],cityPlan:city}));
  const preview=E.previewFiles(files,true)['game.js'];
  assert.match(preview,/function voxelGeometry/);assert.doesNotThrow(()=>new vm.Script(preview));
  assert.doesNotThrow(()=>new vm.Script(files['game.js']));assert.ok(files['game.js'].length<120000);
 }
});
