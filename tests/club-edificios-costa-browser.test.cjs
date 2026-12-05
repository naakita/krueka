// Coastal templates: real Studio flow with a synthetic login/backend only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http');
const {chromium}=require(process.env.STUDIO_USE_PLAYWRIGHT==='1'?'playwright':'playwright-core');
const root=path.resolve(__dirname,'..');
const fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1])
 .replace("return type==='webgl'?null:getContext.call(this,type,...args)","return window.__soloCanvas&&type==='webgl'?null:getContext.call(this,type,...args)")
 .replace("window.fetch=async(url,options)=>","const publicFetch=window.fetch.bind(window);window.fetch=async(url,options)=>")
 .replace("const r=reply(String(url),JSON.parse(options.body))","if(String(url).startsWith('assets/club/'))return publicFetch(url,options);const r=reply(String(url),JSON.parse(options.body))");
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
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
   p.on('pageerror',e=>errors.push(e.message));
   await p.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort());
   await p.goto(base+'/club-krueka.html');await p.waitForFunction(()=>window.KruekaStudioAccess?.ready);await p.evaluate(()=>KruekaStudioAccess.login('TEST01'));
   await p.evaluate(compatible=>{
    const render=StudioIA.buildPreview;
    StudioIA.buildPreview=function(...args){
     let html=render.apply(this,args).replace('function coastalBuilding(o,p){','function coastalBuilding(o,p){canvas.dataset[o.houseProfile.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]="yes";');
     return compatible?html.replace('<head>','<head><script>const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t==="webgl"?null:get.call(this,t,...args)};<\/script>'):html;
    };
   },compatible);
   await p.getByRole('button',{name:/Nuevo proyecto/}).click();
   await p.locator('#ks-creative-home').getByRole('button',{name:'Diseñar',exact:true}).click();
   await p.getByRole('button',{name:/Diseño 3D/}).first().click();
   assert.equal(await p.locator('[data-coastal-design]').count(),3);
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('[data-coastal-design] img')).filter(i=>i.complete&&i.naturalWidth===248).length===3);
   await p.locator('[data-coastal-design=coast-tower]').click();
   const frame=p.frameLocator('#ks-frame'),inspector=p.locator('#k3d-inspector');
   await frame.locator('#arena[data-coast-tower=yes]').waitFor({state:'attached'});
   await frame.getByText(compatible?/Modo compatible · sin WebGL/:/3D · WebGL/).waitFor();
   const project=await p.evaluate(()=>StudioIA.projectId);
   assert.equal(await inspector.getByLabel('Modelo y materiales').inputValue(),'coast-tower');
   await inspector.getByLabel('Modelo y materiales').selectOption('coast-hotel');
   await inspector.getByRole('button',{name:'Aplicar cambios'}).click();
   await frame.locator('#arena[data-coast-hotel=yes]').waitFor({state:'attached'});
   await p.locator('#k3d-save').click();
   await p.waitForFunction(id=>StudioKits.read(window.__backend.projects.find(o=>o.id===id).files).objects.some(o=>o.houseProfile==='coast-hotel'),project);
   await p.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
   await p.locator('#ks-projects').click();await p.locator('[data-project="'+project+'"]').click();
   await frame.locator('#arena[data-coast-hotel=yes]').waitFor({state:'attached'});
   await p.locator('#k3d-starters').click();await p.locator('[data-k3d-starter=costa]').click();
   const rendered=frame.locator('#arena[data-coast-tower=yes][data-coast-hotel=yes][data-coast-pavilion=yes]');
   await rendered.waitFor({state:'attached'});
   const info=await p.evaluate(()=>{const c=StudioKits.read(StudioIA.files);return {count:c.objects.filter(o=>o.houseProfile).length,cars:Studio3D.cityTraffic(Studio3D.cityGraph(c.objects.filter(o=>o.type==='road'))).length,graph:Studio3D.cityGraph(c.objects.filter(o=>o.type==='road')).edges,city:c.cityPlan};});
   assert.ok(info.city&&info.count===6&&info.graph>=24&&info.cars===7,JSON.stringify(info));
   await p.locator('[data-world-action=mode]').click();
   await frame.locator('#mode').getByText(/Editar escena/).waitFor({state:'attached'});
   if(!compatible&&process.env.COSTA_SCREEN)await rendered.screenshot({path:process.env.COSTA_SCREEN});
   assert.deepEqual(errors,[]);
   console.log('✓ Costa del Futuro · '+(compatible?'Canvas':'WebGL')+' · Diseño 3D → editar → guardar/reabrir → los tres edificios en la ciudad → jugar');
   await p.close();
  }
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
