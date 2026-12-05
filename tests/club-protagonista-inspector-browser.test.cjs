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
  // Access precisely the screen coordinates hit by trusted pointer events.
  // This probe is test-only; the production viewport exposes no player data.
  const logs=[];
  page.on('console',m=>{if(m.type()==='error')logs.push(m.text());});
  await page.evaluate(()=>{
   const render=StudioIA.buildPreview;
   StudioIA.buildPreview=function(...args){
    return render.apply(this,args).replace('function geometry(){','window.__testScenePoints=()=>{const toScreen=p=>{if(!p)return null; const r=canvas.getBoundingClientRect();return {x:r.left+p.x*r.width/canvas.width,y:r.top+p.y*r.height/canvas.height};};const npc=cfg.objects.find(o=>o.type==="character"); const pos=npc&&objectPosition(npc);return {hero:toScreen(project([player.x,player.y+1,player.z])),npc:pos&&toScreen(project([pos.x,npc.height/2,pos.z]))};};function geometry(){');
   };
  });
  await page.getByRole('button',{name:/Nuevo proyecto/}).click();await page.locator('#ks-creative-home [data-creative-path=juegos]').click();await page.locator('#kc-game-new-world').click();
  await page.locator('#k3d-starters').click();await page.locator('[data-k3d-starter=district]').click();
  const id=await page.evaluate(()=>StudioIA.projectId),npc=await page.evaluate(()=>StudioKits.read(StudioIA.files).objects.find(o=>o.type==='character'));
  const frame=page.frameLocator('#ks-frame'),arena=frame.locator('#arena'),inspector=page.locator('#k3d-inspector');
  const clickable=async kind=>{
   await arena.scrollIntoViewIfNeeded();
   const cf=await (await page.locator('#ks-frame').elementHandle()).contentFrame();
   await cf.waitForFunction(()=>typeof window.__testScenePoints==='function'&&window.__testScenePoints().hero,null,{timeout:8000,polling:100}).catch(async e=>{console.error('canvas',kind,await cf.evaluate(()=>({body:document.body.innerText.slice(0,250),probe:typeof window.__testScenePoints})),errors,logs);throw e;});
   const points=await cf.evaluate(()=>window.__testScenePoints()),box=await page.locator('#ks-frame').boundingBox();
   return {x:box.x+points[kind].x,y:box.y+points[kind].y};
  };
  await page.locator('#kc-world-wide').click();
  const heroPoint=await clickable('hero');await page.mouse.click(heroPoint.x,heroPoint.y);
  const heroModel=inspector.getByLabel('Modelo del protagonista'),heroSpeed=inspector.getByLabel('Velocidad del protagonista');
  await heroModel.waitFor({state:'visible'});
  assert.equal(await page.locator('#kc-world-wide').getAttribute('aria-pressed'),'false');
  await heroModel.selectOption('astronauta');await heroSpeed.fill('7.5');
  await inspector.getByLabel('Color del protagonista').fill('#4989f0');
  await inspector.getByLabel('Cámara al jugar').selectOption('orbit');
  await inspector.getByLabel('Permitir saltar').uncheck();
  await inspector.getByRole('button',{name:'Aplicar al protagonista'}).click();
  await page.waitForFunction(()=>{const c=StudioKits.read(StudioIA.files);return c.avatarStyle==='astronauta'&&c.speed===7.5&&c.avatarColor==='#4989f0'&&c.camera==='orbit'&&c.jumpEnabled===false&&StudioIA.selectedSceneObject===null;},null,{timeout:8000}).catch(async e=>{console.error(await page.evaluate(()=>({cfg:StudioKits.read(StudioIA.files),selected:StudioIA.selectedSceneObject,status:document.getElementById('k3d-scene-feedback')?.textContent})),errors,logs);throw e;});
  assert.equal(await inspector.getByLabel('Modelo del protagonista').inputValue(),'astronauta');
  await arena.waitFor();
  // A real canvas pick opens the NPC form even when the list filter hides the NPC.
  await page.locator('#k3d-search').fill('una pieza inexistente');
  const npcPoint=await clickable('npc');await page.mouse.click(npcPoint.x,npcPoint.y);
  const npcModel=inspector.getByLabel('Modelo del personaje');
  await npcModel.waitFor();assert.equal(await npcModel.inputValue(),npc.avatarStyle);
  await npcModel.selectOption('robot');await inspector.locator('[data-k3d-transform=y]').fill('1.25');
  await inspector.getByRole('button',{name:'Aplicar cambios'}).click();
  await page.waitForFunction(id=>StudioKits.read(StudioIA.files).objects.some(o=>o.id===id&&o.avatarStyle==='robot'&&o.transform?.y===1.25),npc.id);
  await page.evaluate(()=>{
   const save=StudioIA.save;window.__savedHero=false;
   StudioIA.save=async function(...args){const r=await save.apply(this,args);if(r===true)window.__savedHero=true;return r;};
  });
  await page.locator('#k3d-save').click();await page.waitForFunction(()=>window.__savedHero);
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
  await page.locator('#ks-projects').click();await page.locator('[data-project="'+id+'"]').click();
  await page.locator('#k3d-hero-properties').click();
  assert.equal(await heroModel.inputValue(),'astronauta');assert.equal(await heroSpeed.inputValue(),'7.5');
  assert.equal(await inspector.getByLabel('Permitir saltar').isChecked(),false);
  await page.locator('#k3d-search').fill('');
  await page.locator('#k3d-scene-list [data-k3d-id="'+npc.id+'"]').click();
  assert.equal(await npcModel.inputValue(),'robot');assert.equal(await inspector.locator('[data-k3d-transform=y]').inputValue(),'1.25');
  await page.locator('#kc-world-transport [data-world-action=mode]').click();
  await frame.locator('#mode').getByText('Editar escena',{exact:false}).waitFor({state:'attached'});
  assert.deepEqual(errors,[]);
  console.log('PASS · Protagonista y NPC seleccionables en la vista; modelo, salto, velocidad, guardado y juego.');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
