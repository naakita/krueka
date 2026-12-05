const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'js/club-studio-academy.js'),'utf8');
new vm.Script(src);
const context={console,JSON,Object,Array,Number,Math,Date};
context.window=context;
vm.createContext(context);
vm.runInContext(src,context);
const A=context.KruekaAcademy;
assert.ok(A,'Academia exportada');
assert.equal(A.courses.length,6);
assert.deepEqual(Array.from(A.courses,c=>c.lessons.length),[15,8,8,6,8,8]);
assert.equal(new Set(A.courses.map(c=>c.id)).size,6);
for(const c of A.courses){
 assert.ok(c.id && c.name && c.desc && c.kind);
 for(const lesson of c.lessons){
  assert.equal(lesson.length,6,'concepto, título, 3 tareas y evidencia');
  assert.ok(lesson.every(x=>typeof x==='string'&&x.length>8));
 }
}
const sample={version:1,courseId:'fundamentos',done:{'0':{complete:true,note:'Probé la velocidad.',date:'2026-10-23T20:00:00.000Z'}}};
const project={files:{'curso-krueka.json':JSON.stringify(sample)}};
assert.equal(A.progress(project).done['0'].complete,true);
assert.equal(A.progress({files:{'curso-krueka.json':'{'}}),null);
assert.equal(A.progress({files:{'curso-krueka.json':JSON.stringify({...sample,courseId:'fake'})}}),null);
assert.equal(A.progress({files:{}}),null);
const direct=fs.readFileSync(path.join(root,'js/club-studio-access.js'),'utf8');
const app=fs.readFileSync(path.join(root,'app.html'),'utf8');
const studio=fs.readFileSync(path.join(root,'studio.html'),'utf8');
assert.ok(app.includes('<script src="js/club-studio-academy.js?v=20261023d"></script>'));
assert.ok(app.indexOf('club-studio-academy.js')>app.indexOf('club-studio-creative.js'));
assert.ok(direct.includes("'club-studio-creative.js','club-studio-academy.js'"));
assert.match(studio,/club-studio-access\.js\?v=\d{8}[a-z0-9]*"/);
const teacherLinks=[];
const noReferenceAnchors=src.replace(/<a href="(https:\/\/[^"]+)" target="_blank" rel="noopener noreferrer">/g,(_,url)=>{teacherLinks.push(url);return '<a>';});
assert.deepEqual(teacherLinks,[
 'https://capacitateparaelempleo.org/cursos/view/100071',
 'https://capacitateparaelempleo.org/cursos/view/100840'
],'solo enlaces docentes oficiales explícitos');
assert.ok(noReferenceAnchors.includes("const modelProgramURL='data/krueka-modelado-programa.json?v=4';"));
const staticModelRead="fetch(modelProgramURL,{credentials:'omit',referrerPolicy:'no-referrer'})";
assert.equal(noReferenceAnchors.split(staticModelRead).length,2,'solo una lectura del programa estático, sin credenciales');
assert.ok(noReferenceAnchors.includes("const modelVideosURL='data/krueka-modelado-videos.json?v=1';"));
const staticVideosRead="fetch(modelVideosURL,{credentials:'omit',referrerPolicy:'no-referrer'})";
assert.equal(noReferenceAnchors.split(staticVideosRead).length,2,'solo una lectura de la guía estática, sin credenciales');
assert.equal(/https?:\/\/|\b(?:fetch|import|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/.test(noReferenceAnchors.replace(staticModelRead,'').replace(staticVideosRead,'')),false,'sin CDNs ni API nuevas');
console.log('PASS: academia Krueka, 53 lecciones, progreso por proyecto, entradas privadas, sin terceros nuevos.');
