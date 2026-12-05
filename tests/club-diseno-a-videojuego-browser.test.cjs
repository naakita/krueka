// Studio entrypoint integration test; no real student accounts.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http');
const {chromium}=require(process.env.STUDIO_USE_PLAYWRIGHT==='1'?'playwright':'playwright-core');
const root=path.resolve(__dirname,'..');
const fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1])
 .replace("return type==='webgl'?null:getContext.call(this,type,...args)","return window.__soloCanvas&&type==='webgl'?null:getContext.call(this,type,...args)")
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
    .replace('const old=voxelCache.get(o);','canvas.dataset.testVoxel=o.voxelModel.cells;const old=voxelCache.get(o);')
    .replace('function blocked(x,z){','window.__testCollision=(x,z)=>blocked(x,z);function blocked(x,z){');
   const render=StudioIA.buildPreview,piece=Studio3D.piecePreview;
   StudioIA.buildPreview=function(...args){return probe(render.apply(this,args));};
   Studio3D.piecePreview=function(...args){return probe(piece.apply(this,args));};
  },process.env.KR_FORCE_CANVAS==='1');
  await page.getByRole('button',{name:/Nuevo proyecto/}).click();await page.locator('#ks-creative-home [data-creative-path=juegos]').click();await page.locator('#kc-game-new-world').click();
  const arena=page.frameLocator('#ks-frame').locator('#arena');
  await arena.waitFor();
  const before=await page.evaluate(()=>({id:StudioIA.projectId,config:StudioIA.files['game-config.js']}));
  const block={x:1,y:5,z:0,color:'#2783de'},design={titulo:'Torre propia',bloques:[block,{x:2,y:5,z:0,color:'#46a171'},{x:1,y:5,z:1,color:'#f4d95c'}]};
  assert.ok(await page.evaluate(data=>{
   const safe=Krueka3DToolbox.captureDesign3DTarget(StudioIA);
   try{Krueka3DToolbox.openDesign3D(StudioIA,data,{...safe,projectId:'otro-proyecto'});return false;}
   catch(err){return /Cambió el proyecto/.test(err.message)&&!document.getElementById('k3d-piece-editor');}
  },design));
  const load=data=>page.locator('#k3d-file-design').setInputFiles({name:'diseño.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await load({...design,bloques:[block,block]});
  await page.locator('#k3d-build-result').getByText(/misma posición/).waitFor();
  assert.equal(await page.evaluate(()=>StudioIA.files['game-config.js']),before.config);
  await load(design);
  const piece=page.locator('#k3d-piece-editor'),solo=page.frameLocator('#k3d-piece-model');
  await piece.getByText('Torre propia',{exact:true}).waitFor();
  await solo.locator('#arena[data-test-voxel]').waitFor();
  assert.match(await solo.locator('#renderer').textContent(),process.env.KR_FORCE_CANVAS==='1'?/Modo compatible/:/WebGL/);
  await piece.getByRole('button',{name:/Elegir dónde colocar/}).click();
  await piece.locator('#k3d-place-x').fill('-6');await piece.locator('#k3d-place-z').fill('3');
  await piece.getByRole('button',{name:'Colocar en el mundo',exact:true}).click();
  await piece.waitFor({state:'detached'});
  const inspector=page.locator('#k3d-inspector');
  await inspector.getByText('Diseño 3D importado',{exact:true}).waitFor();
  const initial=await page.evaluate(()=>StudioKits.read(StudioIA.files).objects.filter(o=>o.voxelModel));
  assert.equal(initial.length,1);const [o]=initial;
  assert.equal(o.voxelModel.solid,false);assert.equal(o.x,-6);assert.equal(o.z,3);
  await page.frameLocator('#ks-frame').locator('#arena[data-test-voxel]').waitFor();
  assert.equal(await arena.evaluate(()=>window.__testCollision(-6,3)),false);
  await inspector.getByLabel('Usar como obstáculo sólido').check();
  await inspector.locator('[data-k3d-transform=ry]').fill('90');
  await inspector.locator('[data-k3d-transform=sx]').fill('1.25');
  await inspector.getByRole('button',{name:'Aplicar cambios'}).click();
  await page.waitForFunction(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id)?.voxelModel?.solid===true,o.id);
  await page.frameLocator('#ks-frame').locator('#arena[data-test-voxel]').waitFor();
  assert.equal(await arena.evaluate(()=>window.__testCollision(-6,3)),true);
  await inspector.getByRole('button',{name:'Duplicar'}).click();
  await page.waitForFunction(()=>StudioKits.read(StudioIA.files).objects.filter(o=>o.voxelModel).length===2);
  await page.locator('#k3d-save').click();
  await page.waitForFunction(id=>window.__backend.projects.find(p=>p.id===id)&&StudioKits.read(window.__backend.projects.find(p=>p.id===id).files).objects.filter(o=>o.voxelModel).length===2,before.id);
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
  await page.locator('#ks-projects').click();await page.locator('[data-project="'+before.id+'"]').click();
  await page.locator('#k3d-builder').waitFor();await page.frameLocator('#ks-frame').locator('#arena[data-test-voxel]').waitFor();
  const after=await page.evaluate(()=>StudioKits.read(StudioIA.files).objects.filter(o=>o.voxelModel));
  assert.equal(after.length,2);assert.equal(after[0].id,o.id);assert.notEqual(after[0].id,after[1].id);
  assert.ok(after.every(p=>p.voxelModel.cells===o.voxelModel.cells&&p.voxelModel.solid&&p.transform.ry===90&&p.transform.sx===1.25));
  await page.locator('#kc-world-transport [data-world-action=mode]').click();await page.frameLocator('#ks-frame').locator('#mode').getByText('Editar escena',{exact:false}).waitFor({state:'attached'});
  await page.frameLocator('#ks-frame').locator('#arena[data-test-voxel]').waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS · Taller Diseño 3D → Mundo 3D: preview, place, collision, transform, duplicate, save, reopen and play.');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
