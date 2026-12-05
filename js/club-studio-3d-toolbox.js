/* Krueka 3D Toolbox: plantillas originales, validación e intercambio de escenas.
   No descarga activos ni ejecuta archivos de terceros. */
(function(){
'use strict';
if(window.Krueka3DToolbox)return;
const MAX=48,LEGACY_ENGINE_SHA=new Set(['27a86891c416bcea88faf1b0f8027bf9a2c68a74b7e7a128a9c1cf88063a09b1','0517b3edca7f01d9ebd040ca71faccf3badd0191b418ec7d037aa81b274b086d','eb5392be6fd1111c627514d020e2e8f22c20862098fec0c1009282140d630b1b','998d21511a4f251da7eacf364a5542733668ef6b330d10c8a8827b52276f5906','c7b5b2574bc61dd51c13787e1a28b6e98ed4504b4fd7f415251a9461494a2045','ca0ad75a6a894b669eaa8c6fa7f9b30b49ba7473d554950a5d19e879cd391766','8e9056ae37691d1db178b66318d1f255fe6d3387b030d24e8b5f52d83699a35c','0d1bb22ca41776f11553ba0ed18447270efb138b7cc3b698d2b5a240105ded36','a5103c2696d3653579d684db63ccae09591b184336a6a95f8b9a7fe650bb7043','83d841570c0199972f8e06ec452f95887b15207294ddf52ea8980c35ebc53cb0','2ccca19589275907a5f9a4e073c9aea2cbe93f3bbee82919678dd89aeda8c724','6ac7fb92baebef6cbe7b33581328d73bd6b46971bac93b3b35c64ae49076c8bf','6fb29499505463c07798affd1679d74ecf416c5377e7d6b362c710c4da630951','6e5ecea16fec798f34a58733d2468bac4749217c1e6d35f210d4bdfbe0777350','7a6d04848eb16dbeeaaf4805786c3b80725e54d48acce66eb861e439dfe1003a','a908091d8ba1136688726d54d71bf0c7259cf218f8a17f670d282bfef494f564','ab0b69c4d2433542215bf7fe2f3fbde596ee72f44176b1b96b6515d74043b504']);
const SCENE_EXPORT_BYTES=480000;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
// Blocks and courses built entirely from the existing, lightweight scene objects.
const terrainPiece=(type,label,x,z,size,height,color)=>({type,label,x,z,size,height,color});
const terrainCrystal=(label,x,z,color)=>terrainPiece('crystal',label,x,z,.9,1.2,color);
const coastalBuildings=Object.freeze([
 Object.freeze({id:'coast-tower',name:'Torre Marea',description:'Vidrio curvo, pisos girados y mirador ovalado.',color:'#548da8',size:3.35,height:5,scale:1.8}),
 Object.freeze({id:'coast-hotel',name:'Hotel Jardines',description:'Balcones en escalera con jardines y una terraza azul.',color:'#578e94',size:3.75,height:4.6,scale:1.28}),
 Object.freeze({id:'coast-pavilion',name:'Pabellón Nácar',description:'Techo en forma de ola sobre una galería circular.',color:'#558ca5',size:3.6,height:2.7,scale:1})
]);
function coastPiece(b,x,z,city=false){
 return {...terrainPiece('house',b.name,x,z,b.size,b.height,b.color),houseProfile:b.id,...(city&&b.scale!==1?{transform:{sy:b.scale}}:{})};
}
const villageParts=[
 ['village-cottage','Casa de cal y tejas',-5,4,3.3,3.2,'#f0d8a5'],
 ['village-timber','Casa de entramado',5,4,3.3,4.2,'#e4ad79'],
 ['village-market','Mercado con toldo',-5,-2,3.8,2.9,'#d69369'],
 ['village-mill','Molino de viento',5,-5,3.5,4.7,'#d6ba8b']
];
const atlasParts=[
 ['village-keep','Castillo de la ribera',-5,-6.5,4,4.6,'#a49b85'],
 ['village-field','Campo de trigo',6.1,-3.2,3.8,1.8,'#c29a47'],
 ['village-square','Plaza de piedra',0,-2.1,3.95,.65,'#a9997f']
];
const presets={
 atlas:{name:'Pueblo de la Ribera',theme:'forest',lighting:'daylight',
  starter:{description:'Recorré la plaza entre el castillo, el mercado y los campos a la orilla del río.',guide:'Recolectora de la Ribera',style:'ribera-civil',guideStyle:'ribera-recolectora',x:-2.5,z:8.6,hint:'Buscá las provisiones en la plaza, junto al trigo y al final de la senda. Las piezas y las reglas son editables.',untimed:true,landscape3d:'riverbank'},
  generate(){
   const o=atlasParts.map(p=>terrainPiece(...p));
   for(const [type,label,x,z,s,h,c] of [
    ['village-cottage','Casa del herrero',-4.3,6.8,3.35,3.1,'#d6bc8e'],
    ['village-timber','Casa del puerto',4.7,6.5,3.35,3.8,'#d4ad7f'],
    ['village-cottage','Casa del jardín',7.8,3.9,3.1,3.2,'#ded3a5'],
    ['village-timber','Posada de la plaza',-5.6,.9,3.4,4.25,'#dbbb84'],
    ['village-market','Mercado de la ribera',3.3,.0,3.55,2.6,'#d7ad7b'],
    ['village-mill','Molino de la cosecha',7.1,-8.15,3.35,4.5,'#d7c493'],
    ['village-field','Huerto soleado',8.5,-.2,2.7,1.45,'#b99644'],
    ['village-square','Atrio del castillo',-2.35,-5.6,2,.6,'#ac9d83'],
    ['village-square','Sendero del muelle',7.4,8.8,2,.6,'#ac9d83']
   ])o.push(terrainPiece(type,label,x,z,s,h,c));
   for(const z of [8,3,-2,-7,-10])o.push(terrainPiece('road','Calzada principal',0,z,z===-10?1.25:2.65,.5,'#ae9673'));
   for(const [x,z,h] of [[-8.8,9.3,3.7],[-8.4,3.6,3.1],[-9,-2,3.65],[-8.8,-8.4,3.3],[-7.6,-10.4,3.6],[5,-10.8,2.8],[9.3,-10.4,3.2],[9.8,6.4,2.4],[8.85,10.5,3.25]])
    o.push(terrainPiece('tree','Arboleda de la ribera',x,z,1.75,h,z%2?'#527f4b':'#718c49'));
   for(const [x,z] of [[-2.6,4.25],[2.25,3.4],[-1.75,-3.6],[2.05,-7.2]])o.push(terrainPiece('lamp','Farol del camino',x,z,.5,1.6,'#e9be6e'));
   o.push(terrainCrystal('Provisión de la plaza',-1,-1.95,'#edb271'),terrainCrystal('Provisión del campo',3,-3.7,'#d6e59b'),terrainCrystal('Provisión del portal',0,-9.5,'#96dcd1'));
   return o;
  }},

 riverside:{name:'Aldea del Molino',theme:'forest',lighting:'daylight',
  starter:{description:'Personalizá casas, mercado y molino. Reuní tres provisiones sin cortar el camino de la aldea.',guide:'Guía del molino',style:'ribera-civil',guideStyle:'ribera-recolectora',x:-2.5,z:8.5,hint:'Seguí el camino central. Una provisión está junto al mercado, otra frente al molino y otra cerca del portal.',untimed:true},
  generate(){
   const o=villageParts.map(p=>terrainPiece(...p));
   o.push(terrainPiece('village-cottage','Casa del huerto',-6.4,-7.8,3,2.85,'#b9c9a1'),terrainPiece('village-timber','Casa de la plaza',6.4,8.8,3,3.6,'#c9b0a5'));
   for(const z of [8,3,-2,-7])o.push(terrainPiece('road','Camino de la plaza',0,z,2.8,.5,'#a38b69'));
   for(const [x,z] of [[-8.8,7.1],[-8.7,-4.5],[8.5,-8.7],[9,1.4]])o.push(terrainPiece('tree','Árbol de la aldea',x,z,1.35,2.65,'#66965f'));
   for(const [x,z] of [[-2.4,6],[2.4,1],[-2.4,-5.2]])o.push(terrainPiece('lamp','Farol de la plaza',x,z,.59,1.85,'#eac477'));
   o.push(terrainCrystal('Provisión del mercado',-2.6,-1.8,'#edb271'),terrainCrystal('Provisión del molino',2.7,-4.5,'#d6e59b'),terrainCrystal('Provisión del portal',0,-9.7,'#96dcd1'));
   return o;
  }},

 city:{name:'Ciudad con avenida',theme:'station',lighting:'sunset',generate(){
  const out=[];
  for(const x of [-8.5,8.5])for(const z of [-8,-3,3,8])out.push({type:'house',label:'Casa',x,z,size:2.4,height:3,color:x<0?'#b78d7a':'#759ac1'});
  for(const z of [-9,-5,-1,3,7])out.push({type:'road',label:'Avenida',x:0,z,size:2.4,height:.5,color:'#334155'});
  for(const x of [-5.6,5.6])for(const z of [-7,1,8])out.push({type:'lamp',label:'Farola',x,z,size:.8,height:3,color:'#fde68a'});
  for(const z of [-3,4])out.push({type:'car',label:'Auto estacionado',x:4.7,z,size:1.7,height:1.4,color:'#f472b6'});
  for(const x of [-3,3])out.push({type:'crystal',label:'Recompensa',x,z:-5,size:1,height:1.2,color:'#70f7f0'});
  return out;
 }},
 forest:{name:'Bosque aventura',theme:'forest',lighting:'cryo',generate(){
  const out=[];
  for(const x of [-9,-7,7,9])for(const z of [-9,-3,3,9])out.push({type:'tree',label:'Árbol',x,z,size:1.4,height:3.1,color:'#399b6d'});
  for(const [x,z] of [[-5,6],[5,7],[-6,-5],[5,-2],[-4,-9]])out.push({type:'rock',label:'Roca',x,z,size:1.2,height:1.3,color:'#8295a1'});
  for(const z of [7,2,-3,-8])out.push({type:'crystal',label:'Cristal',x:z>0?-2:2,z,size:1.1,height:1.2,color:'#73e3f9'});
  out.push({type:'arch',label:'Arco del bosque',x:0,z:-8,size:3,height:3,color:'#e7bd7e'});
  return out;
 }},
 track:{name:'Circuito 3D',theme:'island',lighting:'sunset',generate(){
  const out=[];
  for(const z of [-9,-5,-1,3,7])out.push({type:'road',label:'Pista principal',x:0,z,size:3,height:.5,color:'#475569'});
  for(const x of [-7,7])for(const z of [-9,-3,3,9])out.push({type:'wall',label:'Barrera',x,z,size:2.4,height:.9,color:'#b4bccb'});
  for(const [x,z] of [[-4,6],[4,3],[-4,-4],[4,-8]])out.push({type:'car',label:'Vehículo decorativo',x,z,size:1.4,height:1.5,color:'#fb7185'});
  for(const z of [8,2,-4,-8])out.push({type:'crystal',label:'Meta parcial',x:0,z,size:.7,height:1,color:'#e9d5ff'});
  out.push({type:'arch',label:'Arco de llegada',x:0,z:-10,size:3,height:3,color:'#facc15'});
  return out;
 }},
 cubes:{name:'Aldea de cubos',theme:'forest',lighting:'sunset',generate(){
  const o=[];
  for(const z of [8,3,-2,-7])o.push(terrainPiece('road','Sendero de tierra',0,z,3.2,.5,'#a57747'));
  for(const [x,z,wall] of [[-6.6,5,'#c79659'],[6.6,5,'#bd7858'],[-6.6,-4,'#aa774d'],[6.6,-4,'#d1ad73']]){
   o.push(terrainPiece('house','Cabaña de la aldea',x,z,2.5,2.8,wall));
   o.push(terrainPiece('crate','Huerto cuadrado',x+Math.sign(x)*2.4,z,1.45,.58,'#8dab58'));
  }
  for(const [x,z,height] of [[-9.5,9,1],[-9.5,3,1.3],[9.5,9,1],[9.5,1,1.15],[-8.5,-9,1.15],[8.5,-9,1.25]])o.push(terrainPiece('crate','Bloque de pasto',x,z,1.6,height,'#548a50'));
  for(const x of [-2.8,2.8])o.push(terrainPiece('lamp','Farol de madera',x,-3,.7,2.5,'#f6b553'));
  o.push(terrainPiece('arch','Entrada de la aldea',0,6,3.2,3.2,'#bc8b54'));
  o.push(terrainCrystal('Tesoro del huerto',-3.8,3.5,'#f7df78'),terrainCrystal('Tesoro del sendero',3.8,-6,'#88f2c5'));
  return o;
 }},
 mine:{name:'Mina de bloques',theme:'station',lighting:'alert',generate(){
  const o=[];
  for(const x of [-8.5,8.5])for(const z of [-8.5,-4.3,0,4.3,8.5]){
   o.push(terrainPiece('crate','Estrato de roca',x,z,2.7,2.5+(Math.abs(z)%2),'#526079'));
  }
  for(const z of [6,0,-6]){
   o.push(terrainPiece('arch','Soporte de madera',0,z,3.8,3.3,'#a47952'));
   o.push(terrainPiece('road','Galería central',0,z,3.3,.5,'#3d485b'));
  }
  for(const [x,z] of [[-5,5],[5,1],[-5,-4],[5,-8]])o.push(terrainPiece('lamp','Lámpara de mina',x,z,.6,2.2,'#eabb76'));
  for(const [x,z] of [[-5,7],[5,-4]])o.push(terrainPiece('pillar','Columna de piedra',x,z,1.2,2.6,'#68778e'));
  o.push(terrainCrystal('Gema verde',-3.3,3,'#58efae'),terrainCrystal('Gema azul',3.3,-3,'#71d9ff'),terrainCrystal('Gema violeta',0,-9,'#bd99ff'));
  return o;
 }},
 ice:{name:'Valle de hielo',theme:'island',lighting:'cryo',generate(){
  const o=[];
  for(const x of [-8.7,8.7])for(const [z,size,h] of [[8,2.5,1.6],[2.6,3,2.4],[-3,2.6,1.9],[-8.5,3,2.7]]){
   o.push(terrainPiece('crate','Banco de hielo',x,z,size,h,z>0?'#b5e4ee':'#82b6df'));
  }
  for(const [x,z,h] of [[-7,-9.8,3.5],[7,-9.8,4.5]])o.push(terrainPiece('mountain','Pico nevado',x,z,2.2,h,'#b9d8e5'));
  for(const [x,z] of [[-2.5,7.5],[2.5,3],[-2.5,-2],[2.5,-7]])o.push(terrainPiece('crate','Hielo bajo',x,z,1.8,.85,'#70a9d9'));
  for(const z of [6,1,-4,-9])o.push(terrainPiece('road','Paso escarchado',0,z,1.8,.5,'#d7f1ff'));
  for(const x of [-4.2,4.2])o.push(terrainPiece('beacon','Baliza polar',x,-5.6,.7,1.5,'#b0f9ff'));
  o.push(terrainCrystal('Copo del este',4.3,4.2,'#c1faff'),terrainCrystal('Copo del oeste',-4.3,-4.2,'#e2ecff'));
  return o;
 }},
 slalom:{name:'Parque de obstáculos',theme:'island',lighting:'sunset',generate(){
  const o=[],palette=['#f66b83','#ffc64e','#45dbab','#7599f8','#bb80ee'];
  for(const [i,z] of [7.2,3.4,-.3,-4,-7.8].entries()){
   const away=i%2===0?-1:1,color=palette[i];
   for(const x of [1.3,3.4,5.5])o.push(terrainPiece('crate','Bloque bajo del zigzag',away*x,z,1.48,.70+i%3*.13,color));
   o.push(terrainPiece('road','Carril alterno',-away*2.6,z,1.7,.5,color));
   o.push(terrainPiece('beacon','Marcador de color',-away*7,z,.6,1.3,color));
   if(i%2===0)o.push(terrainCrystal('Cristal del zigzag',-away*3.3,z+.4,'#fff1a8'));
  }
  o.push(terrainPiece('arch','Arco del parque',0,-9.7,3.2,2.8,'#f5d279'));
  return o;
 }},
 neon:{name:'Laboratorio neón',theme:'station',lighting:'cryo',generate(){
  const o=[];
  for(const [i,z] of [7.2,2,-3.2,-8.4].entries()){
   const x=i%2===0?3.2:-3.2,col=i%2===0?'#51cddb':'#be82f6';
   o.push(terrainPiece('wall','Panel de circuito',-x,z,3.5,1.4,col));
   o.push(terrainPiece('arch','Marco de luz',x,z-1,2.8,2.5,col));
   o.push(terrainPiece('road','Carril de laboratorio',x,z+.8,1.5,.5,col));
   for(const side of [-1,1])o.push(terrainPiece('lamp','Lámpara técnica',side*8.2,z,.64,2.9,col));
  }
  o.push(terrainPiece('drone','Dron de vigilancia',-5.8,0,1,1,'#ed739c'),terrainPiece('drone','Dron de vigilancia',5.8,-5,1,1,'#61d6d8'));
  o.push(terrainCrystal('Célula de energía',3.2,5.6,'#61f3ea'),terrainCrystal('Célula de energía',-3.2,-6,'#d7a5ff'));
  return o;
 }},
 fortress:{name:'Fortaleza de bloques',theme:'forest',lighting:'sunset',generate(){
  const o=[];
  for(const x of [-8.5,8.5])for(const z of [-8.3,-2.8,2.8,8.3]){
   o.push(terrainPiece('crate','Muro cuadrado',x,z,2.6,z<0?2.1:1.6,'#adb0aa'));
  }
  for(const [x,z] of [[-6.1,7.5],[6.1,7.5],[-6.1,-7.5],[6.1,-7.5]])o.push(terrainPiece('pillar','Torre cuadrada',x,z,1.9,3.4,'#77899a'));
  for(const [x,z] of [[-3.5,3.2],[3.5,.6],[-3.5,-2],[3.5,-4.6]])o.push(terrainPiece('wall','Muro del patio',x,z,3.5,1.6,'#9ca6ad'));
  for(const z of [7,-7])o.push(terrainPiece('arch',z>0?'Entrada del castillo':'Arco del patio',0,z,3.6,3,'#647c9c'));
  for(const x of [-4.5,4.5])o.push(terrainPiece('lamp','Farol del castillo',x,-6,.7,2.4,'#f4c46e'));
  o.push(terrainCrystal('Cristal del patio izquierdo',-5.6,0,'#93e7d6'),terrainCrystal('Cristal del patio derecho',5.6,-2.5,'#ffd685'),terrainCrystal('Cristal de la fortaleza',0,-9.4,'#d6c2ff'));
  return o;
 }},
 mirador:{name:'Ciudad Mirador',theme:'forest',lighting:'daylight',
  starter:{description:'Construí una ciudad desde arriba: rediseñá sus manzanas y mirá cómo los autos recorren tus calles.',cityPlan:true},
  generate(){
   const o=[],seen=new Set();
   function road(x,z){const id=x+':'+z;if(seen.has(id))return;seen.add(id);o.push(terrainPiece('road','Tramo de calle',x,z,1.55,.5,'#35434a'));}
   for(const x of [-6,0,6])for(const z of [-9,-6,-3,0,3,6,9])road(x,z);
   for(const z of [-9,0,9])for(const x of [-3,3])road(x,z);
   for(const [type,label,x,z,size,height,color,scale] of [
    ['tower','Torre Alameda',-3,-5.8,3.1,4.7,'#6f9bb1',1.65],['tower','Torre Horizonte',3,-5.8,3.05,4.5,'#4f758c',2.05],
    ['tower','Edificio del Este',8.55,-5.7,2.65,4.35,'#809ca8',1.4],['tower','Torre Mirador',-8.65,-6.2,2.72,4.65,'#5d8198',1.8],
    ['housing','Residencias del Oeste',-8.7,-2.25,2.55,2.3,'#c8baa1',1],['housing','Vivienda del Bulevar',8.65,-2,2.4,2.5,'#c2b295',1],
    ['shops','Mercado Central',-3,3,3.3,2.15,'#aa8b6b',1],['shops','Paseo comercial',8.65,3,2.65,2.1,'#a98375',1],
    ['park','Parque del Lago',3,4.5,3.8,1.55,'#83ad76',1],['housing','Viviendas del Sur',-3,6.55,3.2,3.05,'#afa58b',1],
    ['housing','Residencia Jardín',-3,-2.45,1.96,2.75,'#aeb5a3',1],['shops','Galería del Centro',3,-2.35,1.95,1.85,'#bf9679',1],
    ['housing','Barrio de los Tilos',-8.65,3,2.65,2.4,'#b8ac90',1],['park','Plaza del Sur',8.65,7.25,2.85,1.65,'#91b886',1]
   ])o.push({...terrainPiece('house',label,x,z,size,height,color),cityStyle:type,...(scale!==1?{transform:{sy:scale}}:{})});
   for(const [x,z] of [[-9.5,7],[-9.5,8.6],[9.5,10.7],[3,-11.3],[-9.6,-10],[9.7,-10]])
    o.push(terrainPiece('tree','Árbol urbano',x,z,1.2,1.9,'#63945f'));
   return o;
 }},
 costa:{name:'Costa del Futuro',theme:'island',lighting:'daylight',
  starter:{description:'Rediseñá una ciudad con torres curvas, terrazas verdes, un pabellón y tráfico por sus calles.',cityPlan:true},
  generate(){
   const replacements=[['Torre Alameda',0],['Torre Horizonte',0],['Edificio del Este',1],['Torre Mirador',1],['Paseo comercial',2],['Mercado Central',2]];
   const idx=new Map(replacements);
   return presets.mirador.generate().map(o=>idx.has(o.label)?coastPiece(coastalBuildings[idx.get(o.label)],o.x,o.z,true):o);
  }},
 district:{name:'Barrio en construcción',theme:'station',lighting:'sunset',
  starter:{description:'Planeá una plaza y conectá las manzanas con calles anchas. Recogé dos fichas de obra.',guide:'Capataz de la plaza',style:'constructora',x:2.6,z:8.5,hint:'Juntá las dos fichas de obra: una está en la entrada de la plaza y otra al final de la avenida. Después probá agregar un camino sin cerrar el paso.',untimed:true},
  generate(){
   const o=[];
   for(const z of [9,4.5,0,-4.5,-9])o.push(terrainPiece('road','Avenida del barrio',0,z,3,.5,'#586479'));
   for(const x of [-1,1]){
    for(const z of [6,-6]){
     o.push(terrainPiece('house',z>0?'Vivienda de la manzana':'Edificio de la manzana',x*7.3,z,2.3,z>0?2.5:4.1,z>0?'#bef0c8':'#f5bd8e'));
     o.push(terrainPiece('lamp','Luz de la vereda',x*4,z,.7,2.5,'#f6d993'));
    }
    o.push(terrainPiece('crate','Banco de la plaza',x*4.6,0,1,.65,'#885e55'));
    o.push(terrainPiece('tree','Árbol de la plaza',x*7.75,0,1.3,2.5,'#76ad6b'));
    o.push(terrainPiece('car','Auto estacionado',x*8.5,-9,1.5,1.3,x>0?'#7ea3ed':'#f99085'));
   }
   o.push(terrainCrystal('Ficha de la plaza',0,4,'#ffe794'),terrainCrystal('Ficha de la avenida',0,-7,'#77e6d3'));
   return o;
 }},
 medieval:{name:'Villa medieval',theme:'forest',lighting:'sunset',
  starter:{description:'Trazá un sendero entre el mercado y las torres. Recuperá tres provisiones para abrir el portal.',guide:'Maestra del mercado',style:'ribera-civil',guideStyle:'ribera-recolectora',x:-2.7,z:8.7,hint:'Tres provisiones esperan en el campo, el mercado y la entrada de la torre. Planeá un camino que una esos lugares sin tapar las puertas.',untimed:true},
  generate(){
   const o=[];
   for(const z of [8,3,-2,-7])o.push(terrainPiece('road','Camino de piedra',0,z,2.8,.5,'#9e917a'));
   for(const x of [-1,1]){
    o.push(terrainPiece('house','Taller de la villa',x*7.5,6,2.4,2.9,'#ba946c'));
    o.push(terrainPiece('crate','Puesto del mercado',x*5,1,1.9,.95,x<0?'#ab663f':'#d9b65f'));
    o.push(terrainPiece('crate','Parcela de cultivo',x*8,1.5,1.4,.55,'#6f955a'));
    o.push(terrainPiece('pillar','Torre de piedra',x*6.7,-7.7,2.5,4.6,'#8c97a1'));
    o.push(terrainPiece('wall','Muralla lateral',x*8.8,-4,2.2,2.15,'#aeb4b3'));
    o.push(terrainPiece('lamp','Antorcha de la villa',x*3.8,-4,.65,2.5,'#efb460'));
   }
   o.push(terrainPiece('arch','Puerta de la villa',0,-7.6,3.6,3.3,'#ad8871'));
   o.push(terrainCrystal('Provisión del campo',-4,6.8,'#ffdb8c'),terrainCrystal('Provisión del mercado',3.3,-.5,'#ddf699'),terrainCrystal('Provisión de la torre',0,-9.2,'#93e3ed'));
   return o;
 }},
 gemtrail:{name:'Expedición minera',theme:'station',lighting:'cryo',
  starter:{description:'Explorá tres vetas luminosas entre los soportes y dejá abierta la galería de salida.',guide:'Guía de la mina',style:'minero',x:-2.5,z:8.6,hint:'Seguí las lámparas: la gema ámbar está a la derecha, la verde a la izquierda y la violeta al fondo. No hace falta romper los bloques.'},
  generate(){
   const o=[];
   for(const x of [-1,1])for(const z of [8.2,3.9,-.5,-4.9,-9.3]){
    o.push(terrainPiece('crate','Roca de la galería',x*8.6,z,2.45,2.3+(z<0?.65:0),x<0?'#5e6489':'#697683'));
   }
   for(const [i,z] of [7,1,-5].entries()){
    const x=i%2===0?2.5:-2.5;
    o.push(terrainPiece('arch','Soporte de la veta',x,z,3.4,3.25,'#956848'));
    o.push(terrainPiece('road','Tramo de la galería',x,z,2.2,.5,'#434b70'));
    o.push(terrainPiece('lamp','Lámpara de exploración',-x*1.9,z,.62,2.2,'#f5cb85'));
   }
   o.push(terrainCrystal('Gema ámbar',3,5.7,'#ffe28a'),terrainCrystal('Gema verde',-3,-1.3,'#88efbf'),terrainCrystal('Gema violeta',2.4,-8.7,'#c69cff'));
   return o;
 }},
 jumpyard:{name:'Circuito de saltos',theme:'island',lighting:'sunset',
  starter:{description:'Probá un circuito de bloques bajos: saltá o elegí un desvío y recolectá tres marcas.',guide:'Guía del circuito',style:'velocista',x:2.9,z:9,hint:'Usá Espacio para saltar los bloques bajos o esquivalos por el costado. Seguí las marcas de color para juntar los tres cristales.'},
  generate(){
   const o=[],colors=['#ed7f88','#f4c260','#50d5b2','#a287fd'];
   for(const [i,z] of [6.3,2.6,-3.3,-8.1].entries()){
    const side=i%2===0?1:-1;
    for(const x of [0,1.65,3.3])o.push(terrainPiece('crate','Valla baja de color',x*side,z,1.22,.68+(i%2)*.18,colors[i]));
    o.push(terrainPiece('road','Pista de práctica',-side*3,z,1.85,.5,colors[i]));
    o.push(terrainPiece('beacon','Marca de recorrido',-side*7,z,.65,1.5,colors[i]));
    if(i<3)o.push(terrainCrystal('Marca brillante',-side*3.9,z-1,'#fff1ad'));
   }
   o.push(terrainPiece('arch','Arco del circuito',0,-9.7,3.4,2.8,'#f2cf74'));
   return o;
 }},
 neighbors:{name:'Misión de la aldea',theme:'forest',lighting:'cryo',
  starter:{description:'Ayudá a la encargada del huerto: buscá tres cristales-semilla y conectá los senderos.',guide:'Encargada del huerto',style:'ribera-civil',guideStyle:'ribera-recolectora',x:2.6,z:8.3,hint:'Las tres semillas brillan cerca del huerto, el mirador y el bosque. Cuando vuelvas a editar, construí un sendero que las conecte.',untimed:true},
  generate(){
   const o=[];
   for(const [x,z,c] of [[-7.3,6.6,'#e3a775'],[7,5,'#b2bf85'],[-7.9,-4.3,'#ccb78a']]){
    o.push(terrainPiece('house','Casa del sendero',x,z,2.32,2.8,c));
    o.push(terrainPiece('lamp','Farol de la casa',x*.78,z-1.4,.64,2,'#f0b27f'));
   }
   for(const z of [4.3,1,-2.3])for(const x of [-7.9,-9.5]){
    o.push(terrainPiece('crate','Surco del huerto',x,z,1.12,.5,'#a49761'));
   }
   for(const [x,z] of [[-2,7],[1,2],[3,-3],[0,-8]])o.push(terrainPiece('road','Sendero de la aldea',x,z,2.6,.5,'#9f8354'));
   for(const [x,z] of [[-5,-8.4],[6.7,-2],[6.4,-8.2]])o.push(terrainPiece('tree','Árbol del mirador',x,z,1.5,3.2,'#75ae63'));
   o.push(terrainPiece('arch','Mirador de la aldea',0,-8.7,3.2,3,'#ad8367'));
   o.push(terrainCrystal('Semilla del huerto',-5.4,2.7,'#f6dd79'),terrainCrystal('Semilla del sendero',3.9,-3.4,'#93f6c2'),terrainCrystal('Semilla del bosque',0,-9.7,'#daa5ff'));
   return o;
 }}
};
const resources=[
 {name:'Laboratorio de mallas',url:'/club-krueka-lab-modelado.html',detail:'Creá una forma a partir de una cara y practicá la extrusión.'},
 {name:'Laboratorio de vínculos',url:'/club-krueka-lab-vinculos-3d.html',detail:'Probá cómo se mueve un objeto cuando sigue a otro.'},
 {name:'Laboratorio de terreno',url:'/club-krueka-lab-terreno-3d.html',detail:'Levantá colinas y trazá caminos en una escena de práctica.'}
];
function makeObject(spec,i){
 return {id:'kit-'+i+'-'+spec.type,type:spec.type,label:spec.label||spec.type,x:spec.x,z:spec.z,size:spec.size||1,height:spec.height||1.5,color:spec.color||'#67e8f9',...(spec.cityStyle?{cityStyle:spec.cityStyle}:{}),...(spec.houseProfile?{houseProfile:spec.houseProfile}:{}),...(spec.transform?{transform:spec.transform}:{})};
}
function template(id){const p=presets[id];if(!p)return null;return {theme:p.theme,lighting:p.lighting,objects:p.generate().slice(0,MAX).map(makeObject)};}
const zoneOf=o=>o.zone||0;
const zonesOf=cfg=>Studio3D.layout(cfg).zones;
const atZone=(cfg,zone)=>cfg.objects.filter(o=>zoneOf(o)===zone);
const activeZone=(studio,cfg)=>Math.max(0,Math.min(zonesOf(cfg).length-1,studio.expansionZone||0));
function appendZone(raw,id,source=0,direction){
 const cfg=Studio3D.normalise(raw),map=Studio3D.layout(cfg),zones=map.zones,index=zones.length;
 if(!Number.isInteger(source)||!zones[source])throw Error('Seleccioná una zona válida.');
 const edge=direction==null?map.directions.find(([key])=>!map.exits[source].some(e=>e.id===key)):map.directions.find(([key])=>key===direction);
 if(!edge)throw Error('Elegí hacia dónde querés ampliar el mapa.');
 const [key,dx,dz]=edge;
 if(map.exits[source].some(e=>e.id===key))throw Error('Ya hay una zona de ese lado. Elegí otra dirección.');
 const col=zones[source].col+dx,row=zones[source].row+dz;
 let theme,name,sourceObjects;
 if(id==='copy'){({theme,name}=zones[source]);name=(name.slice(0,25)+' copia').slice(0,32);sourceObjects=atZone(cfg,source);}
 else if(id==='empty'){theme=zones[source].theme;name='Zona libre';sourceObjects=[];}
 else if(Object.hasOwn(presets,id)){const p=template(id);theme=p.theme;name=presets[id].name;sourceObjects=p.objects;}
 else throw Error('Elegí un ambiente válido.');
 const used=new Set(cfg.objects.map(o=>o.id));
 const added=sourceObjects.map((o,i)=>{let id='zona-'+(index+1)+'-objeto-'+(i+1),n=0;while(used.has(id))id='zona-'+(index+1)+'-objeto-'+(i+1)+'-'+(++n);used.add(id);return {...o,id,zone:index};});
 return Studio3D.normalise({...cfg,zones:[...cfg.zones,{name,theme,col,row}],objects:[...cfg.objects,...added]});
}
function validate(raw){
 const cfg=Studio3D.normalise(raw),map=Studio3D.layout(cfg),objs=cfg.objects;
 const positions=new Map(objs.map(o=>[o.id,map.point(o)]));
 const obstacles=objs.filter(o=>!o.voxelModel||o.voxelModel.solid).filter(o=>['crate','pillar','tree','house','car','wall','rock','lamp','mountain','airplane'].includes(o.type)||o.type.startsWith('village-')&&!['village-field','village-square'].includes(o.type))
  .map(o=>Studio3D.pieceBounds(o,positions.get(o.id))).filter(o=>o.top>.1&&o.bottom<1.35);
 const blocks=(x,z)=>obstacles.some(o=>Math.abs(x-o.x)<o.hx+.3&&Math.abs(z-o.z)<o.hz+.3);
 if(map.zones.length>16){
  // Los mapas grandes se revisan por partes para no congelar las PC del aula.
  const warnings=['Mapa grande: probá las conexiones jugando. La ruta completa no se verifica automáticamente.'];
  const blockedStart=blocks(0,11);
  if(blockedStart)warnings.push('Un obstáculo cubre el punto de salida del personaje.');
  return {ok:!blockedStart,warnings,objects:objs.length,crystals:objs.filter(o=>o.type==='crystal').length,route:null};
 }
 const seen=new Set(['0,11']),queue=[[0,11]];
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,nz=z+dz,key=nx+','+nz;
   if(!map.walkable(nx,nz)||seen.has(key)||blocks(nx,nz))continue;
   seen.add(key);queue.push([nx,nz]);
  }
 }
 const crystals=objs.filter(o=>o.type==='crystal');
 const unreachable=crystals.filter(o=>{const p=positions.get(o.id);return !queue.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<o.size*.6+.4);});
 const finish=queue.some(([x,z])=>map.atGate(x,z));
 const warnings=[];
 if(blocks(0,11))warnings.push('Un obstáculo cubre el punto de salida del personaje.');
 if(!finish)warnings.push('La salida del portal está bloqueada según la cuadrícula de prueba.');
 if(!crystals.length)warnings.push('No hay cristales: el portal se abrirá sin recolectar objetos.');
 const portalRules=Studio3D.cleanRules?.(cfg.rules3d).filter(r=>r.then==='portal')||[];
 const required=portalRules.length?Math.max(0,...portalRules.filter(r=>r.when==='crystals').map(r=>r.count)):crystals.length;
 if(crystals.length-unreachable.length<required)warnings.push('Faltan cristales alcanzables para abrir el portal; revisá las barreras o la cantidad.');
 const links=portalRules.filter(r=>r.when==='near').map(r=>objs.find(o=>o.id===r.object));
 if(links.some(o=>!o))warnings.push('Una regla del portal apunta a una pieza que ya no existe. Elegí otra en Reglas visuales.');
 if(links.some(o=>{if(!o)return false;const bounds=Studio3D.pieceBounds(o,positions.get(o.id));return !queue.some(([x,z])=>Studio3D.approachReached({x,y:0,z},bounds));}))warnings.push('Hay una pieza del portal que no parece alcanzable a pie. Probá el recorrido y revisá su altura o las barreras.');
 const guides=portalRules.filter(r=>r.when==='talk').map(r=>objs.find(o=>o.id===r.character&&o.type==='character'));
 if(guides.some(g=>!g||!queue.some(([x,z])=>{const p=positions.get(g.id);return Math.hypot(x-p.x,z-p.z)<2.5;})))warnings.push('Faltan personajes alcanzables para abrir el portal; revisá las reglas y el recorrido.');
 if(zonesOf(cfg).some((_,i)=>atZone(cfg,i).length>36))warnings.push('Las zonas cargadas pueden ir más lentas en PC antiguas: usá Calidad liviana.');
 return {ok:!warnings.some(w=>/bloquead|alcanzables|punto de salida|pieza que ya no existe/.test(w)),warnings,objects:objs.length,crystals:crystals.length,route:finish};
}
function read(cfg,studio){return window.Studio3D.normalise(window.StudioKits.read(studio.files)||cfg);}
function set(studio,next,selectedId,game){if(studio.busy||!studio.cloudReady)throw Error('Esperá a que termine el guardado o ingresá con tu código.');
 const safe=window.Studio3D.normalise(next);
 let files;
 try{files=studio.validFiles({...studio.files,...(game?{'game.js':game}:{}),'game-config.js':StudioKits.configFile(safe)});}
 catch(e){if(/límite|grande/.test(e.message))throw Error('Tu mundo alcanzó el tamaño de guardado de Krueka. No se aplicó el cambio. Descargá una copia o continuá en otro proyecto.');throw e;}
 const visible=atZone(safe,activeZone(studio,safe));
 studio.checkpoint();studio.files=files;studio.selectedSceneObject=selectedId===false?null:selectedId||visible.find(o=>o.id===studio.selectedSceneObject)?.id||visible[0]?.id||null;
 studio.changed();studio.refreshAll();studio.lock(false);return safe;
}
function download(data,name){
 const blob=new Blob([JSON.stringify(data,null,data.scene?.zones?.length>16?0:2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function exportObj(raw){
 const scene=window.Studio3D.normalise(raw),out=['# Krueka · geometria 3D low-poly · exportacion OBJ (sin animaciones ni texturas)','o Escenario_Krueka'];let index=1,pivot=null;
 const vertex=p=>{const v=pivot?Studio3D.piecePoint(p,pivot.x,pivot.z,pivot.matrix):p;out.push('v '+v.map(n=>Number(n.toFixed(4))).join(' '));};
 const box=(name,x,y,z,w,h,d)=>{
  out.push('o '+name.replace(/[^a-zA-Z0-9_-]/g,'_'));const v=[
   [x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],
   [x-w/2,y+h,z-d/2],[x+w/2,y+h,z-d/2],[x+w/2,y+h,z+d/2],[x-w/2,y+h,z+d/2]];
  for(const p of v)vertex(p);
  for(const f of [[1,2,3,4],[5,8,7,6],[1,5,6,2],[2,6,7,3],[3,7,8,4],[4,8,5,1]])out.push('f '+f.map(i=>i+index-1).join(' '));
  index+=8;
 };
 const pyramid=(name,x,y,z,s,h)=>{
  out.push('o '+name.replace(/[^a-zA-Z0-9_-]/g,'_'));
  for(const p of [[x-s,y,z-s],[x+s,y,z-s],[x+s,y,z+s],[x-s,y,z+s],[x,y+h,z]])vertex(p);
  for(const f of [[1,2,3,4],[1,5,2],[2,5,3],[3,5,4],[4,5,1]])out.push('f '+f.map(i=>i+index-1).join(' '));
  index+=5;
 };
 const layout=Studio3D.layout(scene);
 layout.zones.forEach((zone,index)=>box(index?'suelo_zona_'+(index+1):'suelo',zone.x,-.65,zone.z,layout.width,.6,layout.depth));
 for(const o of scene.objects){
  const n=o.id,{x,z}=layout.point(o),s=o.size,h=o.height;
  pivot=o.transform?{x,z,matrix:Studio3D.pieceMatrix(o.transform)}:null;
  if(coastalBuildings.some(b=>b.id===o.houseProfile)){
   let part=0;
   Studio3D.coastalModelGeometry(o,{x,z},(x,y,z,w,h,d)=>box(n+'_'+(++part),x,y,z,w,h,d),
    (vertices,faces)=>{out.push('o '+n.replace(/[^a-zA-Z0-9_-]/g,'_')+'_'+(++part));vertices.forEach(vertex);faces.forEach(f=>out.push('f '+f.map(i=>i+index).join(' ')));index+=vertices.length;});
  }
  else if(o.type==='crystal'){box(n+'_base',x,0,z,s,.15,s);pyramid(n+'_gema',x,.4,z,s*.35,s*.95);}
  else if(o.type==='tree'){box(n+'_tronco',x,0,z,s*.24,h*.45,s*.24);pyramid(n+'_copa',x,h*.2,z,s*.65,h*.9);}
  else if(o.type.startsWith('village-')){
   let part=0;
   const writeMesh=(vertices,faces)=>{
    out.push('o '+n+'_pieza_'+(++part));
    for(const p of vertices)vertex(p);
    for(const face of faces)out.push('f '+face.map(i=>i+index).join(' '));
    index+=vertices.length;
   };
   // As with other OBJ pieces, export geometry only, not materials.
   Studio3D.villageMesh(o,{x,z},(a,b,c,w,j,d,_color,rotation=0)=>{
    const co=Math.cos(rotation),si=Math.sin(rotation);
    const verts=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]
     .map(([u,v,t])=>[a+(u*w*co+t*d*si)/2,b+v*j,c+(-u*w*si+t*d*co)/2]);
    writeMesh(verts,[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]);
   },writeMesh);
  }
  else if(o.type==='house'){box(n+'_pared',x,0,z,s,h*.75,s);pyramid(n+'_techo',x,h*.75,z,s*.72,h*.32);}
  else if(o.type==='car'){box(n+'_chasis',x,.2,z,s*.95,h*.3,s*1.6);box(n+'_cabina',x,h*.3+.18,z,s*.7,h*.35,s*.85);}
  else if(o.type==='mountain'){pyramid(n,x,0,z,s*.73,h);}
  else if(o.type==='airplane'){box(n+'_fuselaje',x,.27,z,s*.24,h*.42,s*1.27);box(n+'_alas',x,.39,z,s*1.52,.12,s*.32);}
  else if(o.type==='character'){box(n+'_cuerpo',x,h*.25,z,s*.68,h*.36,s*.45);box(n+'_cabeza',x,h*.61,z,s*.65,h*.29,s*.55);for(const dir of [-1,1]){box(n+'_pierna_'+dir,x+dir*s*.2,0,z,s*.23,h*.26,s*.29);box(n+'_brazo_'+dir,x+dir*s*.45,h*.27,z,s*.18,h*.28,s*.22);}}
  else if(o.type==='shield'){box(n,x,.24,z,s*.7,h,.17);}
  else if(o.type==='staff'){box(n,x,.1,z,s*.12,h,s*.12);}
  else if(o.type==='road')box(n,x,-.03,z,s,.06,s*1.8);
  else if(o.type==='wall')box(n,x,0,z,s,h,s*.24);
  else if(o.type==='rock')pyramid(n,x,0,z,s*.56,h);
  else if(o.type==='lamp'){box(n+'_poste',x,0,z,s*.15,h,s*.15);box(n+'_luz',x,h-.2,z,s*.6,.15,s*.5);}
  else if(o.type==='arch'){box(n+'_izquierda',x-s*.42,0,z,s*.2,h,s*.35);box(n+'_derecha',x+s*.42,0,z,s*.2,h,s*.35);box(n+'_alto',x,h-.22,z,s,.22,s*.4);}
  else box(n,x,0,z,s,h,s);
 }
 return out.join('\n')+'\n';
}
async function characterEngine(studio,city=false,voxel=false,architecture=false){
 const candidate=studio.files['game.js'],latest=Studio3D.create(false,city,voxel,architecture)['game.js'];
 if(candidate===latest||Studio3D.canUpgradePieceEngine(candidate))return latest;
 if(typeof candidate!=='string'||!globalThis.crypto?.subtle)throw Error('Este juego usa un motor distinto. Creá un Mundo 3D nuevo para usar esta herramienta sin cambiar tu código.');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(candidate));
 const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
 if(!LEGACY_ENGINE_SHA.has(hex))throw Error('Este juego usa un motor distinto. Creá un Mundo 3D nuevo para usar esta herramienta sin cambiar tu código.');
 return latest;
}
async function commitScene(studio,next,selectedId,upgrade=false){
 const previous=studio.files,code=previous['game.js'],level=previous['game-config.js'],project=studio.projectId,owner=studio.sid?.();
 const city=next.cityPlan===true||next.objects.some(o=>o.cityStyle);
 const voxel=next.objects.some(o=>o.voxelModel);
 const architecture=next.coastalPreview||next.objects.some(o=>Studio3D.houseProfile(o.houseProfile));
 const game=upgrade||city||voxel||architecture||next.zones?.length||next.objects.some(o=>o.transform||o.type==='character'||o.type.startsWith('village-')||o.appearance)?await characterEngine(studio,city,voxel,architecture):null;
 if(studio.files!==previous||studio.files['game.js']!==code||studio.files['game-config.js']!==level||studio.projectId!==project||studio.sid?.()!==owner)throw Error('Cambió el proyecto. Repetí la acción en el mundo que estás editando.');
 return set(studio,next,selectedId,game);
}
async function importScene(studio,file){
 if(!file||file.size>SCENE_EXPORT_BYTES)throw Error('Elegí un archivo JSON de hasta 480 KB.');
 const incoming=JSON.parse(await file.text());
 if(!incoming||incoming.format!=='krueka-scene' || incoming.version!==1 || !incoming.scene || !Array.isArray(incoming.scene.objects))throw Error('Este no es un archivo de escena de Krueka.');
 const importedZones=Array.isArray(incoming.scene.zones)?incoming.scene.zones:[];
 const counts=Array(importedZones.length+1).fill(0);
 for(const o of incoming.scene.objects){
  const index=o?.zone??0;
  if(!Number.isInteger(index)||index<0||index>importedZones.length)throw Error('Hay una pieza asignada a una zona inexistente.');
  if(++counts[index]>MAX)throw Error('Una zona supera el máximo de objetos.');
 }
 const next=window.Studio3D.normalise(incoming.scene);
 if(importedZones.some((zone,i)=>zone&&(Object.hasOwn(zone,'col')||Object.hasOwn(zone,'row'))&&(zone.col!==next.zones[i].col||zone.row!==next.zones[i].row)))
  throw Error('El plano tiene zonas superpuestas, desconectadas o coordenadas inválidas.');
 if(!confirm('Se reemplazará el escenario de ESTE proyecto. Podés volver con Deshacer. ¿Importar?'))return false;
 await commitScene(studio,next);return true;
}
const MINE='mis-plantillas-3d.json';
const categories=[
 ['ambiente','Ambientes'],['personaje','Personajes'],['movimiento','Movimientos'],['material','Materiales'],['aldea','Construcción de aldeas'],
 ['urbano','Construcción urbana'],['vehiculo','Vehículos'],['prop','Accesorios de fantasía'],['reto','Retos']
];
const villageTypes=[...villageParts,...atlasParts].map(p=>p[0]);
const newTypes=['mountain','airplane','shield','staff',...villageTypes];
const types=['crystal','tree','house','car','road','wall','rock','lamp','arch','crate','pillar','beacon',...newTypes];
const avatars=Studio3D.avatarProfiles();
const enumOptions={theme:['station','forest','island'],lighting:['cryo','alert','sunset','daylight'],avatarStyle:Object.keys(avatars),camera:['follow','orbit']};
const optionsByGroup={ambiente:['theme','lighting'],personaje:['avatarColor','avatarStyle'],movimiento:['speed','jumpEnabled','camera'],material:[],aldea:[],urbano:[],vehiculo:[],prop:[],reto:['seconds']};
const labels={theme:'Ambiente del suelo',lighting:'Iluminación',avatarStyle:'Modelo del personaje',avatarColor:'Color del personaje',camera:'Cámara',speed:'Velocidad',jumpEnabled:'Puede saltar',seconds:'Tiempo en segundos'};
const item=(type,label,x,z,size,height,color)=>({type,label,x,z,size,height,color});
const starterCatalog=Object.freeze(Object.entries(presets).filter(([,p])=>p.starter).map(([id,p])=>Object.freeze({id,title:p.name,description:p.starter.description})));
function starterWorld(id){
 if(!Object.hasOwn(presets,id)||!presets[id].starter)return null;
 const {name,starter}=presets[id],terrain=template(id),files=Studio3D.create(false,starter.cityPlan===true,false,terrain.objects.some(o=>o.houseProfile));
 if(starter.cityPlan){
  const cfg=Studio3D.normalise({...terrain,title:name,cityPlan:true,coastalPreview:id==='costa',camera:'orbit',quality:'high',untimed:true,jumpEnabled:false});
  files['game-config.js']=StudioKits.configFile(cfg);files['tipo-club.txt']='juegos';files[MINE]='[]';
  files['LEEME.md']=id==='costa'?'# Costa del Futuro\n\n1. Elegí un edificio y cambiá su color desde el panel derecho. Girá la cámara para comparar su silueta.\n2. Mové o agregá un edificio sin tapar ninguna calle. Usá Mis plantillas → Construcción urbana.\n3. Tocá Jugar, seguí un auto por el cruce y guardá tu versión.\n':'# Ciudad Mirador\n\n1. Elegí una pieza. Para una manzana, cambiá Uso urbano, color o altura.\n2. Para construir una calle, agregá un Camino y ubicá X/Z en múltiplos de 3 a tres pasos de otra calle.\n3. Tocá Jugar. Cada auto usa solo calles unidas. Cambiá un cruce y mirá qué pasa.\n4. Guardá tu proyecto.\n';
  return files;
 }
 const model=avatars[starter.style],guideStyle=starter.guideStyle||starter.style;
 const guide={id:'guia-del-reto',...item('character',starter.guide,starter.x,starter.z,.94,1.95,avatars[guideStyle].color),avatarStyle:guideStyle};
 const crystals=terrain.objects.filter(o=>o.type==='crystal').length;
 const level=Studio3D.normalise({...terrain,title:name,avatarStyle:starter.style,avatarColor:model.color,untimed:starter.untimed===true,landscape3d:starter.landscape3d,seconds:120,objects:[...terrain.objects,guide],
  rules3d:[{id:'pista-del-reto',when:'talk',character:guide.id,then:'message',text:starter.hint},{id:'meta-del-reto',when:'crystals',count:crystals,then:'portal'}]});
 files['game-config.js']=StudioKits.configFile(level);
 files['tipo-club.txt']='juegos';
 files[MINE]='[]';
 files['LEEME.md']=['# '+name,'',starter.description,'','Pista de la guía: '+starter.hint,'','En el editor, probá mover o agregar una pieza sin cortar el recorrido entre el inicio y el portal. Jugá, guardá y contá qué cambiaste.',''].join('\n');
 return files;
}
const piece=(category,name,settings={},objects=[])=>({version:1,category,name,settings,objects});
function library(){
 const aliases={city:'Barrio con avenida',forest:'Bosque con sendero',track:'Circuito de práctica'};
 const components=Object.entries(presets).filter(([,p])=>!p.starter?.cityPlan).map(([id,preset])=>{
  const {theme,lighting,objects}=template(id);
  // Library pieces decorate the current zone without adding new objectives.
  return piece('ambiente',aliases[id]||preset.name,{theme,lighting},objects.filter(o=>!['crystal','drone'].includes(o.type)).map(({id,...o})=>o));
 });
 return [...components,
  ...[...villageParts,...atlasParts].map(p=>piece('aldea',p[1],{},[item(...p)])),
  ...coastalBuildings.map(b=>piece('urbano',b.name,{},[coastPiece(b,-6,-2)])),
  piece('urbano','Casa moderna · Los Lapachos',{},[item('house','Casa moderna · Los Lapachos',-5,-3,3.3,2.8,'#d9bc9b')]),
  piece('urbano','Edificio moderno · La Esquina',{},[item('house','Edificio moderno',5,-4,3.1,4.65,'#afc4c9')]),
  piece('urbano','Luminaria urbana',{},[item('lamp','Luminaria urbana',-4,2,.67,2.1,'#f3dfb5')]),

  piece('ambiente','Montañas nevadas',{theme:'island',lighting:'cryo'},[item('mountain','Pico norte',-8,-8,3.5,5,'#717d9e'),item('mountain','Pico este',8,-8,3.4,4.5,'#8896b5'),item('rock','Roca del sendero',-5,-2,1.1,1.1,'#9aa3ad')]),
  piece('ambiente','Orilla al atardecer',{theme:'island',lighting:'sunset'},[item('road','Pasarela',0,-2,3,.5,'#b98d64'),item('tree','Árbol de la orilla',-6,-4,1.5,3,'#39796a'),item('lamp','Luz del muelle',6,-4,.7,2.6,'#ffda77')]),
  ...Object.entries(avatars).map(([avatarStyle,p])=>piece('personaje',p.name,{avatarStyle,avatarColor:p.color})),
  piece('movimiento','Caminar despacio',{speed:3,jumpEnabled:false,camera:'follow'}),
  piece('movimiento','Correr y saltar',{speed:7,jumpEnabled:true,camera:'follow'}),
  piece('movimiento','Explorar con cámara fija',{speed:5,jumpEnabled:true,camera:'orbit'}),
  piece('material','Bloque de madera',{},[item('crate','Madera',-4,3,1.6,1.2,'#9b6545')]),
  piece('material','Muro de piedra',{},[item('wall','Piedra',5,3,2.4,1.4,'#99a4b3')]),
  piece('material','Columna de metal',{},[item('pillar','Metal',5,-3,1.4,2.9,'#72899f')]),
  piece('material','Kit urbano · calles y plaza',{},[
   item('road','Paseo pavimentado',0,2,3,.5,'#596780'),item('road','Vereda de la plaza',0,-3,2.7,.5,'#a49283'),
   item('crate','Banco de madera',-4,2.1,1.2,.62,'#a37552'),item('crate','Cantero cuadrado',4,2.1,1.55,.6,'#788956'),
   item('pillar','Columna de la plaza',-4,-3,1.1,1.85,'#b7c4cc'),item('pillar','Columna de la plaza',4,-3,1.1,1.85,'#b7c4cc')
  ]),
  piece('material','Kit medieval · muros y torres',{},[
   item('wall','Muro de piedra',-7.4,-1.9,3,1.75,'#95999d'),item('wall','Muro de piedra',7.4,-1.9,3,1.75,'#95999d'),
   item('pillar','Torre lateral',-7.4,-5,1.9,3.5,'#82929e'),item('pillar','Torre lateral',7.4,-5,1.9,3.5,'#82929e'),
   item('crate','Cajón de suministros',-4.1,3,1.35,.82,'#aa8159'),item('road','Camino del puesto',0,-4.2,3,.5,'#b39b77')
  ]),
  piece('material','Kit aventura · bloques bajos',{},[
   item('crate','Bloque coral',-2.5,4.6,1.24,.68,'#f57285'),item('crate','Bloque amarillo',2.5,2,1.24,.81,'#f0c36c'),
   item('crate','Bloque verde',-2.5,-.6,1.24,.73,'#61cfaf'),item('crate','Bloque lila',2.5,-3.2,1.24,.85,'#ac8ce8'),
   item('road','Carril de ensayo',0,-1.6,2,.5,'#7e8da7')
  ]),
  piece('vehiculo','Auto de paseo',{},[item('car','Auto',4,2,1.7,1.5,'#eb775f')]),
  piece('vehiculo','Avión de exhibición',{},[item('airplane','Avión',-5,-5,2.8,1.5,'#84b3e4')]),
  piece('vehiculo','Avioneta roja',{},[item('airplane','Avioneta',5,-5,2.1,1.5,'#eb6f83')]),
  piece('prop','Escudo de fantasía',{},[item('shield','Escudo',-3,-1,1.35,1.45,'#3e9f99')]),
  piece('prop','Vara de luz',{},[item('staff','Vara de luz',3,-2,1.1,1.85,'#9d7af0')]),
  piece('reto','Tres cristales para la misión',{seconds:120},[item('crystal','Cristal oeste',-4,4,1,1.1,'#64e1ee'),item('crystal','Cristal este',4,0,1,1.1,'#ffcd61'),item('crystal','Cristal del fondo',0,-8,1,1.1,'#ad9cff')])
 ];
}
function bounded(v,min,max){return typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;}
function pickSetting(key,v){
 if(Object.hasOwn(enumOptions,key))return enumOptions[key].includes(v);
 return key==='avatarColor'?/^#[0-9a-f]{6}$/i.test(String(v)):key==='speed'?bounded(v,2,9):
  key==='jumpEnabled'?typeof v==='boolean':key==='seconds'?Number.isInteger(v)&&bounded(v,30,300):false;
}
function syntaxError(error,raw){
 const reason=String(error?.message||'');
 const explicit=reason.match(/line (\d+) column (\d+)/i);
 const pos=reason.match(/position (\d+)/i);
 if(explicit)return 'Sintaxis · línea '+explicit[1]+', columna '+explicit[2]+': revisá las comillas, comas o llaves.';
 if(pos){const lines=raw.slice(0,Number(pos[1])).split('\n');return 'Sintaxis · línea '+lines.length+', columna '+(lines.at(-1).length+1)+': revisá las comillas, comas o llaves.';}
 const lines=raw.split('\n');return 'Sintaxis JSON: revisá comillas y comas; si falta una llave de cierre, mirá la línea '+lines.length+'.';
}
function parsePiece(raw){
 let p;const bad=m=>{throw Error('Coherencia · '+m);};
 if(typeof raw!=='string'||raw.length>16000)bad('Pegá una plantilla de hasta 16.000 caracteres.');
 try{p=JSON.parse(raw);}catch(e){throw Error(syntaxError(e,raw));}
 if(!p||p.version!==1||!Object.hasOwn(optionsByGroup,p.category)||typeof p.name!=='string'||!p.name.trim()||p.name.length>48||
  Object.keys(p).some(k=>!['version','category','name','settings','objects'].includes(k)))bad('La plantilla necesita versión 1, categoría, nombre, ajustes y objetos.');
 if(!p.settings||typeof p.settings!=='object'||Array.isArray(p.settings)||!Array.isArray(p.objects)||p.objects.length>30)bad('Revisá los ajustes y la lista de objetos (máximo 30).');
 const allowed=optionsByGroup[p.category];
 for(const [k,v] of Object.entries(p.settings))if(!allowed.includes(k)||!pickSetting(k,v))bad('En ajustes, «'+(labels[k]||k)+'» no admite ese valor o no corresponde a la categoría.');
 const validTypes={ambiente:types,personaje:[],movimiento:[],material:['crate','wall','pillar','road','rock'],aldea:villageTypes,urbano:['house','lamp'],vehiculo:['car','airplane'],prop:['shield','staff','beacon'],reto:['crystal']};
 const objects=p.objects.map((o,i)=>{
  const where='Objeto '+(i+1)+': ';
  if(!o||typeof o!=='object'||Object.keys(o).some(k=>!['type','label','x','z','size','height','color','houseProfile'].includes(k))||!validTypes[p.category].includes(o.type))bad(where+'el molde no existe en esta categoría.');
  if(typeof o.label!=='string'||!o.label.trim()||o.label.length>32)bad(where+'poné un nombre de hasta 32 caracteres.');
  if(!bounded(o.x,-10,10)||!bounded(o.z,-12,12))bad(where+'X debe ir de -10 a 10 y Z de -12 a 12.');
  if(!bounded(o.size,.4,4)||!bounded(o.height,.5,5))bad(where+'tamaño de 0.4 a 4 y altura de 0.5 a 5.');
  if(typeof o.color!=='string'||!/^#[0-9a-f]{6}$/i.test(o.color))bad(where+'el color debe tener formato #RRGGBB, por ejemplo #389A76.');
  if(Object.hasOwn(o,'houseProfile')&&(o.type!=='house'||!Studio3D.houseProfile(o.houseProfile)))bad(where+'elegí un modelo de edificio válido.');
  return {type:o.type,label:o.label,x:o.x,z:o.z,size:o.size,height:o.height,color:o.color,...(o.houseProfile?{houseProfile:o.houseProfile}:{})};
 });
 if(!objects.length&&!Object.keys(p.settings).length)bad('La plantilla no contiene ningún cambio.');
 return piece(p.category,p.name.trim(),p.settings,objects);
}
function freeCharacterSpot(objects){
 for(const z of [4,2,6,0,-2,8,-4,-6,-8,-10,10])for(const x of [3,-3,0,6,-6,9,-9])
  if(!objects.some(o=>Math.hypot(o.x-x,o.z-z)<Math.max(1.4,o.size*.7)))return {x,z};
 throw Error('No se encontró un lugar libre. Mové algún objeto para sumar otro personaje.');
}
function mergePiece(raw,p,protagonist=false,zone=0){
 const cfg=Studio3D.normalise(raw),objects=[...cfg.objects],local=atZone(cfg,zone);
 if(!zonesOf(cfg)[zone])throw Error('Seleccioná una zona existente.');
 const adding=p.category==='personaje'&&!protagonist;
 const pieces=adding?[{type:'character',label:p.name.slice(0,32),...freeCharacterSpot(local),size:1,height:2,color:p.settings.avatarColor||cfg.avatarColor,avatarStyle:p.settings.avatarStyle||cfg.avatarStyle}]:p.objects;
 if(local.length+pieces.length>MAX)throw Error('No hay espacio. Cada zona admite hasta '+MAX+' objetos. No se agregó nada.');
 let seq=0;const used=new Set(objects.map(o=>o.id));
 pieces.forEach(o=>{
  if(local.some(old=>old.type===o.type&&old.x===o.x&&old.z===o.z))throw Error('Coherencia · «'+o.label+'» ya está en esas coordenadas. Cambiá X o Z antes de agregar otra copia.');
  let id;do{id='pieza-'+(++seq);}while(used.has(id));used.add(id);const entry={...o,id,zone};objects.push(entry);local.push(entry);
 });
 const next={...cfg,...(adding?{}:p.settings),objects};
 if(zone&&p.settings.theme){next.theme=cfg.theme;next.zones=cfg.zones.map((entry,i)=>i===zone-1?{...entry,theme:p.settings.theme}:entry);}
 return Studio3D.normalise(next);
}
function initialWorld(){
 const files=Studio3D.create();
 files['game-config.js']=StudioKits.configFile(Studio3D.normalise({title:'Mi mundo 3D',theme:'forest',lighting:'sunset',objects:[
  {...item('crystal','Cristal de prueba',0,1,1,1,'#65d8ee'),id:'cristal-prueba'}
 ]}));
 files['tipo-club.txt']='juegos';
 files[MINE]='[]';
 return files;
}
async function newWorld(studio){
 if(!studio.cloudReady||studio.busy)return;
 const before=studio.projectId;
 await studio.startProject(initialWorld(),'Mi mundo 3D');
 if(studio.projectId!==before)studio.showTab('create');
}
async function newCoastalModel(studio,id){
 const found=coastalBuildings.find(b=>b.id===id);
 if(!found||!studio.cloudReady||studio.busy)return;
 const before=studio.projectId,student=studio.sid(),files=Studio3D.create(false,false,false,true);
 // A separate editable world: makes the project's destination explicit to students.
 const model={...coastPiece(found,0,-3,true),id:'edificio-costa'};
 const cfg=Studio3D.normalise({title:found.name,theme:'island',lighting:'daylight',camera:'orbit',untimed:true,objects:[model,
  {...terrainCrystal('Cristal de práctica',0,1,'#65d8ee'),id:'cristal-prueba'}]});
 files['game-config.js']=StudioKits.configFile(cfg);files['tipo-club.txt']='juegos';files[MINE]='[]';
 files['LEEME.md']='# '+found.name+'\n\nElegí el edificio. Cambiá su color o altura en Propiedades, girá la vista y probá el mundo. Después guardá tu versión.\n';
 await studio.startProject(files,found.name);
 if(studio.projectId!==before&&studio.sid()===student&&studio.files['game-config.js']===files['game-config.js']){
  studio.showTab('create');focusPieceInspector(studio,model.id);
 }
}
function customParts(studio){
 try{const value=JSON.parse(studio.files[MINE]||'[]');return Array.isArray(value)?value.slice(0,12).map(x=>parsePiece(JSON.stringify(x))):[];}catch(_e){return [];}
}
let draftOwner='',draftCode='',draftOpen=false;
const sceneTypes={
 character:['Personaje','●','cast'],drone:['Dron','▲','cast'],
 crystal:['Cristal','◆','mission'],beacon:['Baliza','✦','mission'],
 tree:['Árbol','▲','terrain'],house:['Casa','⌂','terrain'],road:['Camino','═','terrain'],wall:['Muro','▬','terrain'],rock:['Roca','◆','terrain'],lamp:['Farola','✦','terrain'],mountain:['Montaña','▲','terrain'],arch:['Arco','∩','terrain'],
 ...Object.fromEntries([...villageParts,...atlasParts].map(([key,label])=>[key,[label,'⌂','terrain']])),
 crate:['Bloque','■','props'],pillar:['Columna','▏','props'],car:['Auto','▰','props'],airplane:['Avión','✈','props'],shield:['Escudo','◇','props'],staff:['Vara de luz','✦','props']
};
const groupNames={cast:'Personajes',terrain:'Escenario',props:'Piezas y vehículos',mission:'Retos y cristales'};
let panelOwner='',panelState={};
function avatarOptions(select){
 for(const [title,include] of [['Ribera · semirrealistas',p=>p.art],['Clásicos',p=>!p.art&&!p.block],['Estilo de bloques',p=>p.block]]){
  const group=document.createElement('optgroup');group.label=title;
  for(const [id,p] of Object.entries(avatars))if(include(p))group.append(new Option(p.short,id));
  select.append(group);
 }
}
const worldPosition=(x,z)=>[6+(x+10)*4.4,6+(z+12)*88/24];
function carDesignPanel(source){
 const design=Studio3D.cleanCarDesign(source.appearance),panel=document.createElement('fieldset');
 panel.className='k3d-transform-group';panel.dataset.carDesign='';panel.hidden=source.type!=='car';
 panel.innerHTML='<legend>Diseño del vehículo</legend><div class="ks-fields">'+[
  ['profile','Carrocería',{sport:'Deportivo',city:'Urbano',rally:'Rally'}],
  ['finish','Acabado de pintura',{matte:'Mate',satin:'Satinado',gloss:'Lacado'}],
  ['rims','Llantas',{silver:'Plata',graphite:'Grafito',bronze:'Bronce'}]
 ].map(([key,label,options])=>'<label>'+label+'<select data-car="'+key+'">'+Object.entries(options).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select></label>').join('')+
 '<label><input type="checkbox" data-car="lamps"> Faros encendidos</label></div><small>El color pinta la carrocería. El acabado cambia cómo refleja la luz.</small>';
 for(const input of panel.querySelectorAll('[data-car]')){
  const value=design[input.dataset.car];if(input.type==='checkbox')input.checked=value;else input.value=value;
 }
 return panel;
}
function readCarDesign(panel){
 if(panel.hidden)return undefined;
 return Studio3D.cleanCarDesign(Object.fromEntries([...panel.querySelectorAll('[data-car]')].map(input=>[input.dataset.car,input.type==='checkbox'?input.checked:input.value])));
}
function cityStylePanel(source,city){
 const panel=document.createElement('fieldset');panel.className='k3d-transform-group';
 panel.hidden=!(city&&source.type==='house');
 panel.innerHTML='<legend>Diseño de la manzana</legend><label>Uso urbano<select data-city-style><option value="">Casa del catálogo</option><option value="housing">Vivienda</option><option value="shops">Comercio</option><option value="tower">Torre de oficinas</option><option value="park">Parque con fuente</option></select></label>';
 panel.querySelector('select').value=Studio3D.cityStyle(source.cityStyle)??'';
 return panel;
}
function readCityStyle(panel){return panel.hidden?undefined:Studio3D.cityStyle(panel.querySelector('select').value);}
function houseProfilePanel(source){
 const panel=document.createElement('fieldset');panel.className='k3d-transform-group';
 panel.hidden=source.type!=='house'||!!source.cityStyle;
 panel.innerHTML='<legend>Acabado de la casa</legend><label>Modelo y materiales<select data-house-profile><option value="">Casa del catálogo</option><option value="cedar-gable">Casa de cedro, vidrio y piedra</option>'+coastalBuildings.map(b=>'<option value="'+b.id+'">'+b.name+'</option>').join('')+'</select></label><small>El color cambia el acabado principal. En modo compatible se conserva la forma, sin reflejos.</small>';
 panel.querySelector('select').value=Studio3D.houseProfile(source.houseProfile)??'';
 return panel;
}
function readHouseProfile(panel){return panel.hidden?undefined:Studio3D.houseProfile(panel.querySelector('select').value);}
function parseDesign3D(raw){
 if(!raw||typeof raw!=='object'||typeof raw.titulo!=='string'||raw.titulo.length>80||!Array.isArray(raw.bloques))
  throw Error('Elegí el JSON descargado en Taller de diseño 3D. No reemplaza tu escena.');
 if(!raw.bloques.length||raw.bloques.length>256)throw Error('El diseño debe tener entre 1 y 256 bloques.');
 const palette=Studio3D.voxelPalette(),cells=Array(256).fill('.');let maxHeight=-1,minHeight=4,minX=8,maxX=-1,minZ=8,maxZ=-1;
 for(const block of raw.bloques){
  const color=palette.indexOf(block?.color);
  if(!block||![block.x,block.y,block.z].every(n=>Number.isInteger(n)&&n>=0)||block.x>=8||block.y>=8||block.z>=4||color<0)throw Error('El diseño tiene un bloque fuera de la cuadrícula o un color no permitido.');
  const i=block.x+block.y*8+block.z*64;
  if(cells[i]!=='.')throw Error('El diseño tiene dos bloques en la misma posición.');
  cells[i]=String(color);
  minX=Math.min(minX,block.x);maxX=Math.max(maxX,block.x);minZ=Math.min(minZ,block.y);maxZ=Math.max(maxZ,block.y);minHeight=Math.min(minHeight,block.z);maxHeight=Math.max(maxHeight,block.z);
 }
 const size=Math.max(maxX-minX+1,maxZ-minZ+1)*.5,height=(maxHeight-minHeight+1)*.5;
 return {type:'crate',label:raw.titulo.trim().slice(0,32)||'Diseño importado',size,height,color:raw.bloques[0].color,voxelModel:{cells:cells.join(''),solid:false}};
}
function cubeLayout(cells){
 let loX=8,hiX=0,loZ=8,hiZ=0,loY=4,hiY=0;
 for(let i=0;i<cells.length;i++)if(cells[i]!=='.'){
  const x=i%8,z=(i>>3)%8,y=i>>6;
  loX=Math.min(x,loX);hiX=Math.max(x,hiX);loZ=Math.min(z,loZ);hiZ=Math.max(z,hiZ);loY=Math.min(y,loY);hiY=Math.max(y,hiY);
 }
 return [Math.max(1,hiX-loX+1,hiZ-loZ+1),Math.max(1,hiY-loY+1)];
}
function resizeCubeInputs({size,height},before,after){
 for(const [i,field] of [size,height].entries()){
  if(before[i]===after[i]||!field?.validity.valid||!Number.isFinite(field.valueAsNumber))continue;
  const next=field.valueAsNumber*after[i]/before[i];
  field.value=String(Number(Math.max(Number(field.min),Math.min(Number(field.max),next)).toFixed(3)));
 }
}
function stampCubeCells(brush,index,mirror=false){
 if(window.StudioDisenoModelos?.stampCells)return StudioDisenoModelos.stampCells(brush,index%8,index>>3,mirror);
 // The Mundo 3D editor does not require the optional design workshop bundle.
 const radius=brush==='disk'?2:brush==='cell'?0:1,cells=[];let clipped=false;
 for(let z=-radius;z<=radius;z++)for(let x=-radius;x<=radius;x++){
  if((brush==='bar'&&z!==0)||(brush==='disk'&&x*x+z*z>5))continue;
  const col=index%8+x,row=(index>>3)+z;
  if(col>=0&&col<8&&row>=0&&row<8){cells.push(col+row*8);if(mirror)cells.push(7-col+row*8);}else clipped=true;
 }
 return {cells:[...new Set(cells)],clipped};
}
function voxelControls(source,city=false,{opened=false,resize}={}){
 const panel=document.createElement('fieldset');panel.className='k3d-transform-group';
 if(!source.voxelModel){panel.hidden=true;return panel;}
 const legend=document.createElement('legend');legend.textContent='Diseño 3D importado';panel.append(legend);
 const colors=Studio3D.voxelPalette(),names=['Azul','Verde','Ocre','Coral','Violeta','Amarillo'];
 const cells=source.voxelModel.cells.split('');let total=cells.filter(c=>c!=='.').length;
 panel.dataset.voxelCells=source.voxelModel.cells;
 const detail=document.createElement('details');detail.open=opened;
 detail.innerHTML='<summary>Editar cubos</summary><p>Elegí una forma, un color y tocá una casilla para colocarlos. Cambiá de capa para apilar formas y dar volumen.</p><div class="k3d-command"><label>Capa (altura Y)<select aria-label="Capa de cubos"><option value="0">1 · Base</option><option value="1">2</option><option value="2">3</option><option value="3">4 · Arriba</option></select></label><label>Color del cubo<select aria-label="Color del cubo"></select></label><label>Herramienta<select aria-label="Herramienta de cubos"><option value="paint">Poner o pintar</option><option value="erase">Borrar forma</option></select></label><label>Forma<select aria-label="Forma de cubos"><option value="cell">Bloque · 1 cubo</option><option value="bar">Barra · 3 cubos</option><option value="square">Cuadrado · 3 × 3</option><option value="disk">Disco · base redonda</option></select></label><label>Material de la pieza<select data-voxel-finish><option value="matte">Mate</option><option value="wood">Madera</option><option value="stone">Piedra</option><option value="metal">Metal</option></select></label></div><div><label><input type="checkbox" data-voxel-mirror> Simetría izquierda/derecha (X)</label><button type="button" class="ks-btn" data-voxel-copy-up>Copiar capa arriba</button></div><div data-voxel-grid aria-label="Plano de cubos 8 por 8" role="group"></div><p role="status" data-voxel-count></p><small>Cuadrícula de bloques: al colocarla forma una sola pieza. Si diseñás un personaje, será una figura fija, no un protagonista animado.</small>';
 const [layer,color,tool,brush,finish]=detail.querySelectorAll('select'),grid=detail.querySelector('[data-voxel-grid]'),count=detail.querySelector('[data-voxel-count]');
 const mirror=detail.querySelector('[data-voxel-mirror]'),copyUp=detail.querySelector('[data-voxel-copy-up]');
 const faceDetails=document.createElement('details');
 faceDetails.innerHTML='<summary>Material por cara</summary><p>Elegí un acabado distinto para la parte de arriba, el frente (eje Z positivo) u otros lados. La base usa el material de la pieza.</p>';
 for(const [id,name] of [['top','arriba'],['front','del frente'],['side','de los otros lados']]){
  const label=document.createElement('label'),select=document.createElement('select');
  select.dataset.voxelFaceFinish=id;
  select.setAttribute('aria-label','Material '+name);
  select.add(new Option('Usar material de la pieza',''));
  for(const option of finish.options)select.add(new Option(option.textContent,option.value));
  select.value=source.voxelModel.faceFinishes?.[id]||'';
  label.append(document.createTextNode('Material '+name),select);faceDetails.append(label);
 }
 detail.append(faceDetails);
 grid.style.cssText='display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;max-width:20rem;margin:.55rem 0';
 colors.forEach((_,i)=>color.add(new Option(names[i],i)));
 finish.value=source.voxelModel.finish||'matte';
 const previewChange=()=>panel.dispatchEvent(new Event('krueka-voxels-changed'));
 finish.onchange=previewChange;
 for(const select of faceDetails.querySelectorAll('select'))select.onchange=previewChange;
 const boxes=[];let cursor=27;
 const focusCell=(index,focus=false)=>{boxes[cursor].tabIndex=-1;cursor=index;boxes[cursor].tabIndex=0;if(focus)boxes[cursor].focus();};
 const repaint=(message='')=>{
  const offset=Number(layer.value)*64;
  copyUp.disabled=offset>=192;
  for(let i=0;i<64;i++){
   const b=boxes[i],digit=cells[offset+i],filled=digit!=='.';
   b.style.background=filled?colors[Number(digit)]:'transparent';b.style.color=filled?'#0a1822':'inherit';
   b.textContent=filled?'■':'·';b.setAttribute('aria-pressed',String(filled));
   b.setAttribute('aria-label','Fila '+(Math.floor(i/8)+1)+', columna '+(i%8+1)+': '+(filled?names[Number(digit)]:'vacía'));
  }
  count.textContent=message||total+' '+(total===1?'cubo':'cubos')+' · Capa '+(Number(layer.value)+1)+' de 4.';
 };
 const updateBlocks=(edits,message='')=>{
  const before=cubeLayout(cells);
  for(const [index,next] of edits){total+=(cells[index]==='.'?1:0)-(next==='.'?1:0);cells[index]=next;}
  panel.dataset.voxelCells=cells.join('');
  resize?.(before,cubeLayout(cells));
  repaint(typeof message==='function'?message():message);previewChange();
 };
 for(let i=0;i<64;i++){
  const b=document.createElement('button');b.type='button';b.className='ks-btn';
  b.style.cssText='display:block;width:100%;min-width:0;min-height:1.55rem;padding:0;border-radius:.3rem;font-size:.8rem';
  b.dataset.voxelCell=String(i);b.tabIndex=i===cursor?0:-1;boxes.push(b);grid.append(b);
  b.onfocus=()=>focusCell(i);
  b.onkeydown=e=>{
   const target=e.key==='ArrowLeft'&&i%8>0?i-1:e.key==='ArrowRight'&&i%8<7?i+1:e.key==='ArrowUp'&&i>=8?i-8:e.key==='ArrowDown'&&i<56?i+8:null;
   if(target!==null){e.preventDefault();e.stopPropagation();focusCell(target,true);}
  };
  b.onclick=()=>{
   focusCell(i);
   const offset=Number(layer.value)*64,erase=tool.value==='erase',next=erase?'.':color.value;
   const stamp=stampCubeCells(brush.value,i,mirror.checked);
   const changed=stamp.cells.map(j=>j+offset).filter(j=>cells[j]!==next);
   if(!changed.length)return;
   if(erase&&total===changed.length){repaint('Dejá al menos un cubo en la pieza. Para quitar toda la pieza, usá Quitar.');return;}
   updateBlocks(changed.map(index=>[index,next]),stamp.clipped?()=>('La forma se recortó al borde de la cuadrícula. Quedan '+total+' cubos.'):'');
  };
 }
 copyUp.onclick=()=>{
  const current=Number(layer.value),from=current*64,to=from+64,edits=[];
  if(current>=3)return;
  for(let i=0;i<64;i++)if(cells[from+i]!=='.'&&cells[to+i]==='.')edits.push([to+i,cells[from+i]]);
  if(!edits.length){repaint('No hay cubos nuevos para copiar. La capa de arriba queda como está.');return;}
  layer.value=String(current+1);
  updateBlocks(edits,'Copiaste '+edits.length+' '+(edits.length===1?'cubo':'cubos')+' a la capa '+(current+2)+' sin reemplazar los que ya estaban.');
 };
 layer.onchange=()=>repaint();
 repaint();panel.append(detail);
 if(!city){
  const label=document.createElement('label'),solid=document.createElement('input');solid.type='checkbox';solid.dataset.voxelSolid='';solid.checked=source.voxelModel.solid;
  label.append(solid,document.createTextNode(' Usar como obstáculo sólido'));panel.append(label);
  const help=document.createElement('small');help.textContent='Sin marcar, funciona como decoración. Como obstáculo, cuenta la caja completa, incluso los huecos.';panel.append(help);
 }
 return panel;
}
function readVoxelControls(source,panel){
 if(!source.voxelModel)return undefined;
 const faceFinishes=Object.fromEntries([...panel.querySelectorAll('[data-voxel-face-finish]')].filter(select=>select.value).map(select=>[select.dataset.voxelFaceFinish,select.value]));
 return Studio3D.cleanVoxelModel({cells:panel.dataset.voxelCells,solid:panel.querySelector('[data-voxel-solid]')?.checked??source.voxelModel.solid,finish:panel.querySelector('[data-voxel-finish]')?.value,faceFinishes})||source.voxelModel;
}
function captureDesign3DTarget(studio){
 if(studio!==window.StudioIA||!studio?.cloudReady||studio.busy||!studio.projectId||!studio.sid?.())return null;
 if(StudioKits.read(studio.files)?.kind!=='explore3d'||!document.getElementById('k3d-builder'))return null;
 return Object.freeze({owner:studio.sid(),projectId:studio.projectId,config:studio.files['game-config.js']});
}
function openDesign3D(studio,raw,target){
 const current=captureDesign3DTarget(studio);
 if(!target||!current||target.owner!==current.owner||target.projectId!==current.projectId||target.config!==current.config)
  throw Error('Cambió el proyecto o la sesión. Volvé a elegir el Mundo 3D donde querés colocar tu diseño.');
 const model=parseDesign3D(raw);
 if(!pieceEditor(studio,model))throw Error('No se abrió la pieza. Cerrá la edición actual y comprobá que haya espacio en esta zona.');
 return true;
}
function pieceEditor(studio,source,{existing=false}={}){
 const app=document.getElementById('krueka-studio'),dock=app?.querySelector('#ks-create');
 if(!dock||studio.busy||!studio.cloudReady||app.querySelector('#k3d-piece-editor'))return;
 const priorFocus=document.activeElement;
 if(dock.hidden)studio.showTab('create');
 const wide=app.querySelector('#kc-world-wide[aria-pressed="true"]');if(wide)wide.click();
 const openingProject=studio.projectId,ownership=studio.sid?.(),openingConfig=studio.files['game-config.js'];
 const cfg=read({},studio),dialog=document.createElement('section');
 const zone=existing?zoneOf(source):activeZone(studio,cfg),local=atZone(cfg,zone);
 if(!existing&&local.length>=MAX){window.alert('Esta zona ya tiene '+MAX+' objetos. Elegí otra zona o quitá uno.');return;}
 dialog.id='k3d-piece-editor';dialog.setAttribute('aria-labelledby','k3d-piece-title');dialog.className='ks-settings k3d-docked-piece';dialog.setAttribute('role','region');
 dialog.innerHTML='<header><div><div class="ks-section-label" id="k3d-step">1 DE 2 · EDITÁ LA PIEZA</div><h2 id="k3d-piece-title">Editar pieza</h2></div><button type="button" id="k3d-piece-close" class="ks-btn">Cancelar</button></header>'+
  '<section id="k3d-detail-step"><div class="k3d-detail-layout"><div class="k3d-detail-preview"><iframe id="k3d-piece-model" title="Vista 3D de la pieza, independiente del mundo" sandbox="allow-scripts"></iframe><p>Girá la pieza con el mouse, el dedo o los botones.</p></div>'+
  '<div id="k3d-detail-fields"><label>Nombre<input id="k3d-piece-name" maxlength="32" required></label><label>Molde<select id="k3d-piece-type"></select></label><label id="k3d-piece-style-row">Forma del personaje<select id="k3d-piece-style"></select></label>'+
  '<div class="ks-fields"><label>Color<input id="k3d-piece-color" type="color"></label><label>Tamaño base<input id="k3d-piece-size" type="number" min="0.4" max="4" step="any" required></label><label id="k3d-piece-height-row">Altura base<input id="k3d-piece-height" type="number" min="0.5" max="5" step="any" required></label></div><div id="k3d-piece-xyz" class="k3d-transform-fields"></div><small id="k3d-piece-art-note" hidden>Este molde conserva sus colores originales. El color elegido se usa en el modelo liviano. <a href="assets/club/ribera-personajes-1/CREDITOS.txt" target="_blank" rel="noopener">Créditos de los personajes</a>.</small></div></div>'+
  '<div class="k3d-piece-actions"><button type="button" class="ks-btn primary" id="k3d-place-step">Elegir dónde colocar →</button></div></section>'+
  '<section id="k3d-position-step" hidden><p>Tocá el plano para elegir un lugar o ajustá las coordenadas. Nada cambia hasta confirmar.</p>'+
  '<div class="k3d-position-layout"><div id="k3d-placement-map" aria-label="Plano de colocación"></div><div class="k3d-position-fields"><label>Posición X · izquierda/derecha<input id="k3d-place-x" type="number" min="-10" max="10" step="any" required></label><label>Posición Z · adelante/atrás<input id="k3d-place-z" type="number" min="-12" max="12" step="any" required></label><p id="k3d-placement-note" role="status"></p></div></div>'+
  '<div class="k3d-piece-actions"><button type="button" class="ks-btn" id="k3d-piece-edit-back">← Volver a editar</button><button type="button" class="ks-btn" id="k3d-place-commit">Colocar en el mundo</button><button type="button" class="ks-btn primary" id="k3d-place-play">Colocar y probar</button></div></section>'+
  '<p id="k3d-piece-status" role="status"></p>';
 dock.prepend(dialog);dock.scrollTop=0;
 const q=name=>dialog.querySelector('#k3d-'+name),frame=q('piece-model'),status=q('piece-status');
 const detail=q('detail-step'),position=q('position-step'),map=q('placement-map');
 const fields={'label':q('piece-name'),'type':q('piece-type'),'avatarStyle':q('piece-style'),'color':q('piece-color'),'size':q('piece-size'),'height':q('piece-height')};
 let placing=false,committing=false;
 const kind=source.type||'character', current=cfg.objects.find(o=>o.id===source.id);
 let suggested={x:source.x,z:source.z};
 if(suggested.x==null||suggested.z==null){
  try{suggested=freeCharacterSpot(local);}catch(e){suggested={x:3,z:4};}
 }
 for(const [id,[name]] of Object.entries(sceneTypes))fields.type.add(new Option(name,id));
 const draft={id:source.id,type:kind,label:source.label||sceneTypes[kind][0],avatarStyle:source.avatarStyle||'robot',color:source.color||(kind==='character'?'#a5b4fc':'#67e8f9'),size:source.size??1,height:source.height??(kind==='character'?2:1.5),transform:source.transform,appearance:source.appearance,cityStyle:source.cityStyle,houseProfile:source.houseProfile,voxelModel:source.voxelModel,...suggested};
 if(draft.voxelModel){fields.type.disabled=true;fields.type.closest('label').hidden=true;fields.color.closest('label').hidden=true;}
 avatarOptions(fields.avatarStyle);
 for(const [key,field] of Object.entries(fields))field.value=draft[key];
 const x=q('place-x'),z=q('place-z');x.value=draft.x;z.value=draft.z;
 const transforms=q('piece-xyz');transforms.innerHTML=pieceTransformInputs(draft,{includeXZ:false});
 const carDesign=carDesignPanel(draft),urbanDesign=cityStylePanel(draft,cfg.cityPlan),houseDesign=houseProfilePanel(draft),voxel=voxelControls(draft,cfg.cityPlan,{opened:true,resize:(before,after)=>resizeCubeInputs(fields,before,after)});transforms.before(carDesign,urbanDesign,houseDesign,voxel);
 const draftInputs=[...Object.values(fields),...transforms.querySelectorAll('input'),...carDesign.querySelectorAll('[data-car]'),urbanDesign.querySelector('select'),houseDesign.querySelector('select'),...voxel.querySelectorAll('input')];
 const shape=()=>Studio3D.normalise({objects:[{
  ...draft,...readPieceTransform(transforms,draft),type:fields.type.value,label:fields.label.value.trim()||draft.label,
  size:Number.isFinite(fields.size.valueAsNumber)?fields.size.valueAsNumber:draft.size,
  height:Number.isFinite(fields.height.valueAsNumber)?fields.height.valueAsNumber:draft.height,
  avatarStyle:fields.avatarStyle.value,color:fields.color.value,appearance:readCarDesign(carDesign),cityStyle:readCityStyle(urbanDesign),houseProfile:readHouseProfile(houseDesign),voxelModel:readVoxelControls(draft,voxel)
 }]}).objects[0];
 const model=()=>{
  carDesign.hidden=fields.type.value!=='car';urbanDesign.hidden=!cfg.cityPlan||fields.type.value!=='house';
  houseDesign.hidden=fields.type.value!=='house'||!!readCityStyle(urbanDesign);
  const o=shape();
  q('piece-title').textContent=o.label;
  q('piece-style-row').hidden=o.type!=='character';
  q('piece-art-note').hidden=o.type!=='character'||!avatars[o.avatarStyle]?.art;
  q('piece-height-row').hidden=['road','crystal','drone'].includes(o.type);
  frame.contentWindow?.postMessage({type:'krueka-piece-model',object:o},'*');
 };
 for(const field of draftInputs){field.addEventListener('input',model);field.addEventListener('change',model);}
 voxel.addEventListener('krueka-voxels-changed',model);
 fields.type.onchange=()=>{if(!existing&&fields.label.value===draft.label){draft.label=sceneTypes[fields.type.value][0];fields.label.value=draft.label;model();}};
 frame.dataset.riberaAssetTarget='yes';frame.onload=model;frame.srcdoc=Studio3D.piecePreview(true,!!draft.voxelModel);
 function mark(text,x,z,tag,color){
  const point=document.createElement('span');const [left,top]=worldPosition(x,z);
  point.style.left=left+'%';point.style.top=top+'%';if(color)point.style.setProperty('--dot',color);
  point.className=tag;point.title=text;point.textContent=tag==='k3d-place-existing'?'•':text;map.append(point);return point;
 }
 for(const o of local)if(!existing||o.id!==source.id)mark(o.label,o.x,o.z,'k3d-place-existing',o.color);
 for(const [label,x,z] of zoneLandmarks(cfg,zone))mark(label,x,z,'k3d-place-landmark');
 const marker=mark('✚',draft.x,draft.z,'k3d-place-marker',draft.color);
 function coords(){
  const vx=x.valueAsNumber,vz=z.valueAsNumber,valid=x.validity.valid&&z.validity.valid;
  marker.hidden=!valid;
  if(!valid){q('placement-note').textContent='Ingresá una posición dentro del plano.';return;}
  const [left,top]=worldPosition(vx,vz);marker.style.left=left+'%';marker.style.top=top+'%';
  marker.style.setProperty('--dot',fields.color.value);
  const occupied=local.some(o=>(!existing||o.id!==source.id)&&Math.hypot(o.x-vx,o.z-vz)<.8);
  q('placement-note').textContent=occupied?'Hay otro objeto cerca. Si querés, elegí un lugar libre.':'La cruz marca el lugar de tu pieza.';
 }
 x.oninput=z.oninput=coords;
 map.onclick=e=>{
  if(committing)return;
  const r=map.getBoundingClientRect(),c=(p,start,side,max)=>Math.max(-max,Math.min(max,Math.round(((p-start)/side-.5)*2*max/.88)));
  x.value=c(e.clientX,r.left,r.width,10);z.value=c(e.clientY,r.top,r.height,12);coords();
 };
 function go(to){
  placing=to;detail.hidden=placing;position.hidden=!placing;status.textContent='';
  q('step').textContent=placing?'2 DE 2 · UBICÁ LA PIEZA':'1 DE 2 · EDITÁ LA PIEZA';
  if(placing){coords();x.focus();}else{fields.label.focus();model();}
 }
 q('place-step').onclick=()=>{if(draftInputs.every(el=>el.closest('[hidden]')||el.reportValidity())&&fields.label.value.trim())go(true);else status.textContent='Revisá el nombre y las medidas de la pieza.';};
 q('piece-edit-back').onclick=()=>go(false);
 function close(restore=false){
  dialog.remove();
  if(restore&&priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
 }
 function dismiss(){if(!committing)close(true);}
 q('piece-close').onclick=dismiss;
 dialog.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey)e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();}
 });
 async function place(play){
  if(committing||!placing||!x.reportValidity()||!z.reportValidity())return;
  if(studio.projectId!==openingProject||studio.sid?.()!==ownership||studio.files['game-config.js']!==openingConfig){status.textContent='El proyecto cambió. Cerrá esta ficha y volvé a abrir la pieza.';return;}
  if(studio.busy||!studio.cloudReady){status.textContent='Esperá a que termine el guardado e intentá de nuevo.';return;}
  const ids=new Set(cfg.objects.map(o=>o.id));let seq=0;
  const o={...shape(),zone,x:x.valueAsNumber,z:z.valueAsNumber};
  if(existing&&current)o.id=current.id;
  else {while(ids.has('objeto-'+(++seq)));o.id='objeto-'+seq;}
  const next=Studio3D.normalise({...cfg,objects:existing?cfg.objects.map(item=>item.id===o.id?o:item):[...cfg.objects,o]});
  if(existing&&!current)return;
  const result=validate(next),old=validate(cfg);
  const introduced=result.warnings.find(w=>/bloquead|alcanzables|punto de salida/.test(w)&&!old.warnings.includes(w));
  if(introduced){status.textContent=introduced+' Elegí otro lugar para colocar la pieza.';return;}
  committing=true;for(const button of dialog.querySelectorAll('button'))button.disabled=true;
  try{
   panelState.hero=false;panelState.props=true;
   studio.builderNotice='✓ '+o.label+' '+(existing?'actualizado.':'colocado en el mundo.');
   await commitScene(studio,next,o.id,newTypes.includes(o.type));
   close();if(play)studio.playCurrent();
  }catch(e){studio.builderNotice='';status.textContent=e.message;}
  finally{committing=false;for(const button of dialog.querySelectorAll('button'))button.disabled=false;}
 }
 q('place-commit').onclick=()=>place(false);q('place-play').onclick=()=>place(true);
 fields.label.focus({preventScroll:true});
 return true;
}

function pieceTransformInputs(source,{includeXZ=true}={}){
 return Studio3D.pieceTransformGroups.map(([group,axes])=>'<fieldset class="k3d-transform-group"><legend>'+group+'</legend><div class="k3d-transform-axis">'+axes.filter(([key])=>includeXZ||!['x','z'].includes(key)).map(([key,axis,min,max,initial])=>{
  const stored=['x','z'].includes(key)?source[key]:source.transform?.[key],value=Number.isFinite(stored)?stored:initial;
  return '<label><span>'+axis+'</span><input type="number" step="any" min="'+min+'" max="'+max+'" required aria-label="'+group+' '+axis+'" data-k3d-transform="'+key+'" value="'+value+'"></label>';
 }).join('')+'</div></fieldset>').join('');
}
function readPieceTransform(root,source){
 const transform={...source.transform},position={x:source.x,z:source.z};
 for(const el of root.querySelectorAll('[data-k3d-transform]')){
  const key=el.dataset.k3dTransform,value=el.valueAsNumber;
  if(!Number.isFinite(value)||!el.validity.valid)continue;
  if(key==='x'||key==='z')position[key]=value;else transform[key]=value;
 }
 return {...position,transform:Studio3D.cleanPieceTransform(transform)};
}
function scenePanel(studio,section,cfg){
 const id=(studio.sid?.()||'')+'|'+studio.projectId;
 if(id!==panelOwner){panelOwner=id;panelState={group:'all',search:'',grid:true,zoom:1,pane:'3d',moving:false};}
 const zone=activeZone(studio,cfg),local=atZone(cfg,zone);
 const ui=panelState,locked=()=>studio.busy||!studio.cloudReady;
 const article=document.createElement('section');article.id='k3d-scene-panel';article.className='ks-settings';
 article.innerHTML='<header><div><h3>Objetos de escena</h3><small>'+local.length+' / '+MAX+' objetos · '+esc(zonesOf(cfg)[zone].name)+'</small></div><div class="k3d-add-buttons"><button type="button" class="ks-btn primary" id="k3d-new-character">＋ Personaje</button><button type="button" class="ks-btn" id="k3d-quick-add" aria-expanded="false">＋ Objeto</button></div></header>'+
  '<div class="k3d-command" role="group" aria-label="Herramientas de escena">'+
  '<button type="button" class="ks-btn" data-view="map">Plano 2D</button><button type="button" class="ks-btn" data-view="3d">Vista 3D</button>'+
  (cfg.cityPlan?'':'<button type="button" class="ks-btn" id="k3d-hero-properties" aria-pressed="false">Editar protagonista</button>')+
  '<button type="button" class="ks-btn" id="k3d-delete-shortcut" aria-keyshortcuts="Delete" title="Quitar el objeto seleccionado · Delete o Supr">Quitar (Supr)</button>'+
  '<button type="button" class="ks-btn" id="k3d-undo" data-suite-undo>↶ Deshacer</button><button type="button" class="ks-btn" id="k3d-redo" data-suite-redo>↷ Rehacer</button></div>'+
  '<div id="k3d-quick-fields" class="k3d-quick" hidden><label>Objeto nuevo<select id="k3d-new-kind"></select></label><button type="button" class="ks-btn primary" id="k3d-quick-put">Editar pieza</button></div>'+
  '<details id="k3d-properties"><summary>Propiedades del objeto · XYZ</summary><div id="k3d-inspector"></div></details><p id="k3d-scene-feedback" class="ks-class-note" role="status"></p>'+
  '<div class="ks-fields k3d-filters"><label>Buscar objetos<input type="search" id="k3d-search" placeholder="Ej.: robot"></label><label>Mostrar<select id="k3d-group"><option value="all">Todos los objetos</option></select></label></div>'+
  '<div id="k3d-map-controls" class="k3d-command" hidden><button type="button" id="k3d-grid" class="ks-btn">Cuadrícula</button><button type="button" id="k3d-zoom-out" class="ks-btn" aria-label="Alejar plano">−</button><button type="button" id="k3d-zoom-in" class="ks-btn" aria-label="Acercar plano">＋</button><button type="button" id="k3d-move" class="ks-btn">Mover en el plano</button></div>'+
  '<p id="k3d-map-help" hidden>Marcá un objeto. Para cambiarlo de lugar, activá «Mover en el plano» y tocá una posición. También podés usar X y Z en Propiedades.</p>'+
  '<div id="k3d-map-scroll" hidden><div id="k3d-map" aria-label="Plano del mundo visto desde arriba"></div></div>'+
  '<div id="k3d-scene-list" class="ks-scene-list" aria-label="Objetos de escena"></div>';
 section.append(article);
 const q=name=>article.querySelector('#k3d-'+name),map=q('map'),status=q('scene-feedback');
 const btn=(text,onClick)=>{const b=document.createElement('button');b.type='button';b.className='ks-btn';b.textContent=text;b.onclick=onClick;return b;};
 let selected=local.find(o=>o.id===studio.selectedSceneObject);
 const showingHero=()=>ui.hero===true&&cfg.cityPlan!==true;
 q('delete-shortcut').onclick=()=>{if(selected)void removeSelected(studio,selected.id);};
 if(ui.notice){status.textContent=ui.notice;ui.notice='';}
 q('quick-fields').hidden=!ui.addOpen;q('quick-add').setAttribute('aria-expanded',String(!!ui.addOpen));
 q('quick-add').onclick=()=>{ui.addOpen=q('quick-fields').hidden;q('quick-fields').hidden=!ui.addOpen;q('quick-add').setAttribute('aria-expanded',String(ui.addOpen));if(ui.addOpen)q('new-kind').focus();};
 for(const [key,label] of Object.entries(groupNames))q('group').add(new Option(label,key));
 for(const [key,[label]] of Object.entries(sceneTypes)){
  q('new-kind').add(new Option(label,key));
 }
 q('new-kind').value=ui.kind||'character';if(!q('new-kind').value)q('new-kind').value='character';
 q('new-kind').onchange=()=>ui.kind=q('new-kind').value;
 q('search').value=ui.search;q('group').value=ui.group;
 q('search').oninput=()=>{ui.search=q('search').value;paint();};
 q('group').onchange=()=>{ui.group=q('group').value;paint();};
 q('undo').disabled=!studio.undo?.length;q('redo').disabled=true;
 q('undo').onclick=()=>studio.restore();
 q('redo').onclick=()=>window.ClubWorkshopSuite?.redo?.();
 q('properties').open=!!ui.props;
 q('properties').ontoggle=()=>{if(article.isConnected)ui.props=q('properties').open;};
 async function update(next,select,message){
  if(locked()||!article.isConnected)return;
  ui.notice=message;
  try{await commitScene(studio,next,select);}
  catch(e){ui.notice='';status.textContent=e.message;}
 }
 const unique=()=>{const ids=new Set(cfg.objects.map(o=>o.id));let next=0;while(ids.has('objeto-'+(++next)));return 'objeto-'+next;};
 function add(source,copy=false){
  if(locked())return;
  if(local.length>=MAX){status.textContent='Esta zona llegó a '+MAX+' objetos. Elegí otra zona o quitá uno.';return;}
  try{
   const spot=freeCharacterSpot(local);
   const object={label:sceneTypes[source.type][0],size:1,height:source.type==='character'?2:1.5,color:source.type==='character'?'#a5b4fc':'#67e8f9',...source,...spot,id:unique(),zone};
   if(copy)object.label=(source.label.slice(0,26)+' copia');
   ui.props=true;ui.hero=false;ui.search='';ui.group='all';
   update({...cfg,objects:[...cfg.objects,object]},object.id,'✓ '+object.label+' agregado al mundo.');
  }catch(e){status.textContent=e.message;}
 }
 q('new-character').onclick=()=>pieceEditor(studio,{type:'character'});
 q('quick-put').onclick=()=>pieceEditor(studio,{type:q('new-kind').value});
 if(q('hero-properties'))q('hero-properties').onclick=()=>{
  ui.hero=true;selected=null;studio.selectedSceneObject=null;q('properties').open=ui.props=true;
  document.getElementById('ks-frame')?.contentWindow?.postMessage({type:'krueka-scene-highlight',id:null},'*');
  paint();inspector();q('properties').scrollIntoView({block:'nearest'});
 };
 function select(o,fromMap=false){
  ui.hero=false;selected=o;studio.selectedSceneObject=o.id;
  q('properties').open=ui.props=true;
  document.getElementById('ks-frame')?.contentWindow?.postMessage({type:'krueka-scene-highlight',id:o.id},'*');
  paint();inspector();
  (fromMap?map:article).querySelector('[data-k3d-id="'+o.id+'"]')?.focus();
  if(!fromMap)q('properties').scrollIntoView({block:'nearest'});
 }
 const place=(node,x,z)=>{node.style.left=((x+10)/20*88+6)+'%';node.style.top=((z+12)/24*88+6)+'%';};
 function paint(){
  const visible=local.filter(o=>(ui.group==='all'||sceneTypes[o.type]?.[2]===ui.group)&&(o.label+' '+(sceneTypes[o.type]?.[0]||'')).toLocaleLowerCase().includes(ui.search.trim().toLocaleLowerCase()));
  const list=q('scene-list');list.replaceChildren();map.replaceChildren();
  for(const [label,x,z] of zoneLandmarks(cfg,zone)){
   const marker=document.createElement('span');marker.className='k3d-marker';marker.textContent=label;place(marker,x,z);map.append(marker);
  }
  for(const o of visible){
   const [kind,symbol]=sceneTypes[o.type];
   for(const onMap of [false,true]){
    const b=btn(onMap?symbol:o.label,()=>select(o,onMap));b.dataset.k3dId=o.id;b.setAttribute('aria-pressed',String(o.id===selected?.id));
    if(onMap){b.classList.add('k3d-point');b.style.setProperty('--object-color',o.color);b.title=o.label;b.setAttribute('aria-label',o.label);place(b,o.x,o.z);map.append(b);}
    else{const type=document.createElement('small');type.textContent=o.voxelModel?'Diseño 3D':kind;b.append(type);list.append(b);}
   }
  }
  if(!visible.length)list.textContent=local.length?'No hay objetos que coincidan con el filtro.':'Todavía no agregaste objetos a esta zona.';
 }
 function inspector(){
  const form=q('inspector'),hero=showingHero();form.replaceChildren();
  q('delete-shortcut').disabled=!selected||hero;
  q('properties').querySelector('summary').textContent=hero?'Propiedades del protagonista':selected?.type==='character'?'Propiedades del personaje · XYZ':'Propiedades del objeto · XYZ';
  q('hero-properties')?.setAttribute('aria-pressed',String(hero));
  if(hero){protagonist(form);return;}
  if(!selected){form.textContent='Elegí una pieza o un personaje de la lista o de la escena.';return;}
  const o=selected,fields=document.createElement('div');fields.className='ks-fields';const inputs={};
  function field(name,title,type,min,max){
   const label=document.createElement('label');label.textContent=title;
   const el=document.createElement(type==='model'||type==='kind'?'select':'input');
   if(type==='model')avatarOptions(el);
   else if(type==='kind')for(const [key,[name]] of Object.entries(sceneTypes))el.add(new Option(name,key));
   else{el.type=type;if(type==='text'){el.maxLength=32;el.required=true;}if(type==='number'){el.min=min;el.max=max;el.step='any';el.required=true;}}
   el.value=o[name]??(type==='model'?'robot':'');inputs[name]=el;label.append(el);fields.append(label);return label;
  }
  field('label','Nombre','text');field('color','Color','color').hidden=!!o.voxelModel;field('type','Molde','kind').hidden=!!o.voxelModel;
  const avatar=field('avatarStyle','Modelo del personaje','model'),carDesign=carDesignPanel(o),urbanDesign=cityStylePanel(o,cfg.cityPlan),houseDesign=houseProfilePanel(o),voxel=voxelControls(o,cfg.cityPlan,{resize:(before,after)=>resizeCubeInputs(inputs,before,after)});
  avatar.hidden=o.type!=='character';const updateStyle=()=>{avatar.hidden=inputs.type.value!=='character';carDesign.hidden=inputs.type.value!=='car';urbanDesign.hidden=!cfg.cityPlan||inputs.type.value!=='house';houseDesign.hidden=inputs.type.value!=='house'||!!readCityStyle(urbanDesign);};
  urbanDesign.querySelector('select').onchange=inputs.type.onchange=updateStyle;
  field('size','Tamaño base','number',.4,4);field('height','Altura base','number',.5,5);
  const transforms=document.createElement('div');transforms.className='k3d-transform-fields';transforms.innerHTML=pieceTransformInputs(o);
  const actions=document.createElement('div');actions.className='k3d-command';
  actions.append(btn('Aplicar cambios',()=>{
   if(![...Object.values(inputs),...transforms.querySelectorAll('input')].every(input=>input.reportValidity()))return;
   const patch=Object.fromEntries(Object.entries(inputs).map(([key,el])=>[key,el.type==='number'?el.valueAsNumber:el.value]));
   move({...patch,...readPieceTransform(transforms,o),appearance:readCarDesign(carDesign),cityStyle:readCityStyle(urbanDesign),houseProfile:readHouseProfile(houseDesign),voxelModel:readVoxelControls(o,voxel),label:patch.label.trim()||o.label},'✓ Objeto actualizado.');
  }),btn('Escala uniforme desde X',()=>{
   const x=transforms.querySelector('[data-k3d-transform=sx]');if(!x.reportValidity())return;
   const v=x.valueAsNumber;
   move({transform:Studio3D.cleanPieceTransform({...o.transform,sx:v,sy:v,sz:v})},'✓ Escala uniforme aplicada.');
  }),btn('Altura Y a cero',()=>{
   move({transform:Studio3D.cleanPieceTransform({...o.transform,y:0})},'✓ Altura Y restablecida.');
  }),btn('Restablecer giro y escala',()=>{
   const transform=Studio3D.cleanPieceTransform({y:o.transform?.y});
   move({transform},'✓ Giro y escala restablecidos. Se conservó la posición.');
  }));
  const duplicate=btn('Duplicar',()=>add(o,true));duplicate.id='k3d-duplicate';actions.append(duplicate);
  const remove=btn('Quitar',()=>{void removeSelected(studio,o.id);});
  remove.id='k3d-delete';remove.setAttribute('aria-keyshortcuts','Delete');
  remove.title='Quitar el objeto seleccionado · Delete o Supr. Podés deshacer.';
  actions.append(remove);
  form.append(fields);
  if(o.type==='character'&&avatars[o.avatarStyle]?.art){const note=document.createElement('small');note.textContent='Este personaje conserva los colores del molde en WebGL.';form.append(note);}
  if(['crystal','character','drone'].includes(o.type)){
   const note=document.createElement('small');note.textContent='La altura, rotación y escala cambian cómo se ve. En el juego, la interacción sigue tomando X y Z.';form.append(note);
  }
  form.append(carDesign,urbanDesign,houseDesign,voxel,transforms,actions);
  if(cfg.cityPlan&&o.type==='road'){
   const roads=atZone(cfg,zone).filter(p=>p.type==='road'),graph=Studio3D.cityGraph(roads),current=graph.byId.get(o.id);
   if(current){
    const nextStreet=document.createElement('fieldset');nextStreet.className='k3d-transform-group';
    const legend=document.createElement('legend');legend.textContent='Extender calle';nextStreet.append(legend);
    const row=document.createElement('div');row.className='k3d-command';
    for(const [label,dx,dz] of [['Oeste',-3,0],['Este',3,0],['Norte',0,-3],['Sur',0,3]]){
     const x=current.x+dx,z=current.z+dz,b=btn(label,()=>{
      const added={...o,id:unique(),x,z,transform:undefined,zone,label:'Tramo de calle'};
      update({...cfg,objects:[...cfg.objects,added]},added.id,'✓ Calle conectada. Probá el tráfico.');
     });
     b.disabled=local.length>=MAX||x< -9||x>9||z< -12||z>12||local.some(other=>Math.hypot(x-other.x,z-other.z)<(other.type==='road'?.2:other.size*.50+.74));
     row.append(b);
    }
    nextStreet.append(row);form.append(nextStreet);
   }
  }
  form.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();actions.firstElementChild.click();}};
 }
 function protagonist(form){
  const hint=document.createElement('p');hint.textContent='Es el personaje que controlás al jugar. Los demás se editan como personajes de escena.';
  const fields=document.createElement('div');fields.className='ks-fields';
  fields.innerHTML='<label>Modelo del protagonista<select data-hero="style"></select></label>'+
   '<label>Color del protagonista<input type="color" data-hero="color"></label>'+
   '<label>Velocidad del protagonista<input type="number" data-hero="speed" min="2" max="9" step="any" required></label>'+
   '<label>Cámara al jugar<select data-hero="camera"><option value="follow">Seguir al protagonista</option><option value="orbit">Vista general</option></select></label>'+
   '<label><input type="checkbox" data-hero="jump"> Permitir saltar</label>';
  const field=key=>fields.querySelector('[data-hero="'+key+'"]'),style=field('style'),color=field('color'),speed=field('speed'),camera=field('camera'),jump=field('jump');
  avatarOptions(style);style.value=cfg.avatarStyle;color.value=cfg.avatarColor;speed.value=cfg.speed;camera.value=cfg.camera;jump.checked=cfg.jumpEnabled;
  const note=document.createElement('small');
  const visual=()=>{note.hidden=!avatars[style.value]?.art;note.textContent='El modelo detallado mantiene sus colores originales en WebGL. El color elegido se usa en modo compatible.';};
  style.onchange=visual;visual();
  const apply=btn('Aplicar al protagonista',()=>{
   if(!speed.reportValidity())return;
   void update({...cfg,avatarStyle:style.value,avatarColor:color.value,speed:speed.valueAsNumber,camera:camera.value,jumpEnabled:jump.checked},false,'✓ Protagonista actualizado.');
  });
  form.onkeydown=null;
  form.append(hint,fields,note,apply);
 }
 function move(patch,msg){
  if(!selected)return;
  update({...cfg,objects:cfg.objects.map(o=>o.id===selected.id?{...o,...patch}:o)},selected.id,msg);
 }
 const mode=()=>{
  const show=ui.pane==='map';
  for(const name of ['map-scroll','map-controls','map-help'])q(name).hidden=!show;
  article.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===ui.pane)));
  map.classList.toggle('k3d-grid',ui.grid);map.classList.toggle('k3d-moving',ui.moving);
  map.style.width=(ui.zoom*100)+'%';q('grid').setAttribute('aria-pressed',String(ui.grid));q('move').setAttribute('aria-pressed',String(ui.moving));
  q('zoom-out').disabled=ui.zoom<=1;q('zoom-in').disabled=ui.zoom>=2;
 };
 article.querySelector('[data-view=map]').onclick=()=>{ui.pane='map';mode();};
 article.querySelector('[data-view="3d"]').onclick=()=>{ui.pane='3d';mode();document.getElementById('ks-frame')?.scrollIntoView({block:'nearest'});};
 q('grid').onclick=()=>{ui.grid=!ui.grid;mode();};
 q('zoom-in').onclick=()=>{ui.zoom=Math.min(2,ui.zoom+.25);mode();};
 q('zoom-out').onclick=()=>{ui.zoom=Math.max(1,ui.zoom-.25);mode();};
 q('move').onclick=()=>{if(!selected){status.textContent='Elegí primero un objeto.';return;}ui.moving=!ui.moving;mode();};
 map.onclick=e=>{
  if(!ui.moving||!selected||e.target.closest('button'))return;
  const r=map.getBoundingClientRect(),v=(p,start,side,max)=>Math.max(-max,Math.min(max,Math.round(((p-start)/side-.5)*2*max/.88)));
  ui.moving=false;move({x:v(e.clientX,r.left,r.width,10),z:v(e.clientY,r.top,r.height,12)},'✓ Objeto movido.');
 };
 paint();mode();inspector();
}

function zoneLandmarks(cfg,zone){
 const map=Studio3D.layout(cfg),area=map.zones[zone],marks=[];
 if(zone===0)marks.push(['Inicio',0,11]);
 for(const {label,dx,dz,index} of map.exits[zone])marks.push([label.split(' ')[0]+' Zona '+(index+1),dx*9.3,dz*11]);
 if(zone===map.zones.length-1)marks.push(['Portal',map.gate.x-area.x,map.gate.z-area.z]);
 return marks;
}
function zonesPanel(studio,el,host,cfg){
 const layout=Studio3D.layout(cfg),zones=layout.zones,zone=activeZone(studio,cfg),center=zones[zone];
 const panel=document.createElement('section');
 panel.id='k3d-zone-manager';panel.className='ks-settings';
 panel.innerHTML='<h3>Ampliá tu mundo · '+zones.length+' '+(zones.length===1?'zona':'zonas')+'</h3><p>Elegí una zona de partida y hacia dónde ampliarla. Al crear la nueva zona, ya queda lista para colocar objetos. La última zona tiene el portal.</p><div class="k3d-area-map" id="k3d-zone-map" role="group" aria-label="Plano de zonas. Arriba corresponde al norte"></div>'+
  (zones.length>12?'<label>Buscá una zona por nombre o número<input type="search" id="k3d-zone-search" placeholder="Ejemplo: 25 o Bosque"></label>':'')+
  '<div class="ks-fields"><label>Zona que estás editando<select id="k3d-zone-select"></select></label><label>¿Hacia dónde ampliás?<select id="k3d-zone-direction"></select></label><label>Ambiente de la nueva zona<select id="k3d-zone-template"></select></label></div>'+
  '<div class="ks-scene-actions"><button type="button" class="ks-btn" id="k3d-zone-copy">Duplicar zona actual</button><button type="button" class="ks-btn primary" id="k3d-zone-add">Agregar zona</button></div>'+
  (zone?'<label>Nombre de esta zona<input type="text" id="k3d-zone-name" maxlength="32" required></label><button type="button" class="ks-btn" id="k3d-zone-rename">Guardar nombre de zona</button>':'')+
  '<p id="k3d-zone-message" role="status"></p>';
 host.append(panel);
 const q=name=>panel.querySelector('#k3d-zone-'+name),selector=q('select'),direction=q('direction'),preset=q('template'),note=q('message');
 function list(query=''){
  const needle=query.trim().toLocaleLowerCase();
  selector.replaceChildren();
  for(const [i,entry] of zones.entries()){
   if(i!==zone&&needle&&!(String(i+1)===needle||entry.name.toLocaleLowerCase().includes(needle)))continue;
   selector.add(new Option((i+1)+'. '+entry.name+(i===zones.length-1?' · Portal':''),String(i)));
  }
  selector.value=String(zone);
 }
 list();
 const search=q('search');
 if(search){
  search.oninput=()=>list(search.value);
  search.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const first=[...selector.options].find(o=>Number(o.value)!==zone);if(first&&selector.options.length===2){selector.value=first.value;selector.onchange();}else selector.focus();};
 }
 const board=q('map'),points=zones.map((entry,i)=>[i,entry]);
 const compact=points.some(([,p])=>Math.abs(p.col-center.col)>2||Math.abs(p.row-center.row)>2);
 const visible=compact?points.filter(([,p])=>Math.abs(p.col-center.col)<=2&&Math.abs(p.row-center.row)<=2):points;
 let left=Math.min(...visible.map(([,p])=>p.col)),right=Math.max(...visible.map(([,p])=>p.col));
 const top=Math.min(...visible.map(([,p])=>p.row));
 if(right-left>=5){left=center.col-2;right=center.col+2;}
 board.style.cssText='display:grid;grid-template-columns:repeat('+(right-left+1)+', minmax(0, 1fr));width:100%;max-width:'+((right-left+1)*52-4)+'px;gap:4px;margin:8px 0';
 if(compact){
  const hint=document.createElement('small');hint.textContent='Plano de tu zona y sus alrededores. Usá el selector para ir más lejos.';board.after(hint);
 }
 for(const [i,entry] of visible){
  const cell=document.createElement('button');cell.type='button';cell.className='ks-btn';
  cell.textContent=String(i+1);cell.title=entry.name;cell.setAttribute('aria-label','Editar zona '+(i+1)+': '+entry.name);
  cell.setAttribute('aria-pressed',String(i===zone));cell.style.cssText='padding:4px;min-width:0;min-height:40px;grid-column:'+(entry.col-left+1)+';grid-row:'+(entry.row-top+1)+(i===zone?';border-color:#67e8f9;font-weight:800':'');
  cell.onclick=()=>{list();selector.value=String(i);selector.onchange();};board.append(cell);
 }
 for(const [id,,,label] of layout.directions){
  const used=layout.exits[zone].some(e=>e.id===id),option=new Option(label+(used?' · Ocupado':''),id);
  option.disabled=used;direction.add(option);
 }
 const preferred=[...direction.options].find(o=>!o.disabled&&o.value===studio.expansionDirection)||[...direction.options].find(o=>!o.disabled);
 if(preferred)direction.value=preferred.value;else direction.selectedIndex=-1;
 direction.onchange=()=>{studio.expansionDirection=direction.value;};
 for(const [id,p] of [['empty',{name:'Zona libre (sin objetos)'}],...Object.entries(presets)])preset.add(new Option(p.name,id));
 if([...preset.options].some(o=>o.value===studio.expansionPreset))preset.value=studio.expansionPreset;
 preset.onchange=()=>{studio.expansionPreset=preset.value;};
 const frame=document.getElementById('ks-frame');
 function focus(){
  if(panel.isConnected&&StudioKits.read(studio.files)?.kind==='explore3d')frame?.contentWindow?.postMessage({type:'krueka-scene-zone',zone},'*');
 }
 let previewFocus=frame?.kruekaZoneFocus;
 if(previewFocus)frame.removeEventListener('load',previewFocus);
 if(frame){frame.kruekaZoneFocus=focus;frame.addEventListener('load',focus);}
 focus();
 const unavailable=studio.busy||!studio.cloudReady||!preferred;
 q('copy').disabled=q('add').disabled=preset.disabled=direction.disabled=unavailable;
 for(const button of [q('copy'),q('add')])button.dataset.limitReached=String(!preferred);
 if(!preferred)note.textContent='Todos los lados de esta zona están ocupados. Elegí otra zona de partida.';
 selector.onchange=()=>{
  studio.expansionZone=Number(selector.value);studio.selectedSceneObject=null;
  Studio3D.renderEditor(studio,el,read(cfg,studio));
  el.querySelector('#k3d-zone-select')?.focus();
 };
 let committing=false;
 async function add(id){
  if(studio.busy||!studio.cloudReady||committing||!preferred)return;
  committing=true;q('copy').disabled=q('add').disabled=selector.disabled=true;
  const from=studio.expansionZone;
  try{
   const prior=read(cfg,studio),next=appendZone(prior,id,zone,direction.value);
   studio.expansionZone=next.zones.length;studio.builderNotice='✓ Nueva zona conectada y seleccionada. Ya podés agregar objetos o personajes.';
   await commitScene(studio,next,null,true);
   el.querySelector('#k3d-zone-select')?.focus();
  }catch(e){
   studio.expansionZone=from;studio.builderNotice='';
   note.textContent=e.message;
  }finally{committing=false;if(panel.isConnected){q('copy').disabled=q('add').disabled=unavailable;selector.disabled=false;}}
 }
 q('copy').onclick=()=>add('copy');
 q('add').onclick=()=>add(preset.value);
 if(zone){
  const input=q('name');input.value=zones[zone].name;
  q('rename').onclick=()=>{
   const name=input.value.trim();
   if(!name){note.textContent='Escribí el nombre de la zona.';return;}
   const current=read(cfg,studio);
   const next={...current,zones:current.zones.map((entry,i)=>i===zone-1?{...entry,name}:entry)};
   void commitScene(studio,next).catch(e=>{note.textContent=e.message;});
  };
 }
}

function rulesPanel(studio,section,cfg){
 const wrapper=document.createElement('details');wrapper.className='ks-settings';wrapper.id='k3d-rules';
 const rules=Studio3D.cleanRules(cfg.rules3d),pieces=cfg.objects,cast=pieces.filter(o=>o.type==='character'),count=pieces.filter(o=>o.type==='crystal').length;
 wrapper.open=rules.length>0;
 wrapper.innerHTML='<summary>Reglas visuales: Cuando → Hacer</summary>'+
 '<p>Armá la lógica de tu juego sin código. Si agregás varias condiciones para abrir el portal, el jugador tiene que cumplirlas todas. Sin una regla de portal, se abre al juntar todos los cristales.</p>'+
 '<div id="k3d-rule-list"></div><div class="ks-scene-actions"><button type="button" class="ks-btn" id="k3d-rule-add">＋ Nueva regla</button><button type="button" class="ks-btn primary" id="k3d-rule-apply">Aplicar reglas</button></div><p id="k3d-rule-status" role="status"></p>';
 const list=wrapper.querySelector('#k3d-rule-list'),note=wrapper.querySelector('#k3d-rule-status'),add=wrapper.querySelector('#k3d-rule-add'),apply=wrapper.querySelector('#k3d-rule-apply');
 const inactive=!studio.cloudReady||studio.busy;
 let cursor=rules.length;
 function paint(){
  add.disabled=inactive||rules.length>=8;apply.disabled=inactive;list.replaceChildren();
  if(!rules.length){const hint=document.createElement('p');hint.textContent='Ejemplo: cuando te acercás a la baliza, mostrar «Seguí el sendero».';list.append(hint);return;}
  rules.forEach((r,i)=>{
   const row=document.createElement('section');row.className='ks-settings';row.dataset.rule=r.id;
   row.innerHTML='<h4>Regla '+(i+1)+'</h4><div class="ks-fields"><label>Cuando<select aria-label="Cuando" data-r="when"><option value="crystals">Junto cristales</option><option value="talk">Hablo con un personaje</option><option value="near">Me acerco a una pieza</option></select></label>'+
    '<label data-group="crystals">Cantidad de cristales<input type="number" aria-label="Cantidad de cristales" data-r="count" min="1" max="9999" step="1"></label>'+
    '<label data-group="talk">Personaje<select aria-label="Personaje" data-r="character"><option value="">Elegí un personaje</option></select></label>'+
    '<label data-group="near">Pieza<select aria-label="Pieza" data-r="object"><option value="">Elegí una pieza</option></select></label>'+
    '<label>Hacer<select aria-label="Hacer" data-r="then"><option value="portal">Abrir el portal</option><option value="message">Mostrar un mensaje</option></select></label>'+
    '<label data-group="message">Mensaje<input type="text" aria-label="Mensaje" data-r="text" maxlength="140" placeholder="Ejemplo: La salida está al norte"></label></div>'+
    '<button type="button" class="ks-btn" data-r-remove>Quitar regla</button>';
   const field=k=>row.querySelector('[data-r="'+k+'"]'),chars=field('character'),target=field('object');
   for(const o of cast)chars.add(new Option(o.label+' · Zona '+((o.zone||0)+1),o.id));
   if(r.character&&!cast.some(o=>o.id===r.character))chars.add(new Option('Personaje que ya no está en el mapa',r.character));
   for(const o of pieces)target.add(new Option(o.label+' · Zona '+((o.zone||0)+1),o.id));
   if(r.object&&!pieces.some(o=>o.id===r.object))target.add(new Option('Pieza que ya no está en el mapa',r.object));
   function toggle(){for(const id of ['crystals','talk','near','message']){const visible=r.when===id||r.then===id,group=row.querySelector('[data-group="'+id+'"]');group.hidden=!visible;group.style.display=visible?'':'none';}}
   for(const k of ['when','then','count','character','object','text']){
    field(k).value=r[k]??(k==='count'?1:'');
    field(k).oninput=()=>{r[k]=k==='count'?field(k).valueAsNumber:field(k).value;toggle();note.textContent='Cambios de reglas sin aplicar.';};
   }
   row.querySelector('[data-r-remove]').onclick=()=>{rules.splice(i,1);paint();note.textContent='Cambios de reglas sin aplicar.';};
   toggle();list.append(row);
  });
 }
 add.onclick=()=>{let id;do{id='visual-'+(++cursor);}while(rules.some(r=>r.id===id));rules.push({id,when:'crystals',count:1,then:'portal',character:'',object:'',text:''});paint();note.textContent='Cambios de reglas sin aplicar.';list.lastElementChild?.querySelector('select')?.focus();};
 apply.onclick=async()=>{
  const missing=r=>r.when==='near'?!pieces.some(o=>o.id===r.object):r.when==='talk'?!cast.some(c=>c.id===r.character):!(Number.isInteger(r.count)&&r.count>=1&&r.count<=count);
  const i=rules.findIndex(missing);
  if(i>=0){
   const help={near:'elegí una pieza que siga en el mapa.',talk:'elegí un personaje disponible.',crystals:'elegí una cantidad de cristales que exista en tu mapa.'};
   note.textContent='Revisá la regla '+(i+1)+': '+help[rules[i].when];return;
  }
  const blank=rules.findIndex(r=>r.then==='message'&&!r.text?.trim());
  if(blank>=0){note.textContent='Escribí el mensaje de la regla '+(blank+1)+'.';return;}
  apply.disabled=true;
  try{await commitScene(studio,{...read(cfg,studio),rules3d:Studio3D.cleanRules(rules)},null,true);const result=document.querySelector('#k3d-rule-status');if(result)result.textContent='Reglas aplicadas. Probá el mundo y guardá el proyecto.';}
  catch(e){note.textContent=e.message;}
  finally{apply.disabled=inactive;}
 };
 const dangling=rules.some(r=>r.when==='near'&&!pieces.some(o=>o.id===r.object)||r.when==='talk'&&!cast.some(c=>c.id===r.character)||r.when==='crystals'&&r.count>count);
 if(dangling)note.textContent='Una regla apunta a una pieza o personaje que falta, o pide más cristales de los disponibles.';
 paint();section.append(wrapper);
}
function chooseStarter(studio){
 if(!studio.cloudReady||studio.busy)return;
 const cards=window.Krueka3DToolbox?.starterCatalog||[];
 const dialog=studio.dialog('Retos 3D listos para modificar','<p>Elegí un reto. Se abre como proyecto nuevo y no toca el que ya tenés.</p><div class="ks-scene-list">'+cards.map(c=>'<button type="button" class="ks-btn" data-k3d-starter="'+esc(c.id)+'"><b>'+esc(c.title)+'</b><small>'+esc(c.description)+'</small></button>').join('')+'</div>');
 dialog.querySelectorAll('[data-k3d-starter]').forEach(b=>b.onclick=async()=>{
  if(studio.busy)return;
  const id=b.dataset.k3dStarter,card=cards.find(c=>c.id===id),files=window.Krueka3DToolbox.starterWorld(id);
  if(!files||!card)return;
  const previous=studio.projectId;
  await studio.startProject(files,card.title);
  if(studio.projectId!==previous)studio.showTab('create');
 });
}
function builder(studio,el,cfg){
 const identity=(studio.sid?.()||'')+'|'+studio.projectId;
 if(identity!==draftOwner){draftOwner=identity;draftCode='';draftOpen=false;studio.builderCategory='ambiente';}
 const section=document.createElement('section');section.id='k3d-builder';section.className='ks-settings';
 section.innerHTML='<div class="ks-section-label">TU PROYECTO DE VIDEOJUEGO</div><h2>Construí tu mundo por partes</h2><p>Editá una pieza en primer plano, elegí dónde colocarla y probá el mundo. Nada cambia hasta confirmar.</p>'+
  '<div class="ks-scene-actions"><button type="button" class="ks-btn" id="k3d-new">＋ Nuevo mundo 3D</button><button type="button" class="ks-btn" id="k3d-projects">Mis proyectos</button><button type="button" class="ks-btn" id="k3d-save">Guardar proyecto</button><button type="button" class="ks-btn primary" id="k3d-play">▶ Probar mundo</button><button type="button" class="ks-btn" id="k3d-test-zone">Probar desde esta zona</button><button type="button" class="ks-btn" id="k3d-starters">Retos 3D</button><button type="button" class="ks-btn" id="k3d-edit">Editar una pieza</button><button type="button" class="ks-btn" id="k3d-build-cubes">＋ Crear con cubos</button><button type="button" class="ks-btn" id="k3d-import-design">Importar diseño 3D</button><input id="k3d-file-design" type="file" accept=".json,application/json" hidden></div>'+
  '<p class="ks-tip">Antes de salir, tocá «Guardar proyecto» y esperá la confirmación. La próxima clase, entrá con tu mismo código y abrilo en «Mis proyectos».</p><div id="k3d-zone-slot"></div><div id="k3d-scene-slot"></div><details open><summary>1. Elegí una plantilla</summary><label>Categoría <select id="k3d-category"></select></label><label>Plantilla <select id="k3d-piece"></select></label><p id="k3d-about"></p>'+
  '<div class="ks-scene-actions"><button type="button" class="ks-btn primary" id="k3d-apply-part">Agregar al mundo</button><button type="button" class="ks-btn" id="k3d-copy-code">Copiar plantilla</button><button type="button" class="ks-btn" id="k3d-hero" hidden>Usar como protagonista</button></div></details>'+
  '<details id="k3d-paste-panel"><summary>2. Pegar o editar una plantilla</summary><label>Código de la plantilla<textarea id="k3d-paste-code" rows="7" maxlength="16000" spellcheck="false"></textarea></label><p>Para cambiar un color, editá <code>color</code>. Para cambiar un molde, elegí antes otra plantilla o editá el tipo con un valor de la misma categoría. Pegá JSON, no JavaScript.</p><div class="ks-scene-actions"><button type="button" class="ks-btn primary" id="k3d-apply-paste">Revisar y agregar</button><button type="button" class="ks-btn" id="k3d-save-part">Guardar en mis plantillas</button></div></details>'+
  '<section><h3>3. Revisá el recorrido</h3><div id="k3d-diagnostico" role="status"></div></section><p id="k3d-build-result" class="ks-class-note" role="status"></p>';
 el.prepend(section);
 zonesPanel(studio,el,section.querySelector('#k3d-zone-slot'),cfg);
 const timer=document.createElement('section');timer.className='ks-settings';
 const label=document.createElement('label'),toggle=document.createElement('input'),timerNote=document.createElement('p');
 toggle.type='checkbox';toggle.id='k3d-untimed';toggle.checked=cfg.untimed===true;toggle.disabled=!studio.cloudReady||studio.busy;
 label.append(toggle,document.createTextNode(' Jugar sin límite de tiempo'));
 const gate=Studio3D.layout(cfg).gate,lowerBound=Math.max(0,Math.hypot(gate.x,gate.z-11)-2)/cfg.speed;
 timerNote.textContent=cfg.untimed===true?'El objetivo y las vidas siguen activos.':lowerBound>cfg.seconds?'La salida queda demasiado lejos para el tiempo actual, incluso yendo en línea recta. Activá esta opción o ajustá el recorrido.':'Opcional para recorridos largos. No cambia las vidas ni el objetivo.';
 const result=document.createElement('p');result.setAttribute('role','status');timer.append(label,timerNote,result);
 section.querySelector('#k3d-zone-slot').after(timer);
 if(cfg.cityPlan)timer.hidden=true;
 toggle.onchange=async()=>{
  toggle.disabled=true;
  try{await commitScene(studio,{...read(cfg,studio),untimed:toggle.checked},null,true);}
  catch(e){toggle.checked=cfg.untimed===true;result.textContent=e.message;}
  finally{toggle.disabled=false;}
 };
 rulesPanel(studio,timer,cfg);
 scenePanel(studio,section.querySelector('#k3d-scene-slot'),cfg);
 const query=id=>section.querySelector('#k3d-'+id);
 const say=msg=>{query('build-result').textContent=msg;};
 query('build-cubes').onclick=()=>{
  if(studio.busy||!studio.cloudReady)return;
  const target=captureDesign3DTarget(studio);
  try{openDesign3D(studio,{titulo:'Mi pieza de cubos',bloques:[{x:3,y:3,z:0,color:Studio3D.voxelPalette()[0]}]},target);}
  catch(error){if(section.isConnected)say('No se pudo abrir: '+error.message);}
 };
 const designBtn=query('import-design'),designFile=query('file-design');
 designBtn.onclick=()=>{if(studio.cloudReady&&!studio.busy)designFile.click();};
 designFile.onchange=async()=>{
  const file=designFile.files[0];designFile.value='';if(!file)return;
  const target=captureDesign3DTarget(studio);
  try{
   if(!file.name.toLowerCase().endsWith('.json')||file.size>64000)throw Error('Elegí un archivo JSON del Taller de diseño 3D de hasta 64 KB.');
   let raw;try{raw=JSON.parse(await file.text());}catch(_error){throw Error('El archivo no contiene un JSON válido.');}
   if(!section.isConnected)return;
   openDesign3D(studio,raw,target);
  }catch(error){if(section.isConnected)say('No se pudo importar: '+error.message);}
 };

 const built=library(),saved=customParts(studio);
 const all=[...built,...saved.map(p=>({...p,saved:true}))];
 const cat=query('category'),selector=query('piece'),paste=query('paste-code'),pastePanel=query('paste-panel');
 paste.value=draftCode;pastePanel.open=draftOpen;
 paste.oninput=()=>{draftCode=paste.value;};
 pastePanel.ontoggle=()=>{if(pastePanel.isConnected)draftOpen=pastePanel.open;};
 for(const [id,text] of categories)cat.add(new Option(text,id));
 if(categories.some(([id])=>id===studio.builderCategory))cat.value=studio.builderCategory;
 function options(){
  studio.builderCategory=cat.value;
  selector.replaceChildren(...all.map((p,i)=>p.category===cat.value?new Option(p.name+(p.saved?' · Tu copia':''),String(i)):null).filter(Boolean));description();
 }
 function selected(){const {saved:_saved,...p}=all[Number(selector.value)]||{};return p;}
 function description(){
  const p=selected();const counts=p.objects?.length||0,keys=Object.keys(p.settings||{});
  query('hero').hidden=p.category!=='personaje';
  query('apply-part').textContent=p.category==='personaje'?'Editar personaje':counts===1&&!keys.length?'Editar pieza':'Agregar al mundo';
  if(p.category==='personaje'){query('about').textContent='Primero personalizá el personaje en primer plano. Después elegí dónde colocarlo. «Usar como protagonista» cambia al que controlás.';return;}
  query('about').textContent=(counts?'Agrega '+counts+' objeto'+(counts===1?'':'s')+'. ':'')+
   (keys.length?'Ajusta: '+keys.map(k=>labels[k]).join(', ')+'. ':'')+
   (p.category==='vehiculo'||p.category==='prop'?'Decorativo: no se conduce ni activa acciones.':'Los objetos que ya tenés se conservan.');
 }
 const check=cfg.cityPlan?null:validate(cfg),roads=cfg.cityPlan?atZone(cfg,activeZone(studio,cfg)).filter(o=>o.type==='road'):null;
 const graph=roads?Studio3D.cityGraph(roads):null;
 const advice=graph?[graph.edges+' conexiones en este distrito. Para unir dos calles, usá X/Z en múltiplos de 3 y dejá tres unidades entre ellas. Mantené Y en 0 y no inclines la calle.',...(graph.nodes.length<roads.length?['Hay '+(roads.length-graph.nodes.length)+' tramos superpuestos, elevados o fuera de la cuadrícula. No tienen tráfico.']:[])]:[cfg.objects.length+' objetos en '+zonesOf(cfg).length+' zona'+(cfg.zones.length?'s':'')+' · '+check.crystals+' cristales',...(check.warnings.length?check.warnings:['Sin alertas básicas. Probá con las flechas y llegá al portal.'])];
 query('diagnostico').replaceChildren(...advice.map(text=>{
  const p=document.createElement('p');p.textContent=text;return p;
 }));
 if(studio.builderNotice){say(studio.builderNotice);studio.builderNotice='';}
 cat.onchange=options;selector.onchange=description;options();
 query('new').onclick=()=>newWorld(studio);query('projects').onclick=()=>studio.showProjects();
 query('save').onclick=async()=>{
  if(!studio.cloudReady||studio.busy){say('El guardado todavía no está disponible. Reintentá antes de salir.');return;}
  const id=studio.projectId,owner=studio.sid?.(),button=query('save');
  button.disabled=true;say('Guardando en Krueka…');
  try{
   const saved=await studio.save();
   if(!section.isConnected||studio.projectId!==id||studio.sid?.()!==owner)return;
   say(!saved?'No se pudo guardar. Reintentá antes de salir.':studio.dirty?'Hay cambios más recientes. Volvé a guardar antes de salir.':'✓ Proyecto y piezas guardados en Krueka. Podés continuar desde Mis proyectos.');
  }finally{button.disabled=false;}
 };
 query('play').onclick=()=>studio.playCurrent();
 query('starters').onclick=()=>chooseStarter(studio);
 query('test-zone').onclick=async()=>{
  const files=studio.files,project=studio.projectId,zone=activeZone(studio,cfg);
  try{
   const game=await characterEngine(studio,cfg.cityPlan||cfg.objects.some(o=>o.cityStyle),cfg.objects.some(o=>o.voxelModel),cfg.coastalPreview||cfg.objects.some(o=>o.houseProfile));
   if(!section.isConnected||files!==studio.files||project!==studio.projectId)return;
   studio.playFromZone(zone,game);
  }catch(e){say(e.message);}
 };
 query('edit').onclick=()=>focusPieceInspector();
 query('copy-code').onclick=async()=>{
  paste.value=draftCode=JSON.stringify(selected(),null,2);draftOpen=pastePanel.open=true;
  try{await navigator.clipboard.writeText(paste.value);say('Plantilla copiada. Podés editarla o pegarla en otro mundo 3D compatible.');}
  catch(_e){paste.focus();paste.select();say('Plantilla seleccionada. Usá Ctrl + C para copiarla.');}
 };
 async function apply(raw,protagonist=false){
  if(studio.busy||!studio.cloudReady)return;
  try{
   const p=parsePiece(raw);
   const upgrade=p.objects.some(o=>newTypes.includes(o.type))||protagonist||p.category==='movimiento';
   const before=read(cfg,studio),next=mergePiece(before,p,protagonist,activeZone(studio,before)),result=validate(next);
   if(!result.ok&&(p.category!=='personaje'||validate(before).ok))throw Error('Coherencia · '+result.warnings.find(w=>/bloquead|alcanzables|punto de salida/.test(w))+' No se aplicó el cambio.');
   studio.builderNotice='✓ '+p.name+' aplicado. Probá el mundo o usá Deshacer.';
   await commitScene(studio,next,next.objects.length>before.objects.length?next.objects.at(-1)?.id:null,upgrade);
  }catch(e){studio.builderNotice='';say(e.message);}
 }
 query('apply-part').onclick=()=>{
  const p=selected();
  if(p.category==='personaje')pieceEditor(studio,{type:'character',label:p.name.slice(0,32),avatarStyle:p.settings.avatarStyle,color:p.settings.avatarColor});
  else if(p.objects?.length===1&&!Object.keys(p.settings).length)pieceEditor(studio,p.objects[0]);
  else apply(JSON.stringify(p));
 };
 query('hero').onclick=()=>apply(JSON.stringify(selected()),true);
 query('apply-paste').onclick=()=>apply(paste.value);
 query('save-part').onclick=()=>{
  if(studio.busy||!studio.cloudReady)return;
  try{
   const p=parsePiece(paste.value),list=customParts(studio);
   if(list.length>=12)throw Error('Podés guardar hasta 12 plantillas propias por proyecto.');
   if(list.some(x=>x.name===p.name))throw Error('Ya guardaste una plantilla con ese nombre. Cambiá “name” para guardar esta versión.');
   const files=studio.validFiles({...studio.files,[MINE]:JSON.stringify([...list,p],null,2)});
   studio.builderNotice='✓ Parte guardada en la biblioteca de este proyecto. Pulsá Guardar proyecto para conservarla.';
   studio.checkpoint();studio.files=files;studio.changed();studio.refreshAll();studio.lock(false);
  }catch(e){say(e.message);}
 };
}
const sceneWithIAExample={version:1,category:'ambiente',name:'Patio de cristales',settings:{},objects:[
 {type:'tree',label:'Árbol del patio',x:-5,z:-4,size:1.6,height:3.2,color:'#46916a'},
 {type:'arch',label:'Entrada del patio',x:2,z:-5,size:2.8,height:3,color:'#b49a71'},
 {type:'crystal',label:'Cristal turquesa',x:-2,z:-3,size:.8,height:1,color:'#58dcec'},
 {type:'rock',label:'Piedra del sendero',x:4,z:-2,size:1.2,height:.7,color:'#74848b'},
 {type:'lamp',label:'Farola del jardín',x:5,z:3,size:1,height:2.8,color:'#e9ae63'}
]};
function parseSceneWithIA(text){
 if(typeof text!=='string'||text.length>16000)throw Error('Pegá una respuesta JSON de hasta 16.000 caracteres.');
 const raw=text.trim().replace(/^```(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n```$/i,'$1');
 const part=parsePiece(raw);
 if(part.category!=='ambiente'||Object.keys(part.settings).length||part.objects.length<1||part.objects.length>12)
  throw Error('Usá categoría ambiente, ajustes vacíos y de 1 a 12 piezas.');
 if(part.objects.some(o=>!['crate','wall','tree','rock','crystal','house','arch','pillar','lamp','road'].includes(o.type)))
  throw Error('El código pide un molde que no está incluido en este importador.');
 const places=new Set();
 for(const o of part.objects){const key=o.x+'|'+o.z;if(places.has(key))throw Error('Dos piezas usan el mismo lugar. Cambiá X o Z en el JSON.');places.add(key);}
 return part;
}
function sceneWithIAPrompt(idea){
 return 'Proponé una escena ficticia editable para Krueka. Idea: '+idea.trim()+'\nRespondé solo JSON, sin scripts, URLs ni archivos externos. Usá exactamente este formato y reemplazá las piezas por 1 a 12 piezas de tu propuesta:\n'+JSON.stringify(sceneWithIAExample,null,2)+'\nTipos posibles: crate, wall, tree, rock, crystal, house, arch, pillar, lamp, road. No cambies version, category ni settings. name hasta 48 caracteres, label hasta 32. X: -10 a 10. Z: -12 a 12. size: 0.4 a 4. height: 0.5 a 5. color: #RRGGBB. Cada pieza necesita su propio lugar.';
}
function bindSceneWithIA(studio,section){
 const get=id=>section.querySelector('#k3d-ia-'+id),idea=get('idea'),prompt=get('prompt'),input=get('input'),preview=get('preview'),status=get('status'),add=get('add');
 let prepared=null;
 const reset=()=>{prepared=null;add.disabled=true;preview.replaceChildren();};
 input.oninput=()=>{reset();status.textContent='';};
 function candidate(part,cfg,zone){
  const local=atZone(cfg,zone);
  if(part.objects.some(o=>local.some(other=>other.x===o.x&&other.z===o.z)))throw Error('Una pieza ocuparía un lugar que ya está usado. Cambiá X o Z o elegí una zona libre.');
  const next=mergePiece(cfg,part,false,zone),checked=validate(next);
  if(!checked.ok&&validate(cfg).ok)throw Error('La propuesta bloquearía un objetivo del juego. Cambiá la posición de las piezas.');
  return next;
 }
 get('prompt-btn').onclick=async()=>{
  if(!idea.value.trim()){status.textContent='Escribí primero tu idea.';idea.focus();return;}
  prompt.value=sceneWithIAPrompt(idea.value);prompt.hidden=false;
  try{await navigator.clipboard.writeText(prompt.value);status.textContent='Pedido copiado. El docente lo puede pegar en Gemini.';}
  catch(_e){prompt.focus();prompt.select();status.textContent='Copiá el pedido seleccionado con Ctrl + C.';}
 };
 get('example').onclick=()=>{input.value=JSON.stringify(sceneWithIAExample,null,2);input.dispatchEvent(new Event('input'));};
 get('review').onclick=()=>{
  reset();
  try{
   const target=captureDesign3DTarget(studio);
   if(!target)throw Error('Abrí un Mundo 3D y esperá a que termine el guardado.');
   const part=parseSceneWithIA(input.value),cfg=read(null,studio),zone=activeZone(studio,cfg);
   candidate(part,cfg,zone);
   const title=document.createElement('strong'),list=document.createElement('ul');
   title.textContent=part.name+' · '+part.objects.length+' piezas en la zona '+(zone+1);
   for(const o of part.objects){const li=document.createElement('li');li.textContent=o.label+' · X '+o.x+' · Z '+o.z;list.append(li);}
   preview.append(title,list);
   prepared={part,target,zone};add.disabled=false;status.textContent='Vista previa lista. Tu mundo todavía no cambió.';
  }catch(e){status.textContent=e.message;}
 };
 add.onclick=async()=>{
  if(!prepared||add.disabled)return;
  const {part,target,zone}=prepared,current=captureDesign3DTarget(studio);
  add.disabled=true;
  try{
   const cfg=read(null,studio);
   if(!current||current.owner!==target.owner||current.projectId!==target.projectId||current.config!==target.config||activeZone(studio,cfg)!==zone)
    throw Error('Cambió el mundo o la zona. Revisá la propuesta de nuevo.');
   const next=candidate(part,cfg,zone);
   studio.builderNotice='✓ '+part.objects.length+' piezas añadidas. Podés probar, guardar o deshacer en un paso.';
   await commitScene(studio,next,next.objects.at(-1)?.id);
   if(section.isConnected){reset();status.textContent='Piezas añadidas. Podés probar, guardar o deshacer.';}
  }catch(e){studio.builderNotice='';reset();status.textContent=e.message;}
 };
}
function append(studio,el,cfg){
 if(!el||!el.isConnected||el.querySelector('#k3d-toolbox'))return;
 const current=read(cfg,studio),check=validate(current),section=document.createElement('details');section.id='k3d-toolbox';section.className='ks-settings';
 const manual=document.createElement('details');manual.className='ks-settings';manual.id='k3d-manual';
 const label=document.createElement('summary');label.textContent='Editar piezas, posiciones y colores';
 manual.append(label,...Array.from(el.childNodes));el.append(manual);
 builder(studio,el,current);
 section.innerHTML='<summary>Banco de trabajo y herramientas de escena</summary>'+
 '<section id="k3d-native-bench" aria-labelledby="k3d-native-bench-title"><h3 id="k3d-native-bench-title">Banco de trabajo 3D de Krueka</h3>'+
 '<p>Construí una pieza en primer plano: agregá cubos, elegí su color y material, girala en la vista 3D y colocala en este mundo.</p>'+
 '<div class="ks-scene-actions"><button class="ks-btn primary" type="button" id="k3d-native-build">Construir pieza propia</button><button class="ks-btn" type="button" id="k3d-native-inspect">Abrir propiedades XYZ</button><button class="ks-btn" type="button" id="k3d-native-duplicate">Hacer una copia de la pieza</button></div>'+
 '<p id="k3d-native-note" class="ks-tip" role="status"></p>'+
 '<details id="k3d-scene-with-ia"><summary>Escena con IA · pegar una propuesta</summary>'+
 '<p>Imaginá una escena. El docente puede pedirle a Gemini una propuesta y pegar su respuesta acá. Krueka no envía datos ni necesita una clave. Las piezas se agregan a la zona, no la reemplazan.</p>'+
 '<label>Mi idea de escena<textarea id="k3d-ia-idea" rows="2" maxlength="600" placeholder="Por ejemplo: un patio con luces y un arco de piedra"></textarea></label>'+
 '<div class="ks-scene-actions"><button class="ks-btn" type="button" id="k3d-ia-prompt-btn">Copiar pedido para Gemini</button><button class="ks-btn" type="button" id="k3d-ia-example">Cargar ejemplo sin IA</button></div>'+
 '<textarea id="k3d-ia-prompt" rows="5" aria-label="Pedido para Gemini" readonly hidden></textarea>'+
 '<label>Respuesta JSON<textarea id="k3d-ia-input" rows="6" maxlength="16000" spellcheck="false"></textarea></label>'+
 '<div class="ks-scene-actions"><button class="ks-btn" type="button" id="k3d-ia-review">Revisar piezas</button><button class="ks-btn primary" type="button" id="k3d-ia-add" disabled>Agregar a esta zona</button></div>'+
 '<div id="k3d-ia-preview"></div><p id="k3d-ia-status" role="status"></p></details>'+

 '<h4>Practicá dentro de Krueka</h4><p>Los laboratorios se abren en otra pestaña de Krueka. Son prácticas separadas y no cambian este mundo.</p>'+
 '<div class="ks-scene-list">'+resources.map(r=>'<a class="ks-btn" href="'+r.url+'" target="_blank" rel="noopener" style="display:block;text-align:left;text-decoration:none"><b>'+esc(r.name)+'</b><small style="display:block;font-size:11px;opacity:.8">'+esc(r.detail)+'</small></a>').join('')+'</div></section>'+
  '<h3>Construí un mundo en minutos</h3><p>Elegí un escenario original para aprender cómo se distribuyen las casas, los caminos, los vehículos y los desafíos. Solo reemplaza la escena de este proyecto después de tu confirmación.</p>'+
 '<div class="ks-scene-actions">'+Object.entries(presets).map(([id,p])=>'<button class="ks-btn" type="button" data-preset="'+id+'">'+esc(p.name)+'</button>').join('')+'</div>'+
 '<h3>Comprobá tu nivel</h3><p>'+check.objects+' objetos · '+zonesOf(current).length+' zonas · '+check.crystals+' cristales · '+(check.route===null?'Ruta completa sin verificar':check.route?'Hay ruta al portal':'No se detecta una ruta al portal')+'</p>'+
 (check.warnings.length?'<ul>'+check.warnings.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p>✓ Sin advertencias básicas. Jugá la misión igualmente: esta comprobación no reemplaza una prueba real.</p>')+
 '<div class="ks-scene-actions"><button class="ks-btn" type="button" id="k3d-export">Descargar escena (.json)</button><button class="ks-btn" type="button" id="k3d-obj">Exportar geometría 3D (.obj)</button><button class="ks-btn" type="button" id="k3d-import">Abrir escena (.json)</button><input id="k3d-file" type="file" accept=".json,application/json" hidden></div>'+
 '<p class="ks-tip">Las escenas y los diseños de Krueka usan archivos JSON. OBJ solo exporta geometría estática, sin colores ni animaciones. No se importan archivos OBJ, GLB ni glTF.</p>'+
 '<p id="k3d-message" role="status" aria-live="polite"></p>';
 el.appendChild(section);
 const msg=s=>{const node=section.querySelector('#k3d-message');if(node)node.textContent=s;};
 const nativeNote=s=>{const node=section.querySelector('#k3d-native-note');if(node)node.textContent=s;};
 bindSceneWithIA(studio,section);
 section.querySelector('#k3d-native-build').onclick=()=>document.getElementById('k3d-build-cubes')?.click();
 section.querySelector('#k3d-native-inspect').onclick=()=>{
  focusPieceInspector(studio,studio.selectedSceneObject);
  if(!studio.selectedSceneObject)nativeNote('Elegí una pieza de la lista o de la escena para editarla.');
 };
 section.querySelector('#k3d-native-duplicate').onclick=()=>{
  if(studio.busy||!studio.cloudReady)return;
  if(!studio.selectedSceneObject||panelState.hero){nativeNote('Elegí primero la pieza que querés copiar.');return;}
  focusPieceInspector(studio,studio.selectedSceneObject);
  const button=document.getElementById('k3d-duplicate');
  if(button)button.click();else nativeNote('Elegí primero una pieza de esta zona.');
 };
 section.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
  const p=template(b.dataset.preset);if(!p)return;
  if(!confirm('Esta plantilla reemplazará los objetos de la zona seleccionada. Las otras zonas y proyectos no cambian. ¿Continuar?'))return;
  const zone=activeZone(studio,current),otherObjects=current.objects.filter(o=>zoneOf(o)!==zone);
  const next={...current,objects:otherObjects};
  try{
   const chosen=mergePiece(next,{category:'ambiente',name:'Plantilla',objects:p.objects,settings:{theme:p.theme,lighting:p.lighting}},false,zone);
   void commitScene(studio,chosen).catch(e=>msg(e.message));
  }catch(e){msg(e.message);}
 });
 section.querySelector('#k3d-export').onclick=()=>download({format:'krueka-scene',version:1,scene:current},'mi-escena-3d-krueka.json');
 section.querySelector('#k3d-obj').onclick=()=>{const blob=new Blob([exportObj(current)],{type:'text/plain'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='escenario-krueka.obj';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};
 section.querySelector('#k3d-import').onclick=()=>section.querySelector('#k3d-file').click();
 section.querySelector('#k3d-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(await importScene(studio,f))msg('Escena importada. Guardá y probá el juego.');}catch(error){msg('No se pudo importar: '+error.message);}};
}
function install(){
 if(!window.Studio3D||window.Studio3D.__toolboxReady)return false;
 const original=window.Studio3D.renderEditor;
 window.Studio3D.renderEditor=function(studio,el,cfg){
  const owner=(studio.sid?.()||'')+'|'+studio.projectId;
  if(studio.expansionOwner!==owner){studio.expansionOwner=owner;studio.expansionZone=0;}
  studio.expansionZone=activeZone(studio,Studio3D.normalise(cfg));
  const out=original(studio,el,cfg);
  if(panelOwner===owner&&panelState.hero&&cfg?.cityPlan!==true)studio.selectedSceneObject=null;
  append(studio,el,cfg);return out;
 };
 const studio=window.StudioIA;
 if(studio?.switchProject){
  const open=studio.switchProject;
  studio.switchProject=async function(id){const result=await open.apply(this,arguments);if(this.projectId===id&&StudioKits.read(this.files)?.kind==='explore3d')this.showTab('create');return result;};
 }
 if(studio&&typeof window.addEventListener==='function')installSceneDeletion(studio);
 window.Studio3D.__toolboxReady=true;return true;
}
function currentDeletionTarget(studio,id){
 const panel=document.getElementById('krueka-studio'),scene=panel?.querySelector('#k3d-scene-panel');
 const mode=panel?.querySelector('#kc-world-transport [data-world-action="mode"]');
 if(!scene||panel.hidden||panel.classList.contains('ks-play-only')||scene.closest('[hidden]')||
  panel.querySelector('#ks-dialog,#k3d-piece-editor,[role="dialog"][aria-modal="true"]:not([hidden])')||
  !mode||mode.disabled||!mode.textContent.includes('Jugar')||studio.tab!=='create'||studio.busy||!studio.cloudReady||
  !id||studio.selectedSceneObject!==id||panelState.hero)return null;
 const raw=StudioKits.read(studio.files);
 if(raw?.kind!=='explore3d')return null;
 const cfg=Studio3D.normalise(raw),o=atZone(cfg,activeZone(studio,cfg)).find(o=>o.id===id);
 return o?{cfg,o,panel}:null;
}
async function removeSelected(studio,id){
 const target=currentDeletionTarget(studio,id);if(!target)return false;
 const {cfg,o,panel}=target,ui=panelState;
 const note='✓ Quitaste «'+o.label+'». Podés usar Deshacer.';
 const focusEditor=panel.contains(document.activeElement)&&document.activeElement!==panel.querySelector('#ks-frame');
 ui.notice=note;
 try{
  // False clears selection rather than auto-selecting a neighbor on the same keystroke.
  await commitScene(studio,{...cfg,objects:cfg.objects.filter(piece=>piece.id!==id)},false);
  if(focusEditor)panel.querySelector('#k3d-undo')?.focus({preventScroll:true});
  return true;
 }catch(e){
  if(ui.notice===note)ui.notice='';
  const status=panel.querySelector('#k3d-scene-feedback');if(status)status.textContent=e.message;
  return false;
 }
}
function installSceneDeletion(studio){
 window.addEventListener('keydown',e=>{
  if(!e.isTrusted||e.defaultPrevented||e.key!=='Delete'||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const panel=document.getElementById('krueka-studio'),t=e.target;
  if(!panel?.contains(t)||t.isContentEditable||t.closest?.('input,textarea,select,[role="textbox"]'))return;
  const id=studio.selectedSceneObject;
  if(!currentDeletionTarget(studio,id))return;
  e.preventDefault();void removeSelected(studio,id);
 });
 window.addEventListener('message',e=>{
  const d=e.data,frame=document.getElementById('ks-frame'),revision=frame?.dataset.worldRevision;
  if(!e.isTrusted||d?.type!=='krueka-world-delete'||e.origin!=='null'||!frame?.isConnected||e.source!==frame.contentWindow||
   document.activeElement!==frame||!revision||d.revision!==revision||d.id!==studio.selectedSceneObject)return;
  void removeSelected(studio,d.id);
 });
}
function revealSceneInspector(studio){
 const panel=document.getElementById('krueka-studio');
 if(!studio||studio.busy||!studio.cloudReady||panel?.querySelector('#k3d-piece-editor'))return false;
 studio.showTab('create');
 panel?.querySelector('#kc-world-wide[aria-pressed="true"]')?.click();
 return true;
}
function focusHeroInspector(studio){
 if(revealSceneInspector(studio))document.getElementById('k3d-hero-properties')?.click();
}
function focusPieceInspector(studio,id){
 if(!revealSceneInspector(studio))return;
 if(id){
  const cfg=read({},studio),o=cfg.objects.find(piece=>piece.id===id);if(!o)return;
  const zone=zoneOf(o);
  if(studio.selectedSceneObject!==id||studio.expansionZone!==zone||panelState.hero){
   studio.selectedSceneObject=id;studio.expansionZone=zone;panelState.hero=false;panelState.props=true;
   studio.renderCreator();studio.showTab('create');
   const frame=document.getElementById('ks-frame');frame?.contentWindow?.postMessage({type:'krueka-scene-highlight',id},'*');
  }
 }
 const props=document.getElementById('k3d-properties');
 if(props){props.open=true;props.scrollIntoView({block:'nearest'});}
 else document.getElementById('k3d-scene-panel')?.scrollIntoView({block:'nearest'});
}
async function applyAxis(studio,id,key,value){
 const cfg=read({},studio),o=cfg.objects.find(piece=>piece.id===id);
 const field=Studio3D.pieceTransformGroups.flatMap(([,fields])=>fields).find(([name])=>name===key);
 if(!o||!field||typeof value!=='number'||!Number.isFinite(value)||value<field[2]||value>field[3]){
  throw Error('El eje o el valor no es válido para esta pieza.');
 }
 const patch=key==='x'||key==='z'?{[key]:value}:{transform:Studio3D.cleanPieceTransform({...o.transform,[key]:value})};
 await commitScene(studio,{...cfg,objects:cfg.objects.map(piece=>piece.id===id?{...piece,...patch}:piece)},id);
}
window.Krueka3DToolbox={editSelection:focusPieceInspector,focusHero:focusHeroInspector,applyAxis,MAX,chooseStarter,presets,resources,template,appendZone,validate,exportObj,importScene,parseDesign3D,captureDesign3DTarget,openDesign3D,install,library,parsePiece,mergePiece,initialWorld,newWorld,starterCatalog,starterWorld,coastalBuildings,newCoastalModel};
install();
})();