const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const context={};context.window=context;
for(const file of ['club-studio-kits.js','club-studio-3d.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js',file),'utf8'),context);
const {Studio3D:E,StudioKits:K}=context;
const cells='01'+'.'.repeat(254),piece={id:'propio',type:'crate',x:2,z:4,size:1,height:1,transform:{ry:90}};
test('acabados vuelven del archivo guardado sin cambiar cubos, tipo, colisiones ni transformación',()=>{
 const coord={x:2,z:4};
 const legacy=E.normalise({objects:[{...piece,voxelModel:{cells,solid:true}}]}).objects[0];
 for(const finish of ['wood','stone','metal']){
  const cfg=E.normalise({objects:[{...piece,voxelModel:{cells,solid:true,finish}}]});
  const read=K.read({'game-config.js':K.configFile(cfg)}),saved=E.normalise(read).objects[0];
  assert.equal(saved.voxelModel.finish,finish);
  assert.equal(saved.voxelModel.cells,cells);
  assert.equal(saved.voxelModel.solid,true);
  assert.deepEqual(saved.transform,legacy.transform);
  assert.deepEqual(E.voxelGeometry(saved),E.voxelGeometry(legacy));
  assert.deepEqual(E.pieceBounds(saved,coord),E.pieceBounds(legacy,coord));
 }
});
test('mate mantiene el archivo antiguo, acabados inválidos se descartan',()=>{
 for(const finish of [undefined,'matte','toString','__proto__','wood<script>',{},[],1]){
  const model=E.cleanVoxelModel({cells,solid:true,finish});
  assert.equal(JSON.stringify(model),JSON.stringify({cells,solid:true}));
 }
 assert.equal(E.cleanVoxelModel({cells:'invalid',finish:'wood'}),undefined);
});
test('color simplificado de Canvas es válido y distinto para cada acabado',()=>{
 const results=vm.runInNewContext(E.create(false,false,true)['game.js'].split('function normaliseVoxels')[0]+"\n['matte','wood','stone','metal'].map(name=>voxelCanvasColor('#2783de',voxelFinish(name),[[0,0,0]]))",context);
 assert.equal(results[0],'#2783de');
 assert.equal(new Set(results).size,4);
 for(const color of results)assert.match(color,/^#[0-9a-f]{6}$/);
});
test('el shader y selección de material están en la vista previa y los motores de juego nativos',()=>{
 for(const city of [false,true])for(const architecture of [false,true]){
  const files=E.create(false,city,true,architecture);
  const cfg=E.normalise({cityPlan:city,objects:[{...piece,voxelModel:{cells,finish:'metal'}}]});
  files['game-config.js']=K.configFile(cfg);
  for(const game of [files['game.js'],E.previewFiles(files,true)['game.js']]){
   assert.match(game,/material=voxelFinish\(o.voxelModel.finish\)/);
   assert.match(game,/if\(m==23\.0\)/);assert.match(game,/if\(m==24\.0\)/);assert.match(game,/if\(m==25\.0\)/);
   assert.doesNotThrow(()=>new vm.Script(game));
  }
 }
 assert.match(E.piecePreview(true,true),/material=voxelFinish\(o.voxelModel.finish\)/);
});
