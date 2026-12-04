const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..','js'),c={};c.window=c;
for(const file of ['club-studio-kits.js','club-studio-3d.js','club-studio-3d-toolbox.js'])vm.runInNewContext(fs.readFileSync(path.join(dir,file),'utf8'),c);
const engine=c.Studio3D,tool=c.Krueka3DToolbox,json=x=>JSON.parse(JSON.stringify(x));
const object={id:'pieza',type:'wall',x:2,z:1,size:2,height:1.5,color:'#72b6aa'};
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,`${a} ≠ ${b}`);
test('defaults ausentes, números válidos y límites de cada campo; no desplazar datos entre zonas',()=>{
 assert.equal(engine.normalise({objects:[object]}).objects[0].transform,undefined);
 const same=engine.normalise({objects:[{...object,transform:{y:0,rx:0,ry:360,rz:-360,sx:1,sy:1,sz:1,unknown:1}}]});
 assert.equal(same.objects[0].transform,undefined);
 const testScene=engine.normalise({zones:[{}],objects:[...Array.from({length:48},()=>object),
  {...object,transform:{y:11}},
  {...object,zone:1,transform:{y:99,rx:-720,ry:45,rz:'20',sx:0,sy:1.1239,sz:Infinity}}]});
 assert.equal(testScene.objects.length,49);
 assert.equal(testScene.objects[0].transform,undefined);
 assert.deepEqual(json(testScene.objects.at(-1).transform),{y:12,ry:45,sx:.1,sy:1.124});
 assert.equal(new Set(testScene.objects.map(o=>o.id)).size,49);
});
test('rotaciones X/Y/Z y escala no uniforme alrededor del pie; OBJ usa mismos vértices',()=>{
 const pp=(rx,ry,rz,p)=>Array.from(engine.piecePoint(p,2,1,engine.pieceMatrix({rx,ry,rz})),a=>Math.round(a*1000)/1000);
 assert.deepEqual(pp(90,0,0,[2,2,1]),[2,0,3]);
 assert.deepEqual(pp(0,90,0,[4,0,1]),[2,0,-1]);
 assert.deepEqual(pp(0,0,90,[2,2,1]),[0,0,1]);
 const transform={y:2,ry:90,sx:2,sy:.5,sz:.25},m=engine.pieceMatrix(transform);
 const point=engine.piecePoint([3,2,2],2,1,m);near(point[0],2.25);near(point[1],3);near(point[2],-1);
 const old=tool.exportObj({objects:[object]}).split('\n');
 const changed=tool.exportObj({objects:[{...object,transform}]}).split('\n');
 const first=old.indexOf('o pieza')+1;
 assert.ok(first>0);assert.deepEqual(changed.slice(0,first),old.slice(0,first));
 assert.deepEqual(changed[first], 'v '+Array.from(engine.piecePoint(old[first].split(' ').slice(1).map(Number),2,1,m),n=>Number(n.toFixed(4))).join(' '));
});
test('obstáculo elevado no bloquea al personaje; nuevo motor compila y mantiene límite',()=>{
 const placed={...object,x:0,z:11};
 assert.match(tool.validate({objects:[placed]}).warnings.join(' '),/punto de salida/);
 assert.doesNotMatch(tool.validate({objects:[{...placed,transform:{y:3}}]}).warnings.join(' '),/punto de salida/);
 const game=engine.create()['game.js'];
 assert.ok(game.length<120000);assert.doesNotThrow(()=>new vm.Script(game));
 assert.ok(engine.canUpgradePieceEngine(engine.create(true)['game.js']));
 assert.equal(engine.canUpgradePieceEngine(game+'\n// personalización'),false);
});
