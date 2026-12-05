'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright-core');
const {makeTerrain,readTerrain,changeTerrain,terrainObj}=require('../js/club-lab-terreno-3d.js');

test('Terreno: suavizado local, límites, materiales y OBJ de 49 vértices / 72 triángulos',()=>{
  const scene=makeTerrain();
  for(let i=0;i<15;i++) changeTerrain(scene,0,'raise');
  assert.equal(scene.heights[0],6);
  changeTerrain(scene,0,'smooth');
  assert.equal(scene.heights[0],3);
  assert.equal(scene.heights[1],2);
  for(let i=0;i<10;i++) changeTerrain(scene,1,'lower');
  assert.equal(scene.heights[1],0);
  changeTerrain(scene,1,'flatten');
  assert.equal(scene.heights[1],2);
  changeTerrain(scene,0,'tree','gold');
  assert.equal(scene.trees[0],'gold');
  changeTerrain(scene,0,'tree','pine');
  assert.equal(scene.trees[0],'pine');
  assert.deepEqual(readTerrain(JSON.parse(JSON.stringify(scene))),scene);
  assert.throws(()=>readTerrain({...scene,trees:['bad',...scene.trees.slice(1)]}),/formato válido/);
  assert.throws(()=>readTerrain({...scene,heights:[7,...scene.heights.slice(1)]}),/formato válido/);
  const lines=terrainObj(scene).split('\n');
  assert.equal(lines.filter(l=>l.startsWith('v ')).length,49);
  assert.equal(lines.filter(l=>l.startsWith('f ')).length,72);
  assert.ok(lines.includes('v 0 1.2 0'));
  assert.ok(lines.filter(l=>l.startsWith('f ')).every(l=>l.split(' ').slice(1).every(i=>Number(i)>=1&&Number(i)<=49)));
});

test('Navegador: editar, girar, plantar, viento, teclado, deshacer, descargas y volver a abrir',async()=>{
  const root=path.resolve(__dirname,'..'),route='/club-krueka-lab-terreno-3d.html';
  const allowed=new Map([[route,'text/html; charset=utf-8'],['/club/club-lab-terreno-3d.css','text/css'],['/js/club-lab-terreno-3d.js','application/javascript; charset=utf-8']]);
  const server=http.createServer((req,res)=>{
    const key=String(req.url).split('?')[0],type=allowed.get(key);
    if(!type){res.writeHead(404);return res.end();}
    res.writeHead(200,{'Content-Type':type});fs.createReadStream(path.join(root,key)).pipe(res);
  });
  await new Promise((res,rej)=>{server.once('error',rej);server.listen(0,'127.0.0.1',res);});
  let browser;
  try{
    const origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM|| (fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined),headless:true,args:['--no-sandbox']});
    const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
    const errors=[],external=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))external.push(r.url());});
    await page.goto(origin+route);
    assert.equal(await page.locator('#grid button').count(),49);
    const canvas=page.locator('#scene'), image=()=>canvas.evaluate(el=>el.toDataURL());
    const initial=await image();
    let node=page.getByRole('button',{name:/Fila 4, columna 4/});
    await node.press('Enter');
    assert.match(await node.getAttribute('aria-label'),/altura 3/);
    assert.notEqual(await image(),initial);
    await node.press('ArrowRight');
    assert.match(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),/Fila 4, columna 5/);
    await page.locator('#tool').selectOption('tree');
    await page.locator('#leaf').selectOption('gold');
    await page.keyboard.press('Space');
    assert.match(await canvas.getAttribute('aria-label'),/árboles 1/);
    await page.locator('#wind').selectOption('2');
    const windy=await image();
    await page.waitForFunction(old=>document.querySelector('#scene').toDataURL()!==old,windy);
    await page.locator('#orbit').click();
    assert.match(await canvas.getAttribute('aria-label'),/lado 2/);
    const [json]=await Promise.all([page.waitForEvent('download'),page.locator('#save').click()]);
    const p=await json.path();const contents=JSON.parse(fs.readFileSync(p,'utf8'));
    assert.equal(contents.heights[24],3);
    assert.equal(contents.trees[25],'gold');
    assert.equal(contents.wind,2);
    const [obj]=await Promise.all([page.waitForEvent('download'),page.locator('#obj').click()]);
    const objText=fs.readFileSync(await obj.path(),'utf8');
    assert.match(objText,/^v 3 1.2 3$/m);
    assert.equal(objText.split('\n').filter(l=>l.startsWith('f ')).length,72);
    await page.locator('#reset').click();
    assert.match(await canvas.getAttribute('aria-label'),/árboles 0/);
    await page.locator('#undo').click();
    assert.match(await canvas.getAttribute('aria-label'),/árboles 1/);
    await page.reload();
    assert.match(await canvas.getAttribute('aria-label'),/árboles 0/);
    await page.locator('#load').setInputFiles({name:'krueka-terreno.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(contents))});
    await page.getByRole('status').getByText(/Terreno reabierto/).waitFor();
    assert.match(await canvas.getAttribute('aria-label'),/árboles 1/);
    assert.equal(await page.locator('#wind').inputValue(),'2');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.locator('#load').setInputFiles({name:'invalido.json',mimeType:'application/json',buffer:Buffer.from('{"wind":"mal"}')});
    await page.getByRole('status').getByText(/No se pudo abrir/).waitFor();
    assert.match(await canvas.getAttribute('aria-label'),/árboles 1/);
    assert.deepEqual(errors,[]);
    assert.deepEqual(external,[]);
  }finally{
    if(browser)await browser.close();
    await new Promise(res=>server.close(res));
  }
});
