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
  for(const compatible of [false,true]){
   const p=await browser.newPage({viewport:{width:1440,height:980}}),errors=[];p.setDefaultTimeout(17000);
   p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
   await p.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort());
   await p.goto(base+'/club-krueka.html');await p.waitForFunction(()=>window.KruekaStudioAccess?.ready);await p.evaluate(()=>KruekaStudioAccess.login('TEST01'));
   if(compatible)await p.evaluate(()=>{
    const render=StudioIA.buildPreview;
    StudioIA.buildPreview=function(...args){return render.apply(this,args).replace('<head>','<head><script>const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t==="webgl"?null:get.call(this,t,...args)};<\/script>');};
   });
   await p.getByRole('button',{name:/Nuevo proyecto/}).click();await p.locator('#ks-creative-home [data-creative-path=juegos]').click();await p.locator('#kc-game-new-world').click();
   await p.locator('#k3d-starters').click();await p.locator('[data-k3d-starter=mirador]').click();
   const frame=p.frameLocator('#ks-frame'),arena=frame.locator('#arena'),inspector=p.locator('#k3d-inspector');
   const start=await p.evaluate(()=>{const cfg=StudioKits.read(StudioIA.files);return {id:StudioIA.projectId,cfg,roads:cfg.objects.filter(o=>o.type==='road').length};});
   if(start.cfg.title!=='Ciudad Mirador')throw Error('plantilla no abierta');
   await frame.locator('body[data-city-plan=true]').waitFor({state:'attached',timeout:4500}).catch(async e=>{console.error('DIAG',errors,await p.evaluate(()=>StudioIA.errors),await frame.locator('body').innerText().catch(()=>''));throw e;});
   assert.match(await frame.locator('#renderer').textContent(),compatible?/compatible/:/WebGL/);
   await frame.locator('#arena[data-city-roads="'+start.roads+'"]').waitFor({state:'attached'});
   assert.equal(await frame.locator('.stage #arena').count(),1);
   const count=Number(await arena.getAttribute('data-city-links'));assert.ok(count>=25);
   const scenePart=(x,z)=>p.evaluate(({x,z})=>StudioKits.read(StudioIA.files).objects.find(o=>o.type==='road'&&o.x===x&&o.z===z)?.id,{x,z});
   const pick=id=>p.evaluate(id=>Krueka3DToolbox.editSelection(StudioIA,id),id);
   const transport=p.locator('[data-world-action=mode]');
   const play=async()=>{await transport.getByText(/Jugar/).waitFor();await transport.click();await transport.getByText(/Editar escena/).waitFor();};
   const stop=async()=>{await transport.click();await transport.getByText(/Jugar/).waitFor();};
   const poses=()=>arena.getAttribute('data-city-cars');
   const motion=async()=>{
    await arena.scrollIntoViewIfNeeded();
    const f=await (await p.locator('#ks-frame').elementHandle()).contentFrame(),at=await poses();
    await f.waitForFunction(prev=>{const v=document.getElementById('arena')?.dataset.cityCars;return !!v&&v!==prev;},at,{timeout:10000,polling:100});
   };
   if(process.env.CITY_CAPTURE&&!compatible)await arena.screenshot({path:process.env.CITY_CAPTURE+'/Ciudad_Mirador_3D.png'});
   await play();await frame.locator('#mode').getByText(/Editar escena/).waitFor({state:'attached'});await motion();
   if(!compatible){
    const projection=()=>arena.evaluate(c=>{const gl=c.getContext('webgl'),p=gl.getParameter(gl.CURRENT_PROGRAM);return [...gl.getUniform(p,gl.getUniformLocation(p,'uVP'))];});
    const original=await projection(),source=await p.evaluate(()=>StudioIA.files['game-config.js']);
    const slider=frame.getByRole('slider',{name:'Ajustar zoom'});await slider.fill('128');
    for(let i=0;i<15&&JSON.stringify(await projection())===JSON.stringify(original);i++)await new Promise(r=>setTimeout(r,90));
    assert.notDeepEqual(await projection(),original,'El zoom cambia el render de la ciudad durante Jugar');
    await slider.fill('100');
    const b=await arena.boundingBox(),last=await projection(),point={x:b.x+b.width*.47,y:b.y+b.height*.46};
    await p.mouse.move(point.x,point.y);await p.mouse.down({button:'right'});await p.mouse.move(point.x,point.y+80,{steps:8});await p.mouse.up({button:'right'});
    assert.notDeepEqual(await projection(),last,'Arrastrar vertical con botón derecho inclina la vista');
    assert.equal(await p.evaluate(()=>StudioIA.files['game-config.js']),source,'La cámara no cambia los objetos ni el proyecto');
    await frame.getByRole('button',{name:'Centrar',exact:true}).click();
   }
   await p.locator('[data-world-action=pause]').click();
   await p.getByRole('button',{name:'Continuar',exact:true}).waitFor();
   await frame.locator('#arena[data-city-running="false"]').waitFor({state:'attached'});
   const frozen=await poses();await new Promise(r=>setTimeout(r,250));assert.equal(await poses(),frozen);
   if(process.env.CITY_CAPTURE&&!compatible)await arena.screenshot({path:process.env.CITY_CAPTURE+'/Ciudad_Mirador_Juego.png'});
   await p.getByRole('button',{name:'Continuar',exact:true}).click();await motion();
   await stop();await pick(await scenePart(0,0));
   await inspector.getByRole('button',{name:'Quitar',exact:true}).click();
   await frame.locator('#arena[data-city-links="'+(count-4)+'"]').waitFor({state:'attached'});
   await play();await motion();
   // When the central cross is missing, every car must stay away from that gap.
   for(let i=0;i<12;i++){
    const pts=(await poses()).split(',').filter(Boolean).map(pt=>pt.split(':').map(Number));
    assert.ok(pts.length>0&&pts.every(([x,z])=>Math.hypot(x,z)>2.45));
    await new Promise(r=>setTimeout(r,90));
   }
   await stop();await pick(await scenePart(0,-3));
   await inspector.getByRole('button',{name:'Sur',exact:true}).click();
   await frame.locator('#arena[data-city-links="'+count+'"]').waitFor({state:'attached'});
   assert.ok(await scenePart(0,0));
   // Add a new endpoint, not just the old layout.
   await pick(await scenePart(0,9));await inspector.getByRole('button',{name:'Sur',exact:true}).click();
   await frame.locator('#arena[data-city-links="'+(count+1)+'"]').waitFor({state:'attached'});
   const newRoad=await scenePart(0,12);assert.ok(newRoad);
   const park=start.cfg.objects.find(o=>o.cityStyle==='park');
   await pick(park.id);
   await inspector.getByLabel('Uso urbano').selectOption('shops');
   await inspector.getByLabel('Color',{exact:true}).fill('#bd7390');
   await inspector.getByRole('button',{name:'Aplicar cambios'}).click();
   await p.waitForFunction(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id)?.cityStyle==='shops',park.id);
   await p.evaluate(()=>{const save=StudioIA.save;window.__save=[];StudioIA.save=async function(...a){const result=await save.apply(this,a);window.__save.push(result);return result;};});
   await p.locator('#k3d-save').click();
   await p.waitForFunction(({id,park,newRoad})=>{
    const saved=window.__backend.projects.find(o=>o.id===id);
    const cfg=saved&&StudioKits.read(saved.files);
    return window.__save.includes(true)&&cfg?.objects.some(o=>o.id===newRoad&&o.x===0&&o.z===12)&&cfg.objects.some(o=>o.id===park&&o.cityStyle==='shops'&&o.color==='#bd7390');
   },{id:start.id,park:park.id,newRoad});
   await p.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
   await p.locator('#ks-projects').click();await p.locator('[data-project="'+start.id+'"]').click();
   await frame.locator('#arena[data-city-links="'+(count+1)+'"]').waitFor({state:'attached'});await pick(park.id);
   assert.equal(await inspector.getByLabel('Uso urbano').inputValue(),'shops');
   await play();await motion();
   assert.deepEqual(errors,[]);
   console.log('PASS Ciudad Mirador',compatible?'Canvas':'WebGL','vías '+count+' → '+(count-4)+' → '+(count+1)+', pausar, editar y reabrir');
   if(!compatible&&process.env.CITY_CAPTURE){
    const html=await p.evaluate(()=>StudioIA.buildPreview('index.html'));
    const offline=await browser.newPage({viewport:{width:1280,height:880}});
    await offline.context().setOffline(true);await offline.setContent(html);
    await offline.locator('#arena[data-city-links="'+(count+1)+'"]').waitFor();
    const old=await offline.locator('#arena').getAttribute('data-city-cars');
    await offline.locator('#mode').click();
    await offline.waitForFunction(last=>document.getElementById('arena').dataset.cityCars!==last,old);
    await offline.close();
    if(!html.includes('advanceCityCars'))throw Error('El juego autónomo no incluye tráfico');
    fs.writeFileSync(path.join(process.env.CITY_CAPTURE,'Ciudad_Mirador.html'),html);
   }
   await p.close();
  }
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
