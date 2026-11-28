const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={};context.window=context;vm.createContext(context);
for(const f of ['club-studio-kits','club-studio-3d'])vm.runInContext(fs.readFileSync('js/'+f+'.js','utf8'),context);
const code=context.Studio3D.create()['game.js'];
function play(untimed){
 const nodes=new Map();
 const get=id=>{if(!nodes.has(id))nodes.set(id,{style:{},textContent:'',addEventListener(){},getContext:type=>type==='2d'?{}:null});return nodes.get(id);};
 const cfg={untimed,speed:9,lives:3,seconds:300,zones:Array.from({length:101},(_,i)=>({name:'Zona '+(i+2),col:0,row:-i-1})),objects:[{type:'crystal',id:'primero',x:0,z:8,size:1}]};
 const dom={document:{getElementById:get,body:{style:{setProperty(){}}},querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}},addEventListener(){},requestAnimationFrame(){},KRUEKA_GAME:cfg};
 dom.window=dom;vm.createContext(dom);
 vm.runInContext(code.replace('reset();(function mountInspectionCamera()', 'window.testStep=()=>{keys.ArrowUp=true;update(.06);return {ended,count:collected.size,playerZone,time};};reset();(function mountInspectionCamera()'),dom);
 get('mode').onclick();
 let run;
 for(let i=0;i<6000;i++){run=dom.testStep();if(run.ended)break;}
 return {run,status:get('status').textContent};
}
const exhausted=play(false);
assert.match(exhausted.status,/Se terminó el tiempo/);
assert.equal(exhausted.run.count,1);
const finish=play(true);
assert.match(finish.status,/Misión cumplida/);
assert.equal(finish.run.playerZone,101);
assert.equal(finish.run.count,1,'la misión conserva la recolección');
assert.equal(finish.run.time,300,'sin límite el contador no baja');
console.log('PASS: las reglas de siempre vencen a 300 s, la opción libre termina 102 zonas y sigue exigiendo el cristal.');
