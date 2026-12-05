// Studio entrypoint integration test; no real student accounts.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http');
const {chromium}=require(process.env.STUDIO_USE_PLAYWRIGHT==='1'?'playwright':'playwright-core');
const root=path.resolve(__dirname,'..');
const fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1])
 .replace("window.fetch=async(url,options)=>","const publicFetch=window.fetch.bind(window);window.fetch=async(url,options)=>")
 .replace("const r=reply(String(url),JSON.parse(options.body))","if(String(url).startsWith('assets/club/'))return publicFetch(url,options);const r=reply(String(url),JSON.parse(options.body))");
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname,target=path.resolve(root,'.'+pathname);
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404).end();return;}
 const type=types[path.extname(target)]||'application/octet-stream';res.setHeader('content-type',type);
 if(pathname==='/club-krueka.html')return res.end(fs.readFileSync(target,'utf8').replace('<head>','<head>'+setup));
 fs.createReadStream(target).pipe(res);
});
(async()=>{
 let browser;
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1440,height:980}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await page.goto(base+'/club-krueka.html');await page.waitForFunction(()=>window.KruekaStudioAccess?.ready);await page.evaluate(()=>KruekaStudioAccess.login('TEST01'));
  await page.evaluate(useCanvas=>{
   const probe=src=>(useCanvas?src.replace('<head>',"<head><script>const originalCanvas=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:originalCanvas.call(this,type,...args);};</"+"script>"):src)
    .replace('document.body.dataset.piece=model.type;', 'document.body.dataset.testModel=model.voxelModel?.cells||"";document.body.dataset.piece=model.type;')
    .replace('const old=voxelCache.get(o);','canvas.dataset.testVoxel=o.voxelModel.cells;const old=voxelCache.get(o);')
    .replace('function blocked(x,z){','window.__testCollision=(x,z)=>blocked(x,z);function blocked(x,z){');
   const render=StudioIA.buildPreview,piece=Studio3D.piecePreview;
   StudioIA.buildPreview=function(...args){return probe(render.apply(this,args));};
   Studio3D.piecePreview=function(...args){return probe(piece.apply(this,args));};
  },process.env.KR_FORCE_CANVAS==='1');
  await page.getByRole('button',{name:/Nuevo proyecto/}).dispatchEvent('click');await page.locator('#ks-creative-home [data-creative-path=juegos]').dispatchEvent('click');await page.locator('#kc-game-new-world').dispatchEvent('click');
  const arena=page.frameLocator('#ks-frame').locator('#arena');
  await arena.waitFor();
  const canvasFallback=process.env.KR_FORCE_CANVAS==='1';
  await page.frameLocator('#ks-frame').locator('#renderer',{hasText:canvasFallback?'Modo compatible · sin WebGL':'3D · WebGL'}).waitFor({state:'attached'});
  const before=await page.evaluate(()=>({id:StudioIA.projectId,config:StudioIA.files['game-config.js']}));
  const snapshot=()=>page.evaluate(()=>({id:StudioIA.projectId,scene:StudioKits.read(StudioIA.files)}));
  const original=(await snapshot()).scene;
  const add=page.getByRole('button',{name:/Crear con cubos/});
  const draft=page.locator('#k3d-piece-editor'),inspector=page.locator('#k3d-inspector');
  const cell=(where,i)=>where.locator('[data-voxel-cell="'+i+'"]');
  await add.dispatchEvent('click');
  const solo=page.frameLocator('#k3d-piece-model').locator('#arena[data-test-voxel]');
  await solo.waitFor();
  assert.equal((await solo.getAttribute('data-test-voxel')).replace(/\./g,''),'0');
  await draft.getByLabel('Nombre',{exact:true}).fill('Robot propio');
  await draft.getByLabel('Color del cubo').selectOption('1');
  await cell(draft,27).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await draft.locator('[data-voxel-cell]:focus').getAttribute('data-voxel-cell'),'28');
  await page.keyboard.press('Enter');
  await draft.getByLabel('Capa de cubos').selectOption('1');
  await draft.getByLabel('Color del cubo').selectOption('5');
  await cell(draft,27).dispatchEvent('click');
  const three='.'.repeat(27)+'01'+'.'.repeat(62)+'5'+'.'.repeat(164);
  assert.match(await draft.locator('[data-voxel-count]').textContent(),/3 cubos/);
  await page.frameLocator('#k3d-piece-model').locator('body[data-test-model="'+three+'"]').waitFor({state:'attached'});
  await page.locator('#k3d-piece-model').evaluate(el=>el.scrollIntoView({block:'center'}));
  await page.frameLocator('#k3d-piece-model').locator('#arena[data-test-voxel="'+three+'"]').waitFor();
  assert.equal(await page.evaluate(()=>StudioIA.files['game-config.js']),before.config,'la construcción en borrador no cambia el mundo');
  await draft.getByRole('button',{name:/Elegir dónde colocar/}).dispatchEvent('click');
  await draft.locator('#k3d-place-x').fill('-6');await draft.locator('#k3d-place-z').fill('3');
  await draft.getByRole('button',{name:'Colocar en el mundo',exact:true}).dispatchEvent('click');
  await draft.waitFor({state:'detached'});
  const placed=await snapshot();
  assert.equal(placed.id,before.id);assert.equal(placed.scene.objects.length,original.objects.length+1);
  assert.deepEqual(placed.scene.objects.filter(p=>p.label!=='Robot propio'),original.objects);
  const piece=placed.scene.objects.find(o=>o.label==='Robot propio');
  assert.equal(piece.x,-6);assert.equal(piece.z,3);assert.equal(piece.size,1);assert.equal(piece.height,1);
  assert.equal(piece.voxelModel.cells.replace(/\./g,''),'015');
  assert.equal(piece.voxelModel.solid,false);
  await page.frameLocator('#ks-frame').locator('#arena[data-test-voxel]').waitFor();
  await inspector.getByText('Editar cubos',{exact:true}).dispatchEvent('click');
  await inspector.getByLabel('Herramienta de cubos').selectOption('erase');
  await cell(inspector,28).dispatchEvent('click');
  await inspector.getByLabel('Herramienta de cubos').selectOption('paint');
  await inspector.getByLabel('Color del cubo').selectOption('3');
  await cell(inspector,27).dispatchEvent('click');
  await inspector.getByLabel('Material de la pieza').selectOption('metal');
  assert.deepEqual((await snapshot()).scene.objects.find(o=>o.id===piece.id).voxelModel,piece.voxelModel);
  await inspector.getByRole('button',{name:'Aplicar cambios'}).dispatchEvent('click');
  await page.waitForFunction(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id)?.voxelModel.cells.replace(/\./g,'')==='35',piece.id);
  assert.equal((await snapshot()).scene.objects.find(o=>o.id===piece.id).voxelModel.finish,'metal');
  await page.locator('#k3d-undo').dispatchEvent('click');
  await page.waitForFunction(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id)?.voxelModel.cells.replace(/\./g,'')==='015',piece.id);
  assert.equal((await snapshot()).scene.objects.find(o=>o.id===piece.id).voxelModel.finish,undefined);
  await page.locator('#k3d-redo').dispatchEvent('click');
  await page.waitForFunction(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id)?.voxelModel.cells.replace(/\./g,'')==='35',piece.id);
  await add.dispatchEvent('click');
  await draft.getByLabel('Forma de cubos').selectOption('square');
  await draft.getByLabel('Capa de cubos').selectOption('1');
  await cell(draft,27).dispatchEvent('click');
  assert.match(await draft.locator('[data-voxel-count]').textContent(),/10 cubos/);
  assert.equal(await draft.getByLabel('Tamaño base').inputValue(),'1.5');
  assert.equal(await draft.getByLabel('Altura base').inputValue(),'1');
  await draft.getByLabel('Forma de cubos').selectOption('disk');
  await cell(draft,0).dispatchEvent('click');
  assert.match(await draft.locator('[data-voxel-count]').textContent(),/se recortó al borde/);
  assert.equal(await draft.getByLabel('Material de la pieza').inputValue(),'matte');
  await draft.getByLabel('Material de la pieza').selectOption('wood');
  await draft.getByRole('button',{name:'Cancelar'}).dispatchEvent('click');
  assert.equal((await snapshot()).scene.objects.length,placed.scene.objects.length,'cancelar no agrega nada');
  await page.locator('#k3d-save').dispatchEvent('click');
  await page.waitForFunction(({id,pieceId})=>{const p=window.__backend.projects.find(p=>p.id===id);return p&&StudioKits.read(p.files).objects.find(o=>o.id===pieceId)?.voxelModel.cells.replace(/\./g,'')==='35';},{id:before.id,pieceId:piece.id});
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
  await page.locator('#ks-projects').dispatchEvent('click');await page.locator('[data-project="'+before.id+'"]').dispatchEvent('click');
  await page.locator('#k3d-builder').waitFor();
  await page.frameLocator('#ks-frame').locator('#arena[data-test-voxel]').waitFor();
  const after=await snapshot();
  assert.equal(after.id,before.id);assert.equal(after.scene.objects.find(o=>o.id===piece.id).voxelModel.cells.replace(/\./g,''),'35');
  assert.equal(after.scene.objects.find(o=>o.id===piece.id).voxelModel.finish,'metal');
  // The last cube remains selectable, not silently replaced by a generic crate.
  await page.locator('#k3d-scene-list [data-k3d-id="'+piece.id+'"]').dispatchEvent('click');
  await inspector.getByText('Editar cubos',{exact:true}).dispatchEvent('click');
  await inspector.getByLabel('Herramienta de cubos').selectOption('erase');
  await cell(inspector,27).dispatchEvent('click');
  await inspector.getByLabel('Capa de cubos').selectOption('1');
  await cell(inspector,27).dispatchEvent('click');
  assert.match(await inspector.locator('[data-voxel-count]').textContent(),/Dejá al menos un cubo/);
  assert.deepEqual(errors,[]);
  console.log('PASS · '+(canvasFallback?'Canvas':'WebGL')+' · Cubos nuevos en el mismo mundo: formas, materiales, historial, guardado y reapertura.');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
