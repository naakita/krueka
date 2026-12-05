const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const classroom=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(classroom.match(/const setup=(`[^]*?`);\nconst smoke=/)[1])
 .replace(/^<script>|<\/script>$/g,'');
const content={'.js':'application/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const name=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',content[path.extname(name)]||'application/octet-stream');
 fs.createReadStream(name).pipe(res);
});
const fixture=`
window.__galleryItems=[
  {id:'test-approved',title:'El puente de prueba',category:'juegos',owner:'fixture-two',approved:true},
  {id:'test-approved-other',title:'El laberinto de prueba',category:'juegos',owner:'fixture-two',approved:true},
  {id:'test-book',title:'Libro de prueba',category:'libros',owner:'fixture-two',approved:true},
  {id:'test-draft',title:'Borrador del compañero',category:'juegos',owner:'fixture-two',approved:false}
];
window.__clipboard='';window.__blockClipboard=false;
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{async writeText(text){
 if(__blockClipboard)throw Error('clipboard disabled');
 __clipboard=text;
}}});
window.__galleryCalls=[];
const originalReply=reply;
reply=function(url,body){
 if(url.includes('/club_krueka_galeria')||url.includes('/club_krueka_obra')){
  __galleryCalls.push({url,body});
  if(__backend.sessions[body.p_device]!==body.p_student)return {status:403,data:{message:'Sesión vencida'}};
  if(url.includes('/club_krueka_galeria'))return {status:200,data:__galleryItems.filter(x=>x.approved).map(({id,title,category})=>({id,title,category}))};
  const item=__galleryItems.find(x=>x.id===body.p_project&&x.approved);
  return item?{status:200,data:{id:item.id,title:item.title,files:{
    'index.html':'<!doctype html><html lang="es"><head><title>Jugar</title></head><body><p>Elegí el puente y avanzá.</p><button id="go" disabled>Avanzar</button><output id="result"></output><script src="script.js"><\\/script></body></html>',
    'script.js':"document.getElementById('go').onclick=function(){document.getElementById('result').textContent='Llegaste a la otra orilla';try{parent.document.body.dataset.gameReadHost='true'}catch{document.body.dataset.isolated='yes'}};document.getElementById('go').disabled=false;"
  }}}:{status:404,data:{message:'Esta publicación no está disponible.'}};
 }
 return originalReply(url,body);
};
const OriginalXHR=window.XMLHttpRequest;
window.__deferredWork=null;
window.XMLHttpRequest=function(){
 const xhr=new OriginalXHR(),send=xhr.send;
 xhr.send=function(data){
  const payload=JSON.parse(data);
  if(xhr.url.includes('/club_krueka_obra')&&window.__deferProject===payload.p_project){
   window.__deferredWork=()=>send(data);return;
  }
  send(data);
 };
 return xhr;
};
`;
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1100,height:900}});
  await page.addInitScript('if(location.pathname.endsWith("/club-krueka.html")){'+setup+fixture+'}');
  await page.route('https://**/*',route=>route.abort());
  const base='http://127.0.0.1:'+server.address().port;
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/club-krueka.html');
  assert.ok(!(await page.getByText('Devolución para el profe').count()),'La ficha no existe antes del ingreso');
  const login=async code=>{
   await page.locator('#studio-code').fill(code);await page.locator('#studio-login-button').click();
   await page.waitForFunction(()=>window.StudioIA?.cloudReady&&StudioIA.tab==='home');
  };
  const gallery=async()=>{
   await page.locator('#ck-open-gallery').click();
   await page.getByRole('heading',{name:'El puente de prueba'}).waitFor();
  };
  const play=title=>page.locator('#ck-gallery-cards article').filter({has:page.getByRole('heading',{name:title,exact:true})}).getByRole('button',{name:'Jugar y dar devolución'});
  const viewer=page.locator('#ck-viewer'),frame=page.frameLocator('#ck-viewer-frame');
  const understood=page.getByLabel('¿Qué entendiste?',{exact:true}),stuck=page.getByLabel('¿Dónde te trabaste?',{exact:true});
  await login('TEST01');await gallery();
  assert.equal(await page.getByRole('button',{name:'Jugar y dar devolución'}).count(),2,'Solo el videojuego publicado ofrece devolución');
  assert.equal(await page.getByText('Borrador del compañero').count(),0);
  assert.equal(await page.locator('#ck-gallery-cards').getByText('fixture-two').count(),0,'No aparece la identidad');
  await play('El puente de prueba').click();
  await frame.getByRole('button',{name:'Avanzar'}).click();
  await frame.locator('#result').getByText('Llegaste a la otra orilla',{exact:true}).waitFor();
  assert.equal(await frame.locator('#result').innerText(),'Llegaste a la otra orilla');
  assert.equal(await frame.locator('body').getAttribute('data-isolated'),'yes');
  assert.equal(await page.locator('#ck-viewer-frame').getAttribute('sandbox'),'allow-scripts');
  assert.equal(await page.locator('body').getAttribute('data-game-read-host'),null);
  assert.equal(await page.evaluate(()=>__galleryCalls.filter(c=>c.url.includes('/club_krueka_obra')).at(-1).body.p_student),'fixture-one');
  await understood.fill('Entendí que hay que cruzar el puente.');
  await stuck.fill('Me trabé al elegir el camino.');
  await page.getByRole('button',{name:'Copiar para el profe'}).click();
  await page.getByText(/Copiado. Pegá las respuestas/).waitFor();
  const copied=await page.evaluate(()=>__clipboard);
  assert.equal(copied,'Devolución sobre: El puente de prueba\n\n¿Qué entendiste?\nEntendí que hay que cruzar el puente.\n\n¿Dónde te trabaste?\nMe trabé al elegir el camino.');
  assert.doesNotMatch(await page.evaluate(()=>JSON.stringify([__backend,__galleryCalls])),/Entendí que hay que cruzar|Me trabé al elegir/,'El texto no llegó al backend ni se mezcló con el proyecto');
  await page.getByRole('button',{name:'Cerrar obra'}).click();
  assert.ok(!(await viewer.isVisible()));
  assert.equal(await understood.inputValue(),'');assert.equal(await stuck.inputValue(),'');
  assert.ok(await play('El puente de prueba').evaluate(e=>document.activeElement===e),'Recupera el foco de la tarjeta');

  await page.evaluate(()=>{__deferProject='test-approved';});
  await play('El puente de prueba').click();
  await play('El laberinto de prueba').click();
  await viewer.getByRole('heading',{name:'El laberinto de prueba'}).waitFor();
  await page.evaluate(()=>__deferredWork());
  await page.waitForFunction(()=>__galleryCalls.some(c=>c.body.p_project==='test-approved'&&c.url.includes('/club_krueka_obra'))&&__galleryCalls.filter(c=>c.body.p_project==='test-approved'&&c.url.includes('/club_krueka_obra')).length===2);
  assert.equal(await viewer.locator('h3').textContent(),'El laberinto de prueba','La respuesta anterior no reemplaza la nueva');
  assert.equal(await understood.inputValue(),'');
  await page.evaluate(()=>{__blockClipboard=true;});
  await page.setViewportSize({width:390,height:850});
  await understood.fill('Las flechas mueven al personaje.');await stuck.fill('Pude avanzar sin trabarme.');
  await page.getByRole('button',{name:'Copiar para el profe'}).click();
  await page.getByText(/El navegador no permitió copiar/).waitFor();
  assert.match(await page.getByLabel('Texto listo para copiar').inputValue(),/Pude avanzar sin trabarme/);
  const panel=page.locator('#ck-feedback');
  assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth),'Formulario adaptable en móvil');
  if(process.env.STUDIO_SCREENSHOT_DIR)await panel.screenshot({path:path.join(process.env.STUDIO_SCREENSHOT_DIR,'devolucion-390.png')});
  await page.evaluate(()=>StudioIA.showTab('home'));assert.equal(await stuck.inputValue(),'');assert.ok(!(await viewer.isVisible()));
  await gallery();await play('El laberinto de prueba').click();
  await viewer.getByRole('heading',{name:'El laberinto de prueba'}).waitFor();
  await understood.fill('No debe quedar de la sesión anterior.');
  await page.evaluate(()=>StudioIA.close());
  await login('TEST02');await gallery();assert.equal(await understood.inputValue(),'');
  await page.evaluate(()=>{__galleryItems.find(x=>x.id==='test-approved-other').approved=false;});
  await play('El laberinto de prueba').click();
  await page.getByText(/No pudimos abrir este juego/).waitFor();
  assert.ok(!(await viewer.isVisible()),'Si perdió la aprobación, no se abre la obra');
  await page.getByRole('button',{name:'Actualizar'}).click();
  await page.getByRole('heading',{name:'El puente de prueba'}).waitFor();
  assert.equal(await page.getByRole('heading',{name:'El laberinto de prueba'}).count(),0);
  await page.goto(base+'/club-krueka-galeria.html');
  assert.equal(await page.getByText('Devolución para el profe').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS Galería privada: jugar, tutoría sin datos de identidad, copia/fallback, separación de alumnos, cierre, carrera y aprobación retirada.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1});
