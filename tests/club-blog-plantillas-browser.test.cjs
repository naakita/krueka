const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const vm=require('node:vm');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1]);
const exercise=`<script>
async function until(check){
 const deadline=Date.now()+25000;
 while(!check()){if(Date.now()>deadline)throw Error('Tiempo agotado');await new Promise(r=>setTimeout(r,20));}
}
function verify(ok,label){if(!ok)throw Error(label);}
(async()=>{
 document.body.dataset.clubTest='Preparando el blog';
 await until(()=>window.KruekaStudioAccess?.ready);
 await KruekaStudioAccess.login('TEST01');
 document.querySelector('[data-creative-start="blogs"]').click();
 await until(()=>!StudioIA.busy&&ClubKrueka.isCreative(StudioIA));
 const testId=StudioIA.projectId, work=document.querySelector('#ks-club-work');
 const first=()=>work.querySelector('.ck-scene:not([hidden]) .ct-blog-blocks');
 const read=()=>JSON.parse(StudioIA.files['obra.json']).tools.perScene;
 const find=(parent,label)=>[...parent.querySelectorAll('button')].find(b=>b.textContent===label);
 const edit=(input,value)=>{input.value=value;input.dispatchEvent(new Event('change',{bubbles:true}));};
 first().querySelector('[data-blog-template="mensaje"]').click();
 const dt=new DataTransfer();
 first().querySelector('[data-blog-template="portada"]').dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));
 first().querySelector('.ct-blog-drop').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));
 verify(read()[0].blogBlocks.length===2&&!read()[1].blogBlocks,'clic y arrastre sólo en el artículo actual');
 const part=first().querySelector('.ct-blog-list fieldset');
 edit(part.querySelector('input[type=text]'),'Dato del Club');
 edit(part.querySelector('textarea'),'Texto <img src=x onerror=alert(1)>');
 edit(part.querySelector('input[type=color]'),'#abc123');
 find(part,'Bajar bloque').click();
 verify(read()[0].blogBlocks[1].title==='Dato del Club','orden del bloque');
 document.querySelector('#ks-undo').click();
 await until(()=>read()[0].blogBlocks[0].title==='Dato del Club');
 verify(first().querySelector('input[type=text]').value==='Dato del Club','deshacer visible');
 const selector=work.querySelector('#ck-part');
 selector.value='1';selector.dispatchEvent(new Event('change'));
 first().querySelector('[data-blog-template="aviso"]').click();
 verify(read()[1].blogBlocks[0].kind==='aviso','otro artículo independiente');
 find(first(),'Quitar bloque').click();
 verify(read()[1].blogBlocks.length===0,'quitar bloque');
 selector.value='0';selector.dispatchEvent(new Event('change'));
 const moveArticle=work.querySelector('.ck-scene:not([hidden]) .ck-editor-actions');
 find(moveArticle,'↓ Bajar').click();
 verify(read()[1].blogBlocks[0].title==='Dato del Club','la plantilla sigue al artículo al moverlo');
 work.querySelector('#ck-test').click();
 const src=StudioIA.buildPreview('index.html');
 const frame=document.createElement('iframe');frame.style.cssText='position:fixed;inset:0;width:360px;height:660px;';
 document.body.append(frame);
 const load=new Promise(resolve=>frame.onload=resolve);frame.srcdoc=src;await load;
 const doc=frame.contentDocument;
 verify(!doc.querySelector('.ck-blog-piece img'),'contenido tratado como texto');
 doc.querySelector('#ck-next').click();
 doc.querySelector('#ck-next').click();
 const disclosure=doc.querySelector('.ck-blog-piece summary');verify(!disclosure.closest('article').hidden,'bloque visible en el artículo en móvil');
 disclosure.click();
 verify(disclosure.parentElement.open&&disclosure.parentElement.textContent.includes('Texto <img'),'botón muestra mensaje editable');
 doc.querySelector('[data-ck-blog-home]').click();
 verify(!doc.querySelector('.ck-front').hidden&&doc.querySelector('#ck-prev').disabled,'botón vuelve a la portada');
 frame.remove();
 verify(await StudioIA.save(),'guardar el blog');
 StudioIA.showTab('home');await StudioIA.switchProject(testId);
 verify(read()[1].blogBlocks[0].color==='#abc123'&&read()[1].blogBlocks.length===2,'reabrir lo guardado');
 await StudioIA.close();await KruekaStudioAccess.login('TEST02');
 await StudioIA.switchProject(testId);
 verify(StudioIA.projectId!==testId&&!StudioIA.files['index.html'].includes('Dato del Club'),'otro alumno no puede abrir mi blog');
 verify(__errors.length===0,__errors.join(' | '));document.body.dataset.clubTest='PASS';
})().catch(e=>{document.body.dataset.clubTest='FAIL '+e.message;});
</script>`;
const html=fs.readFileSync(path.join(root,'club-krueka.html'),'utf8')
 .replace('<head>','<head>'+setup).replace('</body>',exercise+'</body>');
const content={'.js':'application/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/club-krueka.html'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);return;}
 const name=path.resolve(root,'.'+url.pathname);
 if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',content[path.extname(name)]||'application/octet-stream');fs.createReadStream(name).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.route('https://**/*',route=>route.abort());
  await page.goto('http://127.0.0.1:'+server.address().port+'/club-krueka.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>/^(PASS|FAIL)/.test(document.body.dataset.clubTest||''),{},{timeout:35000});
  const result=await page.locator('body').getAttribute('data-club-test');
  assert.equal(result,'PASS',result);
  console.log('PASS: plantillas del blog, funciones en vista previa, historial y reapertura privada.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
