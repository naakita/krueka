// Studio entrypoint integration test; no real student accounts.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http');
const {chromium}=require(process.env.STUDIO_USE_PLAYWRIGHT==='1'?'playwright':'playwright-core');
const root=path.resolve(__dirname,'..');
const fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1])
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
  await page.getByRole('button',{name:/Nuevo proyecto/}).dispatchEvent('click');
  await page.locator('#ks-creative-home [data-creative-path=juegos]').dispatchEvent('click');
  await page.locator('#kc-game-new-world').dispatchEvent('click');
  await page.frameLocator('#ks-frame').locator('#arena').waitFor();
  const toolbox=page.locator('#k3d-toolbox'),bench=toolbox.locator('#k3d-native-bench');
  await toolbox.locator(':scope > summary').click();
  assert.deepEqual(await toolbox.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>new URL(a.href).pathname)),[
   '/club-krueka-lab-modelado.html','/club-krueka-lab-vinculos-3d.html','/club-krueka-lab-terreno-3d.html'
  ]);
  assert.ok(await toolbox.locator('a[href]').evaluateAll(nodes=>nodes.every(a=>new URL(a.href).origin===location.origin)));
  assert.doesNotMatch(await toolbox.textContent(),/Blockbench|Blender|Kenney|Quaternius|Poly Haven|Babylon/);
  const original=await page.evaluate(()=>({id:StudioIA.projectId,count:StudioKits.read(StudioIA.files).objects.length}));
  await bench.getByRole('button',{name:'Construir pieza propia'}).click();
  const draft=page.locator('#k3d-piece-editor');
  await page.frameLocator('#k3d-piece-model').locator('#arena').waitFor();
  await draft.getByLabel('Nombre',{exact:true}).fill('Banco de prueba');
  await draft.locator('[data-voxel-cell="28"]').dispatchEvent('click');
  await draft.getByRole('button',{name:/Elegir dónde colocar/}).click();
  await draft.getByRole('button',{name:'Colocar en el mundo',exact:true}).click();
  await draft.waitFor({state:'detached'});
  await toolbox.locator(':scope > summary').click();
  await bench.getByRole('button',{name:'Abrir propiedades XYZ'}).click();
  assert.equal(await page.locator('#k3d-inspector').getByLabel('Nombre',{exact:true}).inputValue(),'Banco de prueba');
  await bench.getByRole('button',{name:'Hacer una copia de la pieza'}).click();
  await page.waitForFunction(count=>StudioKits.read(StudioIA.files).objects.length===count+2,original.count);
  const result=await page.evaluate(()=>({id:StudioIA.projectId,objects:StudioKits.read(StudioIA.files).objects.filter(o=>o.label.startsWith('Banco de prueba'))}));
  assert.equal(result.id,original.id);
  assert.equal(result.objects.length,2);
  assert.notEqual(result.objects[0].id,result.objects[1].id);
  assert.deepEqual(result.objects[0].voxelModel,result.objects[1].voxelModel);
  await toolbox.locator(':scope > summary').click();
  const prep=bench.locator('#k3d-scene-with-ia');
  await prep.locator('summary').click();
  const beforeIA=await page.evaluate(()=>({id:StudioIA.projectId,scene:StudioKits.read(StudioIA.files)}));
  await prep.locator('#k3d-ia-idea').fill('Un jardín de luces');
  await prep.locator('#k3d-ia-prompt-btn').click();
  assert.match(await prep.locator('#k3d-ia-prompt').inputValue(),/Un jardín de luces/);
  const input=prep.locator('#k3d-ia-input');
  await input.fill('{"objects":[{"script":"alert(1)"}]}');
  await prep.locator('#k3d-ia-review').click();
  assert.equal(await prep.locator('#k3d-ia-add').isEnabled(),false);
  await prep.locator('#k3d-ia-example').click();
  await input.fill('```json\n'+await input.inputValue()+'\n```');
  await prep.locator('#k3d-ia-review').click();
  await prep.locator('#k3d-ia-preview li').last().waitFor();
  assert.equal(await prep.locator('#k3d-ia-preview li').count(),5);
  assert.deepEqual(await page.evaluate(()=>StudioKits.read(StudioIA.files)),beforeIA.scene);
  await prep.locator('#k3d-ia-add').click();
  await page.waitForFunction(n=>StudioKits.read(StudioIA.files).objects.length===n+5,beforeIA.scene.objects.length);
  const added=await page.evaluate(()=>({id:StudioIA.projectId,scene:StudioKits.read(StudioIA.files)}));
  assert.equal(added.id,beforeIA.id);
  assert.deepEqual(added.scene.objects.slice(0,beforeIA.scene.objects.length),beforeIA.scene.objects);
  assert.ok(added.scene.objects.some(o=>o.label==='Cristal turquesa'));
  await page.evaluate(()=>StudioIA.restore());
  await page.waitForFunction(n=>StudioKits.read(StudioIA.files).objects.length===n,beforeIA.scene.objects.length);
  assert.deepEqual(await page.evaluate(()=>StudioKits.read(StudioIA.files)),beforeIA.scene);
  await toolbox.locator(':scope > summary').click();
  const opening=page.waitForEvent('popup');
  await bench.getByRole('link',{name:/Laboratorio de mallas/}).click();
  const practice=await opening;
  await practice.getByRole('heading',{name:'De una cara a una forma'}).waitFor();
  assert.equal(new URL(practice.url()).origin,base);
  assert.equal(await page.evaluate(()=>StudioIA.projectId),original.id);
  assert.deepEqual(errors,[]);
  console.log('PASS · Banco 3D nativo: construir, colocar, inspeccionar, duplicar y abrir práctica sin salir del proyecto.');
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
