const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),fixture=fs.readFileSync(path.join(__dirname,'studio-classroom-browser.test.cjs'),'utf8');
const setup=vm.runInNewContext(fixture.match(/const setup=(`[^]*?`);\nconst smoke=/)[1]);
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kr-reglas-')),file=path.join(dir,'club.html');
 fs.writeFileSync(file,fs.readFileSync(path.join(root,'club-krueka.html'),'utf8').replace('<head>','<head><base href="file://'+root+'/">'+setup));
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--no-zygote']});
 try{
  const page=await browser.newPage({viewport:{width:1180,height:832}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route(/^https?:/,r=>r.abort());
  await page.goto('file://'+file);await page.waitForFunction(()=>window.KruekaStudioAccess?.ready);await page.evaluate(()=>KruekaStudioAccess.login('TEST01'));
  await page.getByRole('button',{name:/Nuevo proyecto/}).click();await page.locator('#ks-creative-home [data-creative-path=juegos]').click();await page.locator('#kc-game-new-world').click();
  const id=await page.evaluate(()=>StudioIA.projectId);
  // Place a synthetic guide by the start. The editor selects it by ID.
  await page.evaluate(()=>{const c=StudioKits.read(StudioIA.files);StudioIA.files['game-config.js']=StudioKits.configFile({...c,speed:9,objects:[...c.objects,{id:'guide',type:'character',label:'Minera',x:1,z:10} ]});StudioIA.refreshAll();});
  const rules=page.locator('#k3d-rules');await rules.locator('summary').click();
  const add=page.locator('#k3d-rule-add'),apply=page.locator('#k3d-rule-apply');
  await add.click();await rules.locator('[data-r="count"]').fill('4');await apply.click();await page.locator('#k3d-rule-status').getByText(/Revisá la regla 1/).waitFor();
  await rules.locator('[data-r="count"]').fill('1');
  await add.click();
  const second=rules.locator('[data-rule]').nth(1);
  await second.getByLabel('Cuando').selectOption('talk');await second.getByLabel('Personaje',{exact:true}).selectOption('guide');
  await add.click();
  const third=rules.locator('[data-rule]').nth(2);
  await third.getByLabel('Cuando').selectOption('talk');await third.getByLabel('Personaje',{exact:true}).selectOption('guide');await third.getByLabel('Hacer').selectOption('message');await third.getByLabel('Mensaje').fill('El cristal activa la puerta.');
  await apply.click();await page.locator('#k3d-rule-status').getByText(/Reglas aplicadas/).waitFor();
  await page.locator('#k3d-save').click();await page.getByText(/Proyecto y piezas guardados/).waitFor();
  await page.evaluate(async()=>{await StudioIA.close();await KruekaStudioAccess.login('TEST01');});await page.locator('#ks-projects').click();await page.locator('[data-project="'+id+'"]').click();
  assert.equal(await rules.locator('[data-rule]').count(),3);
  await page.locator('#k3d-play').click();
  const frame=page.frameLocator('#ks-frame'),status=frame.locator('#status'),arena=frame.locator('#arena');
  await frame.locator('#mode').getByText('Editar escena',{exact:false}).waitFor({state:'attached'});await arena.focus();await page.keyboard.press('e');
  await frame.locator('.kr3d-dialogue').getByText(/El cristal activa la puerta/).waitFor();
  assert.doesNotMatch(await status.textContent(),/Abriste el portal/,'Hablar solo no cumple la condición de cristales');
  await page.keyboard.down('ArrowUp');
  try{await status.getByText(/Misión cumplida/).waitFor({timeout:12000});}finally{await page.keyboard.up('ArrowUp');}
  await page.locator('#k3d-zone-add').click();const hud=frame.locator('#hud');
  await hud.getByText(/Zona 2 \/ 2/).waitFor();
  const before=await page.evaluate(()=>JSON.stringify(StudioIA.files));
  await page.locator('#k3d-test-zone').click();
  await hud.getByText(/Zona 2 \/ 2.*Prueba de zona/).waitFor();
  await frame.locator('#mode').getByText('Editar escena',{exact:false}).waitFor({state:'attached'});
  assert.equal(await page.evaluate(()=>JSON.stringify(StudioIA.files)),before);
  await page.locator('#k3d-play').click();
  await frame.locator('#mode').getByText('Editar escena',{exact:false}).waitFor({state:'attached'});
  await hud.getByText(/Zona 1 \/ 2/).waitFor();assert.doesNotMatch(await hud.textContent(),/Prueba de zona/);
  assert.deepEqual(errors,[]);
  console.log('PASS: no-code rules, validation, restart-safe persistence, dialogue, portal requirements, and non-mutating zone play.');
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
