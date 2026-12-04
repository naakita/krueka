const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
test('La ruta del Club distingue práctica sin cuenta de edición con código',()=>{
 const route=read('club-krueka-videojuegos.html');
 a.match(route,/href="club-krueka\.html#studio-code">Entrar al editor/);
 a.match(route,/href="club-krueka-lab-portal\.html">Probar 2D sin cuenta/);
 a.match(read('club-krueka.html'),/id="studio-code"/);
});
test('La salida 2D del ejemplo público se puede abrir aun si no carga el motor 3D',()=>{
 const demo=read('ejemplos/ruta-trigo.html');
 a.match(demo,/<a class="web-fallback" href="\.\.\/club-krueka-lab-portal\.html">¿El 3D no abre\? Probá en 2D<\/a>/);
 a.match(demo,/script type="module" src="\.\/ruta-trigo\/juego\.js\?v=20261129ruta1"/);
 a.match(read('club-krueka-lab-portal.html'),/Laboratorio del portal/);
});
