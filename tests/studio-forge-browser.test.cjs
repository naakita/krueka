const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const env={console,JSON,Object,Array,Math,Number,String,Date};env.window=env;vm.createContext(env);
for(const f of ['js/club-studio-kits.js','js/club-studio-3d.js','js/club-studio-forge.js'])vm.runInContext(read(f),env);
const files=env.StudioKits.create('cinematic3d'),close='</'+'script>',open='<script>';
// Exercise the actual render loop on known frames instead of racing Chromium's
// virtual-time timers against compositing in --dump-dom.
const check=`<script>
const forgeErrors=[],forgeFrames=[];
window.addEventListener('error',e=>forgeErrors.push(String(e.message)));
window.addEventListener('unhandledrejection',e=>forgeErrors.push(String(e.reason)));
window.requestAnimationFrame=callback=>forgeFrames.push(callback);
</`+'script>';
const smoke=`<script>
try{
 const mode=document.getElementById('mode');
 if(!mode.textContent.includes('Jugar'))throw Error('No abrió en edición');
 mode.click();
 for(const ms of [40,80,120]){
  const callbacks=forgeFrames.splice(0);
  if(!callbacks.length)throw Error('El motor no programó un cuadro');
  for(const draw of callbacks)draw(ms);
 }
 const status=document.getElementById('status'),hud=document.getElementById('hud'),canvas=document.getElementById('arena');
 if(!canvas||!hud?.textContent.includes('Registros')||!mode.textContent.includes('Editar')||!document.getElementById('dialogue')||!status)throw Error('Faltan controles o estado de la misión');
}catch(e){forgeErrors.push(String(e));}finally{
 document.body.setAttribute('data-forge-browser-smoke',forgeErrors.length?'FAIL '+forgeErrors.join(' | '):'PASS');
}
</`+'script>';
const html=files['index.html']
.replace('<head>','<head>'+check)
.replace('<link rel="stylesheet" href="style.css">','<style>'+files['style.css']+'</style>')
.replace('<script src="game-config.js">'+close,open+files['game-config.js']+close)
.replace('<script src="game.js">'+close,open+files['game.js']+close)
.replace('</body>',smoke+'</body>');
const file=path.join(os.tmpdir(),'horizon-forge-test.html');fs.writeFileSync(file,html);
let binary=process.env.STUDIO_CHROMIUM;for(const cmd of ['google-chrome','google-chrome-stable','chromium','chromium-browser']){if(binary)break;const r=cp.spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000});if(r.status===0){binary=cmd;break;}}
assert.ok(binary,'Chromium no instalado');
const run=cp.spawnSync(binary,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--disable-webgl','--dump-dom','file://'+file],{encoding:'utf8',timeout:60000,maxBuffer:5e6});
assert.equal(run.status,0,'Chromium falló: '+(run.stderr||'').slice(-1300));
const marker=run.stdout.match(/data-forge-browser-smoke="([^"]+)"/)?.[1];
assert.equal(marker,'PASS',marker||'La escena 3D no ejecutó su prueba');
console.log('PASS: Chromium crea escena 3D, inicia Jugar, muestra misión y animaciones sin errores.');
