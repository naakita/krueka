const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),context={};context.window=context;vm.createContext(context);
for(const file of ['club-studio-kits.js','club-studio-3d.js','club-studio-3d-toolbox.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'),context);
const K=context.StudioKits,engine=context.Studio3D,tool=context.Krueka3DToolbox;
const simple=K.read(tool.initialWorld());
const titles={
 atlas:'Pueblo de la Ribera',riverside:'Aldea del Molino',district:'Barrio en construcción',medieval:'Villa medieval',gemtrail:'Expedición minera',jumpyard:'Circuito de saltos',neighbors:'Misión de la aldea'
};
for(const [id,title] of Object.entries(titles))test(title+' funciona como proyecto autónomo y preserva las reglas del mundo al ampliar',()=>{
 const card=tool.starterCatalog.find(entry=>entry.id===id);
 assert.equal(card.title,title);assert.ok(card.description.length>24);
 const files=tool.starterWorld(id),cfg=K.read(files);
 assert.equal(cfg.kind,'explore3d');assert.equal(cfg.title,title);assert.equal(files['tipo-club.txt'],'juegos');
 assert.doesNotThrow(()=>new vm.Script(files['game.js']));assert.ok(files['index.html'].includes('src="game.js"'));
 assert.match(files['LEEME.md'],/En el editor/);
 assert.equal(cfg.untimed,['atlas','riverside','district','medieval','neighbors'].includes(id));
 const [hint,goal]=cfg.rules3d;
 const guide=cfg.objects.find(o=>o.id===hint.character);
 assert.equal(hint.when,'talk');assert.equal(hint.then,'message');assert.ok(hint.text.length>30);
 assert.equal(guide.type,'character');assert.ok(Object.hasOwn(engine.avatarProfiles(),guide.avatarStyle));
 assert.ok(Math.hypot(guide.x,guide.z-11)<5,'la pista se encuentra cerca de la salida');
 assert.equal(goal.when,'crystals');assert.equal(goal.then,'portal');
 assert.equal(goal.count,cfg.objects.filter(o=>o.type==='crystal').length);
 assert.ok(goal.count>=2);
 assert.equal(tool.validate(cfg).ok,true,'ruta caminable hasta portal y cristales');
 const expanded=tool.appendZone(simple,id);
 assert.equal(expanded.zones[0].name,title);
 assert.equal(expanded.objects[0].id,'cristal-prueba');assert.equal(expanded.rules3d?.length??0,0,'añadir una zona no añade reglas de un reto');
 assert.equal(tool.validate(expanded).ok,true);
 assert.equal(tool.starterWorld(id)['game-config.js'],files['game-config.js'],'organización determinista');
});
test('los kits modulares del catálogo se pueden editar, pegar y combinar',()=>{
 const kits=tool.library().filter(p=>p.name.startsWith('Kit '));
 assert.equal(kits.length,3);
 for(const kit of kits){
  const recipe=tool.parsePiece(JSON.stringify(kit));
  assert.equal(recipe.category,'material');assert.ok(recipe.objects.length>=5);assert.ok(recipe.objects.some(p=>p.type==='road'));
  const inserted=tool.mergePiece(simple,recipe);
  assert.equal(inserted.objects[0].id,'cristal-prueba');
  assert.equal(inserted.objects.length,1+recipe.objects.length);
  assert.equal(tool.validate(inserted).ok,true);
 }
 assert.equal(tool.starterWorld('constructor'),null);
});
