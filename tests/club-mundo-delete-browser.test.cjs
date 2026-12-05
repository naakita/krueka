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
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--no-zygote','--disable-gpu']});
  const page=await browser.newPage({viewport:{width:1440,height:980}}),errors=[];
  page.setDefaultTimeout(45000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await page.goto(base+'/club-krueka.html');await page.waitForFunction(()=>window.KruekaStudioAccess?.ready);await page.evaluate(()=>KruekaStudioAccess.login('TEST01'));
  await page.evaluate(()=>{
   const render=StudioIA.buildPreview;
   StudioIA.buildPreview=function(...args){
    return render.apply(this,args).replace('function geometry(){','window.__testObjectPoint=id=>{const o=cfg.objects.find(piece=>piece.id===id);if(!o)return null;const pos=objectPosition(o),p=project([pos.x,o.height/2,pos.z]),r=canvas.getBoundingClientRect();return p&&{x:r.left+p.x*r.width/canvas.width,y:r.top+p.y*r.height/canvas.height};};function geometry(){');
   };
  });
  await page.getByRole('button',{name:/Nuevo proyecto/}).click();
  await page.locator('#ks-creative-home [data-creative-path=juegos]').click();
  await page.locator('#kc-game-new-world').click();
  await page.locator('#k3d-starters').click();await page.locator('[data-k3d-starter=district]').click();
  const ids=await page.evaluate(()=>StudioKits.read(StudioIA.files).objects.map(o=>o.id));
  const selection=await page.evaluate(()=>StudioKits.read(StudioIA.files).objects.filter(o=>o.type==='house').map(o=>o.id));
  assert.ok(selection.length>1);
  const [a,b]=selection,frame=page.frameLocator('#ks-frame'),world=page.locator('#ks-frame');
  const mode=page.locator('#kc-world-transport [data-world-action=mode]');
  const list=page.locator('#k3d-scene-list');
  const getIDs=()=>page.evaluate(()=>StudioKits.read(StudioIA.files).objects.map(o=>o.id));
  const ready=()=>page.waitForFunction(()=>{const b=document.querySelector('#kc-world-transport [data-world-action=mode]');return b&&!b.disabled&&b.textContent.includes('Jugar');},null,{polling:100});
  const change=async(id,exists)=>page.waitForFunction(({id,exists})=>StudioKits.read(StudioIA.files).objects.some(o=>o.id===id)===exists,{id,exists});
  const choose=id=>list.locator('[data-k3d-id="'+id+'"]');
  const shortcut=page.locator('#k3d-delete-shortcut');
  await ready();
  await choose(a).click();
  assert.equal(await shortcut.isEnabled(),true);
  const field=page.locator('#k3d-inspector').getByRole('textbox',{name:'Nombre',exact:true});
  const label=await field.inputValue();await field.focus();await field.press('Home');await field.press('Delete');
  assert.equal(await field.inputValue(),label.slice(1),'Delete edita el texto cuando el foco está en Nombre');
  assert.deepEqual(await getIDs(),ids);
  await page.evaluate(()=>StudioIA.dialog('Prueba','<p>Diálogo sobre escena</p>'));
  await page.keyboard.press('Delete');
  assert.deepEqual(await getIDs(),ids);
  await page.locator('#ks-dialog-close').click();
  await choose(a).focus();await page.keyboard.press('Delete');
  await change(a,false);assert.deepEqual(await getIDs(),ids.filter(id=>id!==a));
  assert.equal(await page.evaluate(()=>StudioIA.selectedSceneObject),null);
  await page.keyboard.press('Delete');
  assert.deepEqual(await getIDs(),ids.filter(id=>id!==a),'otra pulsación no quita un vecino sin seleccionar');
  await page.locator('#k3d-undo').click();await change(a,true);await ready();
  await choose(b).click();
  const arena=frame.locator('#arena');await arena.scrollIntoViewIfNeeded();
  const cframe=await (await world.elementHandle()).contentFrame();
  await cframe.waitForFunction(id=>typeof window.__testObjectPoint==='function'&&window.__testObjectPoint(id),b);
  const point=await cframe.evaluate(id=>window.__testObjectPoint(id),b),box=await world.boundingBox();
  await page.mouse.click(box.x+point.x,box.y+point.y);
  await page.waitForFunction(id=>StudioIA.selectedSceneObject===id,b);
  await page.waitForFunction(()=>document.activeElement.id==='ks-frame');
  await cframe.evaluate(id=>parent.postMessage({type:'krueka-world-delete',revision:'vieja',id},'*'),b);
  assert.deepEqual(await getIDs(),ids);
  await page.keyboard.press('Delete');await change(b,false);
  assert.deepEqual(await getIDs(),ids.filter(id=>id!==b),'Delete en el lienzo quita solo la selección');
  await page.locator('#k3d-undo').click();await change(b,true);await ready();
  await choose(b).click();await mode.click();
  await page.waitForFunction(()=>document.querySelector('#kc-world-transport [data-world-action=mode]')?.textContent.includes('Editar escena'),null,{polling:100});
  await page.keyboard.press('Delete');assert.deepEqual(await getIDs(),ids,'Delete no borra durante Juego');
  await mode.click();await ready();await choose(b).click();
  await shortcut.click();await change(b,false);assert.deepEqual(await getIDs(),ids.filter(id=>id!==b));
  assert.deepEqual(errors,[]);
  console.log('PASS · Delete/Supr en lista y lienzo, sin afectar escritura ni juego; objeto exacto, revisión vigente, botón y Deshacer.');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
