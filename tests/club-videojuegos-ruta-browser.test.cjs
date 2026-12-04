const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),route='/club-krueka-videojuegos.html';
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.pdf':'application/pdf'};
const server=http.createServer((req,res)=>{
 const name=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',mime[path.extname(name)]||'application/octet-stream');fs.createReadStream(name).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port;
  for(const width of [1280,390,320]){
   const context=await browser.newContext({viewport:{width,height:860},acceptDownloads:true});
   const page=await context.newPage(),errors=[],ext=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(ext.push(r.request().url()),r.abort()));
   await page.goto(base+'/club-krueka.html');
   await page.getByRole('link',{name:'Aprendé videojuegos paso a paso'}).click();
   assert.equal(new URL(page.url()).pathname,route);
   await page.getByRole('heading',{name:'De una regla a tu videojuego.'}).waitFor();
   assert.equal(await page.locator('.lesson').count(),7);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.getByText('Convertí monedas en puntos',{exact:true}).click();
   assert.equal(await page.locator('#clase-4').getAttribute('open'),'');
   assert.equal(await page.locator('#clase-1').getAttribute('open'),null);
   await page.goto(base+route+'#clase-2');
   assert.equal(await page.locator('#clase-2').getAttribute('open'),'');
   await page.goto(base+route+'#clase-1');
   const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'Ficha de pareja (PDF)'}).click()]);
   assert.equal(d.suggestedFilename(),'ficha-portal.pdf');
   const netBefore=ext.length;
   await page.getByRole('link',{name:'Abrir laboratorio'}).click();
   await page.getByText('Todavía no aplicaste una regla de victoria.').waitFor();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const move=async n=>page.getByRole('button',{name:n,exact:true}).click();
   await page.locator('#event').selectOption('portal');await page.locator('#goal').fill('3');
   await page.locator('#win').fill('¡Ganaste!');await page.locator('#blocked').fill('Te faltan monedas');
   await page.getByRole('button',{name:'Aplicar regla y reiniciar'}).click();
   for(let i=0;i<4;i++)await move('Derecha');
   assert.equal(await page.locator('#status').textContent(),'Te faltan monedas');
   assert.match(await page.locator('#portal-state').textContent(),/bloqueado/);
   await move('Abajo');await move('Izquierda');
   assert.equal(await page.locator('#count').textContent(),'Monedas recogidas: 3');
   assert.doesNotMatch(await page.locator('#status').textContent(),/Victoria/);
   assert.match(await page.locator('#portal-state').textContent(),/listo/);
   await move('Derecha');await move('Arriba');
   assert.equal(await page.locator('#status').textContent(),'Victoria: ¡Ganaste!');
   await page.getByRole('button',{name:'Reiniciar partida'}).click();
   assert.equal(await page.locator('#count').textContent(),'Monedas recogidas: 0');
   assert.equal(ext.length,netBefore,'El laboratorio no intenta salir a internet');
   await page.getByRole('link',{name:/Volver a las clases/}).click();
   assert.equal(new URL(page.url()).pathname,route);
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('PASS: portada, apertura de módulos, PDF, laboratorio, tres casos y reinicio a 1280 / 390 / 320 px.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
