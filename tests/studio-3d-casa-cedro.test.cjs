const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx={};ctx.window=ctx;
for(const file of ['club-studio-kits.js','club-studio-3d.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js',file),'utf8'),ctx);
const E=ctx.Studio3D,profile='cedar-gable';
test('cedro: sólo en casas con molde del catálogo; normalización conserva XYZ',()=>{
 const cfg=E.normalise({objects:[
  {type:'house',houseProfile:profile,transform:{ry:32}},
  {type:'house',houseProfile:profile,cityStyle:'park'},
  {type:'house',houseProfile:'otro'},
  {type:'car',houseProfile:profile},
 ]});
 assert.deepEqual(Array.from(cfg.objects,o=>o.houseProfile),[profile,undefined,undefined,undefined]);
 assert.equal(cfg.objects[0].transform.ry,32);
 assert.equal(E.normalise(JSON.parse(JSON.stringify(cfg))).objects[0].houseProfile,profile);
});
test('motores opcionales: no altera un guardado común, compila vista y juego',()=>{
 for(const city of [false,true]){
  const files=E.create(false,city,false,true),raw=E.normalise({cityPlan:city===true,objects:[{type:'house',houseProfile:profile}]});
  files['game-config.js']=ctx.StudioKits.configFile(raw);
  assert.doesNotThrow(()=>new vm.Script(files['game.js']));
  assert.doesNotThrow(()=>new vm.Script(E.previewFiles(files,true)['game.js']));
  assert.match(E.previewFiles(files,true)['game.js'],/function cedarHouse/);
  assert.ok(E.canUpgradePieceEngine(files['game.js']));
  assert.ok(files['game.js'].length<120000);
  assert.ok(!E.create(false,city)['game.js'].includes('function cedarHouse'));
 }
});
test('conserva cada firma anterior y combina casa + voxel sin mezclar normalizadores',()=>{
 const {createHash}=require('node:crypto');
 const variants=[
  [[], '33b9a94eb70ffb9772285eb4e217024de77cd246ceda5c0e41854ebe6cc7438d'],
  [[false,true], '76308d8333bcc11162f0f9b3da85e596ec2a5b4fb95bf7506c7a2818c276aad4'],
  [[false,false,true], 'cb238cddb9f631729e9bd4fd7a7ea21cf226d3903f72392bd5cf901e1423ed1e'],
  [[false,true,true], 'cc4eee90d6bf11b7da6bbf018be4721afa7dc80043de58b6d7c689bc686b3b33'],
  [[true], 'c988be0afd46bacb6367cf2b68c459380357803b54fb639229c9f5d78d0adfd4']
 ];
 for(const [args,hash] of variants){
  const code=E.create(...args)['game.js'];
  assert.equal(createHash('sha256').update(code).digest('hex'),hash);
  assert.ok(E.canUpgradePieceEngine(code));
 }
 const cells='04'+'.'.repeat(254);
 for(const city of [false,true]){
  const cfg=E.normalise({cityPlan:city,objects:[{type:'crate',voxelModel:{cells,solid:true}},{type:'house',houseProfile:profile}]});
  assert.equal(cfg.objects[0].voxelModel.cells,cells);
  assert.equal(cfg.objects[1].houseProfile,profile);
  const files=E.create(false,city,true,true),code=files['game.js'];
  files['game-config.js']=ctx.StudioKits.configFile(cfg);
  for(const js of [code,E.previewFiles(files,true)['game.js']]){
   assert.match(js,/function cedarHouse/);
   assert.match(js,/function voxelGeometry/);
   assert.match(js,/normaliseArchitecture\(window.KRUEKA_GAME,raw=>normaliseVoxels\(raw,normalise\)\)/);
   assert.doesNotThrow(()=>new vm.Script(js));
  }
  assert.ok(code.length<120000);
  assert.ok(E.canUpgradePieceEngine(code));
 }
});
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js','club-studio-3d-toolbox.js'),'utf8').replace(/\ninstall\(\);/,'\n'),ctx);
const toolbox=ctx.Krueka3DToolbox;
test('Costa: cada molde aporta su geometría y se puede mover o exportar',()=>{
 const city=ctx.StudioKits.read(toolbox.starterWorld('costa'));
 assert.equal(city.coastalPreview,true);
 assert.equal(E.normalise({coastalPreview:true}).coastalPreview,undefined);
 assert.equal(city.objects.filter(o=>o.houseProfile).length,6);
 const complexity=new Set();
 for(const b of toolbox.coastalBuildings){
  const catalog=toolbox.library().find(p=>p.name===b.name);
  const o=toolbox.parsePiece(JSON.stringify(catalog)).objects[0];
  assert.equal(o.houseProfile,b.id);
  const mesh=toolbox.exportObj({objects:[o]}),counts=mesh.split('\n').filter(l=>l.startsWith('f ')).length;
  assert.ok(counts>80);complexity.add(counts);
  assert.ok(!/NaN|Infinity/.test(mesh));
  assert.notEqual(toolbox.exportObj({objects:[{...o,transform:{sy:2,ry:30}}]}),mesh);
  assert.equal(E.normalise({objects:[{...o,cityStyle:'park'}]}).objects[0].houseProfile,undefined);
 }
 assert.equal(complexity.size,3);
});
