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
  for(const useCanvas of [false,true]){
   const page=await browser.newPage({viewport:{width:1440,height:980}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const rendererProbe=useCanvas=>{
    if(useCanvas){
     const original=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:original.call(this,type,...args);};
    }
    const prototype=WebGLRenderingContext.prototype,{getUniformLocation,uniformMatrix4fv}=prototype,names=new WeakMap();
    prototype.getUniformLocation=function(program,name){const location=getUniformLocation.call(this,program,name);if(location)names.set(location,name);return location;};
    prototype.uniformMatrix4fv=function(location,transpose,values){
     if(names.get(location)==='uPieceMatrix'&&(values[13]||values[2]))window.__testedPieceMatrix=Array.from(values);
     return uniformMatrix4fv.call(this,location,transpose,values);
    };
   };
   await page.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort());
   await page.goto(base+'/club-krueka.html');await page.waitForFunction(()=>window.KruekaStudioAccess?.ready);await page.evaluate(()=>KruekaStudioAccess.login('TEST01'));
   // Mount deterministic renderer probes inside each generated srcdoc. Chrome can
   // run addInitScript too late on a re-created iframe's first synchronous script.
   await page.evaluate(probe=>{
    const render=StudioIA.buildPreview;
    StudioIA.buildPreview=function(...args){return render.apply(this,args).replace('<head>','<head><script>'+probe+'</script>');};
   },'('+rendererProbe.toString()+')('+useCanvas+');');
   await page.getByRole('button',{name:/Nuevo proyecto/}).click();await page.locator('#ks-creative-home [data-creative-path=juegos]').click();await page.locator('#kc-game-new-world').click();
   await page.locator('#k3d-starters').click();await page.locator('[data-k3d-starter=district]').click();
   const id=await page.evaluate(()=>StudioIA.projectId);
   const object=()=>page.evaluate(()=>StudioKits.read(StudioIA.files).objects.find(o=>o.id===StudioIA.selectedSceneObject));
   const target=await page.evaluate(()=>StudioKits.read(StudioIA.files).objects.find(o=>o.type==='house').id);
   const scene=page.locator('#k3d-scene-panel'),inspector=scene.locator('#k3d-inspector');
   const controls=key=>inspector.locator('[data-k3d-transform="'+key+'"]'),apply=inspector.getByRole('button',{name:'Aplicar cambios'});
   const frame=page.frameLocator('#ks-frame'),arena=frame.locator('#arena');
   const waitScene=async()=>{if(useCanvas)await frame.locator('#renderer').getByText(/Modo compatible/).waitFor({state:'attached'});else await frame.locator('#arena[data-ribera-models~="casa-moderna"]').waitFor();};
   await waitScene();
   const pick=()=>scene.locator('#k3d-scene-list [data-k3d-id="'+target+'"]').click();
   await pick();
   assert.equal(await inspector.isVisible(),true);assert.equal(await page.locator('#k3d-piece-editor').count(),0);
   if(!useCanvas)assert.match(await frame.locator('#renderer').textContent(),/WebGL/);
   assert.equal((await object()).transform,undefined,'El centro original conserva defaults implícitos');
   await controls('z').fill('13');await apply.click();assert.equal(await controls('z').evaluate(el=>el.validity.rangeOverflow),true);
   await controls('z').fill(String((await object()).z));await controls('sx').fill('0');await apply.click();assert.equal(await controls('sx').evaluate(el=>el.validity.rangeUnderflow),true);
   assert.equal((await object()).transform,undefined);
   // Take images in the same renderer, viewport, scene and camera. Apply only XYZ below.
   const frameBefore=await arena.screenshot();
   const values={x:1.8,y:2.25,z:2.8,rx:27,ry:35,rz:-12,sx:1.5,sy:.9,sz:.6};
   for(const [axis,value] of Object.entries(values))await controls(axis).fill(String(value));
   await apply.click();
   await page.waitForFunction(()=>StudioKits.read(StudioIA.files).objects.some(o=>o.transform?.y===2.25));
   await waitScene();
   const frameAfter=await arena.screenshot();
   assert.notDeepEqual(frameBefore,frameAfter, 'La geometría transformada cambia los píxeles');
   if(process.env.XYZ_SCREENSHOTS&&!useCanvas){
    fs.writeFileSync(path.join(process.env.XYZ_SCREENSHOTS,'xyz-before.png'),frameBefore);
    fs.writeFileSync(path.join(process.env.XYZ_SCREENSHOTS,'xyz-after.png'),frameAfter);
   }
   if(!useCanvas){
    const m=await arena.evaluate(()=>window.__testedPieceMatrix);assert.ok(m&&m.length===16,'El modelo real envió su matriz al shader');
    assert.equal(m[13],2.25);assert.ok(Math.abs(m[2]+.860364654526569)<1e-5);
   }
   const {x,z,...transform}=values;
   assert.deepEqual(await object().then(o=>({x:o.x,z:o.z,transform:o.transform})),{x,z,transform});
   await page.locator('#kc-world-wide').click();await page.locator('#kc-world-wide').click();
   for(const [axis,value] of Object.entries(values))assert.equal(Number(await controls(axis).inputValue()),value);
   // Verify the save result and exact persisted content, not a sidebar notice
   // that can disappear when the workspace repaints on a slower browser.
   await page.evaluate(()=>{
    const save=StudioIA.save;window.__testXyzSaveResults=[];
    StudioIA.save=async function(...args){const result=await save.apply(this,args);window.__testXyzSaveResults.push(result);return result;};
   });
   await page.locator('#k3d-save').click();
   await page.waitForFunction(({id,target})=>{
    const saved=window.__backend.projects.find(project=>project.id===id);
    const piece=saved&&StudioKits.read(saved.files)?.objects.find(o=>o.id===target);
    return window.__testXyzSaveResults.includes(true)&&piece?.transform?.y===2.25&&piece?.transform?.sx===1.5;
   },{id,target});
   await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});
   await page.locator('#ks-projects').click();await page.locator('[data-project="'+id+'"]').click();
   await page.locator('#k3d-builder').waitFor();await waitScene();await pick();
   for(const [axis,value] of Object.entries(values))assert.equal(Number(await controls(axis).inputValue()),value);
   assert.ok(await page.evaluate(()=>StudioIA.files['game.js'].length<120000));
   await page.locator('#k3d-play').click();await frame.locator('#mode').getByText('Editar escena',{exact:false}).waitFor({state:'attached'});
   if(!useCanvas){
    // Play rebuilds the iframe. The runtime starts before the public GL model loads.
    await waitScene();
    const playing=await (await page.locator('#ks-frame').elementHandle()).contentFrame();
    await playing.waitForFunction(()=>window.__testedPieceMatrix?.[13]===2.25);
   }
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('PASS · XYZ in Club: real WebGL official asset and Canvas fallback, bounds, wide view, save, reopen, and play');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
