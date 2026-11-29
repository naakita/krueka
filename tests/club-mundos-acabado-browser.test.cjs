const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require(process.env.STUDIO_USE_PLAYWRIGHT==='1'?'playwright':'playwright-core');
const root=path.resolve(__dirname,'..'),fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1])
 .replace("return type==='webgl'?null:getContext.call(this,type,...args)","return getContext.call(this,type,...args)")
 .replace("window.fetch=async(url,options)=>","const publicFetch=window.fetch.bind(window);window.fetch=async(url,options)=>")
 .replace("const r=reply(String(url),JSON.parse(options.body))","if(String(url).startsWith('assets/club/'))return publicFetch(url,options);const r=reply(String(url),JSON.parse(options.body))");
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname,target=path.resolve(root,'.'+pathname);
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404).end();return;}
 res.setHeader('content-type',types[path.extname(target)]||'application/octet-stream');
 if(pathname==='/club-krueka.html')return res.end(fs.readFileSync(target,'utf8').replace('<head>','<head>'+setup));
 fs.createReadStream(target).pipe(res);
});
(async()=>{
 let browser;
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await browser.newPage({viewport:{width:1370,height:950}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/club-krueka.html');await p.waitForFunction(()=>window.KruekaStudioAccess?.ready);await p.evaluate(()=>KruekaStudioAccess.login('TEST01'));
  await p.getByRole('button',{name:/Nuevo proyecto/}).click();await p.locator('#ks-creative-home [data-creative-path=juegos]').click();await p.locator('#kc-starters-3d').click();
  const world=p.frameLocator('#ks-frame'),view=world.locator('#arena'),drawn=new Set();
  for(const [k,biome] of [['district','urban'],['medieval','rural'],['gemtrail','mine'],['jumpyard','coast'],['atlas','rural']]){
   if(k!=='district')await p.locator('#k3d-starters').click();
   await p.locator('[data-k3d-starter='+k+']').click();
   await world.locator('#arena[data-kr-world-theme='+biome+']').waitFor();
   const engine=await p.evaluate(()=>StudioIA.files['game.js']);assert.doesNotMatch(engine,/makeWorldFinish/,'El acabado no se guarda como código del proyecto');
   assert.match(await world.locator('#renderer').textContent(),/WebGL/);
   if(k==='district'){
    await world.locator('#arena[data-ribera-models~="casa-moderna"][data-ribera-models~="edificio-moderno"][data-ribera-models~="luminaria-urbana"]').waitFor();
    await world.locator('#arena[data-ribera-draws="8"]').waitFor();
    await world.getByRole('slider',{name:'Ajustar zoom'}).fill('148');
   }
   if(k==='atlas'){
    const meshes=world.locator('#arena[data-ribera-village-draws="mercado plaza torre"]');
    await meshes.waitFor();
    const pane=await p.evaluate(()=>StudioKits.read(StudioIA.files).objects.find(o=>o.type==='village-market').id);
    await p.evaluate(id=>Krueka3DToolbox.editSelection(StudioIA,id),pane);
    await p.frameLocator('#k3d-piece-model').locator('#arena[data-ribera-village-draws="mercado"]').waitFor();
    const dialog=p.locator('#k3d-piece-editor');
    await dialog.getByLabel('Altura',{exact:true}).fill('2.8');
    await dialog.getByRole('button',{name:/Elegir dónde colocar/}).click();
    await dialog.getByRole('button',{name:'Colocar en el mundo'}).click();
    await meshes.waitFor();
    assert.equal(await p.evaluate(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id).height,pane),2.8);
   }
   if(k==='medieval')await world.locator('#arena[data-ribera-cast~="ribera-civil"][data-ribera-cast~="ribera-recolectora"]').waitFor();
   if(k!=='district')await world.getByRole('slider',{name:'Ajustar zoom'}).fill('138');
   await p.waitForTimeout(110);
   const pix=await view.screenshot();drawn.add(crypto.createHash('sha256').update(pix).digest('hex'));
   if(process.env.WORLD_SHOTS)fs.writeFileSync(path.join(process.env.WORLD_SHOTS,k+'.png'),pix);
   await world.getByRole('button',{name:/Jugar/,exact:false}).click();
   await world.getByRole('button',{name:/Editar escena/}).waitFor({timeout:12000}).catch(async e=>{console.error(k,await p.evaluate(()=>StudioIA.errors),errors);throw e;});
  }
  await p.locator('#k3d-zone-template').selectOption('gemtrail');await p.locator('#k3d-zone-add').click();
  await world.locator('#arena[data-kr-world-theme=mine]').waitFor();
  await world.getByRole('button',{name:'Mapa de zonas'}).click();
  await world.getByLabel('Ir a una zona').selectOption('0');
  await world.locator('#arena[data-kr-world-theme=rural]').waitFor();
  assert.equal(drawn.size,5);
  assert.deepEqual(errors,[]);
  await p.locator('#k3d-save').click();await p.getByText(/Proyecto y piezas guardados/).waitFor();
  console.log('PASS perfiles 3D urbano, rural, minero y costero; jugar y guardar sin reescribir el motor.');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
