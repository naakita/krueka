'use strict';
const assert=require('node:assert/strict'), path=require('node:path'),http=require('node:http'),fs=require('node:fs');
const {test}=require('node:test'), {chromium}=require('playwright-core');
const {initial,edit,geometry,obj}=require('../js/club-lab-modelado.js');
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
 for(const n of [3,4,6]){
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
   const page=await context.newPage(),external=[],errors=[];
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
   await btn('Extruir +0,5').click();assert.deepEqual(await getCounts(),[12,20,10]);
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
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   if(width===1280&&process.env.MESH_SCREENSHOT)await page.screenshot({path:process.env.MESH_SCREENSHOT,fullPage:true});
   await context.close();
  }
 }finally{if(browser)await browser.close();server.close();}
});
