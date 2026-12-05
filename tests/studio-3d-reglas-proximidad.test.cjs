const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..','js'),scope={};scope.window=scope;
for(const name of ['club-studio-kits.js','club-studio-3d.js','club-studio-3d-toolbox.js']){
 const src=fs.readFileSync(path.join(dir,name),'utf8');
 vm.runInNewContext(name==='club-studio-3d.js'?src.replace(/\}\)\(\);\s*$/,'window.previousStock=transformGame;})();'):src,scope);
}
const engine=scope.Studio3D,toolbox=scope.Krueka3DToolbox;
test('regla de proximidad: el ID estable es independiente de etiqueta, posición y propiedades inventadas',()=>{
 const normal=engine.cleanRules([
  {id:'zona',when:'near',then:'message',object:'torre-1',text:'  Bienvenido  ',range:999},
  {id:'zona',when:'near',then:'portal',object:'<div>'},
  {id:'legacy',when:'talk',then:'portal',character:'guia'},
 ]);
 assert.deepEqual(JSON.parse(JSON.stringify(normal)),[
  {id:'zona',when:'near',then:'message',object:'torre-1',text:'Bienvenido'},
  {id:'rule-1-0',when:'near',then:'portal',object:''},
  {id:'legacy',when:'talk',then:'portal',character:'guia'},
 ]);
});
test('la proximidad parte de los bordes del sólido, respeta su altura y no incluye cualquier figura cercana',()=>{
 const object={id:'metal',type:'wall',size:2,height:2,transform:{ry:90,sx:2}};
 const position={x:3,z:4},bounds=engine.pieceBounds(object,position);
 const reach=(x,y,z)=>engine.approachReached({x,y,z},bounds);
 assert.equal(reach(3,0,6.45),true);   // distancia al borde .45; el centro es inaccesible
 assert.equal(reach(3,0,7),false);
 assert.equal(reach(3,3,4),false);
 assert.equal(engine.approachReached({x:3,y:0,z:4},engine.pieceBounds({...object,transform:{y:3}},position)),false);
 const rules3d=[{id:'abrir',when:'near',then:'portal',object:'metal'}];
 assert.match(toolbox.validate({objects:[],rules3d}).warnings.join(' '),/pieza que ya no existe/);
 assert.match(toolbox.validate({objects:[{...object,transform:{y:3}}],rules3d}).warnings.join(' '),/no parece alcanzable a pie/);
});
test('la vista oficial moderniza el motor anterior reconocido y protege JavaScript personalizado',()=>{
 const latest=engine.create()['game.js'],old=scope.previousStock;
 assert.ok(engine.canUpgradePieceEngine(old));assert.ok(engine.canUpgradePieceEngine(latest));
 assert.doesNotMatch(old,/function approachReached/);
 assert.match(latest,/function approachReached/);
 const files={...engine.create(),'game.js':old};
 const view=engine.previewFiles(files,true)['game.js'];
 assert.match(view,/checkNearbyPieces\(\)/);assert.match(view,/r.object!==who/);
 assert.doesNotThrow(()=>new vm.Script(view));assert.ok(latest.length<120000);
 const custom={...files,'game.js':old+'\n// personalizado'};
 assert.equal(engine.previewFiles(custom,true),custom);
});
