const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx={};ctx.window=ctx;
for(const file of ['club-studio-kits.js','club-studio-3d.js']){
 const js=fs.readFileSync(path.join(__dirname,'..','js',file),'utf8');
 vm.runInNewContext(file==='club-studio-3d.js'?js.replace('window.Studio3D={','window.oldVoxelEngines=[legacyVoxelGame,legacyVoxelCityGame,legacyArchitecturalVoxelGame,legacyArchitecturalVoxelCityGame,materialVoxelGame,materialVoxelCityGame,materialArchitecturalVoxelGame,materialArchitecturalVoxelCityGame];window.Studio3D={'):js,ctx);
}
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
  [[false,false,true], '04ed18e09670e3d84323cb65dbb98d0ce4fc4cce2610db34a81d0250809da0a9'],
  [[false,false,true,true], '501d1ccfced8263f603ed47f277dbc2439c0440e9305e0ce155e7dc80550d86c'],
  [[false,true,true], '293c070f66f757f572c74a487ace4401ccd5b99c2de7bb24e216e18ff310c23f'],
  [[false,true,true,true], '1a6705b2d9c6cc55035c99f2fac48f6b7a43d70f501b756fb95f9a429ff8263e'],
  [[true], 'c988be0afd46bacb6367cf2b68c459380357803b54fb639229c9f5d78d0adfd4']
 ];
 for(const [args,hash] of variants){
  const code=E.create(...args)['game.js'];
  assert.equal(createHash('sha256').update(code).digest('hex'),hash);
  assert.ok(E.canUpgradePieceEngine(code));
 }
 const former=[
  'cb238cddb9f631729e9bd4fd7a7ea21cf226d3903f72392bd5cf901e1423ed1e',
  'cc4eee90d6bf11b7da6bbf018be4721afa7dc80043de58b6d7c689bc686b3b33',
  'bfc57a1faf90dd9932bc38a8d8f251925955da73af7b559513f4e21924f3f4a2',
  '748483410fe322ba47836bc2c0157ecc71afdae37c5fd622509e4105bd32c921',
  '3181056db6537b82bece92bc2491883dee082244e5f2c29c389a2efe2e797c59',
  '324d42f0199c539cef4dfa8b9312f9c9bce0e0594d18bf606b238a2cf2be17f3',
  'd0370cda0c8f761e7585278a3a150209b1d4cd5c41304c91576be93be753ad38',
  '2a1428d8317bf3a6ec9e1fcaa99af98fe0fd8fc50b005de1a4671b95b9f12b55'
 ];
 assert.equal(ctx.oldVoxelEngines.length,former.length);
 for(const [i,code] of ctx.oldVoxelEngines.entries()){
  assert.equal(createHash('sha256').update(code).digest('hex'),former[i]);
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
