const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http');
const {chromium}=require(process.env.STUDIO_USE_PLAYWRIGHT==='1'?'playwright':'playwright-core');
const root=path.resolve(__dirname,'..');
const fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1])
 .replace("return type==='webgl'?null:getContext.call(this,type,...args)","return window.__soloCanvas&&type==='webgl'?null:getContext.call(this,type,...args)")
 .replace("window.fetch=async(url,options)=>","const publicFetch=window.fetch.bind(window);window.fetch=async(url,options)=>")
 .replace("const r=reply(String(url),JSON.parse(options.body))","if(String(url).startsWith('assets/club/'))return publicFetch(url,options);const r=reply(String(url),JSON.parse(options.body))");
const tests=['civil','recolectora','linea','guardian','arquero','espadachin','montado','estandarte'].map(k=>'ribera-'+k);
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
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--no-zygote','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1400,height:930}}),errors=[],downloads=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().startsWith(base+'/assets/club/ribera-personajes-1/'))downloads.push(r.url());});
  await page.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await page.goto(base+'/club-krueka.html');await page.waitForFunction(()=>window.KruekaStudioAccess?.ready);await page.evaluate(()=>KruekaStudioAccess.login('TEST01'));
  await page.getByRole('button',{name:/Nuevo proyecto/}).click();await page.locator('#ks-creative-home [data-creative-path=juegos]').click();await page.locator('#kc-game-new-world').click();
  await page.locator('#k3d-starters').click();await page.locator('[data-k3d-starter=atlas]').click();
  const world=page.frameLocator('#ks-frame');
  await world.locator('#arena[data-ribera-cast~="ribera-civil"][data-ribera-cast~="ribera-recolectora"]').waitFor({timeout:18000});
  await world.locator('#arena[data-ribera-cast-draws="2"]').waitFor();
  assert.equal(await world.locator('#renderer').textContent(),'3D · WebGL');
  assert.deepEqual(downloads.map(u=>path.basename(u)).sort(),['ribera-civil.json','ribera-recolectora.json']);
  await page.locator('#k3d-new-character').click();
  const model=page.frameLocator('#k3d-piece-model');
  const group=page.locator('#k3d-piece-style optgroup[label="Ribera · semirrealistas"] option');
  assert.equal(await group.count(),8);assert.equal(await page.locator('#k3d-piece-style optgroup[label="Estilo de bloques"] option').count(),8);
  async function select(id){
   await page.locator('#k3d-piece-style').selectOption(id);
   await model.locator('#arena[data-ribera-cast~="'+id+'"][data-ribera-cast-draws="1"]').waitFor({timeout:18000});
   await page.locator('#k3d-piece-art-note').waitFor();
   if(process.env.CAST_SCREENSHOTS)await model.locator('#arena').screenshot({path:path.join(process.env.CAST_SCREENSHOTS,id+'.png')});
  }
  for(const id of tests)await select(id);
  await model.locator('body').evaluate(()=>parent.postMessage({type:'krueka-ribera-art-request',pack:'unlisted-pack'},'*'));
  await page.locator('#k3d-piece-name').fill('Portaestandarte de prueba');
  await page.locator('#k3d-piece-size').fill('1.2');
  await page.locator('#k3d-place-step').click();
  await page.locator('#k3d-place-x').fill('2.4');await page.locator('#k3d-place-z').fill('7.9');
  await page.locator('#k3d-place-commit').click();
  await page.locator('#k3d-piece-editor').waitFor({state:'detached'});
  await world.locator('#arena[data-ribera-cast~="ribera-estandarte"][data-ribera-cast-draws="3"]').waitFor();
  const placed=()=>StudioKits.read(StudioIA.files).objects.find(o=>o.label==='Portaestandarte de prueba');
  assert.deepEqual(await page.evaluate(placed),{id:'objeto-1',type:'character',label:'Portaestandarte de prueba',x:2.4,z:7.9,size:1.2,height:2,color:'#a5b4fc',avatarStyle:'ribera-estandarte'});
  assert.deepEqual(downloads.map(u=>path.basename(u)).sort(),tests.map(k=>k+'.json').sort(),'Solo el recurso de cada personaje, sin descargas arbitrarias ni duplicadas');
  const id=await page.evaluate(()=>StudioIA.projectId);
  await page.locator('#k3d-save').click();await page.getByText(/Proyecto y piezas guardados/).waitFor();
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST02');});await page.locator('#ks-projects').click();
  assert.equal(await page.locator('[data-project="'+id+'"]').count(),0);
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});await page.locator('#ks-projects').click();
  await page.locator('[data-project="'+id+'"]').click();await world.locator('#arena[data-ribera-cast-draws="3"]').waitFor();
  assert.equal((await page.evaluate(placed)).avatarStyle,'ribera-estandarte');
  await page.locator('#k3d-play').click();await world.getByRole('button',{name:/Editar escena/}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS: ocho mallas WebGL, carga bajo demanda, molde original, colocación, juego, guardado entre sesiones y privacidad.');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
