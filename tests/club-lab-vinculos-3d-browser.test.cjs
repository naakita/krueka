'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),http=require('node:http'),fs=require('node:fs');
const {test}=require('node:test'),{chromium}=require('playwright-core');
const {resolve,rotate,defaults,initialPosition}=require('../js/club-lab-vinculos-3d.js');
const root=path.resolve(__dirname,'..'),route='/club-krueka-lab-vinculos-3d.html';
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css'};
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≈ '+b);
test('Los seis vínculos cambian solo los componentes indicados',()=>{
 const t={...defaults,x:1,y:3,z:2,yaw:90,pitch:30,scale:1.75};
 const neutral=resolve('none',t),pos=resolve('position',t),rot=resolve('rotation',t),s=resolve('scale',t);
 assert.deepEqual(neutral,{position:[...initialPosition],yaw:0,pitch:0,scale:1});
 assert.deepEqual(pos,{...neutral,position:[1,3,2]});
 assert.deepEqual(rot,{...neutral,yaw:90,pitch:30});
 assert.deepEqual(s,{...neutral,scale:1.75});
 const aim=resolve('aim',t),look=resolve('look',t);
 assert.deepEqual(aim.position,[...initialPosition]);
 const delta=pos.position.map((v,i)=>v-initialPosition[i]),dist=Math.hypot(...delta);
 rotate([0,0,1],aim.yaw,aim.pitch).forEach((v,i)=>approx(v,delta[i]/dist));
 approx(look.yaw,aim.yaw);assert.equal(look.pitch,0);
 assert.equal(resolve('aim',{...t,x:-2,y:3,z:-1}).pitch,90);
 assert.deepEqual(resolve('aim',{...t,x:-2,y:.8,z:-1}),neutral);
 const steady=resolve('parent',{...t,yaw:0,pitch:0}),turned=resolve('parent',{...t,pitch:0});
 steady.position.forEach((v,i)=>approx(v,[1-1.3,3,2+.55][i]));
 turned.position.forEach((v,i)=>approx(v,[1+.55,3,2+1.3][i]));
 assert.equal(turned.scale,1);
 const custom=resolve('parent',{...t,pitch:0},[1,0,0]);
 custom.position.forEach((v,i)=>approx(v,[1,3,1][i]));
 assert.equal(custom.scale,1);
});
test('Chromium: controles, vista, perspectiva, flujo sin red externa a 320 y 1280',async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
 });
 let browser;
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port;
  for(const width of [320,1280]){
   const context=await browser.newContext({viewport:{width,height:900}});
   const page=await context.newPage(),errors=[],external=[];
   page.setDefaultTimeout(5000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(external.push(r.request().url()),r.abort()));
   await page.goto(base+route);
   await page.getByRole('heading',{name:'Cuando un objeto sigue a otro'}).waitFor();
   const p=()=>page.locator('#outPosition').textContent(),r=()=>page.locator('#outRotation').textContent(),s=()=>page.locator('#outScale').textContent(),pick=k=>page.getByLabel('Tipo de vínculo').selectOption(k),cad=()=>page.locator('#models').innerHTML();
   const original=await p();
   const figure=await cad();
   await pick('aim');const first=await r();assert.notEqual(await cad(),figure);assert.equal(await p(),original);
   await page.getByRole('slider',{name:/Y · altura/}).press('End');assert.notEqual(await r(),first);
   await pick('look');assert.match(await r(),/\/ 0°$/);assert.equal(await p(),original);
   await pick('position');assert.notEqual(await p(),original);
   await pick('parent');const beforeOrbit=await p();await page.locator('#yaw').press('End');assert.notEqual(await p(),beforeOrbit);assert.match(await r(),/^180°/);
   const toggle=page.getByRole('checkbox',{name:'Activar vínculo'});
   const parentPose=await p(),parentRotation=await r();
   await toggle.uncheck();
   await page.locator('#x').press('End');
   assert.equal(await p(),parentPose);assert.equal(await r(),parentRotation);
   assert.equal(await page.locator('#mode').inputValue(),'parent');
   await toggle.check();assert.notEqual(await p(),parentPose);
   assert.equal(await page.locator('#offsetX').isDisabled(),true);
   const parentWithDefault=await p(),lock=page.getByRole('checkbox',{name:'Fijar desplazamiento'});
   await lock.uncheck();await page.locator('#offsetX').press('End');
   const newParent=await p();assert.notEqual(newParent,parentWithDefault);
   await lock.check();assert.equal(await page.locator('#offsetX').isDisabled(),true);assert.equal(await p(),newParent);
   await pick('rotation');assert.equal(await p(),original);assert.match(await r(),/^180°/);
   assert.equal(await page.locator('#parentOffset').isVisible(),false);
   await pick('parent');assert.equal(await p(),newParent);
   await pick('rotation');
   await pick('scale');await page.locator('#scale').press('End');assert.equal(await s(),'2×');assert.equal(await p(),original);assert.equal(await r(),'0° / 0°');
   await page.getByRole('button',{name:'Reiniciar escena'}).click();assert.equal(await page.locator('#mode').inputValue(),'none');
   assert.equal(await s(),'1×');assert.equal(await cad(),figure);
   await pick('parent');assert.equal(await page.locator('#offsetX').inputValue(),'-1.3');assert.equal(await lock.isChecked(),true);
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width===1280&&process.env.VINCULOS_SCREENSHOT)await page.screenshot({path:process.env.VINCULOS_SCREENSHOT,fullPage:true});
   await context.close();
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
});
