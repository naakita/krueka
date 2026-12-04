const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1]);
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kr-drag-3d-')),entry=path.join(dir,'club.html');
 fs.writeFileSync(entry,fs.readFileSync(path.join(root,'club-krueka.html'),'utf8').replace('<head>','<head><base href="file://'+root+'/">'+setup));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--no-zygote','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
  page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());await page.goto('file://'+entry);
  await page.waitForFunction(()=>window.KruekaStudioAccess?.ready);await page.evaluate(()=>KruekaStudioAccess.login('TEST01'));
  await page.locator('[data-creative-path=juegos]').click();await page.locator('#kc-game-new-world').click();
  const frame=page.frameLocator('#ks-frame'),handles=frame.locator('.kr-world-handles');
  const tool=(name)=>handles.locator('[data-tool="'+name+'"]');
  const axis=(name)=>handles.locator('[data-axis="'+name+'"]');
  await page.locator('#k3d-quick-add').click();await page.locator('#k3d-new-kind').selectOption('car');await page.locator('#k3d-quick-put').click();
  await page.locator('#k3d-piece-name').fill('Auto de prueba XYZ');
  const design=page.locator('#k3d-piece-editor [data-car-design]');
  const model=page.frameLocator('#k3d-piece-model');
  await model.locator('body[data-piece=car]').waitFor();
  const modelCanvas=model.locator('canvas'),capture=!!process.env.STUDIO_CAR_SCREENSHOT;
  const pixels=async previous=>{
   // Editing a setting can scroll the iframe off screen. Bring it back
   // before requesting pixels instead of waiting on a throttled frame clock.
   await modelCanvas.scrollIntoViewIfNeeded();
   for(let i=0;i<5;i++){
    const next=await modelCanvas.screenshot({timeout:5000});
    if(!previous||!next.equals(previous))return next;
    await new Promise(resolve=>setTimeout(resolve,120));
   }
   return previous;
  };
  const originalPixels=capture?await pixels():null;
  await design.getByLabel('Carrocería').selectOption('rally');
  await design.getByLabel('Llantas').selectOption('bronze');
  await design.getByLabel('Faros encendidos').uncheck();
  await design.getByLabel('Acabado de pintura').selectOption('matte');
  const mattePixels=capture?await pixels(originalPixels):null;
  if(capture)assert.notDeepEqual(mattePixels,originalPixels,'Los controles cambian el modelo del visor');
  await design.getByLabel('Acabado de pintura').selectOption('gloss');
  if(capture){
   assert.notDeepEqual(await pixels(mattePixels),mattePixels,'El acabado solo cambia el render');
   await page.screenshot({path:process.env.STUDIO_CAR_SCREENSHOT});
  }
  await page.locator('#k3d-place-step').click();await page.locator('#k3d-place-x').fill('2');await page.locator('#k3d-place-z').fill('4');await page.locator('#k3d-place-commit').click();
  await page.locator('#k3d-piece-editor').waitFor({state:'detached'});
  await handles.waitFor();await axis('x').waitFor();
  const o=()=>page.evaluate(()=>StudioKits.read(StudioIA.files).objects.find(x=>x.label==='Auto de prueba XYZ'));
  const digest=()=>page.evaluate(()=>StudioIA.files['game-config.js']);
  const stable=await digest(),before=await o();
  assert.deepEqual(before.appearance,{profile:'rally',finish:'gloss',rims:'bronze',lamps:false});
  const x=await axis('x').boundingBox(),origin=await handles.locator('.kr-handle-axes').boundingBox();
  const dx=x.x+x.width/2-origin.x,dy=x.y+x.height/2-origin.y;
  assert.ok(Math.hypot(dx,dy)>30);
  await page.mouse.move(x.x+x.width/2,x.y+x.height/2);await page.mouse.down();
  await page.mouse.move(x.x+x.width/2+dx*.45,x.y+x.height/2+dy*.45,{steps:4});
  await handles.getByText(/Mover X:/).waitFor();
  assert.equal(await digest(),stable,'Arrastrar previsualiza; el archivo no se modifica hasta soltar');
  await page.keyboard.press('Escape');await page.mouse.up();assert.equal(await digest(),stable,'Escape cancela');
  await page.mouse.move(x.x+x.width/2,x.y+x.height/2);await page.mouse.down();
  await page.mouse.move(x.x+x.width/2+dx*.45,x.y+x.height/2+dy*.45,{steps:4});await page.mouse.up();
  await page.waitForFunction(x=>StudioKits.read(StudioIA.files).objects.some(o=>o.label==='Auto de prueba XYZ'&&o.x>x),before.x);
  const moved=await o();assert.equal(moved.z,before.z);assert.equal(moved.transform?.y,undefined);
  await page.locator('#k3d-undo').click();
  await page.waitForFunction(x=>StudioKits.read(StudioIA.files).objects.some(o=>o.label==='Auto de prueba XYZ'&&o.x===x),before.x);
  assert.equal((await o()).x,before.x,'Un solo Deshacer revierte todo el arrastre');
  await tool('rotate').waitFor();
  await page.evaluate(()=>document.getElementById('ks-frame').contentWindow.postMessage({type:'krueka-scene-zone',zone:0},'*'));
  await page.waitForFunction(()=>document.querySelector('#k3d-scene-list [aria-pressed=true]')?.textContent.includes('Auto de prueba XYZ'));
  await tool('rotate').click();await axis('y').press('Shift+ArrowUp');
  await page.waitForFunction(()=>StudioKits.read(StudioIA.files).objects.some(o=>o.label==='Auto de prueba XYZ'&&o.transform?.ry===20));
  await tool('scale').click();await axis('z').press('Shift+ArrowUp');
  await page.waitForFunction(()=>StudioKits.read(StudioIA.files).objects.some(o=>o.label==='Auto de prueba XYZ'&&o.transform?.sz===1.4));
  const ownerProject=await page.evaluate(()=>StudioIA.projectId);
  await page.locator('#k3d-save').click();
  await page.waitForFunction(id=>window.__backend.projects.some(p=>p.id===id&&StudioKits.read(p.files)?.objects.some(o=>o.label==='Auto de prueba XYZ'&&o.transform?.sz===1.4&&o.transform?.ry===20)),ownerProject);
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
  await page.locator('#ks-projects').click();await page.locator('[data-project="'+ownerProject+'"]').click();
  await page.waitForFunction(()=>StudioKits.read(StudioIA.files)?.objects.some(o=>o.label==='Auto de prueba XYZ'&&o.transform?.sz===1.4));
  const placed=await o();assert.equal(placed.transform.ry,20);assert.equal(placed.transform.sz,1.4);assert.equal(placed.x,before.x);assert.deepEqual(placed.appearance,before.appearance);
  await page.locator('#k3d-scene-list [data-k3d-id="'+placed.id+'"]').click();
  const currentDesign=page.locator('#k3d-inspector [data-car-design]');
  await currentDesign.getByLabel('Carrocería').selectOption('city');
  await currentDesign.getByLabel('Acabado de pintura').selectOption('satin');
  await page.getByRole('button',{name:'Aplicar cambios',exact:true}).click();
  await page.waitForFunction(()=>StudioKits.read(StudioIA.files)?.objects.some(o=>o.appearance?.profile==='city'&&o.appearance?.finish==='satin'));
  await page.locator('[data-k3d-transform=sx]').fill('1.25');
  await page.getByRole('button',{name:'Escala uniforme desde X'}).click();
  await page.waitForFunction(()=>StudioKits.read(StudioIA.files)?.objects.some(o=>o.label==='Auto de prueba XYZ'&&o.transform?.sx===1.25&&o.transform?.sy===1.25&&o.transform?.sz===1.25));
  await page.getByRole('button',{name:'Restablecer giro y escala'}).click();
  await page.waitForFunction(()=>StudioKits.read(StudioIA.files)?.objects.some(o=>o.label==='Auto de prueba XYZ'&&!o.transform));
  await page.locator('#kc-world-transport [data-world-action=mode]').click();
  await page.locator('#kc-world-transport [data-world-action=mode]').getByText('Editar escena',{exact:false}).waitFor();
  await handles.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log('PASS · Drag X, cancel, exact single undo, rotate and scale by axis, save/reopen, reset, render presets, persistence and play mode.');
 }finally{if(browser)await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
