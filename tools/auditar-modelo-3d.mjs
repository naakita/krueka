// Auditoría local para artistas/desarrolladores. No se ejecuta en el taller.
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const MAX_GLB = 20 * 1024 * 1024;
const ensure = (condition, message) => { if (!condition) throw new Error(message); };

export function auditGLB(buf) {
  ensure(buf.length >= 20 && buf.length <= MAX_GLB, 'Tamaño GLB fuera del límite de auditoría.');
  ensure(buf.readUInt32LE(0) === 0x46546c67 && buf.readUInt32LE(4) === 2 && buf.readUInt32LE(8) === buf.length, 'Encabezado GLB 2 inválido.');
  const jsonSize = buf.readUInt32LE(12), end = 20 + jsonSize;
  ensure(jsonSize % 4 === 0 && end + 8 <= buf.length && buf.readUInt32LE(16) === 0x4e4f534a, 'Bloque JSON GLB inválido.');
  const model = JSON.parse(buf.toString('utf8', 20, end));
  ensure(model.asset?.version === '2.0' && model.buffers?.length >= 1 &&
    model.buffers.slice(1).every(b => !('uri' in b) && b.extensions?.EXT_meshopt_compression?.fallback === true) &&
    (model.buffers.length === 1 || model.extensionsRequired?.includes('EXT_meshopt_compression')), 'Se requiere un modelo GLB 2 autocontenido.');
  const binSize = buf.readUInt32LE(end);
  ensure(buf.readUInt32LE(end + 4) === 0x004e4942 && binSize % 4 === 0 && end + 8 + binSize === buf.length &&
    Number.isSafeInteger(model.buffers[0].byteLength) && model.buffers[0].byteLength > 0 &&
    model.buffers[0].byteLength <= binSize && !('uri' in model.buffers[0]), 'Bloque binario inválido o externo.');
  for (const v of model.bufferViews ?? []) {
    const source = v.extensions?.EXT_meshopt_compression ?? v;
    const start = source.byteOffset ?? 0;
    ensure(source.buffer === 0 && Number.isSafeInteger(start) && start >= 0 &&
      Number.isSafeInteger(source.byteLength) && source.byteLength >= 0 &&
      start + source.byteLength <= model.buffers[0].byteLength, 'Vista de datos externa o fuera del binario.');
  }
  ensure((model.images ?? []).every(im => !('uri' in im) && Number.isInteger(im.bufferView) &&
    !!model.bufferViews?.[im.bufferView]), 'Las texturas deben estar dentro del GLB.');
  let triangles = 0, primitives = 0;
  for (const mesh of model.meshes ?? []) for (const p of mesh.primitives ?? []) {
    const positions = model.accessors?.[p.attributes?.POSITION];
    const n = p.indices === undefined ? positions?.count : model.accessors?.[p.indices]?.count;
    ensure((p.mode ?? 4) === 4 && positions?.type === 'VEC3' && Number.isSafeInteger(positions.count) &&
      positions.count >= 3 && Number.isSafeInteger(n) && n > 0 && n % 3 === 0, 'La auditoría requiere primitivas triangulares válidas.');
    triangles += n / 3; primitives++;
  }
  ensure(primitives > 0, 'No hay geometría triangular.');
  return { bytes: buf.length, triangles, primitives, materials: model.materials?.length ?? 0, textures: model.textures?.length ?? 0,
    requiredExtensions: model.extensionsRequired ?? [] };
}

export function auditNativeTree(record) {
  ensure(Array.isArray(record) && record.length === 3, 'Falta la malla nativa del árbol.');
  const [vertices, indices, zipped] = record;
  ensure(Number.isSafeInteger(vertices) && vertices > 0 && vertices <= 48000 && Number.isSafeInteger(indices) &&
    indices > 0 && indices <= 70000 && indices % 3 === 0 && typeof zipped === 'string' &&
    zipped.length <= 410000 && /^[\w+/]+={0,2}$/.test(zipped), 'La malla supera el presupuesto del visor.');
  const expected = 8 + vertices * 9 + indices * 2;
  const buf = gunzipSync(Buffer.from(zipped, 'base64'), { maxOutputLength: expected });
  ensure(buf.length === expected && buf.readUInt32LE(0) === vertices && buf.readUInt32LE(4) === indices, 'Malla nativa incoherente.');
  const start = 8 + vertices * 9;
  for (let i = 0; i < indices; i++) ensure(buf.readUInt16LE(start + i * 2) < vertices, 'Índice de vértice fuera de rango.');
  return { triangles: indices / 3, vertices, encodedBytes: zipped.length };
}

async function cli([pack, ...models]) {
  ensure(pack && models.length >= 1 && models.length <= 2,
    'Uso: node tools/auditar-modelo-3d.mjs <paquete-ribera.json> <actual.glb> [candidato.glb]');
  ensure((await stat(pack)).size <= 4 * 1024 * 1024, 'Paquete demasiado grande.');
  const native = auditNativeTree(JSON.parse(await readFile(pack, 'utf8')).arbol);
  const assets = [];
  for (const path of models) {
    ensure((await stat(path)).size <= MAX_GLB, 'GLB demasiado grande.');
    assets.push({ path, ...auditGLB(await readFile(path)) });
  }
  console.log(JSON.stringify({ native, assets, visualApproval: false }, null, 2));
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli(process.argv.slice(2)).catch(err => { console.error(err.message); process.exitCode = 1; });
}
