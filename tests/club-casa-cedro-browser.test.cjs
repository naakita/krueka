// Architecture profile in the real Studio; synthetic login only.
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
   await p.evaluate(compatible=>{
    const render=StudioIA.buildPreview;
    StudioIA.buildPreview=function(...args){
     let html=render.apply(this,args)
      .replace("if(o.type==='house'&&o.houseProfile){","if(o.type==='house'&&o.houseProfile){canvas.dataset.testHouse='true';")
      .replace('if(o.voxelModel){',"if(o.voxelModel){canvas.dataset.testVoxel='true';");
     return compatible?html.replace('<head>','<head><script>const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t==="webgl"?null:get.call(this,t,...args)};<\/script>'):html;};
   },compatible);
   await p.getByRole('button',{name:/Nuevo proyecto/}).click();await p.locator('#ks-creative-home [data-creative-path=juegos]').click();await p.locator('#kc-game-new-world').click();
   await p.locator('#k3d-starters').click();await p.locator('[data-k3d-starter=mirador]').click();

   const frame=p.frameLocator('#ks-frame'),inspector=p.locator('#k3d-inspector');
   const id=await p.evaluate(()=>StudioKits.read(StudioIA.files).objects.find(o=>o.cityStyle==='housing').id);
   await p.evaluate(id=>Krueka3DToolbox.editSelection(StudioIA,id),id);
   const urban=inspector.getByLabel('Uso urbano');
   await urban.selectOption('');
   const profile=inspector.getByLabel('Modelo y materiales');
   await profile.selectOption('cedar-gable');
   await inspector.getByRole('button',{name:'Aplicar cambios'}).click();
   const piece=()=>p.evaluate(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id),id);
   await p.waitForFunction(id=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===id)?.houseProfile==='cedar-gable',id);
   assert.equal((await piece()).cityStyle,undefined);
   await frame.locator('#arena[data-test-house=true]').waitFor();
   await frame.getByText(compatible?/Modo compatible · sin WebGL/:/3D · WebGL/).waitFor();
   await p.locator('#k3d-file-design').setInputFiles({name:'mosaico.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({titulo:'Mosaico',bloques:[{x:1,y:2,z:0,color:'#2783de'},{x:1,y:2,z:1,color:'#46a171'}]}))});
   const placement=p.locator('#k3d-piece-editor');
   await placement.getByRole('button',{name:/Elegir dónde colocar/}).click();
   await placement.locator('#k3d-place-x').fill('-9');await placement.locator('#k3d-place-z').fill('12');
   await placement.getByRole('button',{name:'Colocar en el mundo',exact:true}).click();
   await placement.waitFor({state:'detached'});
   const combined=frame.locator('#arena[data-test-house=true][data-test-voxel=true]');
   await combined.waitFor();
   const files=await p.evaluate(()=>StudioIA.files);
   assert.ok(files['game.js'].includes('function cedarHouse'));
   assert.ok(files['game.js'].includes('function voxelGeometry'));
   assert.ok(files['game.js'].length<120000);
   await p.locator('[data-world-action=mode]').click();
   await frame.locator('#mode').getByText(/Editar escena/).waitFor({state:'attached'});
   await combined.waitFor();
   const project=await p.evaluate(()=>StudioIA.projectId);
   await p.locator('#k3d-save').click();
   await p.waitForFunction(({project,id})=>{const saved=window.__backend.projects.find(o=>o.id===project);const objects=saved&&StudioKits.read(saved.files).objects;return objects?.some(o=>o.id===id&&o.houseProfile==='cedar-gable')&&objects.some(o=>o.voxelModel&&o.label==='Mosaico');},{project,id});
   await p.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
   await p.locator('#ks-projects').click();await p.locator('[data-project="'+project+'"]').click();
   await combined.waitFor();
   await p.evaluate(id=>Krueka3DToolbox.editSelection(StudioIA,id),id);
   assert.equal(await profile.inputValue(),'cedar-gable');
   assert.equal((await piece()).houseProfile,'cedar-gable');
   assert.deepEqual(errors,[]);
   console.log('✓ Arquitectura · '+(compatible?'Canvas':'WebGL')+' · Casa + Diseño 3D juntos: Inspector, jugar, guardar y reabrir');
   await p.close();
  }
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
