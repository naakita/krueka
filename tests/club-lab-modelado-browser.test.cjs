'use strict';
const assert=require('node:assert/strict'), path=require('node:path'),http=require('node:http'),fs=require('node:fs');
const {test}=require('node:test'), {chromium}=require('playwright-core');
const {initial,edit,geometry,obj,serializeProject,readProject}=require('../js/club-lab-modelado.js');
const root=path.resolve(__dirname,'..'),baseRoute='/club-krueka-lab-modelado.html';
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css'};
function counts({vertices,faces,edgeMap}){return [vertices.length,edgeMap.size,faces.length];}
function assertClosed({vertices,faces,edgeMap}){
 assert.equal(vertices.length-edgeMap.size+faces.length,2);
 const orientation=new Map();
 for(const f of faces)for(let i=0;i<f.indices.length;i++){
  const a=f.indices[i],b=f.indices[(i+1)%f.indices.length],key=[Math.min(a,b),Math.max(a,b)].join(':');
  assert.notEqual(a,b);
  assert.ok(0<=a&&a<vertices.length&&0<=b&&b<vertices.length);
  orientation.set(key,(orientation.get(key)||0)+(a<b?1:-1));
 }
 assert.ok([...edgeMap.values()].every(n=>n===2),'cada arista tiene dos caras');
 assert.ok([...orientation.values()].every(n=>n===0),'las caras están orientadas consistentemente');
}
test('Extrusión, escala, subdivisión y OBJ producen una malla cerrada',()=>{
 for(const n of [3,4,6,12]){
  const m=initial(n),taller=edit(m,'extrude'),narrow=edit(taller,'scaleIn'),split=edit(narrow,'divide');
  assert.deepEqual(counts(geometry(m)),[2*n,3*n,n+2]);
  assert.deepEqual(counts(geometry(taller)),[3*n,5*n,2*n+2]);
  assert.deepEqual(counts(geometry(narrow)),counts(geometry(taller)));
  assert.deepEqual(counts(geometry(split)),[3*n+1,6*n,3*n+1]);
  assert.equal(taller.rings.at(-1).y-m.rings.at(-1).y,.5);
  assert.equal(taller.rings[0].s,narrow.rings[0].s);
  assert.ok(narrow.rings.at(-1).s<taller.rings.at(-1).s);
  for(const next of [m,taller,narrow,split,edit(split,'extrude')])assertClosed(geometry(next));
  const lines=obj(split).split('\n');
  assert.equal(lines.filter(l=>l.startsWith('v ')).length,3*n+1);
  assert.equal(lines.filter(l=>l.startsWith('f ')).length,3*n+1);
  assert.ok(!/NaN|Infinity/.test(lines.join(' ')));
  const open=edit(split,'hole'),fixed=edit(open,'hole'),inside=edit(split,'flip');
  assert.deepEqual(counts(geometry(open)),[3*n,5*n,2*n+1]);
  assert.equal([...geometry(open).edgeMap.values()].filter(v=>v===1).length,n);
  assert.match(obj(open),/malla abierta/);
  assert.equal(obj(fixed),obj(split),'el cierre recompone el mismo OBJ');
  assertClosed(geometry(fixed));
  assert.deepEqual(counts(geometry(inside)),counts(geometry(split)));
  const originalCaps=geometry(split).faces.filter(f=>f.kind==='cap'),flippedCaps=geometry(inside).faces.filter(f=>f.kind==='cap');
  assert.deepEqual(flippedCaps.map(f=>f.indices),originalCaps.map(f=>[...f.indices].reverse()),'las normales se invierten cambiando el orden de los vértices');
  assert.match(obj(inside),/normal invertida/);
  assert.equal(obj(edit(inside,'flip')),obj(split),'restaurar corrige el OBJ');
  const bevel=edit(m,'bevel'),one=edit(bevel,'cornerIn',{kind:'v',index:0}),edge=edit(one,'cornerOut',{kind:'e',index:1});
  assert.deepEqual(counts(geometry(bevel)),[3*n,5*n,2*n+2]);
  assert.ok(Math.abs(bevel.rings.at(-1).y-m.rings.at(-1).y-.18)<1e-8);
  assert.equal(bevel.rings.at(-1).s,.84);
  assert.deepEqual(geometry(bevel).vertices.map((v,i)=>i).filter(i=>geometry(bevel).vertices[i].some((v,j)=>v!==geometry(one).vertices[i][j])),[2*n]);
  assert.ok(geometry(one).vertices[2*n][1]===geometry(edge).vertices[2*n][1]);
  assert.notEqual(obj(one),obj(edge));
  for(const candidate of [bevel,one,edge,edit(edge,'extrude'),edit(edge,'divide')])assertClosed(geometry(candidate));
 }
 const cone=initial('cone'),cylinder=initial(12);
 assert.equal(cone.rings[1].s,.53);assert.notEqual(obj(cone),obj(cylinder));
 assertClosed(geometry(cone));assertClosed(geometry(edit(cone,'extrude')));
});
test('Proyecto JSON conserva la malla y rechaza topologías o estados malformados',()=>{
 const m=edit(edit(edit(initial('cone'),'bevel'),'cornerOut',{kind:'e',index:11}),'divide');
 m.finishes={side:'cielo',cap:'arcilla'};
 const view={yaw:-.43,pitch:.72,panX:18,panY:-12,zoom:1.8};
 const editor={navMode:'pan',grid:false,inspect:'edges',selected:true,target:'e:11'};
 for(const model of [m,edit(m,'hole'),edit(m,'flip')]){
  const text=serializeProject(model,view,editor),data=readProject(text);
  assert.deepEqual(data,{model,view,editor});
  assert.equal(obj(data.model),obj(model));
  assert.equal(serializeProject(data.model,data.view,data.editor),text);
 }
 const basic=()=>JSON.parse(serializeProject(m,view,editor));
 const cases=[
  r=>r.version=9, r=>r.model.rings[1].y=.2, r=>r.model.rings[2].y=20,
  r=>r.model.rings[2].corner=[1,1], r=>r.model.rings[2].corner[1]=3,
  r=>r.model.finishes.cap='url(https://bad.invalid)',r=>r.editor.target='v:25',r=>r.view.pitch=9,
  r=>{r.model.openCap=true;r.model.invertCap=true;},
  r=>r.model.indices=[999],r=>r.materials={'free':'value'},
 ];
 for(const block of cases){const raw=basic();block(raw);assert.throws(()=>readProject(JSON.stringify(raw)),/proyecto de malla válido/);}
 assert.throws(()=>readProject('x'.repeat(32769)),/32 KB/);
 assert.throws(()=>readProject('no JSON'),/JSON válido/);
 assert.throws(()=>readProject(serializeProject(m,view,editor).replace('"format":','"__proto__":{},"format":')),/proyecto de malla válido/);
});
test('Lab en Chromium: selección, edición, deshacer, descarga y ancho 320–1280',async()=>{
 const server=http.createServer((req,res)=>{
  const name=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',mime[path.extname(name)]||'application/octet-stream');
  fs.createReadStream(name).pipe(res);
 });
 let browser;
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port;
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true});
   const page=await context.newPage(),external=[],errors=[];page.setDefaultTimeout(8000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(external.push(r.request().url()),r.abort()));
   await page.goto(base+baseRoute);
   await page.getByRole('heading',{name:'De una cara a una forma'}).waitFor();
   const getCounts=()=>page.evaluate(()=>['vertexTotal','edgeTotal','faceTotal'].map(id=>Number(document.getElementById(id).textContent)));
   const btn=(name)=>page.getByRole('button',{name,exact:true});
   assert.deepEqual(await getCounts(),[8,12,6]);
   assert.equal(await btn('Extruir +0,5').isDisabled(),true);
   if(width===320)await btn('Seleccionar tapa').press('Enter');
   else await page.locator('polygon[data-kind="cap"]').first().click();
   assert.equal(await btn('Quitar selección').getAttribute('aria-pressed'),'true');
   const stage=page.locator('#mesh-stage'),first=page.locator('#mesh-faces polygon').first(),zoom=page.locator('#view-zoom');
   async function pointer(){await stage.scrollIntoViewIfNeeded();const box=await stage.boundingBox();return [box.x+box.width*.29,box.y+box.height*.40];}
   const baseline=await first.getAttribute('points');
   async function drag(button,withAlt=false){
    const [x,y]=await pointer();if(withAlt)await page.keyboard.down('Alt');
    await page.mouse.move(x,y);await page.mouse.down({button});
    await page.mouse.move(x+35,y+14,{steps:5});await page.mouse.up({button});
    if(withAlt)await page.keyboard.up('Alt');
   }
   await btn('Desplazar').click();
   await drag('left',true);
   assert.notEqual(await first.getAttribute('points'),baseline,'Alt + arrastrar orbita incluso en modo Desplazar ('+width+')');
   const afterOrbit=await first.getAttribute('points');
   await drag('left');assert.notEqual(await first.getAttribute('points'),afterOrbit,'modo Desplazar mueve la vista');
   const afterPan=await first.getAttribute('points');
   await drag('middle');assert.notEqual(await first.getAttribute('points'),afterPan,'el botón central también desplaza');
   await page.mouse.move(...await pointer());await page.mouse.wheel(0,-110);
   await page.waitForFunction(()=>document.getElementById('view-zoom').textContent!=='100 %');
   assert.match(await zoom.textContent(),/^130 %$/);
   assert.equal(await btn('Quitar selección').getAttribute('aria-pressed'),'true','navegar no pierde la selección');
   assert.deepEqual(await getCounts(),[8,12,6],'navegar no cambia el modelo');
   await btn('Centrar vista').click();assert.equal(await first.getAttribute('points'),baseline);
   assert.equal(await zoom.textContent(),'100 %');
   await stage.press('ArrowRight');assert.notEqual(await first.getAttribute('points'),baseline);
   const afterKey=await first.getAttribute('points');
   await stage.press('Shift+ArrowDown');assert.notEqual(await first.getAttribute('points'),afterKey);
   await stage.press('+');assert.equal(await zoom.textContent(),'120 %');
   await stage.press('0');assert.equal(await zoom.textContent(),'100 %');
   await btn('Mostrar cuadrícula').click();assert.equal(await page.locator('#mesh-ground line').count(),0);
   assert.deepEqual(await page.locator('#mesh-axes text').allTextContents(),['X','Y','Z']);
   await btn('Mostrar cuadrícula').click();assert.equal(await page.locator('#mesh-ground line').count(),14);
   await btn('Orbitar').click();
   await btn('Extruir +0,5').click();assert.deepEqual(await getCounts(),[12,20,10]);
   await page.getByRole('button',{name:'Acercar vista'}).click();
   await btn('Centrar vista').click();assert.deepEqual(await getCounts(),[12,20,10],'centrar solo modifica la cámara');
   const faces=page.locator('#mesh-faces'),before=await faces.innerHTML();
   await btn('Angostar').click();assert.deepEqual(await getCounts(),[12,20,10]);assert.notEqual(await faces.innerHTML(),before);
   await btn('Dividir en triángulos').click();assert.deepEqual(await getCounts(),[13,24,13]);
   assert.equal(await page.locator('polygon[data-kind="cap"]').count(),4);
   await page.getByLabel('Qué mostrar').selectOption('vertices');
   assert.ok(await page.locator('#mesh-points circle').count()>0);
   const view=await faces.innerHTML();await btn('Derecha ↷').click();assert.notEqual(await faces.innerHTML(),view);
   assert.deepEqual(await getCounts(),[13,24,13]);
   await btn('Abrir hueco').click();
   assert.deepEqual(await getCounts(),[12,20,9]);
   assert.equal(await page.locator('#boundaryTotal').textContent(),'4');
   assert.equal(await btn('Extruir +0,5').isDisabled(),true);
   await btn('Cerrar hueco').click();
   assert.equal(await page.locator('#boundaryTotal').textContent(),'0');
   await btn('Invertir normal').click();
   assert.deepEqual(await getCounts(),[13,24,13]);
   assert.equal(await page.locator('polygon[data-kind="cap"]').count(),0);
   assert.match(await page.locator('#mesh-status').textContent(),/no la borraste/);
   await btn('Restaurar orientación').click();
   assert.equal(await page.locator('polygon[data-kind="cap"]').count(),4);
   const [d]=await Promise.all([page.waitForEvent('download'),btn('Descargar OBJ').click()]);
   assert.equal(d.suggestedFilename(),'malla-krueka.obj');
   const downloaded=fs.readFileSync(await d.path(),'utf8');
   assert.equal(downloaded.split('\n').filter(l=>l.startsWith('v ')).length,13);
   assert.equal(downloaded.split('\n').filter(l=>l.startsWith('f ')).length,13);
   await btn('Deshacer').click();assert.equal(await page.locator('polygon[data-kind="cap"]').count(),0);
   await btn('Deshacer').click();assert.equal(await page.locator('polygon[data-kind="cap"]').count(),4);
   await btn('Deshacer').click();assert.equal(await page.locator('#boundaryTotal').textContent(),'4');
   await btn('Deshacer').click();assert.deepEqual(await getCounts(),[13,24,13]);
   await btn('Deshacer').click();assert.deepEqual(await getCounts(),[12,20,10]);
   await btn('Restablecer figura').click();assert.deepEqual(await getCounts(),[8,12,6]);
   await btn('Seleccionar tapa').click();
   await btn('Bisel arriba').click();assert.deepEqual(await getCounts(),[12,20,10]);
   const beforePoint=await faces.innerHTML();
   await page.getByText('Editar un punto o borde de arriba',{exact:true}).click();
   await page.getByLabel('Parte de la tapa').selectOption('v:0');
   assert.equal(await page.locator('[data-selected-corner]').count(),1);
   await btn('Acercar al centro').click();assert.notEqual(await faces.innerHTML(),beforePoint);
   const afterPoint=await faces.innerHTML();
   await page.getByLabel('Parte de la tapa').selectOption('e:0');
   assert.equal(await page.locator('[data-selected-corner]').count(),2);
   await btn('Alejar del centro').click();assert.notEqual(await faces.innerHTML(),afterPoint);
   const [de]=await Promise.all([page.waitForEvent('download'),btn('Descargar OBJ').click()]);
   assert.equal(fs.readFileSync(await de.path(),'utf8'),obj(edit(edit(edit(initial(),'bevel'),'cornerIn',{kind:'v',index:0}),'cornerOut',{kind:'e',index:0})));
   await btn('Deshacer').click();assert.equal(await faces.innerHTML(),afterPoint);
   await btn('Deshacer').click();assert.equal(await faces.innerHTML(),beforePoint);
   await btn('Deshacer').click();assert.deepEqual(await getCounts(),[8,12,6]);
   await page.getByLabel('Figura inicial').selectOption('3');assert.deepEqual(await getCounts(),[6,9,5]);
   await page.getByLabel('Figura inicial').selectOption('12');assert.deepEqual(await getCounts(),[24,36,14]);
   const cylinder=await faces.innerHTML();
   await page.getByLabel('Figura inicial').selectOption('cone');assert.deepEqual(await getCounts(),[24,36,14]);
   const cone=await faces.innerHTML();assert.notEqual(cone,cylinder);
   await btn('Seleccionar tapa').click();await btn('Extruir +0,5').click();assert.deepEqual(await getCounts(),[36,60,26]);
   await btn('Restablecer figura').click();assert.equal(await faces.innerHTML(),cone,'reinicio conserva el perfil de cono truncado');
   await btn('Seleccionar tapa').click();
   await btn('Bisel arriba').click();
   await page.getByText('Color de las superficies',{exact:true}).click();
   await page.getByLabel('Color de los laterales').selectOption('cielo');
   await page.getByLabel('Color de la tapa').selectOption('arcilla');
   const point=page.getByText('Editar un punto o borde de arriba',{exact:true});
   if(!await point.evaluate(node=>node.parentElement.open))await point.click();
   await page.getByLabel('Parte de la tapa').selectOption('e:10');
   await btn('Alejar del centro').click();
   await page.getByRole('button',{name:'Acercar vista'}).click();
   await btn('Mostrar cuadrícula').click();
   const [dj]=await Promise.all([page.waitForEvent('download'),btn('Descargar proyecto JSON').click()]);
   assert.equal(dj.suggestedFilename(),'proyecto-malla-krueka.json');
   const saved=fs.readFileSync(await dj.path()),savedShape=await faces.innerHTML(),savedCounts=await getCounts();
   const savedState=readProject(saved.toString());
   assert.equal(savedState.model.finishes.side,'cielo');assert.equal(savedState.model.finishes.cap,'arcilla');
   assert.equal(savedState.editor.target,'e:10');assert.equal(savedState.editor.grid,false);
   await page.reload();assert.deepEqual(await getCounts(),[8,12,6]);
   const open=page.getByLabel('Abrir proyecto JSON');
   await open.setInputFiles({name:'personal.json',mimeType:'application/json',buffer:saved});
   await page.getByRole('status').filter({hasText:'Proyecto abierto'}).waitFor();
   assert.equal(await faces.innerHTML(),savedShape,'volver a abrir preserva la vista exacta y los colores');
   assert.deepEqual(await getCounts(),savedCounts);
   assert.equal(await page.getByLabel('Parte de la tapa').inputValue(),'e:10');
   assert.equal(await page.getByLabel('Color de la tapa').inputValue(),'arcilla');
   assert.equal(await page.getByRole('button',{name:'Quitar selección'}).getAttribute('aria-pressed'),'true');
   await open.setInputFiles({name:'mal.json',mimeType:'application/json',buffer:Buffer.from('{"format":"otro"}')});
   await page.getByRole('status').filter({hasText:'No es un proyecto de malla válido'}).waitFor();
   assert.equal(await faces.innerHTML(),savedShape,'importación inválida no modifica el proyecto abierto');
   await btn('Extruir +0,5').click();
   assert.notEqual(await faces.innerHTML(),savedShape);
   const [de2]=await Promise.all([page.waitForEvent('download'),btn('Descargar OBJ').click()]);
   assert.equal(fs.readFileSync(await de2.path(),'utf8'),obj(edit(savedState.model,'extrude')),'edición tras recargar usa el modelo guardado exacto');
   await btn('Deshacer').click();assert.equal(await faces.innerHTML(),savedShape);

   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   if(width===1280&&process.env.MESH_SCREENSHOT)await page.screenshot({path:process.env.MESH_SCREENSHOT,fullPage:true});
   await context.close();
  }
 }finally{if(browser)await browser.close();server.close();}
});
