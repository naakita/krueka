import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { auditGLB, auditNativeTree } from '../tools/auditar-modelo-3d.mjs';

function fixture(mutate = () => {}) {
  const model = { asset:{version:'2.0'}, buffers:[{byteLength: 36}],
    bufferViews:[{buffer:0, byteLength:36}],
    accessors:[{bufferView:0,type:'VEC3',componentType:5126,count:3}],
    meshes:[{primitives:[{attributes:{POSITION:0}}]}] };
  mutate(model);
  const json = JSON.stringify(model);
  const bytes = Buffer.from(json.padEnd(Math.ceil(json.length/4)*4));
  const header = Buffer.alloc(20), bin = Buffer.alloc(44);
  header.writeUInt32LE(0x46546c67); header.writeUInt32LE(2,4);
  header.writeUInt32LE(20+bytes.length+bin.length,8);
  header.writeUInt32LE(bytes.length,12); header.writeUInt32LE(0x4e4f534a,16);
  bin.writeUInt32LE(36); bin.writeUInt32LE(0x004e4942,4);
  return Buffer.concat([header,bytes,bin]);
}
function record(index = 2, extra = 0) {
  const b = Buffer.alloc(8 + 3*9 + 3*2 + extra);
  b.writeUInt32LE(3); b.writeUInt32LE(3,4);
  b.writeUInt16LE(index,8+27+4);
  return [3,3,gzipSync(b).toString('base64')];
}

test('cuenta un GLB autocontenido sin dependencia externa', () => {
  assert.equal(auditGLB(fixture()).triangles,1);
});
test('rechaza cabecera, BIN o vistas que no caben', () => {
  assert.throws(()=>auditGLB(fixture().subarray(0,-4)), /Encabezado/);
  assert.throws(()=>auditGLB(fixture(m=>{ m.bufferViews[0].byteLength=37; })), /fuera del binario/);
});
test('rechaza referencia a texturas externas y primitivas no triangulares', () => {
  assert.throws(()=>auditGLB(fixture(m=>{m.images=[{uri:'https://example.invalid/a.png'}];})), /dentro del GLB/);
  assert.throws(()=>auditGLB(fixture(m=>{m.meshes[0].primitives[0].mode=1;})), /triangulares/);
});
test('admite buffer de respaldo virtual solo con Meshopt obligatorio', () => {
  const create = (m, required) => {
    m.buffers.push({byteLength:36,extensions:{EXT_meshopt_compression:{fallback:true}}});
    if(required) m.extensionsRequired=['EXT_meshopt_compression'];
    m.bufferViews[0].buffer=1;
    m.bufferViews[0].extensions={EXT_meshopt_compression:{buffer:0,byteLength:36}};
  };
  assert.equal(auditGLB(fixture(m=>create(m,true))).triangles,1);
  assert.throws(()=>auditGLB(fixture(m=>create(m,false))),/autocontenido/);
});
test('malla nativa: confirma índices, presupuesto de bytes y tamaño inflado', () => {
  assert.equal(auditNativeTree(record()).triangles,1);
  assert.throws(()=>auditNativeTree(record(3)), /fuera de rango/);
  assert.throws(()=>auditNativeTree(record(2,1)));
  assert.throws(()=>auditNativeTree([48001,3,'AAA=']),/presupuesto/);
});
