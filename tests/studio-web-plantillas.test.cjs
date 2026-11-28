const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),ctx={StudioIA:{}};ctx.window=ctx;vm.createContext(ctx);
for(const file of ['club-studio-kits.js','club-studio-programacion.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'),ctx);
const {insertBlock,blockRecords,transformBlock}=ctx.StudioProgramacion;
const shell='<main><h1>Mi proyecto</h1></main><script>const example="</main>";</script>';
test('insertar no reescribe el código existente y reserva IDs distintos',()=>{
 const a=insertBlock(shell,'menu'),b=insertBlock(a,'menu');
 const rows=blockRecords(b);
 assert.equal(rows.length,2);assert.notEqual(rows[0].id,rows[1].id);assert.ok(rows.every(r=>r.editable));
 assert.match(b,/<h1>Mi proyecto<\/h1>/);assert.match(b,/<script>const example="<\/main>";<\/script>$/);
 assert.ok(b.indexOf(rows[0].source)<b.indexOf('</main>'));
 assert.equal(insertBlock(b,'__proto__'),b);
 const linked=rows.map(r=>'id="'+r.id+'-section"');
 assert.ok(linked.every(marker=>b.includes(marker)));
});
test('editar valida la acción y trata como texto el contenido ingresado',()=>{
 const a=insertBlock(shell,'boton'),[row]=blockRecords(a);
 const b=transformBlock(a,row.id,'edit',{label:'Sobre el planeta',content:'Texto <ejemplo> & signos\uD800',action:'otro valor'});
 assert.equal(blockRecords(b)[0].data.action,'show');
 assert.equal(blockRecords(b)[0].data.content,'Texto <ejemplo> & signos�');
 assert.match(b,/Texto &lt;ejemplo&gt; &amp; signos/);
 assert.match(b,/Sobre el planeta/);
});
test('mover o quitar plantillas conserva las ediciones de HTML entre ellas',()=>{
 const first=insertBlock(shell,'boton'),original=first.replace('</main>','<p>Texto propio que no se toca</p></main>');
 const a=insertBlock(original,'ventana'),[button,dialog]=blockRecords(a);
 const b=transformBlock(a,dialog.id,'up');
 assert.equal(blockRecords(b)[0].id,dialog.id);
 assert.match(b,/<p>Texto propio que no se toca<\/p>/);
 assert.doesNotMatch(transformBlock(b,button.id,'remove'),/Mi botón/);
 const c=b.replace('Abrir ventana','Editar desde HTML');
 assert.equal(blockRecords(c)[0].editable,false);
 assert.equal(transformBlock(c,dialog.id,'remove'),c);
 assert.equal(transformBlock(c,button.id,'up'),c);
});
test('no quita ni cambia dos fragmentos con ID duplicado',()=>{
 const once=insertBlock(shell,'boton');const [row]=blockRecords(once);
 const duplicate=once.replace('</main>',row.source+'</main>');
 assert.equal(blockRecords(duplicate).length,2);
 assert.ok(blockRecords(duplicate).every(x=>!x.editable));
 assert.equal(transformBlock(duplicate,row.id,'edit',{label:'Otro'}),duplicate);
});
test('los proyectos sin plantillas conservan sus archivos y tipos',()=>{
 for(const [id,type] of [['pagina-web','paginas'],['aplicacion-web','aplicaciones']]){
  const project=ctx.StudioKits.create(id);
  assert.equal(project['tipo-club.txt'],type);
  assert.equal(blockRecords(project['index.html']).length,0);
 }
});
