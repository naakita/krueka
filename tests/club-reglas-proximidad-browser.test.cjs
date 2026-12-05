const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm');
const {chromium}=require(process.env.STUDIO_USE_PLAYWRIGHT==='1'?'playwright':'playwright-core');
const root=path.resolve(__dirname,'..'),fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1]);
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kr-near-')),file=path.join(dir,'club.html');
 fs.writeFileSync(file,fs.readFileSync(path.join(root,'club-krueka.html'),'utf8').replace('<head>','<head><base href="file://'+root+'/">'+setup));
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--no-zygote']});
 try{
  const page=await browser.newPage({viewport:{width:1180,height:832}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route(/^https?:/,r=>r.abort());
  await page.goto('file://'+file);await page.waitForFunction(()=>window.KruekaStudioAccess?.ready);await page.evaluate(()=>KruekaStudioAccess.login('TEST01'));
  await page.getByRole('button',{name:/Nuevo proyecto/}).click();await page.locator('#ks-creative-home [data-creative-path=juegos]').click();await page.locator('#kc-game-new-world').click();
  const id=await page.evaluate(()=>StudioIA.projectId);
  await page.evaluate(()=>{
   const initial=StudioKits.read(StudioIA.files);
   StudioIA.files['game-config.js']=StudioKits.configFile({...initial,speed:5,objects:[
    {id:'distractor',type:'beacon',label:'Pieza señuelo',x:0,z:11,size:1,height:2},
    {id:'elegido',type:'wall',label:'Muro de prueba',x:0,z:5,size:2,height:2,transform:{sz:1.5}}
   ]});
   StudioIA.refreshAll();
  });
  const rules=page.locator('#k3d-rules');await rules.locator('summary').click();
  const add=page.locator('#k3d-rule-add'),apply=page.locator('#k3d-rule-apply'),note=page.locator('#k3d-rule-status');
  await add.click();const first=rules.locator('[data-rule]').first();
  await first.getByLabel('Cuando').selectOption('near');await apply.click();
  await note.getByText(/elegí una pieza que siga en el mapa/).waitFor();
  await first.getByLabel('Pieza',{exact:true}).selectOption('elegido');
  await first.getByLabel('Hacer').selectOption('message');
  await first.getByLabel('Mensaje').fill('Encontraste la entrada.');
  await add.click();const second=rules.locator('[data-rule]').nth(1);
  await second.getByLabel('Cuando').selectOption('near');await second.getByLabel('Pieza',{exact:true}).selectOption('elegido');
  await apply.click();await note.getByText(/Reglas aplicadas/).waitFor();
  await page.locator('#k3d-save').click();await page.getByText(/Proyecto y piezas guardados/).waitFor();
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});await page.locator('#ks-projects').click();await page.locator('[data-project="'+id+'"]').click();
  assert.equal(await rules.locator('[data-rule]').count(),2);
  assert.equal(await first.getByLabel('Pieza',{exact:true}).inputValue(),'elegido');

  const frame=page.frameLocator('#ks-frame'),status=frame.locator('#status'),arena=frame.locator('#arena'),dialogue=frame.locator('.kr3d-dialogue');
  const start=async()=>{
   await page.locator('#k3d-play').click();
   await frame.locator('#mode').getByText(/Editar escena/).waitFor({state:'attached'});
   await arena.focus();
  };
  const move=async(key,ms)=>{await page.keyboard.down(key);try{await page.waitForTimeout(ms);}finally{await page.keyboard.up(key);}};
  await start();
  await page.waitForTimeout(300);
  assert.equal(await dialogue.isVisible(),false,'el señuelo al lado del jugador no activa una pieza distinta');
  assert.doesNotMatch(await status.textContent(),/Abriste el portal/);
  await page.keyboard.down('ArrowUp');
  try{await dialogue.getByText('Encontraste la entrada.',{exact:true}).waitFor({timeout:12000});}finally{await page.keyboard.up('ArrowUp');}
  await status.getByText(/Abriste el portal/).waitFor();
  await dialogue.evaluate(el=>el.textContent='Prueba de disparo único');
  await move('ArrowDown',710);
  await move('ArrowUp',2100);
  assert.equal(await dialogue.textContent(),'Prueba de disparo único');
  await page.locator('#kc-world-transport').getByRole('button',{name:'Reiniciar'}).click();
  await frame.locator('#mode').getByText(/Jugar/).waitFor({state:'attached'});
  assert.equal(await dialogue.isVisible(),false,'reiniciar rearma la regla y borra el mensaje');
  await start();await page.keyboard.down('ArrowUp');
  try{await dialogue.getByText('Encontraste la entrada.',{exact:true}).waitFor({timeout:12000});}finally{await page.keyboard.up('ArrowUp');}
  assert.deepEqual(errors,[]);
  console.log('PASS: referencia exacta persistida, choque accesible, mensaje y portal, no se repite hasta reiniciar.');
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
