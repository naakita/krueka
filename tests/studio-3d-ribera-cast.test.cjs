const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const catalog=path.join(__dirname,'../assets/club/ribera-personajes-1');
const names=['arquero','civil','espadachin','estandarte','guardian','linea','montado','recolectora'];
test('el paquete público tiene ocho mallas válidas y conserva el paño azul del portaestandarte',()=>{
 assert.deepEqual(fs.readdirSync(catalog).filter(f=>f.endsWith('.json')).sort(),names.map(n=>'ribera-'+n+'.json'));
 for(const key of names){
  const [n,m,base64]=JSON.parse(fs.readFileSync(path.join(catalog,'ribera-'+key+'.json'),'utf8'));
  assert.ok(n>10000&&n<=64000&&m<=120000&&m%3===0&&base64.length<=880000,key);
  const b=zlib.gunzipSync(Buffer.from(base64,'base64'),{maxOutputLength:8+9*n+2*m});
  assert.equal(b.length,8+9*n+2*m,key);assert.equal(b.readUInt32LE(0),n,key);assert.equal(b.readUInt32LE(4),m,key);
  let min=32767,max=0,blue=0;
  for(let i=0;i<n;i++){
   const p=8+i*9,y=b.readInt16LE(p+2);
   min=Math.min(min,y);max=Math.max(max,y);
   if(b.readInt16LE(p)>3000&&y>17500&&b[p+8]>b[p+6]+15&&b[p+7]>b[p+6]+7)blue++;
  }
  assert.ok(min>=0&&min<100&&max>32600,key);
  for(let i=0;i<m;i++)assert.ok(b.readUInt16LE(8+9*n+2*i)<n,key);
  if(key==='estandarte')assert.ok(blue>1000,'el pendón de añil se conserva junto con el asta');
 }
});
