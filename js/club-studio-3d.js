/* Studio 3D: geometría propia, editor de escena y juego; sin servicios ni librerías externas. */
(function(){
'use strict';
if(window.Studio3D||!window.StudioKits)return;
function avatarProfiles(){
 return {
  robot:{name:'Robot violeta',color:'#a5b4fc',short:'Robot'},
  explorador:{name:'Explorador del bosque',color:'#4cae89',short:'Explorador'},
  piloto:{name:'Piloto celeste',color:'#4ca9e8',short:'Piloto'},
  minero:{name:'Minerito de bloques',color:'#e7a846',short:'Minero con lámpara',block:true},
  constructora:{name:'Constructora de cubos',color:'#ee8154',short:'Constructora con overol',block:true},
  aventurera:{name:'Aventurera pixel',color:'#7b66d9',short:'Aventurera con mochila',block:true},
  guardian:{name:'Guardián de obsidiana',color:'#6555a2',short:'Guardián luminoso',block:true},
  velocista:{name:'Velocista del circuito',color:'#f75a7e',short:'Velocista con zapatillas',block:true},
  astronauta:{name:'Astronauta de cubos',color:'#80baff',short:'Astronauta con visor',block:true},
  brote:{name:'Brote de cubos',color:'#79bf5e',short:'Criatura del bosque',block:true},
  aldeana:{name:'Aldeana del huerto',color:'#dc7857',short:'Aldeana con sombrero',block:true},
  'ribera-civil':{name:'Aldeano de referencia',color:'#88705b',short:'Aldeano de referencia',art:true,fallback:'explorador',scale:.91},
  'ribera-recolectora':{name:'Recolectora de la Ribera',color:'#947067',short:'Recolectora de la Ribera',art:true,fallback:'aldeana',scale:.88},
  'ribera-linea':{name:'Hombre de armas',color:'#b2ab91',short:'Hombre de armas',art:true,fallback:'guardian',scale:1},
  'ribera-guardian':{name:'Capitán de la Ribera',color:'#854b47',short:'Capitán de la Ribera',art:true,fallback:'guardian',scale:1},
  'ribera-arquero':{name:'Arquero del Monte',color:'#7c775b',short:'Arquero del Monte',art:true,fallback:'explorador',scale:1},
  'ribera-espadachin':{name:'Espadachín de la Ribera',color:'#826146',short:'Espadachín de la Ribera',art:true,fallback:'explorador',scale:1},
  'ribera-montado':{name:'Caballero montado de la Ribera',color:'#694b48',short:'Caballero montado de la Ribera',art:true,fallback:'guardian',scale:1.4},
  'ribera-estandarte':{name:'Portaestandarte Real',color:'#4c667b',short:'Portaestandarte Real',art:true,fallback:'guardian',scale:1.27}
 };
}
// Mesh shared by the world, the piece inspector and OBJ export. Local units
// are relative to the piece, so changing width or height affects all details.
function villageMesh(o,p,box,mesh,details=true){
  const s=o.size,h=o.height,wood='#473128',trim='#e3cba1',base='#84888b',glass='#456474';
  const B=(x,y,z,w,a,d,c,angle=0)=>box(p.x+x*s,y*h,p.z+z*s,w*s,a*h,d*s,c,angle);
  function roof(x,y,z,w,d,rise,th,c,across=false){
    const vs=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],[0,rise,-d/2],[0,rise,d/2]]
     .map(([a,b,f])=>[p.x+(x+(across?f:a))*s,(y+b)*h,p.z+(z+(across?-a:f))*s]);
    mesh(vs,[[0,1,2,3],[0,4,1],[3,2,5],[0,3,5,4],[1,4,5,2]],c);
    if(across)B(x,y+rise-th/4,z,d,.75*th,.055,c);
    else B(x,y+rise-th/4,z,.055,.75*th,d,c);
  }
  function windowAt(x,y,z,w=.15,a=.16){
    B(x,y-.018,z,w+.06,a+.035,.055,wood);B(x,y,z+.031,w,a,.012,glass);
    if(details){B(x,y,z+.041,.023,a,.014,trim);B(x,y+a*.44,z+.041,w,.019,.014,trim);B(x,y-.024,z+.039,w+.075,.022,.095,trim);}
  }
  if(o.type==='village-field'){
    for(const i of [-2,-1,0,1,2]){
      B(i*.164,0,0,.151,.06,.85,'#725136');
      for(const z of [-.24,.03,.28]){
        B(i*.164,.05,z,.116,.23,.212,o.color);
        if(details)B(i*.164,.28,z,.079,.04,.17,'#edc669');
      }
    }
    for(const i of [-.44,.44]){B(i,0,0,.036,.22,.036,wood);B(i,.10,0,.025,.061,.87,wood);for(const q of [-.40,.40])B(i,0,q,.045,.31,.05,wood);}
    return;
  }
  if(o.type==='village-square'){
    B(0,.018,0,1,.035,1,o.color);
    for(const i of [-.465,.465]){B(i,.052,0,.039,.035,1,base);B(0,.052,i,.91,.035,.039,base);}
    if(details)for(const i of [-.36,.36]){B(i,.048,.34,.17,.12,.067,wood);B(i,.048,-.34,.17,.12,.067,wood);}
    return;
  }
  B(0,0,0,.94,.085,.91,base);
  if(o.type==='village-keep'){
    const flag='#355f91',shade='#9b9787';
    B(0,.085,-.06,.74,.65,.65,o.color);
    B(0,.715,-.08,.79,.045,.66,shade);
    roof(0,.73,-.08,.72,.60,.26,.028,'#a14b3c',true);
    for(const x of [-.34,.34])for(const z of [-.31,.24]){
      B(x,.084,z,.25,.72,.26,o.color);
      B(x,.79,z,.29,.054,.30,shade);
      if(z>0){B(x,.841,z,.27,.105,.28,shade);roof(x,.945,z,.33,.335,.17,.026,'#853f38');}
      else for(const u of [-.092,.092])for(const v of [-.098,.098])B(x+u,.843,z+v,.076,.073,.076,o.color);
      if(details&&z>0){B(x,.35,z+.133,.036,.14,.015,wood);B(x,.55,z+.138,.071,.19,.016,flag);}
    }
    B(0,.083,.285,.25,.31,.05,wood);
    B(0,.40,.29,.28,.093,.056,shade);
    B(0,.13,.376,.32,.06,.12,base);B(0,.078,.43,.38,.05,.12,shade);
    windowAt(-.15,.489,.273,.072,.116);windowAt(.15,.489,.273,.072,.116);
    B(0,.94,-.11,.014,.25,.015,wood);B(.105,1.08,-.11,.208,.103,.017,flag);
  }else if(o.type==='village-market'){
    B(0,.085,-.02,.81,.56,.65,o.color);
    roof(0,.62,-.02,.95,.79,.29,.032,'#773b3b',true);
    B(0,.10,.345,.68,.33,.085,wood);
    B(0,.41,.36,.76,.041,.15,trim);
    for(const x of [-.38,.38])B(x,.07,.416,.045,.57,.045,wood);
    for(let i=0;i<6;i++)B(-.36+i*.144,.57,.365,.145,.047,.36,i%2?'#eee0af':'#a5483b');
    if(details){for(const x of [-.25,0,.25]){ B(x,.455,.377,.15,.044,.14,wood);B(x,.499,.379,.10,.052,.082,x===0?'#c86e4e':'#d8b864'); } }
  }else if(o.type==='village-mill'){
    B(0,.08,-.055,.57,.27,.55,base);B(0,.35,-.055,.51,.41,.49,o.color);
    roof(0,.75,-.055,.66,.62,.23,.032,'#853f38');
    B(0,.09,.237,.16,.27,.035,wood);windowAt(0,.45,.204,.13,.11);
    B(0,.69,.286,.11,.09,.15,wood);
    // Four static sails, intentionally no per-frame simulation.
    for(let i=0;i<4;i++){
      const angle=Math.PI/4+i*Math.PI/2,X=Math.cos(angle),Y=Math.sin(angle),length=.36;
      const sail=[[.10,-.035],[length,-.035],[length,.09],[.16,.06]]
       .map(([along,side])=>[p.x+(along*X-side*Y)*s,(.735+(along*Y+side*X)*.71)*h,p.z+.373*s]);
      mesh(sail,[[0,1,2,3]],'#eee2bd',true);
      if(details){const spar=[...sail.slice(0,2),...[[length,-.008],[.10,-.008]].map(([a,b])=>[p.x+(a*X-b*Y)*s,(.735+(a*Y+b*X)*.71)*h,p.z+.377*s])];mesh(spar,[[0,1,2,3]],wood);}
    }
  }else{
    const tall=o.type==='village-timber',wall=tall?.69:.60,z=.385;
    B(0,.08,0,tall?.77:.87,wall-.08,.76,o.color);
    roof(0,wall,0,tall?.89:.96,.91,tall?.29:.32,.03,tall?'#464d64':'#a14b3c',!tall);
    B(tall?.27:-.31,tall?.76:.64,-.21,.11,.32,.15,'#827370');
    B(tall?.27:-.31,tall?1.075:.955,-.21,.14,.033,.18,'#655751');
    B(tall?.15:-.12,.08,z,.19,.285,.043,wood);B(tall?.15:-.12,.079,z+.037,.24,.046,.1,'#b3a393');
    windowAt(tall?-.19:.22,.25,z);
    if(tall){windowAt(-.19,.49,z,.12,.125);windowAt(.19,.49,z,.12,.125);}
    if(details){
      if(tall){for(const x of [-.37,0,.37])B(x,.085,z-.014,.034,.60,.052,wood);B(0,.405,z-.007,.78,.036,.053,wood);B(0,.665,z-.009,.79,.029,.05,wood);}
      else{for(const x of [-.38,.38])B(x,.09,z-.018,.047,.51,.042,trim);B(.22,.208,z+.029,.31,.033,.11,'#7d5b40');for(const x of [.126,.20,.274])B(x,.242,z+.074,.063,.039,.036,'#9db767');}
      for(const x of [-.45,.45])B(x,.133,0,.035,.11,.79,base);
    }
  }
}
function normalise(raw){
  const profiles=avatarProfiles(),style=v=>typeof v==='string'&&Object.hasOwn(profiles,v)?v:'robot';
  const c=raw&&typeof raw==='object'?raw:{},num=(v,a,b,d)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):d;
  const color=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v))?String(v):d,ids=new Set();
  const themes=['station','forest','island'],theme=themes.includes(c.theme)?c.theme:'station';
  const zones=(Array.isArray(c.zones)?c.zones:[]).map((z,i)=>({name:String(z?.name||'Zona '+(i+2)).trim().slice(0,32)||'Zona '+(i+2),theme:themes.includes(z?.theme)?z.theme:theme}));
  const counts=Array(zones.length+1).fill(0);
  const objects=(Array.isArray(c.objects)?c.objects:[]).flatMap((o,i)=>{
    o=o&&typeof o==='object'?o:{};
    const zone=Number.isInteger(o.zone)&&o.zone>=0&&o.zone<=zones.length?o.zone:0;
    if(counts[zone]>=48)return [];counts[zone]++;
    let id=/^[a-z0-9-]{1,32}$/.test(String(o.id))?String(o.id):'object-'+i;let salt=0;while(ids.has(id))id='object-'+i+'-'+(++salt);ids.add(id);
    return {id,type:['crystal','crate','pillar','tree','drone','beacon','house','car','road','wall','rock','lamp','arch','mountain','airplane','shield','staff','character','village-cottage','village-timber','village-market','village-mill','village-keep','village-field','village-square'].includes(o.type)?o.type:'crate',label:String(o.label||'Objeto '+(i+1)).slice(0,32),x:num(o.x,-10,10,0),z:num(o.z,-12,12,0),size:num(o.size,.4,4,1),height:num(o.height,.5,5,1.5),color:color(o.color,'#67e8f9'),...(zone?{zone}:{}),...(o.type==='character'?{avatarStyle:style(o.avatarStyle)}:{})};
  });
  return {...c,kind:'explore3d',title:String(c.title||'Exploradores 3D').slice(0,60),theme,zones,lighting:['cryo','alert','sunset','daylight'].includes(c.lighting)?c.lighting:'cryo',avatarColor:color(c.avatarColor,'#a5b4fc'),avatarStyle:style(c.avatarStyle),jumpEnabled:c.jumpEnabled!==false,speed:num(c.speed,2,9,5),lives:Math.round(num(c.lives,1,9,3)),seconds:Math.round(num(c.seconds,30,300,120)),camera:c.camera==='orbit'?'orbit':'follow',quality:c.quality==='high'?'high':'low',landscape3d:c.landscape3d==='riverbank'?'riverbank':undefined,objects};
}
function runtime(isolated){
  'use strict';
  const cfg=normalise(window.KRUEKA_GAME),hud=document.getElementById('hud'),status=document.getElementById('status'),mode=document.getElementById('mode'),renderer=document.getElementById('renderer');
  document.getElementById('game-title').textContent=cfg.title;document.title=cfg.title;
  let canvas=document.getElementById('arena'),gl=null,ctx=null,program,buffer,projectionLocation,positionLocation,colorLocation,surfaceLocation,timeLocation;
  let player,collected,lives,time,invincible,elapsed,ended=false,paused=true,editing=true,last=0,lastDraw=0,yaw=.48,picked=null,drag=null,viewProjection;
  const keys={},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)};
  const light={cryo:{direction:[.5,1,.7],tint:[.5,.84,1],accent:'#67e8f9',bg:'#081329'},alert:{direction:[-.5,1,.3],tint:[1,.36,.3],accent:'#fb7185',bg:'#241025'},sunset:{direction:[-.8,.7,.5],tint:[1,.8,.5],accent:'#fbbf24',bg:'#212039'},daylight:{direction:[.75,1,.95],tint:[1,.96,.86],accent:'#f8df91',bg:'#8eafbf'}}[cfg.lighting];
  const palettes={station:{floor:'#192c46',edge:'#344a66',accent:'#4fbce7'},forest:{floor:'#244b3e',edge:'#18362f',accent:'#86efac'},island:{floor:'#354364',edge:'#63739b',accent:'#c4b5fd'}};
  const zones=[{name:'Zona inicial',theme:cfg.theme},...cfg.zones],step=28,lastZone=zones.length-1,gateZ=-12-step*lastZone;
  const worldZ=o=>o.z-step*(o.zone||0),zoneOf=z=>clamp(Math.floor((14-z)/step),0,lastZone);
  const crystals=cfg.objects.filter(o=>o.type==='crystal'),zoneObjects=zones.map((_,i)=>cfg.objects.filter(o=>(o.zone||0)===i));
  const isMeadow=theme=>cfg.lighting==='daylight'&&theme==='forest';
  const meadow={edge:'#59694a',floor:'#81985a',accent:'#dfd09b'};
  const ground=theme=>isMeadow(theme)?meadow:palettes[theme];
  let palette=ground(cfg.theme),viewZone=0,playerZone=0;
  document.body.style.setProperty('--accent',light.accent);document.body.style.background=light.bg;
  let model=null,drawQueued=false;
  function queueDraw(){if(!drawQueued){drawQueued=true;requestAnimationFrame(()=>{drawQueued=false;if(model)draw();});}}
  function cpu(){
    if(gl){const old=canvas;canvas=old.cloneNode(false);old.replaceWith(canvas);}gl=null;
    ctx=canvas.getContext('2d');renderer.textContent='Modo compatible · sin WebGL';
    if(!ctx){status.textContent='Este navegador no puede dibujar el escenario. Probá otra base del Studio.';return false;}return true;
  }
  try{
    gl=canvas.getContext('webgl',{alpha:false,antialias:cfg.quality==='high',powerPreference:'low-power'});
    if(gl){
      const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Shader no disponible');return s;};
      program=gl.createProgram();
      const vs=shader(gl.VERTEX_SHADER,`attribute vec3 aPosition; attribute vec3 aColor; attribute float aSurface;
uniform mat4 uVP; varying vec3 vColor; varying vec3 vWorld; varying float vDepth; varying float vSurface;
void main(){gl_Position=uVP*vec4(aPosition,1.0);vColor=aColor;vWorld=aPosition;vSurface=aSurface;vDepth=gl_Position.w;}`);
      const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;
varying vec3 vColor; varying vec3 vWorld; varying float vDepth; varying float vSurface;
uniform vec3 uFog; uniform float uClock;
float grit(vec2 i){vec3 p=fract(vec3(i.xyx)*vec3(.1031,.1077,.11369));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
void main(){
  vec3 col=vColor;float m=floor((vSurface+.25)/4.0);
  vec2 uv=vWorld.xz;float axis=mod(floor(vSurface+.25),4.0);
  if(axis>1.5) uv=vWorld.zy; else if(axis>.5) uv=vWorld.xy;
  float detail=1.0-smoothstep(26.0,82.0,vDepth);
  if(m>0.5&&m<1.5){
    float flora=.95+.085*grit(floor(uv*7.0))+.058*sin(uv.x*1.9+cos(uv.y*1.3))+.034*sin(uv.y*.59+uv.x*.71);
    col*=mix(1.0,flora,detail);
  }else if(m<4.5&&m>1.5){
    bool roof=m>2.5&&m<3.5;
    bool plaster=m>3.5;
    vec2 tiles=uv*(roof?vec2(4.3,6.2):plaster?vec2(4.0,4.0):vec2(3.0,4.2));
    tiles.x+=mod(floor(tiles.y),2.0)*.5;
    vec2 fracv=fract(tiles);
    float joint=min(min(fracv.x,1.0-fracv.x),min(fracv.y,1.0-fracv.y));
    float random=grit(floor(tiles));
    float ridge=smoothstep(0.02,.14,joint);
    float exposed=(.64+.16*random)+ridge*(.23+.14*random);
    if(plaster) exposed=.92+.12*grit(floor(uv*11.0));
    col*=mix(1.0,exposed,detail);
  }else if(m>4.5&&m<5.5){
    float phase=sin(uv.x*5.1+uv.y*9.3+1.95*sin(uv.y*.93+uv.x*1.3+uClock*.43)-uClock*1.1);
    float broken=sin(uv.x*3.8-uv.y*6.5+uClock*.89)*cos(uv.y*2.9+uv.x*.61);
    float wave=smoothstep(.65,1.0,phase)*smoothstep(.28,.96,broken);
    col*=.98+.12*sin(uv.x*.94-uv.y*.39)+.09*sin(uv.x*3.1+uv.y*4.7+uClock*.7);
    col=mix(col,vec3(.56,.79,.76),wave*.46*detail);
  }else if(m>5.5){
    col*=mix(1.0,.82+.23*grit(floor(uv*vec2(9.0,11.0)))+.13*sin(uv.x*29.5),detail);
  }
  float fog=clamp((vDepth-28.0)/60.0,0.0,0.75)*(m>.5?.22:1.0);
  gl_FragColor=vec4(mix(col,uFog,fog),1.0);
}`);
      gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Programa 3D no disponible');gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);
      buffer=gl.createBuffer();positionLocation=gl.getAttribLocation(program,'aPosition');colorLocation=gl.getAttribLocation(program,'aColor');surfaceLocation=gl.getAttribLocation(program,'aSurface');timeLocation=gl.getUniformLocation(program,'uClock');projectionLocation=gl.getUniformLocation(program,'uVP');gl.uniform3fv(gl.getUniformLocation(program,'uFog'),rgb(light.bg));gl.enable(gl.DEPTH_TEST);renderer.textContent='3D · WebGL';
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(cpu()){bindCanvas();if(isolated)queueDraw();}});
    }else if(!cpu())return;
  }catch(_e){if(!cpu())return;}
  function matrixMultiply(a,b){const out=new Float32Array(16);for(let col=0;col<4;col++)for(let row=0;row<4;row++)for(let k=0;k<4;k++)out[col*4+row]+=a[k*4+row]*b[col*4+k];return out;}
  function camera(){
    const follow=!editing&&cfg.camera==='follow',focus=isolated?Math.max(1.25,model.height*.58):0,target=isolated?[0,focus,0]:follow?[player.x,0,player.z-1]:[0,0,-step*(editing?viewZone:playerZone)],distance=isolated?Math.max(6,model.height*1.9,model.size*1.8,5.7/(canvas.width/canvas.height)):follow?19:30,eye=[target[0]+Math.sin(yaw)*distance,isolated?focus+1.65:follow?13:23,target[2]+Math.cos(yaw)*distance];
    const z=unit(sub(eye,target)),x=unit(cross([0,1,0],z)),y=cross(z,x),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
    const view=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
    const f=1/Math.tan(Math.PI/8),aspect=canvas.width/canvas.height,near=.1,far=100;
    const perspective=new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);viewProjection=matrixMultiply(perspective,view);
  }
  let triangles=[],drawLayer=0,material=0;const lightDirection=unit(light.direction);
  function triangle(a,b,c,color,glow){
    const n=unit(cross(sub(b,a),sub(c,a))),diffuse=Math.max(0,n.reduce((v,e,i)=>v+e*lightDirection[i],0));
    const base=rgb(color),lit=base.map((v,i)=>clamp(glow?v:v*(cfg.lighting==='daylight'?.66+diffuse*.46:.4+diffuse*.7)*(.6+light.tint[i]*.4),0,1));const axis=Math.abs(n[1])>=.37?0:Math.abs(n[2])>Math.abs(n[0])?1:2;
    triangles.push({p:[a,b,c],color:lit,layer:drawLayer,surface:material?material*4+axis:0});
  }
  function mesh(vertices,faces,color,glow){for(const face of faces)for(let i=1;i<face.length-1;i++)triangle(vertices[face[0]],vertices[face[i]],vertices[face[i+1]],color,glow);}
  function box(x,y,z,w,h,d,color,rotation=0,glow=false){
    const co=Math.cos(rotation),si=Math.sin(rotation),v=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]].map(p=>[x+p[0]*w/2*co+p[2]*d/2*si,y+p[1]*h,z-p[0]*w/2*si+p[2]*d/2*co]);
    mesh(v,[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],color,glow);
  }
  function pyramid(x,y,z,size,height,color){mesh([[x-size,y,z-size],[x+size,y,z-size],[x+size,y,z+size],[x-size,y,z+size],[x,y+height,z]],[[0,4,1],[1,4,2],[2,4,3],[3,4,0]],color);}
  function crystal(x,y,z,s,color){const a=elapsed*.8,co=Math.cos(a),si=Math.sin(a),v=[[0,-s,0],[s,0,0],[0,0,s],[-s,0,0],[0,0,-s],[0,s,0]].map(p=>[x+p[0]*co+p[2]*si,y+p[1],z-p[0]*si+p[2]*co]);mesh(v,[[0,2,1],[0,3,2],[0,4,3],[0,1,4],[5,1,2],[5,2,3],[5,3,4],[5,4,1]],color);}
  function objectPosition(o){return {x:o.x+(o.type==='drone'?Math.sin(elapsed*1.1+o.z)*1.5:0),z:worldZ(o)};}
  function ashTree(x,z,s,h,color){
    box(x,0,z,s*.15,h*.64,s*.16,'#776447');
    const tuft=(dx,dz,y,sz,tall,c)=>{
      const v=[[0,1,0],[-.52,.57,0],[0,.63,-.53],[.49,.54,0],[0,.58,.44],[0,0,0],[-.22,.93,.16],[.29,.87,-.17]]
        .map(([a,b,n])=>[x+(dx+a*sz)*s,(y+b*tall)*h,z+(dz+n*sz)*s]);
      mesh(v,[[0,2,7],[0,7,3],[0,3,4],[0,4,6],[6,4,1],[0,6,2],[6,1,2],[7,2,3],[5,1,2],[5,2,3],[5,3,4],[5,4,1]],c);
    };
    material=1;
    tuft(-.25,.06,.40,.86,.46,'#55783e');tuft(.26,-.058,.43,.91,.46,color);
    tuft(.02,.10,.51,1.03,.54,color);tuft(-.01,-.24,.49,.76,.52,'#6c9146');
    material=0;
  }
  function plazas(cx,cz,wide,deep){
    material=1;box(cx,-.065,cz,wide-.035,.065,deep-.035,meadow.floor);
    for(let i=0;i<12;i++){
      const x=cx+((i*37)%19-9)*1.1,z=cz+((i*23)%23+(i*5)%23-11);
      box(x,.003,z,.48+(i%3)*.36,.008,.54+(i%2)*.35,i%2?'#879e61':'#778e51',i*.64);
    }
    material=0;
  }
  function shadow(o,p){
    if(!(o.type.startsWith('village-')&&!['village-field','village-square'].includes(o.type))&&o.type!=='tree')return;
    const r=o.size*(o.type==='tree'?.29:.54),x=p.x-r*.19,z=p.z-r*.27;
    const shape=Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),.012,z+r*.94*Math.sin(i*Math.PI/4)]);
    mesh(shape,[[7,6,5,4,3,2,1,0]],'#50663e',true);
  }
  function dressed(o,p,details){
    const faces=(color,roof=false)=>{
      if(o.type==='village-field')return color==='#473128'?0:6;
      if(roof&&['#773b3b','#853f38','#464d64','#a14b3c'].includes(color))return 3;
      if(o.type==='village-square'||['#84888b','#9b9787','#827370','#655751'].includes(color))return 2;
      if(color===o.color)return o.type==='village-keep'?2:4;
      return 0;
    };
    villageMesh(o,p,(...args)=>{material=faces(args[6]);box(...args);material=0;},
      (vertices,indices,color,glow)=>{material=faces(color,true);mesh(vertices,indices,color,glow);material=0;},details);
  }
  function riverTerrain(zone,map,i){
    if(map.exits[i].some(e=>e.id==='right'))return;
    const {x,z}=zone;const crest=[],edge=[];
    for(let j=0;j<=14;j++){
      const u=j*2-14,bank=14.9+.6*Math.sin(u*.33)+.32*Math.cos(u*.67);
      edge.push([x+bank,-.39,z+u]);crest.push([x+11.985,-.012,z+u]);
    }
    drawLayer=0;material=2;
    for(let j=0;j<14;j++)mesh([crest[j],crest[j+1],edge[j+1],edge[j]],[[0,1,2,3]],j%3===0?'#8e8975':'#a49a79');
    material=5;box(x+21.9,-.445,z,14.5,.066,28,'#306f78');material=0;
    for(let j=0;j<12;j++){
      const u=j*2.4-13.0;
      material=2;
      const xx=x+13.9+.57*Math.cos(u*1.43),zz=z+u;
      const v=[[xx-.35,-.34,zz-.66],[xx+.60,-.38,zz-.5],[xx+.76,-.38,zz+.45],[xx-.45,-.09,zz+.55],[xx+.09,.38,zz+.06]];
      mesh(v,[[0,4,1],[1,4,2],[2,4,3],[3,4,0]],j%2?'#9a9783':'#7e8170');
      material=0;
    }
  }
  function objectMesh(o,p){const s=o.size;
      if(o.type==='crystal'){box(p.x,0,p.z,s,.15,s,palette.edge);crystal(p.x,1+Math.sin(elapsed*2+o.x)*.12,p.z,s*.45,o.color);}
      else if(o.type==='character'){avatar(p.x,0,p.z,o.color,o.avatarStyle,s,o.height/2);}
      else if(o.type==='tree'&&palette===meadow){ashTree(p.x,p.z,s,o.height,o.color);}
      else if(o.type==='tree'){box(p.x,0,p.z,s*.3,o.height*.45,s*.3,'#8b6650');pyramid(p.x,o.height*.25,p.z,s*.8,o.height*.85,o.color);pyramid(p.x,o.height*.6,p.z,s*.55,o.height*.7,o.color);}
      else if(o.type==='drone'){box(p.x,.8,p.z,s,.4,s*.65,o.color);box(p.x,.94,p.z+s*.33,s*.6,.12,.03,'#fb7185',0,true);box(p.x,.86,p.z,s*1.9,.07,.2,palette.edge,elapsed*4);}
      else if(o.type==='beacon'){box(p.x,0,p.z,s*.5,o.height,s*.5,palette.edge);crystal(p.x,o.height+.3,p.z,s*.45,o.color);}
      else if(o.type.startsWith('village-'))dressed(o,p,isolated||cfg.quality==='high'||(editing?(o.zone||0)===viewZone:(o.zone||0)===playerZone));
      else if(o.type==='house'){box(p.x,0,p.z,s,o.height*.75,s,o.color);pyramid(p.x,o.height*.75,p.z,s*.72,o.height*.32,'#ac6555');box(p.x,0,p.z+s*.505,s*.24,o.height*.52,.08,'#eac18a');box(p.x-s*.28,o.height*.34,p.z+s*.52,s*.2,.18,.06,'#9ed9f2');}
      else if(o.type==='car'){box(p.x,.2,p.z,s*.95,o.height*.3,s*1.6,o.color);box(p.x,o.height*.28+.18,p.z,s*.68,o.height*.34,s*.83,'#8ab6cf');for(const dx of [-.36,.36])for(const dz of [-.55,.55])box(p.x+dx*s,.02,p.z+dz*s,s*.16,s*.32,s*.3,'#182334');box(p.x,o.height*.3,p.z+s*.82,s*.6,.08,.04,'#fff7c2',0,true);}
      else if(o.type==='mountain'){pyramid(p.x,0,p.z,s*.73,o.height,o.color);pyramid(p.x,o.height*.72,p.z,s*.205,o.height*.28,'#edeefa');}
      else if(o.type==='airplane'){box(p.x,.27,p.z,s*.24,o.height*.42,s*1.27,o.color);box(p.x,.39,p.z,s*1.52,.12,s*.32,o.color);box(p.x,.71,p.z+.46*s,s*.09,o.height*.41,s*.24,o.color);box(p.x,.48,p.z-.32*s,s*.22,o.height*.23,s*.45,'#7db8d9');}
      else if(o.type==='shield'){box(p.x,0,p.z,s*.45,.12,s*.42,palette.edge);box(p.x,.24,p.z,s*.7,o.height,.17,o.color);box(p.x,.25,p.z+.11,s*.12,o.height*.88,.06,'#fde68a');}
      else if(o.type==='staff'){box(p.x,0,p.z,s*.43,.12,s*.43,palette.edge);box(p.x,.1,p.z,s*.12,o.height,s*.12,o.color);crystal(p.x,o.height+.18,p.z,s*.22,o.color);}
      else if(o.type==='road'&&palette===meadow){
        material=2;box(p.x,.017,p.z,s,.041,s*1.8,o.color);
        for(const side of [-1,1])box(p.x+side*s*.455,.059,p.z,s*.09,.024,s*1.8,'#baa179');
        for(let i=0;i<6;i++)for(let j=0;j<3;j++)box(p.x+(j-1)*s*.259+(i%2)*s*.038,.06,p.z+(i-2.5)*s*.283,s*.231,.013,s*.237,['#b8a481','#c4ad8c','#ab9672'][(i+j*2)%3],j%2?.025:-.016);
        material=0;
      }
      else if(o.type==='road'){box(p.x,-.025,p.z,s,.06,s*1.8,o.color);for(let i=-1;i<=1;i++)box(p.x,.01,p.z+i*s*.52,s*.07,.015,s*.23,'#f6db85');}
      else if(o.type==='wall'){box(p.x,0,p.z,s,o.height,s*.24,o.color);box(p.x,o.height-.12,p.z,s*1.08,.12,s*.32,palette.edge);}
      else if(o.type==='rock'){pyramid(p.x,0,p.z,s*.58,o.height*.95,o.color);box(p.x,0,p.z,s*.48,o.height*.25,s*.48,palette.edge);}
      else if(o.type==='lamp'){box(p.x,0,p.z,s*.15,o.height,s*.15,'#526477');box(p.x,o.height-.15,p.z,s*.62,.12,s*.5,o.color);box(p.x,o.height-.29,p.z,s*.46,.12,s*.38,'#ffe9a1',0,true);}
      else if(o.type==='arch'){box(p.x-s*.42,0,p.z,s*.18,o.height,s*.35,o.color);box(p.x+s*.42,0,p.z,s*.18,o.height,s*.35,o.color);box(p.x,o.height-.19,p.z,s*1.05,.22,s*.44,o.color);}
      else{box(p.x,0,p.z,s,o.height,s,o.color);box(p.x,o.height-.15,p.z,s*1.02,.12,s*1.02,palette.edge);}
  }
  function geometry(){
    triangles=[];drawLayer=0;
    if(isolated){
      box(0,-.12,0,4.4,.1,4.4,palette.edge);drawLayer=1;
      objectMesh(model,{x:0,z:0});return;
    }
    const nearby=editing?viewZone:playerZone;
    for(let i=Math.max(0,nearby-1);i<=Math.min(lastZone,nearby+1);i++){
      const terrain=zones[i].theme,offset=-i*step;palette=ground(terrain);
      drawLayer=0;box(0,-.65,offset,24,.6,28,palette.edge);
      drawLayer=1;
      if(isMeadow(terrain))plazas(0,offset,24,28);
      else for(let x=-10;x<=10;x+=4)for(let z=-12;z<=12;z+=4)box(x,-.06,z+offset,3.94,.06,3.94,((x+z)/4)%2?palette.floor:palette.edge);
      if(i<lastZone){
        box(0,-.04,offset-14,21,.035,.36,palette.accent,0,true);
        for(const x of [-8,8]){box(x,0,offset-14,.2,1.7,.2,palette.edge);box(x,1.7,offset-14,.35,.3,.35,palette.accent,0,true);}
      }
      drawLayer=2;
      for(let local=-12;local<=12;local+=4){
        const z=local+offset;
        if(terrain==='station'){for(const x of [-11,11]){box(x,0,z,.5,3,.6,palette.edge);box(x,.3,z,.55,2.3,.2,light.accent,0,true);}box(0,-.02,z,.04,.02,3.8,light.accent,0,true);}
        else if(isMeadow(terrain)){if((local+12)%8===0)for(const x of [-10.8,10.8])ashTree(x,z,1.9,2.65,local%3?'#6b8548':'#527b4e');}
        else if(terrain==='forest')for(const x of [-11,11]){box(x,0,z,.4,1,.4,'#715843');pyramid(x,.8,z,1.3,2.8,'#296b54');}
        else for(const x of [-11,11])crystal(x,.4,z,.4,'#c4b5fd');
      }
      for(const o of zoneObjects[i]){
        if(o.type==='crystal'&&collected.has(o.id))continue;
        const p=objectPosition(o),s=o.size;if(palette===meadow){drawLayer=1;shadow(o,p);drawLayer=2;}objectMesh(o,p);
        if(picked===o.id){box(p.x,-.01,p.z,s+1,.08,.06,'#fde68a',0,true);box(p.x,-.01,p.z,.06,.08,s+1,'#fde68a',0,true);}
      }
    }
    if(lastZone<=nearby+1){
      palette=palettes[zones[lastZone].theme];
      const gate=collected.size===crystals.length?'#86efac':'#8b9ab1';
      box(-1.3,0,gateZ,.4,3,.4,palette.edge);box(1.3,0,gateZ,.4,3,.4,palette.edge);box(0,2.6,gateZ,3,.4,.4,gate,0,true);box(0,.02,gateZ+.3,2.6,.05,1.3,gate);
    }
    if(Math.abs(playerZone-nearby)>1)return;
    palette=palettes[zones[playerZone].theme];
    const x=player.x,y=player.y,z=player.z,walk=Math.sin(elapsed*9)*(keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown||keys.w||keys.a||keys.s||keys.d?1:0);
    avatar(x,y,z,cfg.avatarColor,cfg.avatarStyle,1,1,player.angle,walk);
  }
  const profiles=avatarProfiles();
  function avatar(x,y,z,color,style,s,h,angle=0,walk=0){
    style=profiles[style]?.fallback||style;
    if(['minero','constructora','aventurera','guardian','velocista','astronauta','brote','aldeana'].includes(style)){
      blockAvatar(x,y,z,color,style,s,h,angle,walk);return;
    }
    box(x,y+.5*h,z,.65*s,.7*h,.45*s,color,angle);
    box(x,y+1.22*h,z,.64*s,.48*h,.55*s,color,angle);
    box(x,y+1.32*h,z+.3*s,.45*s,.2*h,.05*s,'#67e8f9',angle,true);
    for(const dir of [-1,1]){
      box(x+dir*.2*s,y+Math.max(0,dir*walk*.1)*h,z,.22*s,.5*h,.28*s,palette.edge);
      box(x+dir*.45*s,y+(.55-dir*walk*.08)*h,z,.18*s,.55*h,.22*s,color);
    }
    if(style==='piloto'){box(x,y+1.62*h,z,.7*s,.17*h,.6*s,'#e2e8f0',angle);box(x,y+.65*h,z-.26*s,.46*s,.53*h,.25*s,'#334155',angle);}
    else if(style==='explorador'){box(x,y+1.6*h,z,.84*s,.09*h,.69*s,'#db9a63',angle);box(x,y+1.67*h,z,.48*s,.21*h,.46*s,'#957153',angle);}
    else{box(x,y+1.7*h,z,.08*s,.25*h,.08*s,palette.edge);crystal(x,y+1.97*h,z,.1*s,light.accent);}
  }
  function blockAvatar(x,y,z,color,style,s,h,angle,walk){
    const co=Math.cos(angle),si=Math.sin(angle);
    const part=(dx,dy,dz,w,t,d,tone,lit=false)=>box(x+(dx*co+dz*si)*s,y+dy*h,z+(-dx*si+dz*co)*s,w*s,t*h,d*s,tone,angle,lit);
    const bulky=style==='guardian'||style==='astronauta',fast=style==='velocista';
    const face=style==='guardian'?'#2f294f':style==='brote'?'#637f35':style==='astronauta'?'#dceafa':style==='minero'?'#a97758':style==='constructora'?'#9a654d':'#dbab85';
    const pants=style==='guardian'?'#3b315c':style==='brote'?'#715938':style==='aldeana'?'#816851':style==='astronauta'?'#e1eaf5':'#29384f';
    const arm=bulky?.26:.20,body=bulky?.76:.63,head=bulky?.69:.59,shoe=fast?'#f8edcf':'#202938';
    for(const dir of [-1,1]){
      const bounce=Math.max(0,dir*walk*.10);
      part(dir*.19,.11+bounce,-dir*walk*.08,.27,.45,.35,pants);
      part(dir*.19,.02+bounce,.065-dir*walk*.08,.30,.13,.45,style==='brote'?'#5b472b':shoe);
      if(fast)part(dir*.19,.1+bounce,.29-dir*walk*.08,.23,.05,.025,color,true);
      part(dir*(body*.5+arm*.52),.63+dir*walk*.06,0,arm,.48,.32,color);
      part(dir*(body*.5+arm*.52),.49+dir*walk*.06,0,arm*.93,.18,.31,bulky||style==='constructora'?'#dceafa':face);
    }
    part(0,.56,0,body,.60,.43,color);
    part(0,1.17,0,head,.53,.55,face);
    if(style==='astronauta'){
      part(0,1.16,0,head+.11,.61,.64,'#deeaf5');
      part(0,1.28,.33,.60,.34,.10,'#182d53');
      part(-.13,1.52,.39,.29,.038,.012,'#a0ecf7',true);
      part(0,.61,-.33,.55,.58,.30,color);
      part(0,.80,.23,.28,.19,.04,'#293b58');
      part(0,.91,.257,.17,.045,.015,'#68e6c3',true);
    }else if(style==='guardian'){
      part(0,1.17,.28,.52,.16,.062,'#272137');
      for(const dir of [-1,1]){part(dir*.26,1.70,0,.18,.22,.26,color);part(dir*.14,1.22,.325,.12,.058,.025,'#a7f3f0',true);part(dir*.44,1.02,0,.28,.18,.42,'#42376b');}
      part(0,.77,.234,.35,.25,.09,'#42376b');part(0,.82,.286,.15,.14,.035,'#c4abff',true);
    }else{
      for(const dir of [-1,1])part(dir*.13,1.37,.285,.073,.07,.024,'#30243a');
      part(0,1.245,.285,.115,.030,.021,'#5b3943');
      if(style==='minero'||style==='constructora'){
        part(0,1.62,.02,.72,.09,.64,style==='minero'?'#be7c29':'#e7aa49');
        part(0,1.70,.02,.58,.17,.53,style==='minero'?'#dca33f':'#fac45f');
        if(style==='minero'){part(0,1.69,.33,.23,.18,.11,'#364150');part(0,1.73,.394,.135,.10,.028,'#fff1a7',true);}
        else{for(const dir of [-1,1]){part(dir*.17,.71,.227,.085,.38,.035,'#37486a');part(dir*.17,.84,.253,.062,.055,.02,'#ffd27f');}part(0,.65,.239,.38,.20,.04,'#37486a');}
      }else if(style==='aventurera'){
        part(0,1.58,-.045,.63,.19,.61,'#603d35');part(0,1.49,.28,.64,.088,.075,color);
        part(0,.68,-.34,.53,.45,.33,'#614e7c');part(0,.72,-.515,.32,.18,.04,'#bdb1df');
      }else if(style==='velocista'){
        part(0,1.60,-.016,.60,.16,.57,'#58404c');part(0,1.49,.29,.63,.09,.061,color);
        part(0,.78,.227,.28,.28,.034,'#f0e4ce');part(0,.91,.253,.15,.052,.012,color);
      }else if(style==='brote'){
        part(-.14,1.65,-.03,.15,.39,.16,'#40734e');part(-.25,1.89,0,.28,.12,.20,color);
        part(.22,1.62,-.02,.18,.22,.23,'#589864');part(0,.80,.229,.32,.26,.04,'#b3d271');
      }else{
        part(0,1.59,.01,.92,.092,.74,'#e5bc70');part(0,1.68,.02,.59,.23,.53,'#c29352');
        part(0,1.69,.295,.60,.07,.047,color);part(0,.61,.234,.43,.35,.053,'#e9d2a2');
      }
    }
  }
  function project(v){const m=viewProjection,x=v[0],y=v[1],z=v[2],w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=.1)return null;return {x:(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/w)*canvas.width/2,y:(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)*canvas.height/2,depth:w};}
  function draw(){
    const r=canvas.getBoundingClientRect(),limit=cfg.quality==='high'?960:720,w=Math.max(1,Math.round(Math.min(limit,r.width||720))),h=Math.max(1,Math.round(w*(r.height||450)/(r.width||720)));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}camera();geometry();
    if(gl){
      const data=new Float32Array(triangles.length*21);let i=0;for(const t of triangles)for(const p of t.p){data.set(p,i);data.set(t.color,i+3);data[i+6]=t.surface;i+=7;}
      gl.viewport(0,0,w,h);const bg=rgb(light.bg);gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix4fv(projectionLocation,false,viewProjection);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(positionLocation);gl.vertexAttribPointer(positionLocation,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(colorLocation);gl.vertexAttribPointer(colorLocation,3,gl.FLOAT,false,28,12);gl.enableVertexAttribArray(surfaceLocation);gl.vertexAttribPointer(surfaceLocation,1,gl.FLOAT,false,28,24);gl.uniform1f(timeLocation,elapsed%100);gl.drawArrays(gl.TRIANGLES,0,triangles.length*3);
    }else{
      ctx.fillStyle=light.bg;ctx.fillRect(0,0,w,h);const faces=triangles.map(t=>({p:t.p.map(project),color:t.color,layer:t.layer})).filter(t=>t.p.every(Boolean));faces.sort((a,b)=>a.layer-b.layer||b.p.reduce((n,p)=>n+p.depth,0)-a.p.reduce((n,p)=>n+p.depth,0));
      for(const t of faces){ctx.fillStyle='rgb('+t.color.map(v=>Math.round(v*255)).join(',')+')';ctx.beginPath();t.p.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();}
    }
    if(!isolated){const i=editing?viewZone:playerZone;const note=(lastZone?'Zona '+(i+1)+' / '+zones.length+' · '+zones[i].name+' · ':'')+'Cristales '+collected.size+' / '+crystals.length+' · Vidas '+lives+' · '+Math.max(0,Math.ceil(time))+' s';if(hud.textContent!==note)hud.textContent=note;}
  }
  function reset(){player={x:0,y:0,z:11,vy:0,angle:0};playerZone=0;collected=new Set();lives=cfg.lives;time=cfg.seconds;elapsed=0;invincible=0;ended=false;paused=true;editing=true;last=0;Object.keys(keys).forEach(k=>keys[k]=false);mode.textContent='▶ Jugar';status.textContent='Vista de edición: arrastrá para girar; tocá un objeto para editarlo en Krueka.';}
  function blocked(x,z){return cfg.objects.some(o=>(['crate','pillar','tree','house','car','wall','rock','lamp','mountain','airplane'].includes(o.type)||o.type.startsWith('village-')&&!['village-field','village-square'].includes(o.type))&&player.y<o.height-.1&&Math.abs(x-o.x)<(o.type==='tree'?o.size*.25:o.size*.5)+.3&&Math.abs(z-worldZ(o))<(o.type==='tree'?o.size*.25:o.size*.5)+.3);}
  function update(dt){
    elapsed+=dt;if(paused||ended)return;time-=dt;invincible=Math.max(0,invincible-dt);if(time<=0){ended=true;status.textContent='Se terminó el tiempo. Ajustá el recorrido o intentá otra vez.';return;}
    let dx=Number(!!(keys.ArrowRight||keys.d))-Number(!!(keys.ArrowLeft||keys.a)),dz=Number(!!(keys.ArrowDown||keys.s))-Number(!!(keys.ArrowUp||keys.w)),length=Math.hypot(dx,dz)||1;dx=dx/length*cfg.speed*dt;dz=dz/length*cfg.speed*dt;
    if(!blocked(player.x+dx,player.z))player.x=clamp(player.x+dx,-10.5,10.5);if(!blocked(player.x,player.z+dz))player.z=clamp(player.z+dz,gateZ-.5,12.5);if(dx||dz)player.angle=Math.atan2(dx,dz);
    const entered=zoneOf(player.z);
    if(entered!==playerZone){playerZone=entered;status.textContent='Entraste en '+zones[entered].name+'. Podés volver por el mismo camino.';}
    if(cfg.jumpEnabled){if((keys[' ']||keys.jump)&&player.y===0)player.vy=7;}player.vy-=18*dt;player.y=Math.max(0,player.y+player.vy*dt);if(player.y===0)player.vy=0;
    for(const o of cfg.objects){const p=objectPosition(o),near=Math.hypot(player.x-p.x,player.z-p.z);
      if(o.type==='crystal'&&near<o.size*.6+.4&&!collected.has(o.id)){collected.add(o.id);status.textContent=collected.size===crystals.length?'¡Abriste el portal! Llegá al arco de la última zona.':'Cristal encontrado. Buscá el siguiente.';}
      if(o.type==='drone'&&near<o.size*.6+.35&&player.y<1.3&&invincible===0){lives--;invincible=1.8;if(lives<=0){ended=true;status.textContent='Fin del intento. Podés mover obstáculos y probar una ruta distinta.';}}
    }
    if(collected.size===crystals.length&&Math.abs(player.x)<1.4&&player.z<gateZ+1){ended=true;status.textContent='¡Misión cumplida! Construiste, probaste y exploraste tu mundo 3D.';}
  }
  function bindCanvas(){
    canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,lastX:e.clientX,moved:false};canvas.setPointerCapture(e.pointerId);canvas.focus();};
    canvas.onpointermove=e=>{if(!drag)return;const delta=e.clientX-drag.lastX;drag.moved=drag.moved||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7;yaw-=delta*(isolated?.011:.007);drag.lastX=e.clientX;if(isolated)queueDraw();};
    canvas.onpointerup=e=>{if(!isolated&&drag&&!drag.moved&&editing){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;let best=null,distance=45;for(const o of zoneObjects[viewZone]){const p=project([o.x,o.type==='crystal'?1:o.height/2,worldZ(o)]);if(p){const d=Math.hypot(p.x-x,p.y-y);if(d<distance){best=o.id;distance=d;}}}if(best){picked=best;parent.postMessage({type:'krueka-scene-select',id:best},'*');}}drag=null;};
    canvas.onpointercancel=()=>drag=null;
  }
  if(isolated){
    elapsed=0;
    bindCanvas();
    addEventListener('message',e=>{
      if(e.source!==parent||e.data?.type!=='krueka-piece-model')return;
      model=normalise({objects:[e.data.object]}).objects[0];
      document.body.dataset.piece=model.type;
      queueDraw();
    });
    addEventListener('resize',queueDraw);
    document.getElementById('rotate-left').onclick=()=>{yaw+=.35;queueDraw();};
    document.getElementById('rotate-right').onclick=()=>{yaw-=.35;queueDraw();};
    return;
  }
  addEventListener('message',e=>{
    if(e.source!==parent)return;
    if(e.data?.type==='krueka-scene-zone'&&Number.isInteger(e.data.zone)){viewZone=clamp(e.data.zone,0,lastZone);picked=null;}
    else if(e.data?.type==='krueka-scene-highlight'){const object=cfg.objects.find(o=>o.id===e.data.id);picked=object?.id||null;if(object)viewZone=object.zone||0;}
  });
  addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();keys[e.key.length===1?e.key.toLowerCase():e.key]=true;});
  addEventListener('keyup',e=>keys[e.key.length===1?e.key.toLowerCase():e.key]=false);addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!editing&&!ended){paused=true;document.getElementById('pause').textContent='Continuar';}});
  document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true;};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[b.dataset.key]=false;});
  mode.onclick=()=>{editing=!editing;paused=editing;mode.textContent=editing?'▶ Jugar':'✎ Editar escena';document.getElementById('pause').textContent='Pausar';status.textContent=editing?'Vista de edición: arrastrá para girar; tocá un objeto para seleccionarlo.':'Flechas o WASD para explorar; Espacio para saltar. Juntá los cristales y llegá al portal.';};
  document.getElementById('pause').onclick=()=>{if(editing||ended)return;paused=!paused;document.getElementById('pause').textContent=paused?'Continuar':'Pausar';};document.getElementById('restart').onclick=reset;
  document.getElementById('rotate-left').onclick=()=>yaw+=.25;document.getElementById('rotate-right').onclick=()=>yaw-=.25;
  reset();bindCanvas();function frame(now){const dt=last?Math.min((now-last)/1000,.06):0;last=now;update(dt);if(now-lastDraw>=1000/30){draw();lastDraw=now;}requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
// La cámara de inspección solo cambia la proyección: no toca el archivo de
// escena, la posición del jugador, las reglas ni el estado guardado.
function mountInspectionCamera(){
  const turn=document.querySelector('.camera'),stage=turn?.closest('.stage');
  if(!stage)return;
  const bar=document.createElement('div');bar.className='kr-inspect-view';bar.setAttribute('role','group');bar.setAttribute('aria-label','Cámara de la zona');
  bar.innerHTML='<b>Vista 3D</b><button type="button" id="kr-view-out" aria-label="Alejar zona">−</button><output id="kr-view-level" aria-label="Zoom de la zona">100%</output><button type="button" id="kr-view-in" aria-label="Acercar zona">＋</button><button type="button" id="kr-view-pan" aria-pressed="false" title="Arrastrá el escenario para mover la vista">Mover vista</button><button type="button" id="kr-view-reset">Centrar</button>';
  stage.before(bar);
  const style=document.createElement('style');
  style.textContent='.kr-inspect-view{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0;color:#e6f0fa;font:12px system-ui}.kr-inspect-view b{color:#b8d1e7;margin-right:2px}.kr-inspect-view button{min-width:42px;min-height:42px;padding:6px 9px}.kr-inspect-view button:disabled{opacity:.5;cursor:default}.kr-inspect-view button[aria-pressed=true]{background:var(--accent);color:#082437}.kr-inspect-view :focus-visible{outline:2px solid #fef08a;outline-offset:2px}.kr-inspect-view output{min-width:33px;text-align:center;font-variant-numeric:tabular-nums}';
  document.head.append(style);
  const out=document.getElementById('kr-view-out'),level=document.getElementById('kr-view-level'),inside=document.getElementById('kr-view-in'),move=document.getElementById('kr-view-pan');
  function refresh(){level.value=Math.round(inspectionZoom*100)+'%';out.disabled=inspectionZoom<=.75;inside.disabled=inspectionZoom>=2;move.disabled=!editing;move.setAttribute('aria-pressed',String(editing&&inspectionPan));}
  function zoom(delta){inspectionZoom=clamp(inspectionZoom+delta,.75,2);refresh();}
  out.onclick=()=>zoom(-.25);inside.onclick=()=>zoom(.25);
  move.onclick=()=>{inspectionPan=!inspectionPan;refresh();};
  document.getElementById('kr-view-reset').onclick=()=>{inspectionZoom=1;inspectionX=inspectionZ=0;inspectionPan=false;yaw=inspectionYaw;refresh();};
  mode.addEventListener('click',refresh);
  document.getElementById('restart').addEventListener('click',refresh);
  // La rueda normal mantiene el desplazamiento del panel. Los botones también
  // funcionan con teclado o pantalla táctil sin pedir gestos especiales.
  refresh();
}
const oldNormaliserSource=normalise.toString().replace('[]).map((z,i)','[]).slice(0,3).map((z,i)').replace('[]).flatMap','[]).slice(0,192).flatMap');
const baseNormalise=normalise;
const gameSource=(profiles,engine)=>'/* Motor 3D propio: geometría, cámara, iluminación, colisiones y modo compatible. */\nconst avatarProfiles = '+profiles+';\n'+villageMesh.toString()+'\nconst normalise = '+oldNormaliserSource+';\n('+engine+')();';
const standardGame=gameSource(avatarProfiles.toString(),runtime.toString());
function withInspection(game){
 return game
  .replace('  function camera(){','  let inspectionZoom=1,inspectionX=0,inspectionZ=0,inspectionPan=false;const inspectionYaw=yaw;\n  function camera(){')
  .replace('    const z=unit(sub(eye,target))','    if(editing&&!isolated){target[0]+=inspectionX;eye[0]+=inspectionX;target[2]+=inspectionZ;eye[2]+=inspectionZ;}\n    const z=unit(sub(eye,target))')
  .replace('const f=1/Math.tan(Math.PI/8)','const f=(isolated?1:inspectionZoom)/Math.tan(Math.PI/8)')
  .replace('lastX:e.clientX,moved:false','lastX:e.clientX,lastY:e.clientY,pointer:e.pointerId,pan:!isolated&&editing&&(inspectionPan||e.shiftKey),moved:false')
  .replace('canvas.onpointerdown=e=>{drag=','canvas.onpointerdown=e=>{if(drag||!e.isPrimary||e.button!==0)return;drag=')
  .replace('if(!drag)return;const delta=','if(!drag||drag.pointer!==e.pointerId)return;const delta=')
  .replace('yaw-=delta*(isolated?.011:.007);drag.lastX=e.clientX;', 'if(drag.pan){const pixel=31/Math.max(180,canvas.clientHeight)/inspectionZoom,dy=e.clientY-drag.lastY;inspectionX=clamp(inspectionX-(delta*Math.cos(yaw)+dy*Math.sin(yaw))*pixel,-12,12);inspectionZ=clamp(inspectionZ+(delta*Math.sin(yaw)-dy*Math.cos(yaw))*pixel,-14,14);}else yaw-=delta*(isolated?.011:.007);drag.lastX=e.clientX;drag.lastY=e.clientY;')
  .replace('canvas.onpointerup=e=>{if(!isolated&&drag&&!drag.moved&&editing)', 'canvas.onpointerup=e=>{if(!drag||drag.pointer!==e.pointerId)return;if(!isolated&&!drag.pan&&!drag.moved&&editing)')
  .replace('canvas.onpointercancel=()=>drag=null;','canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.pointer===e.pointerId)drag=null;};')
  .replace('viewZone=clamp(e.data.zone,0,lastZone);picked=null;', 'const next=clamp(e.data.zone,0,lastZone);if(next!==viewZone)inspectionX=inspectionZ=0;viewZone=next;picked=null;')
  .replace("addEventListener('keydown',e=>{if([", "addEventListener('keydown',e=>{if(e.target?.closest?.('button'))return;if([")
  .replace('  reset();bindCanvas();','  reset();('+mountInspectionCamera.toString()+')();bindCanvas();');
}
const inspectableGame=withInspection(standardGame);
// Stock engine from before the detailed cast: byte-exact recognition only.
const previousStandardGame=gameSource(
 avatarProfiles.toString().replace(/,\n  'ribera-civil':[\s\S]*?\n };/,'\n };'),
 runtime.toString().replace('  const profiles=avatarProfiles();\n','').replace('    style=profiles[style]?.fallback||style;\n',''));
const previousInspectableGame=withInspection(previousStandardGame);
// El visor habilita el zoom para proyectos de la edición anterior sin
// reescribir el motor guardado ni tocar proyectos con JavaScript propio.
// The native editor still owns positions, collision, rules and persistence.
// The official mesh pack is a cosmetic WebGL pass; the project never contains it.
function mountOfficialArt(gl,program,positionLocation,colorLocation,surfaceLocation,cfg,isolated){
 if(!gl||typeof DecompressionStream!=='function')return null;
 const types={'village-cottage':'posada','village-timber':'posada','village-mill':'molino','village-field':'trigal',tree:'arbol'};
 const cast=new Set(Object.entries(avatarProfiles()).filter(([,v])=>v.art).map(([k])=>k));
 const scenery=new Set(['posada','molino','trigal','arbol']),city=new Set(['casa-moderna','edificio-moderno','luminaria-urbana']),medieval=new Set(['mercado','torre','plaza']),models=new Map(),requested=new Set(),pending=[];
 const hasScenery=isolated||cfg.landscape3d==='riverbank'||cfg.objects.some(o=>o.type==='house'||o.type==='tree'||Object.hasOwnProperty.call(types,o.type));
 const hasCity=isolated||cfg.objects.some(o=>o.type==='house'||o.type==='lamp');
 const hasMedieval=isolated||cfg.objects.some(o=>o.type==='pillar'||['village-market','village-keep','village-square'].includes(o.type));
 if(!hasScenery&&!hasCity&&!hasMedieval&&!cast.has(cfg.avatarStyle)&&!cfg.objects.some(o=>o.type==='character'&&cast.has(o.avatarStyle)))return null;
 const pieceUniform=gl.getUniformLocation(program,'uPieceMatrix'),identityPiece=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const transform=gl.getUniformLocation(program,'uAssetTransform'),offset=gl.getUniformLocation(program,'uAssetOffset'),tint=gl.getUniformLocation(program,'uAssetTint'),pose=gl.getUniformLocation(program,'uAssetPose');
 const limit=cfg.quality==='high'?26:18;
 const shade=cfg.lighting==='cryo'?[.76,.87,1]:cfg.lighting==='alert'?[1,.67,.60]:cfg.lighting==='sunset'?[1,.82,.64]:[1,1,1];
 const castLimit=cfg.quality==='high'?13:9;
 let castCount=0,sceneryCount=0;
 function read(event){
  const pack=event.data?.pack||'scenery';
  if(event.source!==parent||event.data?.type!=='krueka-ribera-art-ready'||!requested.has(pack))return;
  requested.delete(pack);
  // Ignore repeat requests, including after a failed delivery; a fresh preview can retry.
  requested.add('done:'+pack);
  for(const key of pack==='scenery'?scenery:pack==='city'?city:pack==='medieval'?medieval:cast.has(pack)?[pack]:[]){
   const record=event.data.models?.[key];
   if(!Array.isArray(record)||record.length!==3)continue;
   void (async()=>{
    try{
     const [n,m,compressed]=record;
     if(!Number.isSafeInteger(n)||n<1||n>(cast.has(key)?64000:48000)||!Number.isSafeInteger(m)||m%3!==0||m<3||m>(cast.has(key)?120000:70000)||typeof compressed!=='string'||compressed.length>(cast.has(key)?880000:410000))return;
     const input=Uint8Array.from(atob(compressed),ch=>ch.charCodeAt(0));
     const bytes=await new Response(new Blob([input]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
     if(bytes.byteLength!==8+n*9+m*2||gl.isContextLost())return;
     const view=new DataView(bytes);
     if(view.getUint32(0,true)!==n||view.getUint32(4,true)!==m)return;
     const data=new Float32Array(n*6),indices=new Uint16Array(m);
     for(let i=0;i<n;i++){
      const p=8+i*9,j=i*6;
      for(let k=0;k<3;k++){data[j+k]=view.getInt16(p+k*2,true)/32767;data[j+3+k]=view.getUint8(p+6+k)/255;}
     }
     for(let i=0;i<m;i++){indices[i]=view.getUint16(8+n*9+i*2,true);if(indices[i]>=n)return;}
     const v=gl.createBuffer(),idx=gl.createBuffer();if(!v||!idx)return;
     gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
     models.set(key,{v,idx,m});
     gl.canvas.dataset.riberaCast=[...models.keys()].filter(x=>cast.has(x)).sort().join(' ');
     gl.canvas.dataset.riberaModels=[...models.keys()].sort().join(' ');
     gl.canvas.dispatchEvent(new Event('krueka-art-loaded'));
    }catch(_e){/* The base scene remains usable offline or on incompatible hardware. */}
   })();
  }
 }
 addEventListener('message',read);
 function request(pack='scenery'){
  if(requested.has(pack)||requested.has('done:'+pack)||parent===window)return;
  requested.add(pack);parent.postMessage({type:'krueka-ribera-art-request',pack},'*');
 }
 function reset(){
  pending.length=0;castCount=sceneryCount=0;
  gl.uniformMatrix4fv(pieceUniform,false,identityPiece);
  gl.uniform2f(transform,1,1);gl.uniform2f(offset,0,0);gl.uniform3f(tint,1,1,1);gl.uniform3f(pose,1,0,0);
 }
 function add(kind,p,size,height,color,near,biome){
  if(!near)return false;
  const cityPiece=hasCity&&biome==='urban'&&(kind==='house'||kind==='lamp');
  const villagePiece=hasMedieval?({'village-market':'mercado','village-keep':'torre','village-square':'plaza'})[kind]||(kind==='pillar'&&biome==='rural'?'torre':null):null;
  const key=cityPiece?(kind==='lamp'?'luminaria-urbana':height/size>=1.43?'edificio-moderno':'casa-moderna'):villagePiece||
   (kind==='house'&&biome==='rural'?'posada':kind==='tree'&&biome&&biome!=='rural'?null:types[kind]);
  if(!key||(!cityPiece&&!villagePiece&&!hasScenery))return false;
  request(cityPiece?'city':villagePiece?'medieval':'scenery');
  const model=models.get(key);if(!model||sceneryCount>=limit)return false;
  sceneryCount++;pending.push({key,model,p,size,height,color});return true;
 }
 function character(key,x,y,z,size,height,angle,matrix){
  if(!cast.has(key)||castCount>=castLimit)return false;
  request(key);
  const model=models.get(key);if(!model)return false;
  castCount++;pending.push({key,model,p:{x,y,z,matrix},size,height,angle});return true;
 }
 function draw(){
  gl.canvas.dataset.riberaCastDraws=String(castCount);
  gl.canvas.dataset.riberaVillageDraws=[...new Set(pending.filter(item=>medieval.has(item.key)).map(item=>item.key))].sort().join(' ');
  if(!pending.length)return;
  gl.disableVertexAttribArray(surfaceLocation);gl.vertexAttrib1f(surfaceLocation,32);
  for(const {model,key,p,size,height,color,angle=0} of pending){
   const figure=cast.has(key),span=figure?size*height:size*({'posada':1.14,'molino':1.16,'arbol':1.55,'trigal':1.05,'casa-moderna':1.14,'edificio-moderno':1.12,'luminaria-urbana':1.0,'mercado':1.06,'torre':1.0,'plaza':1.02}[key]);
   const vertical=key==='trigal'?height*.65:key==='plaza'?Math.min(height*.12,.09):height;
   const multiplier=!figure&&color&&/^#[0-9a-f]{6}$/i.test(color)?shade.map((s,i)=>s*(.83+.25*parseInt(color.slice(1+i*2,3+i*2),16)/255)):shade;
   gl.uniform2f(transform,span,vertical);gl.uniform2f(offset,p.x,p.z);gl.uniform3fv(tint,multiplier);
   gl.uniform3f(pose,Math.cos(angle),Math.sin(angle),p.y||0);
   gl.uniformMatrix4fv(pieceUniform,false,p.matrix||identityPiece);
   gl.bindBuffer(gl.ARRAY_BUFFER,model.v);gl.vertexAttribPointer(positionLocation,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(colorLocation,3,gl.FLOAT,false,24,12);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.idx);gl.drawElements(gl.TRIANGLES,model.m,gl.UNSIGNED_SHORT,0);
  }
  gl.canvas.dataset.riberaDraws=String(sceneryCount);
 }
 return {request,reset,add,character,draw};
}
// Fixed public files only, cached per model for this editor session.
const officialArtPromises=new Map();
const officialCast=new Set(Object.entries(avatarProfiles()).filter(([,p])=>p.art).map(([key])=>key));
if(typeof window.addEventListener==='function')window.addEventListener('message',event=>{
 if(event.data?.type!=='krueka-ribera-art-request')return;
 const frame=document.getElementById('ks-frame'),piece=document.getElementById('k3d-piece-model');
 const target=[frame,piece].find(el=>el?.isConnected&&el.contentWindow===event.source&&el.getAttribute('sandbox')==='allow-scripts');
 if(!target||target.dataset.riberaAssetTarget!=='yes')return;
 const pack=event.data.pack??'scenery';
 if(pack!=='scenery'&&pack!=='city'&&pack!=='medieval'&&!officialCast.has(pack))return;
 if(!officialArtPromises.has(pack)){
  const path=pack==='scenery'?'assets/club/ribera-modelos-1.json':pack==='city'?'assets/club/ciudad-modelos-1.json':pack==='medieval'?'assets/club/ribera-piezas-2.json':'assets/club/ribera-personajes-1/'+pack+'.json';
  officialArtPromises.set(pack,fetch(path,{credentials:'omit'}).then(response=>{
   if(!response.ok)throw Error('Moldes no disponibles');
   return response.json();
  }).then(record=>pack==='scenery'||pack==='city'||pack==='medieval'?record:{[pack]:record}).catch(()=>{officialArtPromises.delete(pack);return null;}));
 }
 void officialArtPromises.get(pack).then(models=>{
  if(target.isConnected&&target.contentWindow===event.source&&target.dataset.riberaAssetTarget==='yes')event.source.postMessage({type:'krueka-ribera-art-ready',models,pack},'*');
 });
});
function showOfficialArt(game){
 return 'const mountOfficialArt='+mountOfficialArt.toString()+';\n'+game
  .replace('focus=isolated?Math.max(1.25,model.height*.58):0,','focus=isolated?((model.transform?.y||0)+(avatarProfiles()[model.avatarStyle]?.art?model.height*(model.transform?.sy||1)*.52:Math.max(1.25,model.height*(model.transform?.sy||1)*.58))):0,')
  .replace('distance=isolated?Math.max(6,model.height*1.9,model.size*1.8,5.7/(canvas.width/canvas.height)):follow?', 'distance=isolated?(avatarProfiles()[model.avatarStyle]?.art?Math.max(2.9,model.height*1.53,model.height*model.size*1.28/(canvas.width/canvas.height))*Math.max(model.transform?.sx||1,model.transform?.sy||1,model.transform?.sz||1):Math.max(6,model.height*1.9,model.size*1.8,5.7/(canvas.width/canvas.height))*Math.max(model.transform?.sx||1,model.transform?.sy||1,model.transform?.sz||1)):follow?')
  .replace('uniform mat4 uVP;', 'uniform vec2 uAssetTransform; uniform vec2 uAssetOffset; uniform vec3 uAssetTint; uniform vec3 uAssetPose; uniform mat4 uPieceMatrix; uniform mat4 uVP;')
  .replace('gl_Position=uVP*vec4(aPosition,1.0);vColor=aColor;vWorld=aPosition;', 'vec3 local=vec3((aPosition.x*uAssetPose.x+aPosition.z*uAssetPose.y)*uAssetTransform.x,aPosition.y*uAssetTransform.y,(aPosition.z*uAssetPose.x-aPosition.x*uAssetPose.y)*uAssetTransform.x);vec3 pos=(uPieceMatrix*vec4(local,1.0)).xyz+vec3(uAssetOffset.x,uAssetPose.z,uAssetOffset.y);gl_Position=uVP*vec4(pos,1.0);vColor=aColor*uAssetTint;vWorld=pos;')
  .replace('}else if(m>5.5){','}else if(m>5.5&&m<7.5){')
  .replace('  function matrixMultiply','  const art=mountOfficialArt(gl,program,positionLocation,colorLocation,surfaceLocation,cfg,isolated);\n  if(isolated&&art)canvas.addEventListener("krueka-art-loaded",queueDraw);\n  function matrixMultiply')
  .replace('function objectMesh(o,p){const s=o.size;', "function objectMesh(o,p){const s=o.size;\n      if(gl&&art?.add(o.type,p,s,o.height,o.color,isolated||(editing?(o.zone||0)===viewZone:(o.zone||0)===playerZone),typeof finish==='object'?finish.biome():null))return;")
  .replace('    style=profiles[style]?.fallback||style;', '    if(profiles[style]?.art&&art?.character(style,x,y,z,s,h*2*profiles[style].scale,angle,currentPiece?.matrix))return;\n    style=profiles[style]?.fallback||style;')
  .replace('camera();geometry();', 'camera();if(gl){gl.useProgram(program);const t=gl.getUniformLocation(program,"uAssetTransform"),o=gl.getUniformLocation(program,"uAssetOffset"),c=gl.getUniformLocation(program,"uAssetTint");gl.uniform2f(t,1,1);gl.uniform2f(o,0,0);gl.uniform3f(c,1,1,1);gl.uniform3f(gl.getUniformLocation(program,"uAssetPose"),1,0,0);gl.uniformMatrix4fv(gl.getUniformLocation(program,"uPieceMatrix"),false,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);art?.reset();}geometry();')
  .replace('gl.drawArrays(gl.TRIANGLES,0,triangles.length*3);','gl.drawArrays(gl.TRIANGLES,0,triangles.length*3);art?.draw();');
}
function stockPreviewGame(game){
 if(game===architecturalWorldGame||game===architecturalCityGame||game===architecturalVoxelGame||game===architecturalVoxelCityGame||game===voxelGame||game===voxelCityGame||game===materialVoxelGame||game===materialVoxelCityGame||game===materialArchitecturalVoxelGame||game===materialArchitecturalVoxelCityGame||game===legacyVoxelGame||game===legacyVoxelCityGame||game===legacyArchitecturalVoxelGame||game===legacyArchitecturalVoxelCityGame||game===cityGame||game===proximityGame||game===transformGame||game===previousTransformGame||game===directionalGame||game===previousDirectionalGame)return directionalGame;
 if(game===inspectableGame||game===standardGame||game===previousInspectableGame||game===previousStandardGame)return inspectableGame;
 return null;
}
// El encuadre es transitorio: nunca escribe en game-config.js ni en la partida.
function mountSurveyCamera(){
 const bar=document.createElement('div'),stage=document.querySelector('.camera')?.closest('.stage');
 if(!stage)return;
 bar.className='kr-inspect-view';bar.setAttribute('role','group');bar.setAttribute('aria-label','Cámara y mapa del mundo');
 bar.innerHTML='<b>Vista 3D</b><button type="button" id="kr-view-out" aria-label="Alejar zona">−</button><input type="range" id="kr-view-slider" min="25" max="600" value="100" step="1" aria-label="Ajustar zoom"><output id="kr-view-level" aria-label="Zoom de la zona">100%</output><button type="button" id="kr-view-in" aria-label="Acercar zona">＋</button><button type="button" id="kr-view-pan" aria-pressed="true" title="Activá Mover para arrastrar o desactivalo para girar">Mover vista</button><button type="button" id="kr-view-reset">Centrar</button><button type="button" id="kr-view-overview" aria-expanded="false" aria-controls="kr-world-overview">Mapa de zonas</button>';
 const panel=document.createElement('section');panel.id='kr-world-overview';panel.hidden=true;panel.setAttribute('aria-label','Plano general de zonas');
 panel.innerHTML='<p><strong id="kr-world-count"></strong> · Elegí una zona en el plano o en la lista.</p><canvas id="kr-world-map" width="440" height="210" role="img" aria-label="Plano de las zonas. También podés usar la lista de zonas."></canvas><label>Ir a una zona <select id="kr-world-zone"></select></label>';
 const help=document.createElement('p');help.className='kr-view-help';help.textContent='Arrastrá para recorrer. Usá la rueda o el deslizador para acercarte. Para girar, usá ↶ y ↷.';
 stage.before(bar,help,panel);
 const style=document.createElement('style');style.textContent='.kr-inspect-view{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 4px;color:#e6f0fa;font:12px system-ui}.kr-inspect-view b{color:#b8d1e7}.kr-inspect-view button{min-width:40px;min-height:40px;padding:6px 9px}.kr-inspect-view button:disabled{opacity:.5;cursor:default}.kr-inspect-view button[aria-pressed=true],.kr-inspect-view button[aria-expanded=true]{background:var(--accent);color:#082437}.kr-inspect-view :focus-visible,#kr-world-zone:focus-visible{outline:2px solid #fef08a;outline-offset:2px}.kr-inspect-view output{min-width:38px;text-align:center;font-variant-numeric:tabular-nums}.kr-inspect-view input{width:clamp(74px,17vw,148px);height:38px;margin:0;accent-color:var(--accent)}.kr-view-help,#kr-world-overview p{font-size:12px;color:#c8daec;margin:5px 0 7px}#kr-world-overview:not([hidden]){display:grid;gap:7px;margin:0 0 8px;padding:8px;border:1px solid #547991;border-radius:9px;background:#102131}#kr-world-map{background:#0d1c2b;width:100%;height:auto;max-height:235px;cursor:pointer;touch-action:auto}#kr-world-overview label{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:12px system-ui}#kr-world-zone{color:#fff;background:#152637;border:1px solid #547991;min-height:36px;min-width:0;max-width:100%}#arena[data-inspection="pan"]{cursor:grab}#arena[data-inspection="pan"]:active{cursor:grabbing}';
 document.head.append(style);
 const get=id=>document.getElementById(id),level=get('kr-view-level'),range=get('kr-view-slider'),out=get('kr-view-out'),inside=get('kr-view-in'),move=get('kr-view-pan'),toggle=get('kr-view-overview'),selection=get('kr-world-zone'),sheet=get('kr-world-map'),ctx=sheet.getContext('2d');
 const points=zones.map((zone,i)=>({x:zone.x??0,z:zone.z??-28*i,label:(i+1)+' · '+zone.name,theme:zone.theme}));
 for(const [i,p] of points.entries())selection.add(new Option(p.label,String(i)));
 get('kr-world-count').textContent=points.length+' '+(points.length===1?'zona':'zonas');
 let lx=Infinity,rx=-Infinity,tz=Infinity,bz=-Infinity,rects=[];
 for(const p of points){lx=Math.min(lx,p.x);rx=Math.max(rx,p.x);tz=Math.min(tz,p.z);bz=Math.max(bz,p.z);}
 function overview(){
  if(panel.hidden||!ctx)return;
  const width=Math.max(260,Math.round(sheet.getBoundingClientRect().width)),height=Math.min(235,Math.round(width*.56));
  if(sheet.width!==width)sheet.width=width;
  if(sheet.height!==height)sheet.height=height;
  const scale=Math.min((width-18)/(rx-lx+24),(height-18)/(bz-tz+28));
  const x0=(width-(rx-lx)*scale)/2,z0=(height-(bz-tz)*scale)/2;
  ctx.clearRect(0,0,width,height);
  rects=points.map((p,i)=>{
   const x=x0+(p.x-lx)*scale,y=z0+(p.z-tz)*scale,w=24*scale,h=28*scale;
   ctx.fillStyle=i===viewZone?'#e2b650':p.theme==='forest'?'#427858':p.theme==='island'?'#566e99':'#46647c';
   ctx.fillRect(x-w/2+.6,y-h/2+.6,Math.max(1,w-1.2),Math.max(1,h-1.2));
   if(w>16&&h>15){ctx.font='600 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=i===viewZone?'#152432':'#fff';ctx.fillText(String(i+1),x,y);}
   return {x,y,w,h};
  });
  const here=rects[viewZone];
  if(here){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(here.x+inspectionX*scale,here.y+inspectionZ*scale,Math.max(1.5,Math.min(3,here.w*.15)),0,Math.PI*2);ctx.fill();}
 }
 function refresh(){
  const percent=Math.round(inspectionZoom*100);
  range.value=String(percent);level.value=percent+'%';selection.value=String(viewZone);
  for(const button of [range,move,toggle,get('kr-view-reset')])button.disabled=!editing;
  out.disabled=!editing||percent<=25;inside.disabled=!editing||percent>=600;
  move.setAttribute('aria-pressed',String(editing&&inspectionPan));
  canvas.dataset.inspection=editing&&inspectionPan?'pan':'rotate';
  overview();
 }
 function center(i,notify=false){
  if(!editing||!Number.isSafeInteger(i)||!points[i])return;
  if(notify&&i!==viewZone)inspectionZoom=1;
  viewZone=i;picked=null;inspectionX=inspectionZ=0;refresh();
  if(notify&&window!==parent)parent.postMessage({type:'krueka-resolve-camera-zone',zone:i},'*');
 }
 inspectionShift=(dx,dz)=>{
  const old=points[viewZone];if(!old)return;
  const x=clamp(old.x+inspectionX+dx,lx-11,rx+11),z=clamp(old.z+inspectionZ+dz,tz-13,bz+13);
  let nearest=viewZone,best=Infinity;
  for(let i=0;i<points.length;i++){const p=points[i],d=((p.x-x)/24)**2+((p.z-z)/28)**2;if(d<best){best=d;nearest=i;}}
  const target=points[nearest];
  if(nearest!==viewZone)picked=null;
  viewZone=nearest;inspectionX=x-target.x;inspectionZ=z-target.z;
  refresh();
 };
 inspectionRefresh=refresh;
 function zoom(next){
  if(!editing)return;
  inspectionZoom=clamp(next,.25,6);
  refresh();
 }
 out.onclick=()=>zoom(inspectionZoom-.25);inside.onclick=()=>zoom(inspectionZoom+.25);
 range.oninput=()=>zoom(Number(range.value)/100);
 move.onclick=()=>{inspectionPan=!inspectionPan;refresh();};
 get('kr-view-reset').onclick=()=>{inspectionZoom=1;yaw=inspectionYaw;center(viewZone);};
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));overview();};
 selection.onchange=()=>center(Number(selection.value),true);
 sheet.onclick=e=>{
  const r=sheet.getBoundingClientRect(),x=(e.clientX-r.left)*sheet.width/r.width,y=(e.clientY-r.top)*sheet.height/r.height;
  const index=rects.findIndex(p=>Math.abs(p.x-x)<=p.w/2&&Math.abs(p.y-y)<=p.h/2);
  if(index>=0)center(index,true);
 };
 const wheel=e=>{
  if(!editing||e.ctrlKey)return;
  e.preventDefault();
  const amount=e.deltaY*(e.deltaMode===1?15:e.deltaMode===2?120:1);
  zoom(inspectionZoom*Math.exp(-clamp(amount,-240,240)*.0029));
 };
 const bindSurvey=target=>{
  if(target.dataset.surveyBound==='yes')return;
  target.dataset.surveyBound='yes';
  target.addEventListener('wheel',wheel,{passive:false});
  target.addEventListener('keydown',e=>{
   if(!editing)return;
   if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();e.stopPropagation();zoom(inspectionZoom+(e.key==='-'?-.25:.25));}
  });
 };
 inspectionBind=bindSurvey;bindSurvey(canvas);
 mode.addEventListener('click',()=>{if(!editing){panel.hidden=true;toggle.setAttribute('aria-expanded','false');}refresh();});
 get('restart').addEventListener('click',refresh);
 window.addEventListener('resize',overview);
 document.getElementById('status').textContent='Vista de edición: arrastrá el plano o usá el zoom para ver los detalles.';
 refresh();
}
function enhanceSurvey(game){
 return game
  .replace('inspectionPan=false;const inspectionYaw=yaw;', 'inspectionPan=true,inspectionShift=()=>{},inspectionRefresh=()=>{},inspectionBind=()=>{};const inspectionYaw=yaw;')
  .replace('(isolated?1:inspectionZoom)', '(isolated||!editing?1:inspectionZoom)')
  .replace('inspectionX=clamp(inspectionX-(delta*Math.cos(yaw)+dy*Math.sin(yaw))*pixel,-12,12);inspectionZ=clamp(inspectionZ+(delta*Math.sin(yaw)-dy*Math.cos(yaw))*pixel,-14,14);','if(!drag.moved)return;inspectionShift(-(delta*Math.cos(yaw)+dy*Math.sin(yaw))*pixel,(delta*Math.sin(yaw)-dy*Math.cos(yaw))*pixel);')
  .replace('if(!isolated&&!drag.pan&&!drag.moved&&editing)', 'if(!isolated&&!drag.moved&&editing)')
  .replace('viewZone=next;picked=null;', 'viewZone=next;picked=null;inspectionRefresh();')
  .replace('if(object)viewZone=object.zone||0;', 'if(object){if(viewZone!==(object.zone||0))inspectionX=inspectionZ=0;viewZone=object.zone||0;inspectionRefresh();}')
  .replaceAll("e.target?.closest?.('button')", "e.target?.closest?.('button,input,select')")
  .replace('  function bindCanvas(){','  function bindCanvas(){\n    inspectionBind(canvas);')
  .replace(mountInspectionCamera.toString(),mountSurveyCamera.toString());
}
// Capas visuales para los tipos del catálogo. No cambian sus cajas de colisión.
function makeWorldFinish(){
 const cache=zones.map((zone,i)=>{
  const local=zoneObjects[i]||[];
  if(zone.theme==='forest')return 'rural';
  if(zone.theme==='island')return cfg.lighting==='cryo'?'ice':'coast';
  if(local.some(o=>o.type==='house'||o.type==='car'))return 'urban';
  if(local.some(o=>o.type==='arch')&&local.filter(o=>o.type==='crate'||o.type==='rock').length>=5)return 'mine';
  return 'station';
 });
 let biome=isolated?'urban':cache[0];
 const objectMeshes=new WeakMap(),terrainMeshes=new Map(),edgeMeshes=new Map();
 const colors={
  rural:['#81934e','#6a694b','#a99470'],urban:['#8e9769','#666356','#aeb0a9'],
  mine:['#66584f','#45413e','#8f7b67'],station:['#4c6476','#334b5a','#8497a4'],
  coast:['#899e78','#62746c','#b6ad87'],ice:['#b2d1d9','#5f8296','#d9e5e5']
 };
 const paint=(id,cb)=>{const prev=material;material=id;try{cb();}finally{material=prev;}};
 const rand=(i,seed=1)=>{const n=Math.sin(i*47.39+seed*83.12)*42637.13;return n-Math.floor(n);};
 const mix=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(255*(v*(1-t)+rgb(b)[i]*t)).toString(16).padStart(2,'0')).join('');
 function frustum(x,y,z,r0,r1,h,color,sides=8,stretch=1){
  const v=[],f=[];
  for(let j=0;j<2;j++)for(let i=0;i<sides;i++){
   const a=i*2*Math.PI/sides,r=j?r1:r0;
   v.push([x+Math.sin(a)*r,y+j*h,z+Math.cos(a)*r*stretch]);
  }
  for(let i=0;i<sides;i++){const next=(i+1)%sides;f.push([i,next,next+sides,i+sides]);}
  f.push(Array.from({length:sides},(_,i)=>i+sides));
  mesh(v,f,color);
 }
 function boulder(x,y,z,s,h,c,seed){
  const v=[],faces=[],sides=7;
  for(let ring=0;ring<3;ring++)for(let i=0;i<sides;i++){
   const a=(i+ring*.14)*Math.PI*2/sides;
   const r=(ring===0?.41:ring===1?.52:.27)*s*(.78+.47*rand(i,seed));
   v.push([x+Math.cos(a)*r+(ring===2?.1*s:0),y+h*(ring===0?.02:ring===1?.37+rand(i,seed+4)*.18:.80+rand(i,seed+9)*.20),z+Math.sin(a)*r]);
  }
  for(let j=0;j<2;j++)for(let i=0;i<sides;i++){const n=(i+1)%sides,k=j*sides;faces.push([k+i,k+n,k+n+sides,k+i+sides]);}
  faces.push([14,15,16,17,18,19,20]);
  paint(2,()=>mesh(v,faces,c));
 }
 function grassTree(x,z,s,h,c){
  paint(13,()=>frustum(x,0,z,s*.13,s*.05,h*.68,'#70503b',7));
  for(let i=0;i<7;i++){
   const a=i*2.399,d=i===0?0:s*(.15+rand(i,9)*.27),yy=h*(.41+rand(i,4)*.19);
   const tint=mix(mix(c,'#30502c',.30),i%3===0?'#98a96c':'#233d25',.15+rand(i,5)*.20);
   boulder(x+Math.cos(a)*d,yy,z+Math.sin(a)*d,s*(i===0?1.04:.64),h*(.34+rand(i,3)*.13),tint,i+9);
  }
 }
 function lamp(x,z,w,h,glow){
  const old=material;material=12;
  if(biome==='rural'||biome==='mine'){
   frustum(x,0,z,w*.19,w*.12,h*.10,'#55514c');
   frustum(x,.04,z,w*.09,w*.074,h*.79,'#4c4a44',7);
   box(x,h*.80,z,w*.52,h*.062,w*.49,'#4b4843');
   box(x,h*.86,z,w*.35,h*.124,w*.33,glow,0,true);
   frustum(x,h*.986,z,w*.32,w*.12,h*.045,'#3e403a',6);
  }else{
   frustum(x,0,z,w*.26,w*.22,h*.049,'#707a7b');
   frustum(x,h*.045,z,w*.10,w*.062,h*.92,'#536265',8);
   box(x+w*.29,h*.927,z,w*.64,h*.039,w*.081,'#54656a');
   box(x+w*.58,h*.913,z,w*.36,h*.081,w*.23,'#5f6a69');
   box(x+w*.58,h*.904,z,w*.28,h*.021,w*.18,glow,0,true);
  }material=old;
 }
 function road(o,p){
  const s=o.size,x=p.x,z=p.z,l=s*1.84;
  if(biome==='urban'||biome==='station'){
   paint(9,()=>box(x,.004,z,s*.99,.034,l,biome==='urban'?mix(o.color,'#353b3c',.68):mix(o.color,'#44545c',.38)));
   for(const a of [-1,1]){
    paint(10,()=>box(x+a*s*.445,.037,z,s*.125,.042,l,'#b8b1a2'));
    box(x+a*s*.372,.04,z,s*.036,.006,l,'#ece3cb');
   }
   for(let row=-1;row<=1;row++)box(x,.043,z+row*s*.59,s*.042,.006,s*.26,biome==='urban'?'#ead798':'#9dced1');
   return;
  }
  const rural=biome==='rural',shade=biome==='mine'?'#8b735a':biome==='ice'?'#93b4bc':'#a6a484';
  paint(rural?2:11,()=>box(x,.008,z,s,.042,l,mix(o.color,shade,.60)));
  for(const side of [-1,1])paint(rural?2:13,()=>box(x+side*s*.454,.051,z,s*.073,.024,l,biome==='mine'?'#735540':'#ae9b77'));
  if(biome==='mine'){
   for(const side of [-1,1])paint(12,()=>box(x+side*s*.25,.061,z,s*.035,.025,l,'#66666b'));
   for(let i=-2;i<=2;i++)paint(13,()=>box(x,.045,z+i*s*.32,s*.63,.026,s*.05,'#705140'));
  }
 }
 function house(o,p){
  const x=p.x,z=p.z,s=o.size,h=o.height;
  if(biome==='rural'||biome==='ice'||biome==='coast'){
   dressed({...o,type:'village-cottage'},p,true);return;
  }
  const stone=mix(o.color,'#e0d6c3',.64),brown='#a47863',front=z+s*.46;
  paint(2,()=>box(x,0,z,s,.13*h,s*.95,'#7e7d71'));
  paint(4,()=>box(x,.092*h,z,s*.91,.80*h,s*.89,stone));
  paint(2,()=>box(x+s*.30,.095*h,z,s*.32,.51*h,s*.89,brown));
  box(x,.875*h,z,s*1.02,h*.064,s*.99,'#716d60');
  box(x-s*.12,.945*h,z+s*.38,s*.65,h*.036,s*.16,stone);
  for(const i of [-1,1]){
   const xx=x+i*s*.245;
   box(xx,.48*h,front,s*.34,.24*h,s*.051,'#403e3b');
   box(xx,.50*h,front+.030*s,s*.275,.19*h,s*.020,'#6f969c');
   box(xx,.49*h,front+.046*s,s*.023,.205*h,s*.025,'#eee6d7');
   box(xx,.477*h,front+.050*s,s*.37,.027*h,s*.076,'#a9a494');
  }
  box(x-s*.253,.105*h,front,s*.19,.32*h,s*.045,'#584a42');
  paint(12,()=>box(x+s*.23,.096*h,front,s*.29,.28*h,s*.048,'#81858a'));
  for(let k=1;k<=4;k++)box(x+s*.23,(.11+.052*k)*h,front+.025*s,s*.29,.01*h,s*.022,'#55595a');
  for(const side of [-1,1]){
   box(x+side*s*.465,.53*h,z-s*.1,s*.067,.23*h,s*.32,'#414444');
   box(x+side*s*.505,.552*h,z-s*.1,s*.022,.186*h,s*.26,'#87a9ad');
  }
 }
 function architecture(o,p){
  const x=p.x,z=p.z,s=o.size,h=o.height;
  if(o.type==='wall'){
   paint(2,()=>box(x,0,z,s,h*.87,s*.25,mix(o.color,'#8a8f89',.34)));
   paint(2,()=>box(x,h*.86,z,s*1.03,h*.065,s*.34,'#858984'));
   for(let i=-1;i<=1;i++)box(x+i*s*.34,h*.9,z,s*.17,h*.10,s*.25,o.color);
   return;
  }
  if(o.type==='pillar'){
   if(biome==='rural'){dressed({...o,type:'village-keep'},p,true);return;}
   paint(2,()=>box(x,0,z,s*.93,.13*h,s*.93,'#6b6c65'));
   paint(12,()=>box(x,.11*h,z,s*.76,.75*h,s*.76,o.color));
   paint(12,()=>box(x,.85*h,z,s*.96,.13*h,s*.96,'#829392'));
   for(const side of [-1,1])box(x+side*s*.34,h*.23,z+s*.397,s*.076,h*.48,s*.075,'#a7bab4');
   return;
  }
  if(biome==='mine'||biome==='rural'){
   const mined=biome==='mine',tone=mined?mix(o.color,'#82624b',.60):mix(o.color,'#999182',.62);
   paint(mined?13:2,()=>{
    for(const side of [-1,1]){
     box(x+side*s*.42,0,z,s*.195,h*.92,s*.35,tone);
     box(x+side*s*.42,.014,z,s*.268,h*.11,s*.43,'#6a615a');
     if(mined)box(x+side*s*.31,h*.72,z,s*.28,h*.073,s*.22,'#644b3b',side*.56);
    }
    box(x,h*.84,z,s*1.08,h*.16,s*.44,tone);
   });
   for(const side of [-1,1])box(x+side*s*.417,h*.81,z+s*.207,s*.115,h*.08,s*.038,'#313d3d');
  }else{
   paint(12,()=>{
    for(const side of [-1,1])box(x+side*s*.43,0,z,s*.16,h,s*.33,'#78888a');
    box(x,h*.85,z,s*1.05,h*.15,s*.43,o.color);
   });
   box(x,.89*h,z+s*.222,s*.67,h*.026,s*.037,'#bfd5d8',0,true);
  }
 }
 function crate(o,p){
  const x=p.x,z=p.z,s=o.size,h=o.height,seed=Math.floor((o.x+30)*57+(o.z+30)*101);
  if(biome==='mine'){boulder(x,0,z,s*1.09,h,o.color,seed);return;}
  if(biome==='urban'&&h<=.88){
   paint(12,()=>{for(const a of [-1,1])box(x+a*s*.29,0,z,s*.1,h*.55,s*.38,'#514e49');});
   paint(13,()=>{for(const b of [-1,0,1])box(x,h*.48,z+b*s*.13,s,h*.14,s*.112,mix(o.color,'#b68b61',(b+2)*.10));});
   paint(13,()=>box(x,h*.63,z-s*.19,s,h*.21,s*.082,o.color));return;
  }
  paint(13,()=>box(x,0,z,s*.91,h*.94,s*.93,mix(o.color,'#66513b',.24)));
  for(const side of [-1,1]){
   box(x+side*s*.41,0,z,s*.10,h,s*.98,o.color);
   box(x,h*.78,z+side*s*.475,s*.94,h*.09,s*.04,'#a08362');
   box(x,h*.135,z+side*s*.475,s*.94,h*.09,s*.04,'#a08362');
  }
 }
 function vehicle(o,p){
  const x=p.x,z=p.z,s=o.size,h=o.height;
  paint(12,()=>{box(x,h*.14,z,s*.9,h*.25,s*1.56,o.color);box(x,h*.33,z+s*.10,s*.84,h*.12,s*1.27,o.color);});
  const v=[[-.28,.42,-.44],[.28,.42,-.44],[.28,.42,.44],[-.28,.42,.44],[-.23,.75,-.22],[.23,.75,-.22],[.23,.75,.18],[-.23,.75,.18]].map(([a,b,c])=>[x+a*s,b*h,z+c*s]);
  mesh(v,[[0,4,5,1],[2,6,7,3],[1,5,6,2],[3,7,4,0]],'#577782');
  mesh(v,[[4,7,6,5]],mix(o.color,'#839196',.4));
  for(const a of [-1,1])for(const b of [-1,1]){
   frustum(x+a*s*.36,0,z+b*s*.50,s*.155,s*.147,h*.27,'#272d2e',10);
   box(x+a*s*.468,h*.110,z+b*s*.50,s*.027,h*.095,s*.17,'#879198');
  }
  for(const a of [-1,1]){
   box(x+a*s*.29,h*.30,z+s*.788,s*.19,h*.075,s*.041,'#fbecd0',0,true);
   box(x+a*s*.32,h*.30,z-s*.79,s*.16,h*.063,s*.03,'#8a4242',0,true);
  }
 }
 function device(o,p){
  const x=p.x,z=p.z,s=o.size,h=o.height;
  if(o.type==='airplane'){
   frustum(x,.22*h,z,s*.16,s*.12,h*.36,o.color,8,3.6);
   const wing=[[-.76,.3,.04],[-.13,.3,.30],[.13,.3,.30],[.76,.3,.04],[.63,.28,-.09],[-.64,.28,-.09]].map(([a,b,d])=>[x+a*s,b*h,z+d*s]);
   mesh(wing,[[0,1,2,3,4,5]],o.color);
   box(x,.48*h,z+s*.145,s*.16,h*.13,s*.26,'#426b78');
   box(x,.42*h,z-s*.40,s*.05,h*.32,s*.18,o.color);
   box(x,.45*h,z-s*.44,s*.54,h*.06,s*.14,o.color);
   return;
  }
  if(o.type==='drone'){
   const y=.82+Math.sin(elapsed*2+o.x)*.09;
   frustum(x,y,z,s*.29,s*.24,s*.20,o.color,8);
   for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.78,dx=Math.cos(a),dz=Math.sin(a);
    box(x+dx*s*.33,y+.1,z+dz*s*.33,s*.54,s*.05,s*.08,'#58666e',-a);
    frustum(x+dx*s*.56,y+.11,z+dz*s*.56,s*.195,s*.19,s*.07,'#46575f');
    box(x+dx*s*.56,y+.19,z+dz*s*.56,s*.30,s*.024,s*.034,'#8e9ca2',elapsed*4+i);
   }
   box(x,y+.06,z+s*.29,s*.15,s*.07,s*.045,'#8ecadd',0,true);
  }
 }
 function props(o,p){
  const x=p.x,z=p.z,s=o.size,h=o.height;
  if(o.type==='staff'){paint(13,()=>frustum(x,.028,z,s*.075,s*.063,h*.90,'#795d46',7));frustum(x,h*.76,z,s*.135,s*.084,h*.16,'#b09b63');crystal(x,h,s*.10+.02+z,s*.16,o.color);return;}
  if(o.type==='shield'){
   const v=[[-.39,.86],[-.31,.33],[0,.08],[.31,.33],[.39,.86],[0,.98]].map(([a,b])=>[x+a*s,b*h,z+s*.09]);
   paint(13,()=>mesh(v,[[0,1,2,3,4,5]],mix(o.color,'#544837',.36)));
   for(const side of [-1,1])box(x+side*s*.22,h*.33,z+s*.10,s*.063,h*.53,s*.062,'#a5a090');
   frustum(x,h*.51,z+s*.13,s*.12,s*.08,h*.067,'#a0a29b',8,.44);
   return;
  }
  if(o.type==='beacon'){
   paint(12,()=>{frustum(x,0,z,s*.42,s*.29,h*.20,'#637173');frustum(x,h*.19,z,s*.20,s*.20,h*.60,'#3c595c');});
   frustum(x,h*.78,z,s*.34,s*.25,h*.12,'#809296');
   crystal(x,h*1.10,z,s*.24,o.color);
  }
 }
 function guide(o,p){
  const x=p.x,z=p.z,s=o.size,h=o.height,c=biome==='mine'?'#ba9158':'#e78743',boots='#3e3e3b';
  for(const d of [-1,1]){
   const xx=x+d*s*.15;
   box(xx,0,z+.042*s,s*.245,h*.074,s*.37,boots);
   frustum(xx,h*.064,z,s*.124,s*.143,h*.37,'#566571',9,.85);
   frustum(x+d*s*.30,h*.48,z,s*.066,s*.094,h*.28,'#687983',8,1);
   frustum(x+d*s*.30,h*.457,z+s*.018,s*.066,s*.060,h*.069,'#a9795a',8,.90);
  }
  frustum(x,h*.41,z,s*.25,s*.34,h*.32,'#5c7380',10,.66);
  paint(13,()=>frustum(x,h*.478,z,s*.25,s*.30,h*.235,c,10,.71));
  for(const d of [-1,1])box(x+d*s*.096,h*.5,z+s*.198,s*.029,h*.15,s*.034,'#d7d5bc');
  box(x,h*.525,z+s*.207,s*.48,h*.026,s*.027,'#ddd9bd');
  frustum(x,h*.71,z,s*.078,s*.078,h*.075,'#a77c61',9);
  frustum(x,h*.76,z,s*.115,s*.148,h*.142,'#b98b6a',10,1.04);
  box(x,h*.835,z+s*.137,s*.17,h*.028,s*.019,'#595950');
  paint(12,()=>{
   frustum(x,h*.887,z,s*.189,s*.182,h*.026,'#d1ad55',12,1.11);
   frustum(x,h*.90,z,s*.148,s*.103,h*.085,'#e6bd62',12);
  });
  if(biome==='mine')box(x,h*.922,z+s*.167,s*.079,h*.047,s*.052,'#f5e2b1',0,true);
 }
 function reward(o,p){
  const s=o.size,x=p.x,z=p.z,h=.86+Math.sin(elapsed*2+o.x)*.105;
  paint(2,()=>{frustum(x,0,z,s*.46,s*.37,.12,'#6e7064');frustum(x,.12,z,s*.35,s*.33,.085,'#a1a08a');});
  frustum(x,.197,z,s*.29,s*.28,.027,'#526269');
  crystal(x,h,z,s*.39,o.color);
  const shine=mix(o.color,'#ffffff',.63);
  crystal(x+s*.14,h+s*.19,z+s*.11,s*.051,shine);
 }
 function shade(o,p){
  const heavy=['house','tree','rock','mountain','pillar','crate','wall','car','village-cottage','village-timber','village-market','village-mill','village-keep'].includes(o.type);
  if(!heavy)return;
  const r=o.size*(o.type==='tree'?.51:.57),c=colors[biome]||colors.urban;
  const v=Array.from({length:10},(_,i)=>[p.x-.17*r+Math.sin(i*Math.PI/5)*r,.010,p.z-.22*r+Math.cos(i*Math.PI/5)*r*.88]);
  const before=drawLayer;drawLayer=1;
  mesh(v,[[0,1,2,3,4,5,6,7,8,9]],mix(c[0],c[1],.55));
  drawLayer=before;
 }
 function begin(i,x,z,w,d){
  biome=cache[i]||biome;
  const c=colors[biome],start=triangles.length,previous=terrainMeshes.get(i);
  if(previous){for(const t of previous)triangles.push(t);drawLayer=1;return;}
  drawLayer=0;
  paint(2,()=>{box(x,-.60,z,w,.54,d,c[1]);box(x,-.178,z,w*.982,.115,d*.981,mix(c[1],c[0],.20));});
  drawLayer=1;
  paint(biome==='station'?10:biome==='mine'?11:biome==='ice'?10:1,()=>box(x,-.048,z,w,.048,d,c[0]));
  // Subtle scattered ground details, bounded per loaded zone. No obstacles.
  for(let k=0;k<14;k++){
   const xx=x+(rand(k,11)-.5)*w*.86,zz=z+(rand(k,13)-.5)*d*.88;
   paint(biome==='mine'?2:1,()=>box(xx,.002,zz,.19+rand(k,8)*.32,.004,.24+rand(k,7)*.4,mix(c[0],c[2],.12+rand(k,2)*.22),rand(k,4)*2));
  }
  if(terrainMeshes.size>=12)terrainMeshes.clear();
  terrainMeshes.set(i,triangles.slice(start));
 }
 function border(x,z,j){
  if(j%2)return;
  const key=biome+'|'+x+'|'+z,previous=edgeMeshes.get(key);
  if(previous){for(const t of previous)triangles.push(t);return;}
  const start=triangles.length;
  populateEdge(x,z,j);
  if(edgeMeshes.size>=96)edgeMeshes.clear();
  edgeMeshes.set(key,triangles.slice(start));
 }
 function populateEdge(x,z,j){
  if(biome==='rural'||biome==='coast'){grassTree(x,z,1.7,2.8+(j%3)*.24,'#688c46');return;}
  if(biome==='mine'){boulder(x,0,z,1.7,1.75,'#5e5a52',j+24);return;}
  if(biome==='ice'){boulder(x,0,z,1.35,1.35,'#7599aa',j+12);return;}
  if(biome==='station'){lamp(x,z,.58,2.4,'#8acbd4');return;}
  if(j%4===0)grassTree(x,z,1.02,2.5,'#789e56');
 }
 const methods={house,road,wall:architecture,arch:architecture,pillar:architecture,crate,car:vehicle,drone:device,airplane:device,staff:props,shield:props,beacon:props,
  tree:(o,p)=>grassTree(p.x,p.z,o.size,o.height,o.color),
  rock:(o,p)=>boulder(p.x,0,p.z,o.size,o.height,o.color,73),
  lamp:(o,p)=>lamp(p.x,p.z,o.size,o.height,o.color),
  mountain:(o,p)=>{
   boulder(p.x,0,p.z,o.size*1.45,o.height,mix(o.color,'#777a70',.28),43);
   boulder(p.x+o.size*.11,o.height*.57,p.z,o.size*.56,o.height*.43,biome==='ice'?'#dae8e7':mix(o.color,'#9b9c89',.52),56);
  }
 };
 function add(o,p){
  if(o.type==='crystal'){reward(o,p);return true;}
  if(o.type==='character'&&o.id==='guia-del-reto'&&((biome==='mine'&&o.avatarStyle==='minero')||(biome==='urban'&&o.avatarStyle==='constructora'))){
   guide(o,p);return true;
  }
  if(!Object.hasOwnProperty.call(methods,o.type))return false;
  if(['staff','drone','beacon'].includes(o.type)){methods[o.type](o,p);return true;}
  const previous=objectMeshes.get(o);
  if(previous&&previous.biome===biome&&previous.layer===drawLayer){for(const t of previous.triangles)triangles.push(t);return true;}
  const start=triangles.length;
  methods[o.type](o,p);
  objectMeshes.set(o,{biome,layer:drawLayer,triangles:triangles.slice(start)});
  return true;
 }
 return {begin,border,shade,add,biome:()=>biome,theme:()=>cache[editing?viewZone:playerZone]||biome};
}
function improveWorldFinish(game,piece=false){
 let next=game.replace('  function objectMesh(o,p){const s=o.size;',
  '  '+makeWorldFinish.toString()+'\n  const finish=makeWorldFinish();\n  function objectMesh(o,p){const s=o.size;\n      if(gl&&finish.add(o,p))return;');
 // Some legacy games use the vertical layout. Keep their renderer untouched.
 const oldStart='const {theme:terrain,x:cx,z:cz}=zones[i];palette=ground(terrain);';
 if(!piece&&!next.includes(oldStart))return game;
 next=next
  .replace('drawLayer=0;box(cx,-.65,cz,map.width,.6,map.depth,palette.edge);\n      drawLayer=1;\n      if(isMeadow(terrain))plazas(cx,cz,map.width,map.depth);\n      else for(let x=-10;x<=10;x+=4)for(let z=-12;z<=12;z+=4)box(cx+x,-.06,cz+z,3.94,.06,3.94,((x+z)/4)%2?palette.floor:palette.edge);',
   'if(gl)finish.begin(i,cx,cz,map.width,map.depth);else {drawLayer=0;box(cx,-.65,cz,map.width,.6,map.depth,palette.edge);drawLayer=1;if(isMeadow(terrain))plazas(cx,cz,map.width,map.depth);else for(let x=-10;x<=10;x+=4)for(let z=-12;z<=12;z+=4)box(cx+x,-.06,cz+z,3.94,.06,3.94,((x+z)/4)%2?palette.floor:palette.edge);}')
  .replace("if(terrain==='station'){for(const side of [-1,1])", "if(gl){for(const side of [-1,1])if(!(Math.abs(local)<=8&&map.exits[i].some(e=>e.dx===side)))finish.border(cx+side*10.85,z,(local+12)/4);}\n        else if(terrain==='station'){for(const side of [-1,1])")
  .replace('if(palette===meadow){drawLayer=1;shadow(o,p);drawLayer=2;}objectMesh(o,p);',
   'if(gl)finish.shade(o,p);else if(palette===meadow){drawLayer=1;shadow(o,p);drawLayer=2;}objectMesh(o,p);')
  .replace('const bg=rgb(light.bg);gl.clearColor(...bg,1);','canvas.dataset.krWorldTheme=finish.theme();const bg=rgb(({rural:cfg.lighting===\'daylight\'?\'#8eafbf\':\'#809597\',urban:\'#788f9f\',mine:\'#403e42\',station:\'#33485e\',coast:\'#899ea4\',ice:\'#899fb0\'})[finish.theme()]||light.bg);gl.clearColor(...bg,1);')
  .replace('.4+diffuse*.7', '.58+diffuse*.54')
  .replace('}else if(m>5.5){','}else if(m>5.5&&m<7.5){')
  .replace('float fog=clamp((vDepth-28.0)', `if(m>=8.5){
    vec2 cell=floor(uv*vec2(17.3,19.1));
    float n=grit(cell),grain=grit(floor(uv*4.15+vec2(.17,.62)));
    if(m<9.5)col*=mix(1.0,.9+.14*n+.045*grain,detail);
    else if(m<10.5){vec2 slab=abs(fract(uv*vec2(2.6,1.8))-.5);float edge=smoothstep(.415,.48,max(slab.x,slab.y));col*=mix(1.0,.87+.13*grain+.04*n-edge*.14,detail);}
    else if(m<11.5)col*=mix(1.0,.81+.20*grain+.15*n,detail);
    else if(m<12.5)col*=mix(1.0,.88+.13*n+.12*smoothstep(.40,.95,sin(uv.y*9.3)),detail);
    else col*=mix(1.0,.81+.18*n+.13*sin(uv.x*31.0+sin(uv.y*6.0)),detail);
  }
  float fog=clamp((vDepth-28.0)`);
 return next;
}
// Runs in the stock world preview, not in exported games.
function mountWorldHandles(){
 const stage=canvas.closest('.stage'),bridge=document.querySelector('script[data-krueka-world-viewport]');
 if(!stage||!bridge)return null;
 const revision=bridge.getAttribute('data-krueka-preview-revision');
 if(!revision)return null;
 const limits={x:[-10,10,0],y:[-5,12,0],z:[-12,12,0],rx:[-360,360,0],ry:[-360,360,0],rz:[-360,360,0],sx:[.1,4,1],sy:[.1,4,1],sz:[.1,4,1]};
 const tools={move:['Mover',''],rotate:['Girar','r'],scale:['Escalar','s']};
 const colors={x:'#fd8484',y:'#a9ed91',z:'#9dc8ff'};
 const root=document.createElement('div');
 root.className='kr-world-handles';root.hidden=true;
 const menu=document.createElement('div');menu.className='kr-handle-modes';menu.setAttribute('role','group');menu.setAttribute('aria-label','Transformar el objeto');
 const axes=document.createElement('div');axes.className='kr-handle-axes';axes.setAttribute('role','group');axes.setAttribute('aria-label','Ejes del objeto seleccionado');
 const msg=document.createElement('span');msg.className='kr-handle-note';msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
 root.append(menu,axes,msg);stage.append(root);
 const buttons={},modeButtons={},vectors={},lines={};let active='move',drag=null,waiting=false;
 const send=(type,value={})=>parent.postMessage({type,revision,...value},'*');
 const selected=()=>cfg.objects.find(o=>o.id===picked);
 // Only the stock editor preview has this bridge; stand-alone games keep their controls.
 addEventListener('keydown',e=>{
  if(!e.isTrusted||e.defaultPrevented||e.key!=='Delete'||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!editing||waiting||drag||(e.target!==canvas&&!root.contains(e.target)))return;
  const o=selected();if(!o||viewZone!==(o.zone||0))return;
  e.preventDefault();send('krueka-world-delete',{id:o.id});
 });
 const current=(o,key)=>key==='x'||key==='z'?o[key]:o.transform?.[key]??limits[key][2];
 const setMode=(mode,silent=false)=>{
  if(!Object.hasOwn(tools,mode))return;
  active=mode;for(const [id,b] of Object.entries(modeButtons))b.setAttribute('aria-pressed',String(id===mode));
  for(const [axis,b] of Object.entries(buttons)){
   b.setAttribute('aria-label',tools[mode][0]+' eje '+axis.toUpperCase());
   b.title=tools[mode][0]+' '+axis.toUpperCase()+' · arrastrá o usá flechas';
  }
  if(!silent)send('krueka-gizmo-mode',{mode});
 };
 for(const [id,[label]] of Object.entries(tools)){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.tool=id;
  b.onclick=()=>{if(!waiting)setMode(id);};menu.append(b);modeButtons[id]=b;
 }
 function put(o,key,value){
  const [low,high]=limits[key],n=Math.round(clamp(value,low,high)*1000)/1000;
  const obj={...o};
  if(key==='x'||key==='z')obj[key]=n;else obj.transform=cleanPieceTransform({...o.transform,[key]:n});
  return {key,value:n,obj};
 }
 function finish(cancel=false){
  if(!drag||waiting)return;
  const {preview,o,key}=drag;
  if(cancel||!editing||!preview||Math.abs(preview.value-current(o,key))<.0005){drag=null;msg.textContent=cancel?'Cambio cancelado.':'';return;}
  waiting=true;
  send('krueka-gizmo-commit',{id:o.id,key,value:preview.value,view:{x:inspectionX,z:inspectionZ,zoom:inspectionZoom,yaw}});
 }
 function axisButton(axis){
  const b=document.createElement('button');b.type='button';b.textContent=axis.toUpperCase();b.style.setProperty('--kr-axis',colors[axis]);b.dataset.axis=axis;
  b.onpointerdown=e=>{
   const o=selected(),v=vectors[axis];if(!editing||waiting||!o||!v||e.button!==0)return;
   e.preventDefault();e.stopPropagation();b.focus({preventScroll:true});b.setPointerCapture(e.pointerId);
   const key=tools[active][1]+axis;drag={id:e.pointerId,x:e.clientX,y:e.clientY,o,key,v,tool:active};
  };
  b.onpointermove=e=>{
   if(waiting||drag?.id!==e.pointerId)return;
   e.preventDefault();
   const {x,y,v,o,key,tool}=drag,projection=(e.clientX-x)*v.x+(e.clientY-y)*v.y;
   const amount=tool==='move'?projection/Math.max(v.unit,6):tool==='rotate'?projection:projection*.015;
   drag.preview=put(o,key,current(o,key)+amount);
   msg.textContent=tools[tool][0]+' '+axis.toUpperCase()+': '+drag.preview.value;
  };
  b.onpointerup=e=>{if(drag?.id===e.pointerId)finish();};
  b.onpointercancel=e=>{if(drag?.id===e.pointerId)finish(true);};
  b.onlostpointercapture=e=>{if(drag?.id===e.pointerId&&!waiting)finish(true);};
  b.onkeydown=e=>{
   const o=selected(),sign={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1}[e.key];
   if(e.key==='Escape'&&drag&&!waiting){e.stopPropagation();finish(true);return;}
   if(!o||!sign||waiting||!editing)return;
   e.preventDefault();e.stopPropagation();
   const key=tools[active][1]+axis,step=active==='rotate'?5:active==='scale'?.1:.25;
   drag={o,key,preview:put(o,key,current(o,key)+sign*step*(e.shiftKey?4:1))};finish();
  };
  return b;
 }
 for(const axis of ['x','y','z']){
  const line=document.createElement('span');line.className='kr-handle-line';line.style.background=colors[axis];line.setAttribute('aria-hidden','true');
  axes.append(line);lines[axis]=line;
 }
 for(const axis of ['x','y','z']){const b=axisButton(axis);axes.append(b);buttons[axis]=b;}
 setMode(active,true);
 const screen=(point,r)=>{const p=project(point);return p&&{x:p.x*r.width/canvas.width,y:p.y*r.height/canvas.height};};
 function refresh(){
  const o=selected();root.hidden=!editing||!o||viewZone!==(o.zone||0);
  if(root.hidden){if(!waiting)drag=null;return;}
  if(drag?.id!=null)return;
  const r=canvas.getBoundingClientRect(),p=map.point(o),base=[p.x,(o.transform?.y||0)+Math.max(.3,o.height*.68*(o.transform?.sy||1)),p.z];
  const start=screen(base,r);
  axes.hidden=!start||start.x<22||start.x>r.width-22||start.y<22||start.y>r.height-22;
  if(axes.hidden)return;
  axes.style.transform='translate('+Math.round(start.x)+'px,'+Math.round(start.y)+'px)';
  for(const [i,axis] of ['x','y','z'].entries()){
   const target=[...base];target[i]+=1;
   const end=screen(target,r),dx=(end?.x??start.x)-start.x,dy=(end?.y??start.y)-start.y,unit=Math.hypot(dx,dy);
   const v=unit>=2?{x:dx/unit,y:dy/unit,unit}:{x:i===0?1:i===1?0:-1,y:i===1?-1:0,unit:8};
   vectors[axis]=v;
   const reach=r.width<550?50:62;
   const x=clamp(start.x+v.x*reach,22,r.width-22)-start.x,y=clamp(start.y+v.y*reach,22,r.height-22)-start.y;
   lines[axis].style.width=Math.hypot(x,y)+'px';lines[axis].style.transform='rotate('+Math.atan2(y,x)+'rad)';
   buttons[axis].style.transform='translate('+Math.round(x-17)+'px,'+Math.round(y-17)+'px)';
  }
 }
 addEventListener('message',e=>{
  const d=e.data;
  if(e.source!==parent||d?.revision!==revision)return;
  if(d.type==='krueka-gizmo-sync'){
   setMode(d.mode,true);
   if(cfg.objects.some(o=>o.id===d.id)){picked=d.id;viewZone=selected()?.zone||0;}
   if(d.view&&editing){
    inspectionX=clamp(d.view.x,-14,14);inspectionZ=clamp(d.view.z,-16,16);
    inspectionZoom=clamp(d.view.zoom,.25,6);yaw=d.view.yaw;inspectionRefresh();
   }
  }else if(d.type==='krueka-gizmo-rejected'){
   drag=null;waiting=false;msg.textContent='No se pudo aplicar. Volvé a seleccionar la pieza.';
  }
 });
 send('krueka-gizmo-ready');
 return {refresh,preview(o,p){const draft=drag?.preview?.obj;if(editing&&draft?.id===o.id)return [draft,{x:p.x+draft.x-o.x,z:p.z+draft.z-o.z}];return [o,p];}};
}
function withWorldHandles(game){
 if(!game.includes('const nearbyObjects=')||!game.includes('function drawPiece(o,p)'))return game;
 return game
  // The editor also sends the current zone after the iframe load. Don't clear
  // the selection if that message arrives after the initial gizmo sync.
  .replace('if(next!==viewZone)inspectionX=inspectionZ=0;viewZone=next;picked=null;inspectionRefresh();','if(next!==viewZone){inspectionX=inspectionZ=0;picked=null;}viewZone=next;inspectionRefresh();')
  .replace('  let currentPiece=null;','  let currentPiece=null,editorHandles;\n'+mountWorldHandles.toString())
  .replace('  function drawPiece(o,p){','  function drawPiece(o,p){\n   if(editorHandles)[o,p]=editorHandles.preview(o,p);')
  .replace('    if(!isolated){const i=editing?viewZone:playerZone;', '    if(!isolated){if(editorHandles===undefined)editorHandles=mountWorldHandles();editorHandles?.refresh();const i=editing?viewZone:playerZone;');
}
// UI-only: the protagonist is not a scene object and must not be serialized as one.
function withProtagonistPicking(game){
 return game
  .replace("}if(best){picked=best;parent.postMessage({type:'krueka-scene-select',id:best},'*');}",`}const hero=cfg.cityPlan!==true&&viewZone===playerZone?project([player.x,player.y+1,player.z]):null;
     const revision=document.querySelector('script[data-krueka-world-viewport]')?.getAttribute('data-krueka-preview-revision');
     if(revision&&hero&&Math.hypot(hero.x-x,hero.y-y)<Math.min(30,distance)){
      picked=null;parent.postMessage({type:'krueka-protagonist-select',revision},'*');
     }else if(best){picked=best;parent.postMessage({type:'krueka-scene-select',id:best},'*');}`);
}
function previewFiles(files,official=false){
 const game=files?.['game.js'],stock=stockPreviewGame(game);
 if(!stock)return files;
 if(official===true){
  const cfg=StudioKits.read(files),surveyed=improveWorldFinish(enhanceSurvey(stock));
  const detailed=cfg?.objects?.some(o=>o.type?.startsWith('village-')||['house','lamp','tree','pillar'].includes(o.type)||o.type==='character'&&officialCast.has(o.avatarStyle))||cfg?.landscape3d==='riverbank'||officialCast.has(cfg?.avatarStyle);
  const visual=withProtagonistPicking(withCarDesign(withWorldHandles(detailed?withPieceTransforms(showOfficialArt(surveyed)):withPieceTransforms(surveyed))));
  const runtime=cfg?.cityPlan||cfg?.objects?.some(o=>o.cityStyle)?withCityPlan(visual):withProximityRules(visual);
  const orbit=withMouseOrbit(cfg?.objects?.some(o=>o.voxelModel)?withVoxels(runtime):runtime);
  return {...files,'game.js':(cfg?.coastalPreview||cfg?.objects?.some(o=>houseProfile(o.houseProfile)))?withArchitecture(orbit):orbit};
 }
 return game===standardGame||game===previousStandardGame?{...files,'game.js':stock}:files;
}
// El índice de la zona sigue identificando sus objetos. La cuadrícula solo
// decide dónde aparece; los mundos antiguos conservan la misma fila vertical.
function gridDirections(){
 return [['up',0,-1,'↑ Arriba'],['right',1,0,'→ Derecha'],['down',0,1,'↓ Abajo'],['left',-1,0,'← Izquierda']];
}
function mapNormalise(raw){
 const cfg=baseNormalise(raw),placed=[{col:0,row:0}],input=Array.isArray(raw?.zones)?raw.zones:[],directions=gridDirections();
 const cells=new Set(['0,0']),key=(col,row)=>col+','+row,occupied=(col,row)=>cells.has(key(col,row));
 for(const [i,z] of cfg.zones.entries()){
  const pick=input[i]||{},valid=Number.isSafeInteger(pick.col)&&Number.isSafeInteger(pick.row)&&
   !occupied(pick.col,pick.row)&&directions.some(([,dx,dz])=>occupied(pick.col+dx,pick.row+dz));
  let col=pick.col,row=pick.row;
  if(!valid){
   outer:for(let j=placed.length-1;j>=0;j--)for(const [,dx,dz] of directions){
    col=placed[j].col+dx;row=placed[j].row+dz;if(!occupied(col,row))break outer;
   }
  }
  cells.add(key(col,row));placed.push({col,row});Object.assign(z,{col,row});
 }
 return cfg;
}
function worldLayout(cfg){
 const width=24,depth=28,directions=gridDirections();
 const zones=[{name:'Zona inicial',theme:cfg.theme,col:0,row:0},...(cfg.zones||[])].map((p,i)=>({...p,col:p.col??0,row:p.row??-i,x:(p.col??0)*width,z:(p.row??-i)*depth}));
 const byCell=new Map(zones.map((p,i)=>[p.col+','+p.row,i]));
 const exits=zones.map(p=>directions.flatMap(([id,dx,dz,label])=>{
  const index=byCell.get((p.col+dx)+','+(p.row+dz));return index===undefined?[]:[{id,dx,dz,label,index}];
 }));
 const gateIndex=zones.length-1,goal=zones[gateIndex];
 // Dejar el portal en un borde libre, aun cuando la zona final tenga un
 // vecino arriba. Primero se intenta la posición clásica.
 const gateSide=directions.find(([id])=>!exits[gateIndex].some(e=>e.id===id));
 const [gateDir,gdx,gdz]=gateSide||directions[0],gate={x:goal.x+gdx*(gateSide?9.75:6),z:goal.z+gdz*(gateSide?12:7),dir:gateDir,dx:gdx,dz:gdz};
 function locate(x,z){return byCell.get(Math.floor((x+width/2)/width)+','+Math.floor((z+depth/2)/depth));}
 function walkable(x,z){
  const i=locate(x,z);if(i===undefined)return false;
  const p=zones[i],lx=x-p.x,lz=z-p.z;
  if(Math.abs(lx)<=10.5&&Math.abs(lz)<=12.5)return true;
  return exits[i].some(({dx,dz})=>dx?dx*lx>=10.5&&Math.abs(lz)<=9:dz*lz>=12.5&&Math.abs(lx)<=10);
 }
 function point(o){const p=zones[o.zone||0];return {x:p.x+o.x,z:p.z+o.z};}
 function atGate(x,z){const lx=x-gate.x,lz=z-gate.z;return Math.abs(gdx?lz:lx)<1.4&&Math.abs(gdx?lx:lz)<1.15;}
 return {width,depth,zones,directions,exits,gate,locate,walkable,point,atGate};
}
function connectorMesh(p,edge,palette){
 const {dx,dz}=edge,wide=dx?18:20;
 box(p.x+dx*11.95,-.032,p.z+dz*13.95,dx?.34:wide,.03,dx?wide:.34,palette.accent,0,true);
 for(const side of [-1,1]){
  const x=p.x+dx*11.95+dz*side*(wide/2),z=p.z+dz*13.95+dx*side*(wide/2);
  box(x,0,z,.2,1.5,.2,palette.edge);box(x,1.5,z,.32,.22,.32,palette.accent,0,true);
 }
}
function portalMesh(gate,palette,open){
 const {x,z,dx,dz}=gate,color=open?'#86efac':'#8b9ab1';
 for(const dir of [-1,1])box(x+dz*dir*1.3,0,z+dx*dir*1.3,.4,3,.4,palette.edge);
 box(x,2.6,z,dx?.4:3,.4,dx?3:.4,color,0,true);
 box(x-dx*.3,.02,z-dz*.3,dx?1.3:2.6,.05,dx?2.6:1.3,color);
}
function cleanRules(input){
 const ids=new Set();
 return (Array.isArray(input)?input:[]).slice(0,8).flatMap((r,i)=>{
  if(!r||!['talk','crystals'].includes(r.when)||!['portal','message'].includes(r.then))return [];
  let id=/^[a-z0-9-]{1,32}$/.test(String(r.id))?String(r.id):'rule-'+i;
  for(let n=0;ids.has(id);n++)id='rule-'+i+'-'+n;ids.add(id);
  return [{id,when:r.when,then:r.then,...(r.when==='talk'?{character:/^[a-z0-9-]{1,32}$/.test(String(r.character))?String(r.character):''}:{count:Math.max(1,Math.min(9999,Math.round(Number(r.count)||1)))}),...(r.then==='message'?{text:String(r.text||'').trim().slice(0,140)}:{})}];
 });
}
function setupPractice(){
 document.addEventListener('krueka-local-test',e=>{
  if(!editing||!Number.isSafeInteger(e.detail)||!zones[e.detail])return;
  practiceZone=e.detail;reset();
 });
}
function placePractice(){
 if(practiceZone===null)return;
 playerZone=viewZone=practiceZone;
 const z=zones[practiceZone];
 let x=0,local=0,clear=false;
 outer:for(let radius=0;radius<=10;radius++)for(let px=-radius;px<=radius;px++)for(const pz of [-radius,radius]){
  if(!blocked(z.x+px,z.z+pz)){x=px;local=pz;clear=true;break outer;}
 }
 player.x=z.x+x;player.z=z.z+local;
 if(!clear)status.textContent='No se encontró un punto libre. Mové una pieza para probar mejor esta zona.';
}
function mountDialogue(){
 if(!rules.some(r=>r.when==='talk'||r.then==='message'))return;
 const toolbar=document.querySelector('.toolbar');
 if(!toolbar)return;
 talkButton=document.createElement('button');talkButton.type='button';talkButton.textContent='Hablar · E';talkButton.hidden=!hasTalk;talkButton.disabled=true;
 talkButton.onclick=()=>{speak();canvas.focus();};toolbar.append(talkButton);
 dialogue=document.createElement('p');dialogue.className='kr3d-dialogue';dialogue.hidden=true;dialogue.setAttribute('role','status');
 dialogue.style.cssText='margin:8px 0;padding:10px 12px;border-radius:8px;background:#162e43;color:#eaf7ff;font:13px system-ui';
 document.getElementById('status').before(dialogue);
 addEventListener('keydown',e=>{
  if(e.repeat||e.key.toLowerCase()!=='e'||e.target?.closest?.('button'))return;
  speak();
 });
}
function checkRules(kind,who){
 const wasOpen=portalOpen();
 for(const r of rules){
  if(fired.has(r.id)||r.when!==kind||(kind==='talk'?r.character!==who:collected.size<r.count))continue;
  fired.add(r.id);
  if(r.then==='message'&&r.text&&dialogue){dialogue.hidden=false;dialogue.textContent=r.text;}
 }
 if(!wasOpen&&portalOpen()&&portals.length)status.textContent='¡Abriste el portal! Buscá la salida.';
}
function nearbySpeaker(){
 if(!hasTalk||editing||paused||ended)return null;
 let found=null,range=2.5;
 for(const o of nearbyObjects[playerZone]){
  if(o.type!=='character'||!speakers.has(o.id))continue;
  const p=map.point(o),dist=Math.hypot(player.x-p.x,player.z-p.z);
  if(dist<range){found=o;range=dist;}
 }
 return found;
}
function speak(){
 const o=nearbySpeaker();
 if(!o)return;
 if(dialogue){dialogue.hidden=false;dialogue.textContent=o.label+': '+(rules.find(r=>r.when==='talk'&&r.character===o.id&&r.then==='message'&&r.text)?.text||'¡Bien hecho!');}
 checkRules('talk',o.id);
}
function runtimeGrid(base){
 const declarations=[gridDirections,mapNormalise,worldLayout,cleanRules].map(fn=>fn.toString()).join('\n');
 const enlarged=base.replace('const normalise = '+oldNormaliserSource,'const baseNormalise = '+normalise.toString());
 return enlarged
  .replace(';\n(function runtime(isolated){',';\n'+declarations+'\nconst normalise=mapNormalise;\n(function runtime(isolated){')
  .replace(/const zones=\[\{name:'Zona inicial'.*\n  const worldZ=.*?;/,'const map=worldLayout(cfg),zones=map.zones,lastZone=zones.length-1;')
  .replace('[0,0,-step*(editing?viewZone:playerZone)]','[zones[editing?viewZone:playerZone].x,0,zones[editing?viewZone:playerZone].z]')
  .replace(/const crystals=cfg.objects.filter[^;]+;/,`const crystals=cfg.objects.filter(o=>o.type==='crystal'),zoneObjects=zones.map(()=>[]);
  for(const obj of cfg.objects)zoneObjects[obj.zone||0].push(obj);
  const nearbyObjects=zoneObjects.map((objs,i)=>objs.concat(...map.exits[i].map(e=>zoneObjects[e.index])));`)
  .replace('function blocked(x,z){return cfg.objects.some','function blocked(x,z){return nearbyObjects[playerZone].some')
  .replace('const map=worldLayout(cfg),zones=map.zones,lastZone=zones.length-1;', 'const map=worldLayout(cfg),zones=map.zones,lastZone=zones.length-1,untimed=cfg.untimed===true;')
  .replace('time-=dt;invincible=', 'if(!untimed)time-=dt;invincible=')
  .replace('if(time<=0){ended=true;', 'if(!untimed&&time<=0){ended=true;')
  .replace("Math.max(0,Math.ceil(time))+' s'","(untimed?'Sin tiempo':Math.max(0,Math.ceil(time))+' s')")
  .replace('for(const o of cfg.objects){const p=objectPosition(o),near=', 'for(const o of nearbyObjects[playerZone]){const p=objectPosition(o),near=')

  .replace(/function objectPosition\(o\)\{[^\n]+/,"function objectPosition(o){const p=map.point(o);p.x+=o.type==='drone'?Math.sin(elapsed*1.1+o.z)*1.5:0;return p;}")
  .replace('  function geometry(){','  '+connectorMesh.toString()+'\n  '+portalMesh.toString()+'\n  function geometry(){')
  .replace('for(let i=Math.max(0,nearby-1);i<=Math.min(lastZone,nearby+1);i++){','const visible=[nearby,...map.exits[nearby].map(e=>e.index)];\n    for(const i of visible){')
  .replace(/const terrain=zones\[i\].theme,offset=-i\*step;[^]*?      drawLayer=2;/,`const {theme:terrain,x:cx,z:cz}=zones[i];palette=ground(terrain);
      if(cfg.landscape3d==='riverbank'&&i===0)riverTerrain(zones[i],map,i);
      drawLayer=0;box(cx,-.65,cz,map.width,.6,map.depth,palette.edge);
      drawLayer=1;
      if(isMeadow(terrain))plazas(cx,cz,map.width,map.depth);
      else for(let x=-10;x<=10;x+=4)for(let z=-12;z<=12;z+=4)box(cx+x,-.06,cz+z,3.94,.06,3.94,((x+z)/4)%2?palette.floor:palette.edge);
      for(const edge of map.exits[i])connectorMesh(zones[i],edge,palette);
      drawLayer=2;`)
  .replace('const z=local+offset;','const z=local+cz;')
  .replace('for(const x of [-11,11]){box(x,0,z,.5,3,.6,palette.edge);box(x,.3,z,.55,2.3,.2,light.accent,0,true);}box(0,-.02,z,.04,.02,3.8,light.accent,0,true);','for(const side of [-1,1]){if(Math.abs(local)<=8&&map.exits[i].some(e=>e.dx===side))continue;const x=cx+side*11;box(x,0,z,.5,3,.6,palette.edge);box(x,.3,z,.55,2.3,.2,light.accent,0,true);}box(cx,-.02,z,.04,.02,3.8,light.accent,0,true);')
  .replace("for(const x of [-11,11]){box(x,0,z,.4,1,.4,'#715843');", "for(const side of [-1,1]){if(Math.abs(local)<=8&&map.exits[i].some(e=>e.dx===side))continue;const x=cx+side*11;box(x,0,z,.4,1,.4,'#715843');")
  .replace('for(const x of [-10.8,10.8])ashTree(x,z,1.9,2.65,local%3?', 'for(const side of [-1,1])if(!(Math.abs(local)<=8&&map.exits[i].some(e=>e.dx===side)))ashTree(cx+side*10.8,z,1.9,2.65,local%3?')
  .replace("for(const x of [-11,11])crystal(x,.4,z,.4,'#c4b5fd');","for(const side of [-1,1])if(!(Math.abs(local)<=8&&map.exits[i].some(e=>e.dx===side)))crystal(cx+side*11,.4,z,.4,'#c4b5fd');")
  .replace(/    if\(lastZone<=nearby\+1\)\{[^]*?if\(Math.abs\(playerZone-nearby\)>1\)return;/,`    if(visible.includes(lastZone))portalMesh(map.gate,palettes[zones[lastZone].theme],collected.size===crystals.length);
    if(!visible.includes(playerZone))return;`)
  .replace('Math.abs(x-o.x)','Math.abs(x-map.point(o).x)').replace('Math.abs(z-worldZ(o))','Math.abs(z-map.point(o).z)')
  .replace(/if\(!blocked\(player.x\+dx,player.z\)\)[^\n]+\n    const entered=zoneOf\(player.z\);/,`if(map.walkable(player.x+dx,player.z)&&!blocked(player.x+dx,player.z))player.x+=dx;
    if(map.walkable(player.x,player.z+dz)&&!blocked(player.x,player.z+dz))player.z+=dz;
    if(dx||dz)player.angle=Math.atan2(dx,dz);
    const entered=map.locate(player.x,player.z)??playerZone;`)
  .replace('Math.abs(player.x)<1.4&&player.z<gateZ+1','map.atGate(player.x,player.z)')
  .replace("Llegá al arco de la última zona.","Buscá el portal de la última zona.")
  .replace('const p=project([o.x,o.type===\'crystal\'?1:o.height/2,worldZ(o)]);',"const obj=objectPosition(o),p=project([obj.x,o.type==='crystal'?1:o.height/2,obj.z]);")
  .replace('  function geometry(){',`  ${[setupPractice,placePractice,mountDialogue,checkRules,nearbySpeaker,speak].map(fn=>fn.toString()).join('\n')}
  let practiceZone=null,dialogue=null,talkButton=null, fired=new Set();
  const rules=cleanRules(cfg.rules3d),portals=rules.filter(r=>r.then==='portal'),speakers=new Set(rules.filter(r=>r.when==='talk').map(r=>r.character)),hasTalk=speakers.size>0;
  const portalOpen=()=>portals.length?portals.every(r=>fired.has(r.id)):collected.size===crystals.length;
  setupPractice();
  function geometry(){`)
  .replace("document.body.dataset.piece=model.type;","document.body.dataset.piece=model.type;")
  .replace("collected=new Set();lives=cfg.lives;","collected=new Set();fired.clear();if(dialogue){dialogue.hidden=true;dialogue.textContent='';}lives=cfg.lives;")
  .replace("tocá un objeto para editarlo en Krueka.';}","tocá un objeto para editarlo en Krueka.';placePractice();}")
  .replace("if(!untimed)time-=dt;","if(!untimed&&practiceZone===null)time-=dt;")
  .replace("(untimed?'Sin tiempo'", "(practiceZone!==null?'Prueba de zona':untimed?'Sin tiempo'")
  .replace("portalMesh(map.gate,palettes[zones[lastZone].theme],collected.size===crystals.length)","portalMesh(map.gate,palettes[zones[lastZone].theme],portalOpen())")
  .replace("collected.add(o.id);status.textContent=collected.size===crystals.length?", "collected.add(o.id);status.textContent=portalOpen()?")
  .replace("'Cristal encontrado. Buscá el siguiente.';}","'Cristal encontrado. Buscá el siguiente.';checkRules('crystals');}")
  .replace("if(collected.size===crystals.length&&map.atGate", "if(portalOpen()&&map.atGate")
  .replace("'¡Misión cumplida! Construiste, probaste y exploraste tu mundo 3D.'","practiceZone!==null?'Portal alcanzado en esta prueba.':'¡Misión cumplida! Construiste, probaste y exploraste tu mundo 3D.'")
  .replace("if(hud.textContent!==note)hud.textContent=note;", "if(hud.textContent!==note)hud.textContent=note;if(talkButton)talkButton.disabled=!nearbySpeaker();")
  .replace('  reset();(function mountInspectionCamera()', '  mountDialogue();reset();(function mountInspectionCamera()');
}
const directionalGame=runtimeGrid(inspectableGame),previousDirectionalGame=runtimeGrid(previousInspectableGame);
const pieceTransformGroups=[
 ['Posición',[['x','X',-10,10,0],['y','Y',-5,12,0],['z','Z',-12,12,0]]],
 ['Rotación (°)',[['rx','X',-360,360,0],['ry','Y',-360,360,0],['rz','Z',-360,360,0]]],
 ['Escala (×)',[['sx','X',.1,4,1],['sy','Y',.1,4,1],['sz','Z',.1,4,1]]]
];
function cleanPieceTransform(raw){
 const input=raw&&typeof raw==='object'?raw:{},out={};
 for(const [key,min,max,def] of [['y',-5,12,0],['rx',-360,360,0],['ry',-360,360,0],['rz',-360,360,0],['sx',.1,4,1],['sy',.1,4,1],['sz',.1,4,1]]){
  if(typeof input[key]!=='number'||!Number.isFinite(input[key]))continue;
  let value=Math.round(Math.max(min,Math.min(max,input[key]))*1000)/1000;
  if(key[0]==='r')value%=360;
  if(value!==def)out[key]=value;
 }
 return Object.keys(out).length?out:undefined;
}
function normaliseScene(raw,base=mapNormalise){
 const cfg=base(raw),counts=new Map();let index=0;
 for(const source of Array.isArray(raw?.objects)?raw.objects:[]){
  const zone=Number.isInteger(source?.zone)&&source.zone>=0&&source.zone<=cfg.zones.length?source.zone:0;
  const count=counts.get(zone)||0;if(count>=48)continue;counts.set(zone,count+1);
  const o=cfg.objects[index++],transform=cleanPieceTransform(source?.transform);
  if(o&&transform)o.transform=transform;
 }
 return cfg;
}
function pieceMatrix(t){
 if(!t)return null;
 const {y=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1}=t,rad=Math.PI/180;
 const a=Math.cos(rx*rad),b=Math.sin(rx*rad),c=Math.cos(ry*rad),d=Math.sin(ry*rad),e=Math.cos(rz*rad),f=Math.sin(rz*rad);
 return [c*e*sx,c*f*sx,-d*sx,0,(b*d*e-a*f)*sy,(b*d*f+a*e)*sy,b*c*sy,0,(a*d*e+b*f)*sz,(a*d*f-b*e)*sz,a*c*sz,0,0,y,0,1];
}
function piecePoint(point,x,z,m){
 if(!m)return point;
 const a=point[0]-x,b=point[1],c=point[2]-z;
 return [x+m[0]*a+m[4]*b+m[8]*c,m[1]*a+m[5]*b+m[9]*c+m[13],z+m[2]*a+m[6]*b+m[10]*c];
}
function pieceBounds(o,p,m=pieceMatrix(o.transform)){
 const r=o.size*(o.type==='tree'?.25:.5);
 if(!m)return {x:p.x,z:p.z,hx:r,hz:r,bottom:0,top:o.height};
 // Rotate the old simple collision box, not the individual model triangles.
 const halfHeight=o.height/2,center=piecePoint([p.x,halfHeight,p.z],p.x,p.z,m);
 const ext=(i)=>Math.abs(m[i])*r+Math.abs(m[i+4])*halfHeight+Math.abs(m[i+8])*r;
 const ey=ext(1);
 return {x:center[0],z:center[2],hx:ext(0),hz:ext(2),bottom:center[1]-ey,top:center[1]+ey};
}
function withPieceTransforms(game){
 if(game.includes('function cleanPieceTransform('))return game;
 const grid=game.includes('const nearbyObjects=');
 const helpers=[cleanPieceTransform,normaliseScene,pieceMatrix,piecePoint,pieceBounds].map(fn=>fn.toString()).join('\n');
 return helpers+'\n'+game
  .replace('normalise(window.KRUEKA_GAME)','normaliseScene(window.KRUEKA_GAME,normalise)')
  .replace('model=normalise({objects:[e.data.object]}).objects[0]','model=normaliseScene({objects:[e.data.object]},normalise).objects[0]')
  .replace('  function triangle(a,b,c,color,glow){',`  const objectMatrices=new WeakMap(),collisionBoxes=new WeakMap();
  let currentPiece=null;
  function matrixFor(o){
   if(!o.transform)return null;
   let m=objectMatrices.get(o);if(!m){m=pieceMatrix(o.transform);objectMatrices.set(o,m);}return m;
  }
  function drawPiece(o,p){
   const matrix=matrixFor(o);if(!matrix){objectMesh(o,p);return;}
   currentPiece={x:p.x,z:p.z,matrix};
   try{objectMesh(o,{...p,matrix});}finally{currentPiece=null;}
  }
  function triangle(a,b,c,color,glow){
   if(currentPiece){const {x,z,matrix}=currentPiece;a=piecePoint(a,x,z,matrix);b=piecePoint(b,x,z,matrix);c=piecePoint(c,x,z,matrix);}`)
  .replace('objectMesh(model,{x:0,z:0});','drawPiece(model,{x:0,z:0});')
  .replace('}objectMesh(o,p);','}drawPiece(o,p);')
  .replace('focus=isolated?Math.max(1.25,model.height*.58):0,','focus=isolated?(model.transform?.y||0)+Math.max(1.25,model.height*(model.transform?.sy||1)*.58):0,')
  .replace('distance=isolated?Math.max(6,model.height*1.9,model.size*1.8,5.7/(canvas.width/canvas.height)):follow?', 'distance=isolated?Math.max(6,model.height*Math.max(model.transform?.sx||1,model.transform?.sy||1,model.transform?.sz||1)*1.9,model.size*Math.max(model.transform?.sx||1,model.transform?.sz||1)*1.8,5.7/(canvas.width/canvas.height)):follow?')
  .replace(/function blocked\(x,z\)\{[^\n]+/,`function blocked(x,z){return ${grid?'nearbyObjects[playerZone]':'cfg.objects'}.some(o=>{
    if(!(['crate','pillar','tree','house','car','wall','rock','lamp','mountain','airplane'].includes(o.type)||o.type.startsWith('village-')&&!['village-field','village-square'].includes(o.type)))return false;
    let b=collisionBoxes.get(o);if(!b){b=pieceBounds(o,${grid?'map.point(o)':'{x:o.x,z:worldZ(o)}'},matrixFor(o));collisionBoxes.set(o,b);}
    return player.y<b.top-.1&&(!o.transform||player.y+1.35>b.bottom)&&Math.abs(x-b.x)<b.hx+.3&&Math.abs(z-b.z)<b.hz+.3;
  });}`)
  .replace("const obj=objectPosition(o),p=project([obj.x,o.type==='crystal'?1:o.height/2,obj.z]);","const obj=objectPosition(o),p=project(piecePoint([obj.x,o.type==='crystal'?1:o.height/2,obj.z],obj.x,obj.z,matrixFor(o)));")
  .replace("const p=project([o.x,o.type==='crystal'?1:o.height/2,worldZ(o)]);","const obj=objectPosition(o),p=project(piecePoint([obj.x,o.type==='crystal'?1:o.height/2,obj.z],obj.x,obj.z,matrixFor(o)));");
}
// Built-in art, no downloads or untrusted meshes. Profiles use identical axis
// conventions across the editor, standalone game and compatible renderer.
function cleanCarDesign(raw){
 const v=raw&&typeof raw==='object'?raw:{};
 const profile=['sport','rally','city'].includes(v.profile)?v.profile:'sport';
 const finish=['matte','satin','gloss'].includes(v.finish)?v.finish:'gloss';
 const rims=['silver','graphite','bronze'].includes(v.rims)?v.rims:'silver';
 return {profile,finish,rims,lamps:v.lamps!==false};
}
function normaliseFinishedScene(raw,base=mapNormalise){
 return normaliseScene(raw,value=>{
  const cfg=base(value),counts=new Map();let i=0;
  for(const source of Array.isArray(value?.objects)?value.objects:[]){
   const zone=Number.isInteger(source?.zone)&&source.zone>=0&&source.zone<=cfg.zones.length?source.zone:0;
   const used=counts.get(zone)||0;if(used>=48)continue;counts.set(zone,used+1);
   const piece=cfg.objects[i++];
   if(piece?.type==='car'&&source?.appearance)piece.appearance=cleanCarDesign(source.appearance);
  }
  return cfg;
 });
}
function sculptCar(o,p){
 const design=cleanCarDesign(o.appearance),rally=design.profile==='rally',urban=design.profile==='city';
 const {x,z}=p,s=o.size,h=o.height;
 const trim='#171e29',rubber='#15171a',glass='#142a3d';
 const rim={silver:'#bdc9d0',graphite:'#535c70',bronze:'#b9925e'}[design.rims];
 const body={matte:14,satin:15,gloss:16}[design.finish];
 const part=(a,b,c)=>[x+a*s,b*h,z+c*s];
 const blend=(a,b,t)=>{
  const A=rgb(a),B=rgb(b);
  return '#'+A.map((v,i)=>Math.round((v*(1-t)+B[i]*t)*255).toString(16).padStart(2,'0')).join('');
 };
 const face=(points,color,kind=0,lit=false)=>{
  const before=material;material=kind;
  mesh(points.map(v=>part(...v)),[[...points.keys()]],color,lit);
  material=before;
 };
 const block=(a,b,c,w,t,d,color,lit=false)=>box(x+a*s,b*h,z+c*s,w*s,t*h,d*s,color,0,lit);
 // Each ring moves the shoulder, bonnet and sill independently. The wheel
 // openings are modelled into the sill rather than painted on the body.
 const wheelZ=.50,rad=.154,sill=rally?.178:.148,arch=.196;
 const stations=[-.858,-.832,-.785,-.725,-.68,-.625,-.59,-.545,-.50,-.455,-.41,-.375,-.32,-.22,0,.22,.32,.375,.41,.455,.50,.545,.59,.625,.68,.725,.785,.837,.867];
 if(isolated&&!o.transform?.y&&!o.transform?.rx&&!o.transform?.rz){
  for(const [r,c,y] of [[1.03,'#303b47',-.017],[.99,'#2a3541',-.014],[.91,'#252f3a',-.011]]){
   const ring=Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return [.55*r*Math.cos(a),y/h,.86*r*Math.sin(a)];});
   face(ring.reverse(),c,0,true);
  }
 }
 const shape=stations.map(c=>{
  const nose=Math.max(0,(Math.abs(c)-.68)/.19),fender=Math.max(0,1-Math.abs(Math.abs(c)-wheelZ)/.24);
  const w=.443+.039*fender-.093*nose;
  const top=(rally?.527:urban?.480:.445)+(urban?.014:.037)*fender-(urban?.045:.09)*nose+(c<0?.019:0);
  const d=Math.abs(Math.abs(c)-wheelZ);
  const y=d<arch?Math.max(sill,.183+Math.sqrt(arch*arch-d*d)*.99):sill;
  return [[-w*.91,y,c],[-w,y+(top-y)*.45,c],[-w*.98,top-.048,c],[-w*.84,top-.011,c],[-w*.48,top+.016,c],[0,top+.021,c],
   [w*.48,top+.016,c],[w*.84,top-.011,c],[w*.98,top-.048,c],[w,y+(top-y)*.45,c],[w*.91,y,c]];
 });
 for(let k=0;k<shape.length-1;k++){
  const a=shape[k],b=shape[k+1];
  for(let j=0;j<a.length-1;j++)face([a[j],b[j],b[j+1],a[j+1]],o.color,body);
  face([a.at(-1),b.at(-1),b[0],a[0]],trim);
 }
 face(shape[0].slice().reverse(),o.color,body);face(shape.at(-1),o.color,body);
 // Greenhouse: belt line, two rounded roof shoulders, then the roof crown.
 const windowBase=rally?.527:urban?.475:.459,roof=rally?.835:urban?.846:.710;
 const canopy=[
  [urban?-.441:-.596,windowBase,.307],[urban?-.38:-.357,roof-.053,.326],[-.255,roof,.313],
  [.085,roof+.005,.306],[urban?.226:.172,roof-.027,.309],[.402,windowBase,.365]
 ].map(([c,b,w])=>[[-w,b,c],[-w*.84,b+.027,c],[0,b+.039,c],[w*.84,b+.027,c],[w,b,c]]);
 for(let i=0;i<canopy.length-1;i++)for(let j=0;j<4;j++){
  const a=canopy[i],b=canopy[i+1],center=j===1||j===2;
  face([a[j],b[j],b[j+1],a[j+1]],center&&i>0&&i<4?o.color:glass,center&&i>0&&i<4?body:17);
 }
 for(const side of [-1,1]){
  const w=side<0?0:4;
  const a=[...canopy[0][w]],b=[...canopy[5][w]],t1=[...canopy[2][w]],t2=[...canopy[3][w]];
  // Split side glass into a rear quarter and the driver's window.
  const belt=[side*.355,windowBase+.006,-.018],post=[side*.321,roof+.006,-.035];
  const panel=side<0?face:(q,c,k)=>face(q.slice().reverse(),c,k);
  panel([a,belt,post,t1,canopy[1][w]],glass,17);panel([belt,b,canopy[4][w],t2,post],glass,17);
  const rail=(q,dark=trim)=>panel(q.map(([a,b,c])=>[a+side*.006,b,c]),dark);
  rail([a,belt,[belt[0],belt[1]+.028,belt[2]],[a[0],a[1]+.036,a[2]]]);
  rail([belt,b,[b[0],b[1]+.026,b[2]],[belt[0],belt[1]+.026,belt[2]]]);
  rail([a,[a[0]-side*.012,a[1]+.031,a[2]+.041],[t1[0],t1[1]+.008,t1[2]+.02],canopy[1][w]]);
  rail([b,[b[0]-side*.015,b[1]+.017,b[2]-.035],[t2[0],t2[1],t2[2]-.009],canopy[4][w]]);
  panel([[side*.357,windowBase+.003,-.044],[side*.359,windowBase+.005,.003],[side*.324,roof+.006,-.006],[side*.324,roof+.010,-.062]],trim);
  block(side*.418,windowBase+.01,.213,.105,.049,.14,trim);
  block(side*.455,windowBase+.047,.232,.116,.044,.096,o.color);
  block(side*.437,.251,.02,.018,.019,.51,blend(o.color,trim,.31));
  block(side*.465,windowBase-.055,-.16,.016,.018,.11,trim);
  block(side*.47,sill+.016,0,.039,.042,.48,trim);
  for(const c of [-wheelZ,wheelZ]){
   // Centerline in Y in units of height; wheel is round in world-space
   // for normal proportions, with a bounded radius for very flat/tall edits.
   const count=gl?(isolated||cfg.quality==='high'?24:18):12,ry=.175,center=.176;
   const rings=[[.368,.91],[.385,1],[.489,1],[.513,.90],[.517,.71],[.523,.61]].map(([a,k])=>
    Array.from({length:count},(_,i)=>{const angle=i*2*Math.PI/count;return [side*a,center+Math.cos(angle)*ry*k,c+Math.sin(angle)*rad*k];}));
   const wheelFace=side<0?face:(q,color,mat)=>face(q.slice().reverse(),color,mat);
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<count;i++){
    const n=(i+1)%count;
    wheelFace([rings[j][i],rings[j+1][i],rings[j+1][n],rings[j][n]],j<4?(j===1&&i%2===0?'#20232a':rubber):rim);
   }
   wheelFace(rings.at(-1).slice().reverse(),blend(trim,rim,.29));
   for(let i=0;i<count;i+=3){
    const polar=(a,b)=>[side*.525,center+Math.cos(a)*ry*b,c+Math.sin(a)*rad*b];
    const theta=i*2*Math.PI/count;
    wheelFace([polar(theta-.17,.18),polar(theta-.105,.72),polar(theta+.12,.70),polar(theta+.18,.18)],rim);
   }
   wheelFace(Array.from({length:8},(_,i)=>{const a=i*2*Math.PI/8;return [side*.528,center+Math.cos(a)*ry*.23,c+Math.sin(a)*rad*.23];}).reverse(),rim);
  }
 }
 // Front intakes and lights follow the curved tips instead of sitting on
 // top of the hood. Dark housings prevent the lit strip washing out the shape.
 block(0,.182,.871,.53,.100,.034,trim);
 block(0,.187,.895,.46,.012,.009,'#759099');
 block(0,.159,.899,.58,.018,.035,trim);
 if(!rally&&!urban)for(const a of [-1,1]){
  face([[a*.103,.442,.475],[a*.165,.441,.465],[a*.202,.405,.710],[a*.119,.408,.728]],blend(o.color,trim,.31),14);
 }
 block(0,.190,-.852,.54,.067,.045,trim);
 block(0,.25,-.880,.15,.052,.013,'#bfc4c2');
 for(const a of [-1,1]){
  face([[a*.158,.291,.884],[a*.345,.302,.85],[a*.355,.361,.838],[a*.158,.34,.884]],trim);
  face([[a*.175,.310,.89],[a*.328,.325,.862],[a*.337,.347,.855],[a*.178,.335,.89]],design.lamps?'#e6f5ff':'#8198a8',0,design.lamps);
  face([[a*.145,.283,-.869],[a*.343,.297,-.84],[a*.349,.322,-.831],[a*.145,.311,-.872]],design.lamps?'#f3524b':'#682930',0,design.lamps);
  if(urban){
   block(a*.248,.279,.870,.18,.085,.027,trim);
   block(a*.248,.295,.887,.146,.053,.018,design.lamps?'#ffe8bd':'#758997',design.lamps);
   block(a*.432,.309,.666,.028,.033,.10,'#eea548');
  }
  if(rally)block(a*.22,.51,-.713,.055,.11,.07,trim);
 }
 if(rally)block(0,.614,-.71,.81,.039,.205,trim);
}
function withCarDesign(game){
 const shapes=[cleanCarDesign,normaliseFinishedScene].map(fn=>fn.toString()).join('\n');
 return shapes+'\n'+game
  .replace('normaliseScene(window.KRUEKA_GAME,normalise)','normaliseFinishedScene(window.KRUEKA_GAME,normalise)')
  .replace('model=normaliseScene({objects:[e.data.object]},normalise)','model=normaliseFinishedScene({objects:[e.data.object]},normalise)')
  .replace('  function objectMesh(o,p){const s=o.size;',`  ${sculptCar.toString()}
  const carMeshes=new WeakMap();
  function objectMesh(o,p){const s=o.size;
    if(o.type==='car'){
      const previous=carMeshes.get(o),gpu=!!gl;
      if(previous&&previous.gpu===gpu&&previous.layer===drawLayer){
       for(const tri of previous.list)triangles.push(tri);
      }else{
       const start=triangles.length;
       sculptCar(o,p);const list=triangles.slice(start);
       if(gpu){
        const smooth=new Map(),key=(t,v)=>Math.floor(t.surface/4)+':'+v.map(k=>Math.round(k*100000)).join(',');
        for(const t of list)if(t.normal){
         for(const v of t.p){
          const id=key(t,v),s=smooth.get(id)||[0,0,0];
          for(let j=0;j<3;j++)s[j]+=t.normal[j];
          smooth.set(id,s);
         }
        }
        for(const t of list)if(t.normal)t.carNormals=t.p.map(v=>unit(smooth.get(key(t,v))));
       }
       carMeshes.set(o,{gpu,layer:drawLayer,list});
      }
      return;
    }`)
  .replace("antialias:cfg.quality==='high'", "antialias:isolated||cfg.quality==='high'")
  .replace("limit=cfg.quality==='high'?960:720", "limit=isolated&&model?.type==='car'?1180:cfg.quality==='high'?960:720")
  .replace("let model=null,drawQueued=false;", "let model=null,drawQueued=false,finishEye=[0,9,12],eyeLocation,carNormalLocation,carNormalBuffer;")
  .replace('    const z=unit(sub(eye,target))','    finishEye=eye;const z=unit(sub(eye,target))')
  .replace('attribute float aSurface;', 'attribute float aSurface; attribute vec3 aCarNormal; varying vec3 vCarNormal;')
  .replace('vSurface=aSurface;', 'vSurface=aSurface;vCarNormal=aCarNormal;')
  .replace('const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;', `const derivatives=gl.getExtension('OES_standard_derivatives');
      const fs=shader(gl.FRAGMENT_SHADER,(derivatives?'#extension GL_OES_standard_derivatives : enable\\n#define CAR_REFLECTIONS\\n':'')+`+'`'+`precision mediump float;
uniform vec3 uFinishEye;varying vec3 vCarNormal;`)
  .replace("timeLocation=gl.getUniformLocation(program,'uClock');","timeLocation=gl.getUniformLocation(program,'uClock');eyeLocation=gl.getUniformLocation(program,'uFinishEye');carNormalLocation=gl.getAttribLocation(program,'aCarNormal');carNormalBuffer=gl.createBuffer();")
  .replace('gl.uniform1f(timeLocation,elapsed%100);','gl.uniform1f(timeLocation,elapsed%100);gl.uniform3fv(eyeLocation,finishEye);')
  .replace('  float fog=clamp((vDepth-28.0)', `#ifdef CAR_REFLECTIONS
  vec3 N=normalize(cross(dFdx(vWorld),dFdy(vWorld)));
  if(m>=13.5&&m<17.5){
   if(dot(vCarNormal,vCarNormal)>.1)N=normalize(vCarNormal);
   vec3 V=normalize(uFinishEye-vWorld);N=faceforward(N,-V,N);
   vec3 R=reflect(-V,N);
   float film=pow(1.0-clamp(dot(N,V),0.0,1.0),3.0);
   float panel=pow(max(0.0,dot(R,normalize(vec3(-.48,.87,.12)))),22.0);
   float bounce=pow(max(0.0,dot(R,normalize(vec3(.51,.62,-.6)))),11.0)*.54;
   float line=smoothstep(.59,.65,R.y)*(1.0-smoothstep(.77,.86,R.y));
   bool glass=m>16.5;
   float gloss=m<14.5?.12:m<15.5?.51:.96;
   if(glass){
    col*=.56;col+=vec3(.38,.57,.78)*(.18*film+.34*panel+.25*bounce+.23*line);
   }else{
    col*=.83+.20*smoothstep(-.4,.82,R.y);
    col+=vec3(1.,.89,.83)*gloss*(.37*panel+.26*bounce+.15*line+.12*film);
   }
  }
#endif
  float fog=clamp((vDepth-28.0)`)
  .replace("box(0,-.12,0,4.4,.1,4.4,palette.edge);drawLayer=1;","box(0,-.12,0,4.4,.1,4.4,model.type==='car'?'#3a4653':palette.edge);drawLayer=1;")
  .replace('gl.drawArrays(gl.TRIANGLES,0,triangles.length*3);', `if(carNormalLocation>=0&&triangles.some(t=>t.carNormals)){
    const normals=new Float32Array(triangles.length*9);
    for(let i=0;i<triangles.length;i++){
     const v=triangles[i].carNormals;
     if(v)for(let j=0;j<3;j++)normals.set(v[j],i*9+j*3);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,carNormalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,normals,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(carNormalLocation);
    gl.vertexAttribPointer(carNormalLocation,3,gl.FLOAT,false,12,0);
   }
   gl.drawArrays(gl.TRIANGLES,0,triangles.length*3);
   if(carNormalLocation>=0)gl.disableVertexAttribArray(carNormalLocation);`)
  .replace('triangles.push({p:[a,b,c],color:lit,',`if(material>=14&&material<=17){
    const glass=material===17,rough=glass?.18:material===14?.86:material===15?.44:.22;
    const normal=n[1]<-.4?[n[0],-n[1],n[2]]:n;
    const sky=Math.max(0,normal[1]),stripe=Math.max(0,1-Math.abs(sky-.66)*(1.9+5*(1-rough)));
    const reflection=(.12*sky+(glass?.34:.24)*stripe)*(1-rough);
    for(let i=0;i<3;i++)lit[i]=clamp(lit[i]*(.89+.11*sky)+reflection*(i===0?.76:i===1?.90:1),0,1);
  }
  triangles.push({p:[a,b,c],color:lit,normal:material>=14&&material<=17?n:null,`)
  .replace('else col*=mix(1.0,.81+.18*n+.13*sin','else if(m<13.5)col*=mix(1.0,.81+.18*n+.13*sin')
  .replace('focus=isolated?(model.transform?.y||0)+Math.max(1.25,','focus=isolated&&model.type==="car"?(model.transform?.y||0)+model.height*.38*(model.transform?.sy||1):isolated?(model.transform?.y||0)+Math.max(1.25,')
  .replace('distance=isolated?Math.max(6,','distance=isolated&&model.type==="car"?Math.max(3.1,model.size*2.72,model.height*1.9,model.size*3.25/(canvas.width/canvas.height))*Math.max(model.transform?.sx||1,model.transform?.sy||1,model.transform?.sz||1):isolated?Math.max(6,')
  .replace('focus=isolated?((model.transform?.y||0)', 'focus=isolated&&model.type==="car"?(model.transform?.y||0)+model.height*.38*(model.transform?.sy||1):isolated?((model.transform?.y||0)')
  .replace('distance=isolated?(avatarProfiles()', 'distance=isolated&&model.type==="car"?Math.max(3.1,model.size*2.72,model.height*1.9,model.size*3.25/(canvas.width/canvas.height))*Math.max(model.transform?.sx||1,model.transform?.sy||1,model.transform?.sz||1):isolated?(avatarProfiles()');
}
const previousTransformGame=withPieceTransforms(directionalGame),transformGame=withCarDesign(previousTransformGame);
// Ciudad Mirador: only explicit city projects use this mode.
function cityStyle(value){return ['housing','shops','tower','park'].includes(value)?value:undefined;}
function normaliseCity(raw,base=mapNormalise){
 return normaliseFinishedScene(raw,value=>{
  const cfg=base(value),counts=new Map();let index=0;
  cfg.cityPlan=value?.cityPlan===true||undefined;
  for(const source of Array.isArray(value?.objects)?value.objects:[]){
   const zone=Number.isInteger(source?.zone)&&source.zone>=0&&source.zone<=cfg.zones.length?source.zone:0;
   const used=counts.get(zone)||0;if(used>=48)continue;counts.set(zone,used+1);
   const o=cfg.objects[index++],style=cityStyle(source?.cityStyle);
   if(o?.type==='house'&&style)o.cityStyle=style;
  }
  return cfg;
 });
}
function cityGraph(roads){
 const nodes=[],byCell=new Map(),byId=new Map(),key=(x,z)=>x+':'+z;
 for(const o of roads){
  const t=o.transform,x=Math.round(o.x/3)*3,z=Math.round(o.z/3)*3;
  if(Math.abs(x-o.x)>.015||Math.abs(z-o.z)>.015||t?.y||t?.rx||t?.rz||byCell.has(key(x,z)))continue;
  const node={x,z,id:o.id,links:[]};nodes.push(node);byCell.set(key(x,z),node);byId.set(o.id,node);
 }
 for(const node of nodes)for(const [dx,dz] of [[3,0],[0,3],[-3,0],[0,-3]]){
  const other=byCell.get(key(node.x+dx,node.z+dz));if(other)node.links.push(other);
 }
 return {nodes,byId,edges:nodes.reduce((n,p)=>n+p.links.length,0)/2};
}
function cityTraffic(graph){
 const edges=graph.nodes.flatMap(from=>from.links.filter(to=>from.x<to.x||from.x===to.x&&from.z<to.z).map(to=>({from,to})));
 return Array.from({length:Math.min(7,edges.length)},(_,i)=>{
  const {from,to}=edges[Math.floor(i*edges.length/Math.min(7,edges.length))];
  return {from:i%2?to:from,to:i%2?from:to,t:.18+(i%3)*.23,i,turn:0};
 });
}
function advanceCityCars(cars,dt){
 if(!Number.isFinite(dt)||dt<=0)return;
 for(const car of cars){
  car.t+=Math.min(dt,.06)*(.67+car.i%3*.10);
  if(car.t>=1){
   const previous=car.from;car.from=car.to;
   const choices=car.from.links.filter(to=>to!==previous);
   car.to=choices.length?choices[(car.i+car.turn++)%choices.length]:previous;
   car.t-=1;
  }
 }
}
function cityCarPose(c){
 const px=c.to.x-c.from.x,pz=c.to.z-c.from.z,r=Math.min(1,c.t*7,(1-c.t)*7)*.46;
 return {x:c.from.x+px*c.t-pz/3*r,z:c.from.z+pz*c.t+px/3*r,angle:Math.atan2(px,pz)};
}
function cityTree(x,z,s,h,col,ground=0){
 box(x,ground+h*.017,z,s*.075,h*.60,s*.075,'#6f5440');
 const colors=[col,'#46774e','#588a51','#779b57'];
 const crown=(cx,base,cz,k,t)=>{
  const rows=[[0,.25],[.18,.49],[.60,.40],[.83,.21],[.97,0]],n=8;
  const v=rows.flatMap(([y,r],rj)=>Array.from({length:n},(_,i)=>{const a=(i+(rj%2)*.30)*Math.PI*2/n,rr=r*k*(1+(i%3-1)*.075);
   return [cx+Math.cos(a)*rr,ground+base+y*h*.49,cz+Math.sin(a)*rr];
  }));
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const next=(i+1)%n,l=j*n;mesh(v,[[l+i,l+n+i,l+n+next,l+next]],colors[(t+j+(i%3===0?1:0))%4]);}
 };
 crown(x-s*.13,h*.41,z+s*.06,s*.67,0);crown(x+s*.14,h*.36,z-s*.13,s*.68,1);
 crown(x+.02,h*.58,z+s*.04,s*.70,2);
}
function cityBuilding(o,p){
 const {x,z}=p,s=o.size,h=o.height,k=o.cityStyle,glass='#172e43',trim='#bbc5c5';
 const slab=(y,w,d,c)=>box(x,y,z,w*s,.035,d*s,c);
 slab(.055,1.16,1.13,'#b0b6a8');
 if(k==='park'){
  slab(.10,1.10,1.07,'#6e9b46');
  if(o.id.charCodeAt(4)%2===0){
   const f=s*.67,g=s*.84;
   box(x,.139,z,f,.009,g,'#78a94c',0,true);
   for(let i=-2;i<=2;i++)box(x+f*i*.197,.147,z,f*.098,.005,g,'#6a9b42',0,true);
   for(const side of [-1,1]){
    box(x+side*f*.495,.155,z,.017,.004,g,'#ebf4cf',0,true);
    box(x,.155,z+side*g*.496,f,.004,.017,'#ebf4cf',0,true);
    box(x,.155,z+side*g*.378,f*.46,.004,.015,'#ebf4cf',0,true);
   }
   box(x,.155,z,f,.004,.015,'#ebf4cf',0,true);
   for(let i=0;i<12;i++){const a=i*Math.PI/6;box(x+Math.cos(a)*s*.084,.156,z+Math.sin(a)*s*.084,.027,.004,.015,'#ebf4cf',a, true);}
   for(const side of [-1,1])cityTree(x+side*s*.453,z+s*.29,s*.20,h*.37,'#44794d');
  }else{
   slab(.14,.16,1.05,'#e3caa0');slab(.145,1.04,.16,'#e3caa0');
   box(x,.15,z,s*.32,.07,s*.32,'#a6b5aa');box(x,.223,z,s*.26,.022,s*.26,'#39a8c5',0,true);
   box(x,.24,z,s*.055,.08,s*.055,'#a4d6df');
   for(const a of [-1,1])for(const b of [-1,1]){
    cityTree(x+a*s*.33,z+b*s*.31,s*.43,Math.max(.42,h*.58),a+b?'#62a459':'#7aa460');
    box(x+a*s*.32,.15,z+b*s*.10,s*.115,.042,s*.038,'#896448');
   }
  }
  return;
 }
 const tower=k==='tower',shop=k==='shops',variant=tower?([...o.id].reduce((n,c)=>n+c.charCodeAt(0),0)%3):0;
 const pod=tower?h*.18:shop?h*.12:h*.15,w=s*(tower?.89:shop?.96:.83),d=w*(tower?.86:.95);
 const upper=h*(tower?.91:shop?.83:.88),base=tower?'#526371':'#a5aaa4';
 const setBack=tower?(variant===0?.70:variant===1?.96:.84):1,breakAt=.1+pod+(upper-pod)*.53;
 const shell=(bottom,top,wide,deep,color,chamfer)=>{
  const w=wide*.5,d=deep*.5,t=Math.min(w,d)*chamfer;
  const points=[[-w+t,-d],[w-t,-d],[w,-d+t],[w,d-t],[w-t,d],[-w+t,d],[-w,d-t],[-w,-d+t]];
  const vertices=[bottom,top].flatMap(y=>points.map(([a,b])=>[x+a,y,z+b]));
  const palette=variant===1?['#233d56','#496979']:variant===2?['#27465f','#527184']:['#39556b','#6c8996'];
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   mesh(vertices,[[i,i+8,j+8,j]],i%2?palette[1]:color);
  }
  mesh(vertices,[[15,14,13,12,11,10,9,8]],palette[0]);
 };
 box(x,.09,z,s*.96,pod,s*.9,base);
 if(tower){shell(.1+pod,breakAt,w,d,o.color,variant===1?.27:.13);shell(breakAt,.1+upper,w*setBack,d*setBack,o.color,variant===1?.27:.14);}
 else{box(x,.1+pod,z,w,breakAt-(.1+pod),d,o.color);box(x,breakAt,z,w,.1+upper-breakAt,d,o.color);}
 box(x,.095+pod,z,w*1.048,.067,d*1.06,trim);
 const shades=['#1e425b','#497593','#14324a','#315870','#638faa'];
 const windows=(y,wh,i,ww,dd)=>{
  const rows=tower&&variant===1?5:3;
  for(const sign of [-1,1]){
   const fz=z+sign*(dd*.5+.012),fx=x+sign*(ww*.5+.012);
   for(let j=0;j<rows;j++){
    const band=(j/(rows-1)-.5)*(tower?.60:.66),cx=x+band*ww,cz=z+band*dd,a=ww*(rows===5?.058:.097),b=dd*(rows===5?.058:.097);
    const glassA=tower?shades[(Math.floor(i/3)+j*2+(sign>0?1:0))%5]:i%4===2?'#537c94':glass;
    mesh([[cx-a,y,fz],[cx+a,y,fz],[cx+a,y+wh,fz],[cx-a,y+wh,fz]],[[0,1,2,3]],glassA,true);
    mesh([[fx,y,cz-b],[fx,y,cz+b],[fx,y+wh,cz+b],[fx,y+wh,cz-b]],[[0,1,2,3]],sign<0?'#213d4b':glassA,true);
   }
  }
 };
 const floors=tower?10:shop?3:4;
 for(let i=0;i<floors;i++){
  const y=.14+pod+(upper-pod)*i/floors,unit=(upper-pod)/floors,scale=y>=breakAt?setBack:1;
  windows(y,Math.min(unit*.60,Math.max(.04,y<breakAt?breakAt-y-.018:unit)),i,w*scale,d*scale);
  if(!tower&&i%2===1)box(x,y+unit*.70,z,w*scale*1.036,.039,d*scale*1.036,trim);
  if(tower&&(variant===1||variant===2&&i%2===0)){
   const rail=y+unit*.72,rr=w*scale,dd=d*scale;
   for(const side of [-1,1]){
    box(x,rail,z+side*dd*.502,rr*.77,.028,.024,trim);
    box(x+side*rr*.502,rail,z,.024,.028,dd*.77,trim);
   }
  }
 }
 const roof=.1+upper,rw=w*setBack,rd=d*setBack;
 box(x,roof,z,rw*1.09,.075,rd*1.09,tower?'#627987':'#b0aba0');
 if(tower){
  const cap=variant===0?'#d4ded6':'#9eacac';
  for(const sign of [-1,1]){
   box(x+sign*rw*.51,roof+.06,z,rw*.035,h*.032,rd*1.08,cap);
   box(x,roof+.06,z+sign*rd*.51,rw*1.04,h*.032,rd*.035,cap);
  }
  box(x-rw*.13,roof+.1,z,rw*.33,h*.075,rd*.37,'#a1adae');
  box(x+rw*.27,roof+.10,z+rd*.18,rw*.18,h*.056,rd*.19,variant===0?'#7e9b72':'#9faeaa');
  if(variant===1)box(x-rw*.13,roof+.1+h*.075,z,.023,h*.15,.023,'#b5c7c8');
  box(x,roof+.08,z-rd*.3,rw*.61,.021,rd*.15,variant===0?'#708d65':'#385e74');
  for(const direction of [-1,1]){
   box(x+direction*rw*.25,roof+.08,z+rd*.29,rw*.12,.045,rd*.08,'#c2c9c4');
   if(variant===0)cityTree(x+direction*rw*.24,z-rd*.31,rw*.135,.32,'#5a8650',roof+.10);
  }
 }else box(x-w*.15,.19+upper,z,w*.31,h*.08,d*.38,trim);
 if(shop){
  box(x,.12,z+d*.51,w*.82,pod*.87,.07,glass,0,true);
  box(x,.13+pod,z+d*.64,w*.90,.075,d*.36,'#be8665');
  for(const off of [-.31,0,.31])box(x+w*off,.13+pod+.07,z+d*.64,w*.132,.018,d*.34,'#f8d099');
 }
 if(!tower&&!shop)box(x,.1,z+d*.51,w*.23,pod*1.08,.07,'#5a6459');
}
function withCityPlan(game){
 const source=[cityStyle,normaliseCity,cityGraph,cityTraffic,advanceCityCars,cityCarPose].map(f=>f.toString()).join('\n');
 return source+'\n'+game
  .replace('normaliseFinishedScene(window.KRUEKA_GAME,normalise)','normaliseCity(window.KRUEKA_GAME,normalise)')
  .replace('model=normaliseFinishedScene({objects:[e.data.object]},normalise)','model=normaliseCity({objects:[e.data.object]},normalise)')
  .replace('function objectMesh(o,p){const s=o.size;', 'function objectMesh(o,p){const s=o.size;\n    if(o.type===\'house\'&&o.cityStyle){cityBuilding(o,p);return;}')
  .replace('if(gl&&art?.add(o.type,','if(!cfg.cityPlan&&gl&&art?.add(o.type,')
  .replace('  const palettes=', "  if(cfg.cityPlan){light.bg='#bbd2df';light.tint=[1,.99,.95];light.direction=[-.8,.85,.62];}\n  const palettes=")
  .replace("limit=isolated&&model?.type==='car'?1180:cfg.quality==='high'?960:720", "limit=cfg.cityPlan&&cfg.quality==='high'?1220:isolated&&model?.type==='car'?1180:cfg.quality==='high'?960:720")
  .replace('follow?19:30,eye=', 'follow?19:cfg.cityPlan?27:30,eye=')
  .replace('follow?13:23,target[2]', 'follow?13:cfg.cityPlan?29:23,target[2]')
  .replace('follow=!editing&&cfg.camera===\'follow\'','follow=!cfg.cityPlan&&!editing&&cfg.camera===\'follow\'')
  .replace('zones[editing?viewZone:playerZone]','zones[cfg.cityPlan||editing?viewZone:playerZone]')
  .replace('zones[editing?viewZone:playerZone].z','zones[cfg.cityPlan||editing?viewZone:playerZone].z')
  .replace('if(editing&&!isolated){target[0]+=inspectionX','if((editing||cfg.cityPlan)&&!isolated){target[0]+=inspectionX')
  .replace('(isolated||!editing?1:inspectionZoom)','(isolated||(!editing&&!cfg.cityPlan)?1:inspectionZoom)')
  .replace("get('kr-view-reset')])button.disabled=!editing;", "get('kr-view-reset')])button.disabled=!editing&&!cfg.cityPlan;")
  .replace('out.disabled=!editing||percent<=25;inside.disabled=!editing||percent>=600;','out.disabled=(!editing&&!cfg.cityPlan)||percent<=25;inside.disabled=(!editing&&!cfg.cityPlan)||percent>=600;')
  .replace("String(editing&&inspectionPan)", "String((editing||cfg.cityPlan)&&inspectionPan)")
  .replace("canvas.dataset.inspection=editing&&inspectionPan", "canvas.dataset.inspection=(editing||cfg.cityPlan)&&inspectionPan")
  .replace('if(!editing||!Number.isSafeInteger(i)||!points[i])','if((!editing&&!cfg.cityPlan)||!Number.isSafeInteger(i)||!points[i])')
  .replace('function zoom(next){\n  if(!editing)return;', 'function zoom(next){\n  if(!editing&&!cfg.cityPlan)return;')
  .replace('if(!editing||e.ctrlKey)return;', 'if((!editing&&!cfg.cityPlan)||e.ctrlKey)return;')
  .replace('pan:!isolated&&editing&&','pan:!isolated&&(editing||cfg.cityPlan)&&')
  .replace('    elapsed+=dt;if(paused||ended)return;',`    if(cfg.cityPlan){
      if(!paused){
       const dx=Number(!!(keys.ArrowRight||keys.d))-Number(!!(keys.ArrowLeft||keys.a)),dz=Number(!!(keys.ArrowDown||keys.s))-Number(!!(keys.ArrowUp||keys.w));
       inspectionX=clamp(inspectionX+(dx*Math.cos(yaw)+dz*Math.sin(yaw))*dt*8,-12,12);
       inspectionZ=clamp(inspectionZ+(-dx*Math.sin(yaw)+dz*Math.cos(yaw))*dt*8,-14,14);
       advanceCityCars(cityZones[viewZone].cars,dt);
      }
      return;
    }
    elapsed+=dt;if(paused||ended)return;`)
  .replace('  function geometry(){',`  ${cityTree.toString()}
  ${cityBuilding.toString()}
  const cityZones=cfg.cityPlan?zoneObjects.map(objects=>{
   const graph=cityGraph(objects.filter(o=>o.type==='road'));return {graph,cars:cityTraffic(graph)};
  }):[];
  const cityStatic=new Map();
  function cityRoad(o,p,node){
   const {x,z}=p,road=o.color,curb='#a7afa9',paint='#e9e2c4',tip=node?.links.length||0;
   box(x,.010,z,1.64,.032,1.64,curb);box(x,.044,z,1.39,.018,1.39,road);
   const rim=(dx,dz)=>{
    const along=dx!==0,w=along?.68:1.64,d=along?1.64:.68;
    box(x+dx*1.16,.010,z+dz*1.16,w,.032,d,curb);
    box(x+dx*1.095,.044,z+dz*1.095,along?.81:1.393,.018,along?1.393:.81,road);
    if(tip>=3){for(const i of [-2,-1,0,1,2])box(x+dx*.84+dz*i*.205,.068,z+dz*.84+dx*i*.205,along?.23:.1,.004,along?.1:.23,paint,0,true);}
    else box(x+dx*.99,.067,z+dz*.99,along?.38:.036,.004,along?.036:.38,paint);
   };
   if(node)for(const other of node.links)rim((other.x-node.x)/3,(other.z-node.z)/3);
  }
  function cityScene(){
   const zone=zones[viewZone], group=cityZones[viewZone],cache=!editing&&cityStatic.get(viewZone),start=triangles.length;
   if(typeof editorHandles!=='undefined')editorHandles?.refresh();
   if(!cache){
    const gx=zone.x,gz=zone.z;
    drawLayer=0;box(gx,-.43,gz,24,.38,28,'#303d42');box(gx,-.062,gz,23.96,.058,27.96,'#7c9763');
    for(const x of [-10.8,10.8])box(gx+x,-.002,gz,.10,.009,26.7,'#aab38a');
    for(const z of [-13.2,13.2])box(gx,-.002,gz+z,21.5,.009,.10,'#aab38a');
    for(const o of zoneObjects[viewZone]){
     const p=objectPosition(o);
     drawLayer=o.type==='road'?1:2;
     if(o.type==='road')cityRoad(o,p,group.graph.byId.get(o.id));
     else {
      if(o.type==='house'||o.type==='tree'){
       drawLayer=1;
       const r=o.size*.43,reach=Math.min(1.52,o.height*(o.transform?.sy||1)*.24);
       if(o.type==='house'&&o.cityStyle!=='park'){
        const shadow=(a,b,k)=>mesh([[p.x-r,.004,p.z-r],[p.x+r,.004,p.z-r],[p.x+r+a,.004,p.z+r+b],[p.x-r+a,.004,p.z+r+b]],[[3,2,1,0]],k,true);
        shadow(reach*.48,reach*.72,'#647b51');shadow(reach*.36,reach*.5,'#566b4b');
       }
       drawLayer=2;
      }
      if(o.type==='tree'&&!o.transform)cityTree(p.x,p.z,o.size,o.height,o.color);
      else drawPiece(o,p);
     }
    }
    if(!editing)cityStatic.set(viewZone,triangles.slice(start));
   }else for(const t of cache)triangles.push(t);
   // Preview of handles is omitted during drag; a committed edit rebuilds this scene.
   drawLayer=2;
   if(picked&&editing){const o=zoneObjects[viewZone].find(piece=>piece.id===picked);
    if(o){const p=objectPosition(o),r=o.type==='road'?1.4:o.size*.61;
     for(const d of [-1,1]){box(p.x+r*d,.085,p.z,.036,.008,r*2,'#ffe58a',0,true);box(p.x,.085,p.z+r*d,r*2,.008,.036,'#ffe58a',0,true);}
    }
   }
   const colors=['#df8268','#b1d4e2','#f1ce78','#4f8eaa','#a3bd91','#d1a597','#e9e4dc'];
   for(const c of group.cars){
    const {x:lx,z:lz,angle}=cityCarPose(c),x=zone.x+lx,z=zone.z+lz;
    const part=(a,b,y,w,h,d,col,emit=false)=>box(x+a*Math.cos(angle)+b*Math.sin(angle),y,z-a*Math.sin(angle)+b*Math.cos(angle),w,h,d,col,angle,emit);
    part(0,0,.071,.37,.05,.68,'#263541');part(0,0,.12,.35,.105,.65,colors[c.i]);
    part(0,-.06,.225,.28,.085,.34,'#446275');part(0,-.06,.305,.265,.025,.27,colors[c.i]);
    part(-.111,.33,.15,.07,.029,.017,'#ffeeac',true);part(.111,.33,.15,.07,.029,.017,'#ffeeac',true);
    part(0,-.33,.15,.22,.029,.017,'#824e53');
   }
   canvas.dataset.cityRunning=String(!paused&&!editing);
   canvas.dataset.cityRoads=String(group.graph.nodes.length);
   canvas.dataset.cityLinks=String(group.graph.edges);
   canvas.dataset.cityCars=group.cars.map(c=>{const p=cityCarPose(c);return p.x.toFixed(3)+':'+p.z.toFixed(3);}).join(',');
  }
  function geometry(){`)
  .replace('    const nearby=editing?viewZone:playerZone;', '    if(cfg.cityPlan){cityScene();return;}\n    const nearby=editing?viewZone:playerZone;')
  .replace('if(hud.textContent!==note)hud.textContent=note;',`if(cfg.cityPlan){
     const city=cityZones[viewZone],label=zones.length>1?'Distrito '+(viewZone+1)+' · ':'';
     hud.textContent=label+city.graph.edges+' conexiones · '+city.cars.length+' vehículos';
    }else if(hud.textContent!==note)hud.textContent=note;`)
  .replace('function reset(){player=', `function reset(){if(cfg.cityPlan){
   for(const city of cityZones)city.cars=cityTraffic(city.graph);inspectionX=inspectionZ=0;
   document.body.dataset.cityPlan='true';const jump=document.querySelector('[data-key="jump"]');if(jump)jump.hidden=true;
  }player=`)
  .replace("status.textContent='Vista de edición: arrastrá para girar; tocá un objeto para editarlo en Krueka.';", "status.textContent=cfg.cityPlan?'Editá calles y edificios. Tocá Jugar para ver circular los autos.':'Vista de edición: arrastrá para girar; tocá un objeto para editarlo en Krueka.';")
  .replace("status.textContent=editing?'Vista de edición: arrastrá para girar;", "status.textContent=cfg.cityPlan?(editing?'Editá tu ciudad.':'Acercá, girá o recorré la ciudad con las flechas.') : editing?'Vista de edición: arrastrá para girar;");
}

// Right-drag or the existing Rotate (pan off) mode orbits around the scene.
function withMouseOrbit(game){
 return game
  .replace('let inspectionZoom=1,','let mousePitch=0,inspectionZoom=1,')
  .replace('    finishEye=eye;',`    if(!isolated&&mousePitch){
      const flat=Math.hypot(eye[0]-target[0],eye[2]-target[2]),rise=eye[1]-target[1],radius=Math.hypot(flat,rise);
      const tilt=clamp(Math.atan2(rise,flat)+mousePitch,.22,1.34),horizontal=radius*Math.cos(tilt);
      eye[0]=target[0]+Math.sin(yaw)*horizontal;eye[1]=target[1]+Math.sin(tilt)*radius;eye[2]=target[2]+Math.cos(yaw)*horizontal;
    }
    finishEye=eye;`)
  .replace('  function bindCanvas(){',`  function bindCanvas(){
    if(!isolated){
     canvas.setAttribute('aria-label','Vista 3D. Arrastrá con botón derecho para girar o inclinar. Botón izquierdo en Mover vista para desplazar.');
     canvas.oncontextmenu=e=>e.preventDefault();
    }`)
  .replace('if(drag||!e.isPrimary||e.button!==0)return;','if(drag||!e.isPrimary||(e.button!==0&&(isolated||e.button!==2)))return;')
  .replace('pointer:e.pointerId,pan:','pointer:e.pointerId,right:e.button===2,pan:e.button===0&&')
  .replace('else yaw-=delta*(isolated?.011:.007);','else{if(!isolated&&!drag.moved)return;yaw-=delta*(isolated?.011:.007);if(!isolated)mousePitch=clamp(mousePitch+(e.clientY-drag.lastY)*.006,-.65,.76);}')
  .replace('if(!isolated&&!drag.moved&&editing)','if(!isolated&&!drag.right&&!drag.moved&&editing)')
  .replace('if(!isolated&&!drag.pan&&!drag.moved&&editing)','if(!isolated&&!drag.right&&!drag.pan&&!drag.moved&&editing)')
  .replace('function reset(){player=', 'function reset(){mousePitch=0;player=')
  .replace('function reset(){if(cfg.cityPlan)', 'function reset(){mousePitch=0;if(cfg.cityPlan)')
  .replace("inspectionZoom=1;yaw=inspectionYaw;", "inspectionZoom=1;yaw=inspectionYaw;mousePitch=0;")
  .replace('Vista de edición: arrastrá el plano o usá el zoom para ver los detalles.','Izquierdo: mover plano. Derecho: girar e inclinar. Rueda: zoom.');
}
const cityGame=withMouseOrbit(withCityPlan(transformGame));
// La versión de exploración anterior permanece intacta para identificar guardados
// existentes sin confundirlos con un game.js personalizado por el alumno.
function cleanLinkedRules(input){
 const ids=new Set(),pieceId=v=>typeof v==='string'&&/^[a-z0-9-]{1,32}$/.test(v)?v:'';
 return (Array.isArray(input)?input:[]).slice(0,8).flatMap((r,i)=>{
  if(!r||!['talk','crystals','near'].includes(r.when)||!['portal','message'].includes(r.then))return [];
  let id=/^[a-z0-9-]{1,32}$/.test(String(r.id))?String(r.id):'rule-'+i;
  for(let n=0;ids.has(id);n++)id='rule-'+i+'-'+n;ids.add(id);
  const target=r.when==='near'?{object:pieceId(r.object)}:r.when==='talk'?{character:pieceId(r.character)}:{count:Math.max(1,Math.min(9999,Math.round(Number(r.count)||1)))};
  return [{id,when:r.when,then:r.then,...target,...(r.then==='message'?{text:String(r.text||'').trim().slice(0,140)}:{})}];
 });
}
function approachReached(player,bounds){
 const dx=Math.max(0,Math.abs(player.x-bounds.x)-bounds.hx),dz=Math.max(0,Math.abs(player.z-bounds.z)-bounds.hz);
 return dx*dx+dz*dz<=.75*.75&&player.y+1.35>=bounds.bottom-.22&&player.y<=bounds.top+.22;
}
function checkLinkedRules(kind,who){
 const wasOpen=portalOpen();
 for(const r of rules){
  if(fired.has(r.id)||r.when!==kind)continue;
  if(kind==='near'?r.object!==who:kind==='talk'?r.character!==who:collected.size<r.count)continue;
  fired.add(r.id);
  if(r.then==='message'&&r.text&&dialogue){dialogue.hidden=false;dialogue.textContent=r.text;}
 }
 if(!wasOpen&&portalOpen()&&portals.length)status.textContent='¡Abriste el portal! Buscá la salida.';
}
function checkNearbyPieces(){
 const targets=approachTargets[playerZone];
 if(!targets)return;
 for(const {piece,linked} of targets){
  if(linked.every(r=>fired.has(r.id)))continue;
  const bounds=pieceBounds(piece,objectPosition(piece),matrixFor(piece));
  if(approachReached(player,bounds))checkRules('near',piece.id);
 }
}
function withProximityRules(game){
 return game.replace(cleanRules.toString(),cleanLinkedRules.toString().replace('function cleanLinkedRules','function cleanRules'))
  .replace(checkRules.toString(),checkLinkedRules.toString().replace('function checkLinkedRules','function checkRules'))
  .replace('  const portalOpen=()=>',`  ${approachReached.toString()}
  ${checkNearbyPieces.toString()}
  const approachTargets=Object.create(null),approachById=new Map();
  for(const r of rules)if(r.when==='near'&&r.object){
   if(!approachById.has(r.object)){
    const piece=cfg.objects.find(o=>o.id===r.object);if(!piece)continue;
    const group={piece,linked:[]},zone=piece.zone||0;
    approachById.set(r.object,group);
    (approachTargets[zone]||(approachTargets[zone]=[])).push(group);
   }
   approachById.get(r.object).linked.push(r);
  }
  const portalOpen=()=>`)
  .replace('    if(portalOpen()&&map.atGate', "    if(!ended)checkNearbyPieces();\n    if(portalOpen()&&map.atGate");
}
const proximityGame=withProximityRules(transformGame);
// Native Taller3D grid; digits index the original six-color palette.
function voxelPalette(){return ['#2783de','#46a171','#e7a33e','#e56458','#9b70d2','#f4d95c'];}
function cleanVoxelModelLegacy(value){
 const cells=value?.cells;
 return typeof cells==='string'&&cells.length===256&&/^[.0-5]+$/.test(cells)&&/[0-5]/.test(cells)?{cells,solid:value.solid===true}:undefined;
}
// Keep material IDs separate from the existing terrain, vehicle and city surfaces.
function voxelFinish(value){return value==='wood'?23:value==='stone'?24:value==='metal'?25:0;}
function cleanVoxelModelV1(value){
 const model=cleanVoxelModelLegacy(value);
 if(model&&voxelFinish(value.finish))model.finish=value.finish;
 return model;
}
// Missing fields inherit the whole-piece material; an explicit matte overrides it.
function voxelFaceFinishes(input){
 if(!input||typeof input!=='object'||Array.isArray(input))return undefined;
 const faces={};
 for(const key of ['top','front','side']){
  const value=Object.prototype.hasOwnProperty.call(input,key)?input[key]:undefined;
  if(value==='matte'||voxelFinish(value))faces[key]=value;
 }
 return Object.keys(faces).length?faces:undefined;
}
function cleanVoxelModel(value){
 const model=cleanVoxelModelV1(value);
 if(model){
  const faceFinishes=voxelFaceFinishes(value.faceFinishes);
  if(faceFinishes)model.faceFinishes=faceFinishes;
 }
 return model;
}
function voxelCanvasColor(color,material,vertices){
 if(!material)return color;
 const [x,y,z]=vertices[0],shade=(Math.sin(x*9+y*19+z*6)+1)*.055;
 const target=material===23?[155,95,52]:material===24?[140,139,131]:[185,204,214];
 const mix=material===23?.5:material===24?.65:.65,rgb=parseInt(color.slice(1),16);
 return '#'+target.map((v,i)=>{
  const source=(rgb>>(16-i*8))&255;
  return Math.min(255,Math.round((source*(1-mix)+v*mix)*(.93+shade))).toString(16).padStart(2,'0');
 }).join('');
}
function normaliseVoxels(raw,base=mapNormalise){
 return normaliseCity(raw,value=>{
  const cfg=base(value),counts=new Map();let i=0;
  for(const source of Array.isArray(value?.objects)?value.objects:[]){
   const zone=Number.isInteger(source?.zone)&&source.zone>=0&&source.zone<=cfg.zones.length?source.zone:0;
   const used=counts.get(zone)||0;if(used>=48)continue;counts.set(zone,used+1);
   const o=cfg.objects[i++],model=cleanVoxelModel(source?.voxelModel);
   if(o?.type==='crate'&&model)o.voxelModel=model;
  }
  return cfg;
 });
}
function voxelGeometry(o,meshFaces=true){
 const cells=o.voxelModel.cells;
 let minX=8,maxX=-1,minZ=8,maxZ=-1,minY=4,maxY=-1;
 const occupied=(x,y,z)=>x>=0&&x<8&&y>=0&&y<4&&z>=0&&z<8?cells[x+z*8+y*64]:'.';
 for(let i=0;i<cells.length;i++){
  if(cells[i]==='.')continue;
  const x=i%8,z=(i>>3)%8,y=i>>6;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
 }
 const spanX=maxX-minX+1,spanZ=maxZ-minZ+1,step=o.size/Math.max(spanX,spanZ),rise=o.height/(maxY-minY+1),shiftX=(maxX+minX+1)*.5,shiftZ=(maxZ+minZ+1)*.5;
 const faces=[],palette=voxelPalette();
 const faceCorners=[
  [[-1,0,0],[[0,0,1],[0,0,0],[0,1,0],[0,1,1]]],[[1,0,0],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]]],
  [[0,-1,0],[[0,0,0],[0,0,1],[1,0,1],[1,0,0]]],[[0,1,0],[[0,1,1],[0,1,0],[1,1,0],[1,1,1]]],
  [[0,0,-1],[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]],[[0,0,1],[[1,0,1],[0,0,1],[0,1,1],[1,1,1]]]
 ];
 if(meshFaces)for(let i=0;i<cells.length;i++){
  if(cells[i]==='.')continue;
  const x=i%8,z=(i>>3)%8,y=i>>6;
  for(const [[dx,dy,dz],corners] of faceCorners){
   if(occupied(x+dx,y+dy,z+dz)!=='.')continue;
   faces.push({color:palette[Number(cells[i])],vertices:corners.map(([a,b,c])=>[(x+a-shiftX)*step,(y+b-minY)*rise,(z+c-shiftZ)*step])});
  }
 }
 return {hx:spanX*step*.5,hz:spanZ*step*.5,faces};
}
function voxelBounds(o,p,m=pieceMatrix(o.transform)){
 if(!o.voxelModel)return pieceBounds(o,p,m);
 const {hx,hz}=voxelGeometry(o,false);
 if(!m)return {x:p.x,z:p.z,hx,hz,bottom:0,top:o.height};
 const half=o.height*.5,c=piecePoint([p.x,half,p.z],p.x,p.z,m),ext=i=>Math.abs(m[i])*hx+Math.abs(m[i+4])*half+Math.abs(m[i+8])*hz;
 return {x:c[0],z:c[2],hx:ext(0),hz:ext(2),bottom:c[1]-ext(1),top:c[1]+ext(1)};
}
function withVoxelMaterials(game,legacy=false){
 const hasCity=game.includes('function normaliseCity(');
 const original=hasCity?'normaliseCity':'normaliseFinishedScene';
 const bridge=hasCity?'':"function normaliseCity(raw,base){return normaliseFinishedScene(raw,base);}\n";
 const support=legacy?[cleanVoxelModelLegacy.toString().replace('cleanVoxelModelLegacy','cleanVoxelModel')]:[cleanVoxelModelLegacy.toString(),voxelFinish.toString(),cleanVoxelModelV1.toString().replace('cleanVoxelModelV1','cleanVoxelModel'),voxelCanvasColor.toString()];
 const runtime=bridge+[voxelPalette.toString(),...support,...[normaliseVoxels,voxelGeometry,voxelBounds].map(fn=>fn.toString())].join('\n')+'\n'+game
  .replace(original+'(window.KRUEKA_GAME,normalise)','normaliseVoxels(window.KRUEKA_GAME,normalise)')
  .replace('model='+original+'({objects:[e.data.object]},normalise)','model=normaliseVoxels({objects:[e.data.object]},normalise)')
  .replace('function objectMesh(o,p){const s=o.size;',`const voxelCache=new WeakMap();
  function objectMesh(o,p){const s=o.size;
    if(o.voxelModel){
      const old=voxelCache.get(o);
      if(old&&old.x===p.x&&old.z===p.z&&old.layer===drawLayer){for(const tri of old.tris)triangles.push(tri);}
      else{
       const {faces}=voxelGeometry(o),start=triangles.length;
       for(const {vertices,color} of faces)mesh(vertices.map(([x,y,z])=>[x+p.x,y,z+p.z]),[[3,2,1,0]],color);
       voxelCache.set(o,{x:p.x,z:p.z,layer:drawLayer,tris:triangles.slice(start)});
      }
      return;
    }`)
  .replace("if(!(['crate','pillar'", "if(o.voxelModel&&!o.voxelModel.solid)return false;\n    if(!(['crate','pillar'")
  .replace(/(?<!function )pieceBounds\(/g,'voxelBounds(');
 if(legacy)return runtime;
 return runtime
  .replace('old.layer===drawLayer){for(const tri of old.tris)', 'old.layer===drawLayer&&old.webgl===!!gl){for(const tri of old.tris)')
  .replace('for(const {vertices,color} of faces)mesh(vertices.map(([x,y,z])=>[x+p.x,y,z+p.z]),[[3,2,1,0]],color);',`const previousMaterial=material;
       material=voxelFinish(o.voxelModel.finish);
       for(const {vertices,color} of faces)mesh(vertices.map(([x,y,z])=>[x+p.x,y,z+p.z]),[[3,2,1,0]],gl?color:voxelCanvasColor(color,material,vertices));
       material=previousMaterial;`)
  .replace('layer:drawLayer,tris:triangles.slice(start)', 'layer:drawLayer,webgl:!!gl,tris:triangles.slice(start)')
  .replace('  float fog=clamp((vDepth-28.0)',`  if(m==23.0){
    float grain=sin(uv.y*31.0+2.1*sin(uv.x*2.7)+1.1*sin(uv.x*5.7+uv.y*2.3));
    float seams=smoothstep(.0,.065,abs(fract(uv.y*4.0)-.5));
    col=mix(vColor,vec3(.49,.25,.10)*(.45+.75*length(vColor)),.52);
    col*=mix(1.0,.82+.19*grain+.13*seams,detail);
  }else if(m==24.0){
    vec2 stepUV=uv*vec2(5.6,4.8);
    stepUV.x+=mod(floor(stepUV.y),2.0)*.5;
    vec2 tile=fract(stepUV);
    float join=smoothstep(.02,.13,min(min(tile.x,1.0-tile.x),min(tile.y,1.0-tile.y)));
    float noise=grit(floor(stepUV))*.18+grit(floor(uv*32.0))*.17;
    col=mix(vColor,vec3(.49,.48,.46)*(.58+.56*length(vColor)),.65);
    col*=mix(1.0,.53+(.39+noise)*join,detail);
  }else if(m==25.0){
    float brushed=grit(vec2(floor(uv.x*2.0),floor(uv.y*55.0)));
    float sheen=smoothstep(.61,.97,sin(uv.y*5.5+uv.x*1.5+.31*vDepth)*.5+.5);
    col=mix(vColor,vec3(.49,.58,.65)*(.56+.59*length(vColor)),.66);
    col=col*mix(1.0,.83+.23*brushed,detail)+vec3(.32,.35,.39)*sheen*detail;
  }
  float fog=clamp((vDepth-28.0)`);
}

function withVoxels(game){
 const materialGame=withVoxelMaterials(game);
 return voxelFaceFinishes.toString()+'\n'+materialGame
  .replace('if(model&&voxelFinish(value.finish))model.finish=value.finish;',`if(model){
  if(voxelFinish(value.finish))model.finish=value.finish;
  const faceFinishes=voxelFaceFinishes(value.faceFinishes);
  if(faceFinishes)model.faceFinishes=faceFinishes;
 }`)
  .replace('faces.push({color:palette[Number(cells[i])],vertices:', "faces.push({side:dy>0?'top':dz>0?'front':dy<0?null:'side',color:palette[Number(cells[i])],vertices:")
  .replace('material=voxelFinish(o.voxelModel.finish);','const whole=voxelFinish(o.voxelModel.finish),byFace=o.voxelModel.faceFinishes;')
  .replace('for(const {vertices,color} of faces)mesh(vertices.map(([x,y,z])=>[x+p.x,y,z+p.z]),[[3,2,1,0]],gl?color:voxelCanvasColor(color,material,vertices));',
    `for(const {vertices,color,side} of faces){
        material=side&&byFace?.[side]!==undefined?voxelFinish(byFace[side]):whole;
        mesh(vertices.map(([x,y,z])=>[x+p.x,y,z+p.z]),[[3,2,1,0]],gl?color:voxelCanvasColor(color,material,vertices));
       }`);
}
const voxelGame=withVoxels(proximityGame),voxelCityGame=withVoxels(cityGame);
const materialVoxelGame=withVoxelMaterials(proximityGame),materialVoxelCityGame=withVoxelMaterials(cityGame);
const legacyVoxelGame=withVoxelMaterials(proximityGame,true),legacyVoxelCityGame=withVoxelMaterials(cityGame,true);
function houseProfile(value){return ['cedar-gable','coast-tower','coast-hotel','coast-pavilion'].includes(value)?value:undefined;}
function normaliseArchitecture(raw,base){
 const cfg=base(raw),counts=new Map();let index=0;
 cfg.coastalPreview=cfg.cityPlan===true&&raw?.coastalPreview===true?true:undefined;
 for(const source of Array.isArray(raw?.objects)?raw.objects:[]){
  const zone=Number.isInteger(source?.zone)&&source.zone>=0&&source.zone<=cfg.zones.length?source.zone:0;
  const count=counts.get(zone)||0;if(count>=48)continue;counts.set(zone,count+1);
  const piece=cfg.objects[index++],profile=houseProfile(source?.houseProfile);
  if(piece?.type==='house'&&!piece.cityStyle&&profile)piece.houseProfile=profile;
 }
 return cfg;
}
function cedarHouse(o,p){
 // Measured silhouette and boolean-free facade openings. No imported render.
 const {x,z}=p,s=o.size,h=o.height,previous=material;
 const original=o.color==='#67e8f9'||o.color==='#94a3b8'? '#b78753':o.color;
 const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
 const timber=blend(original,'#bf935f',.45),trim=blend(original,'#e7bf87',.7),stain=blend(original,'#704929',.70);
 const metal='#242929',stone='#d8c8a8',wood=18,glazing=19,limestone=20,roof=21;
 const b=(xx,yy,zz,w,t,d,c,m=0)=>{material=m;box(x+xx*s,yy*h,z+zz*s,w*s,t*h,d*s,c);};
 const face=(a,f,c,m,glow=false)=>{material=m;mesh(a.map(([u,v,w])=>[x+u*s,v*h,z+w*s]),f,c,glow);};
 const bar=(a,b,w,d,c,m)=>{
  const [ax,ay,az]=a,[bx,by,bz]=b,dx=(bx-ax)*s,dy=(by-ay)*h,len=Math.hypot(dx,dy),nx=-dy*w/(2*len),ny=dx*w/(2*len);
  const v=[-.5,.5].flatMap(k=>[[x+ax*s+nx,ay*h+ny,z+(az+k*d)*s],[x+ax*s-nx,ay*h-ny,z+(az+k*d)*s],[x+bx*s-nx,by*h-ny,z+(bz+k*d)*s],[x+bx*s+nx,by*h+ny,z+(bz+k*d)*s]]);
  material=m;mesh(v,[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],c);
 };
 // The terrace is deliberately a visual apron (walking uses the existing house footprint).
 b(0,.005,.115,1.36,.024,1.38,'#b39d7b',limestone);
 b(0,.028,.115,1.34,.012,1.36,stone,limestone);
 b(-.33,.009,.787,.47,.012,.17,'#cfc1ab',limestone);
 b(0,.040,0,.99,.047,.92,'#a8997d',limestone);
 b(0,.08,0,.96,.029,.89,'#655c4b');
 // Slatted opaque flanks leave the front glass opening physically free.
 b(-.415,.109,0,.123,.67,.86,stain,wood);
 b(.414,.109,-.029,.117,.67,.80,stain,wood);
 b(0,.11,-.418,.83,.67,.067,timber,wood);
 for(const side of [-1,1])for(let i=0;i<22;i++){
  const zz=-.405+i*.037;
  b(side*.48,.120,zz,.019,.642,.026,blend(timber,'#493524',.05+.21*((i*13)%9)/9),wood);
 }
 for(let i=0;i<17;i++)b(-.428,.111+i*.022,.444,.100,.018,.034,i%4===1?trim:timber,wood);
 b(.359,.107,.374,.214,.318,.09,stain,wood);
 for(let i=0;i<14;i++)b(.359,.116+i*.021,.432,.197,.014,.024,i%4===2?trim:timber,wood);
 // Glazing, framing and lintel: two floors, mullions and individually sided panels.
 b(-.094,.404,.02,.82,.047,.89,timber,wood);
 b(-.086,.455,.448,.76,.021,.09,trim,wood);
 for(const [left,right,bot,top,depth] of [[-.363,-.194,.115,.423,.37],[-.181,.000,.115,.423,.37],[.011,.209,.115,.423,.37],[-.352,-.134,.475,.774,.444],[-.122,.118,.475,.774,.444],[.129,.334,.475,.774,.444]]){
  face([[left,bot,depth],[right,bot,depth],[right,top,depth],[left,top,depth]],[[0,1,2,3]],'#426067',glazing,true);
  b((left+right)*.5,bot-.008,depth+.009,right-left+.018,.009,.026,metal);
  b((left+right)*.5,top-.008,depth+.009,right-left+.018,.009,.026,metal);
  for(const u of [left,right])b(u,bot,depth+.009,.013,top-bot,.028,metal);
 }
 b(-.024,.203,.390,.035,.009,.026,'#c7b08b');
 face([[-.351,.774,.445],[.333,.774,.445],[-.014,.957,.445]],[[0,1,2]],'#39565f',glazing,true);
 b(-.014,.774,.452,.015,.177,.027,metal);
 // Real three-dimensional pitched roof panels with thickness and front fascia.
 for(const sign of [-1,1]){
  const a=[-.014,.995,-.523],c=[-.014+sign*.548,.757,-.523];
  face([a,c,[c[0],c[1],.551],[a[0],a[1],.551],[a[0],a[1]-.046,.551],[c[0],c[1]-.046,.551],[c[0],c[1]-.046,-.523],[a[0],a[1]-.046,-.523]],sign<0?[[3,2,1,0],[7,6,5,4],[2,3,4,5],[1,2,5,6],[0,1,6,7]]:[[0,1,2,3],[4,5,6,7],[5,4,3,2],[6,5,2,1],[7,6,1,0]],'#343c3c',roof);
  bar([-.014,.978,.56],[c[0],.744,.56],s*.045,.031,trim,wood);
  bar([-.014,.943,.555],[c[0]*.92,.741,.555],s*.018,.026,metal);
 }
 b(.286,.733,-.223,.116,.225,.118,'#605650',limestone);
 b(.286,.950,-.223,.133,.016,.137,'#353937',roof);
 b(0,.431,.509,1.17,.048,.231,trim,wood);
 b(0,.422,.608,1.17,.016,.040,'#574533',wood);
 for(const u of [-.513,.493])b(u,.043,.593,.047,.393,.045,trim,wood);
 // Framing shadows/contact and drainage bands are geometry, not fake cloud assets.
 b(0,.050,.661,1.011,.006,.027,'#9c8f73',limestone);
 b(.514,.045,.227,.025,.007,.646,'#a29479',limestone);
 for(let i=0;i<5;i++)b(.566,.041,.538-i*.09,.092,.017,.070,'#b5a386',limestone);
 material=previous;
}
function coastalModelGeometry(o,p,shapeBox,shapeMesh){
 const s=o.size,h=o.height;
 const tint=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
 const glass=tint(o.color,'#16394e',.48),dark=tint(o.color,'#0e243a',.69);
 const ivory='#e0e2d5',rim='#bacacc',shadow='#617c8b',plant='#719d48',deck='#93a575';
 const coord=([x,y,z])=>[p.x+x*s,y*h,p.z+z*s];
 const panel=(vs,c,m=0,full=false)=>shapeMesh(vs.map(coord),[vs.map((_,i)=>i)],c,m,full);
 const slab=(x,y,z,w,t,d,c,m=0)=>shapeBox(p.x+x*s,y*h,p.z+z*s,w*s,t*h,d*s,c,m);
 const curve=(n,rx,rz,x,y,z,angle=0)=>Array.from({length:n},(_,i)=>{
  const a=angle+i*2*Math.PI/n;return [x+Math.cos(a)*rx,y,z+Math.sin(a)*rz];
 });
 const ring=(bottom,top,colors,glassMaterial=false,cap=false)=>{
  for(let i=0;i<top.length;i++){
   const j=(i+1)%top.length,c=colors[i%colors.length];
   panel([bottom[i],top[i],top[j],bottom[j]],c,glassMaterial?19:0,glassMaterial);
  }
  if(cap)panel([...top].reverse(),colors[0]);
 };
 const oval=(rx,rz,a,b,x,z,c,n=12)=>ring(curve(n,rx,rz,x,a,z),curve(n,rx,rz,x,b,z),[c],false,true);
 slab(0,0,0,.99,.023,.99,shadow);
 slab(0,.023,0,.97,.028,.96,ivory,20);
 if(o.houseProfile==='coast-tower'){
  oval(.375,.347,.05,.147,0,0,shadow);
  const levels=12,n=14,form=(y,offset=0)=>curve(n,.276+y*.103+offset,.243+y*.026+offset,(y-.3)*.10,y,0,y*.51);
  for(let floor=0;floor<levels;floor++){
   const y=.144+floor*.063;
   ring(form(y),form(y+.051),[glass,glass,tint(glass,'#b1d8df',.26),dark,glass],true);
   ring(form(y+.050,.014),form(y+.063,.018),[rim],false,true);
  }
  for(const side of [-1,1])for(let i=0;i<7;i++){
   const y=.08+i*.104,x=side*(.292+y*.105)+(y-.3)*.10,z=side>0?-.085:.13;
   panel([[x-side*.06,y,z-.075],[x,y,z-.075],[x+side*.027,y+.124,z+.06],[x-side*.034,y+.124,z+.079]],ivory);
  }
  oval(.428,.276,.873,.919,.068,0,ivory,16);
  oval(.365,.217,.92,.931,.068,0,deck,16);
  oval(.14,.118,.929,.969,.091,-.018,shadow);
  slab(.073,.961,-.017,.021,.038,.021,ivory);
 }else if(o.houseProfile==='coast-hotel'){
  slab(0,.051,0,.85,.104,.86,glass,19);
  for(let step=0;step<5;step++){
   const y=.154+step*.154,w=.82-step*.115,d=.78-step*.099,x=-step*.018,z=-step*.040;
   const rect=(w,d,y)=>[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];
   ring(rect(w*.91,d*.865,y),rect(w*.91,d*.865,y+.111),[glass,dark,glass,tint(glass,'#b1d8df',.27)],true);
   for(let j=1;j<7-step;j++){
    const u=x-w*.45+w*.9*j/(7-step);
    slab(u,y,z+d*.438,.011,.111,.013,rim);
    slab(u,y,z-d*.438,.011,.111,.013,rim);
   }
   ring(rect(w,d,y+.111),rect(w,d,y+.15),[ivory],false,true);
   slab(x,y+.15,z+d*.404,w*.91,.009,d*.127,deck);
   for(const dx of [-.32,0,.32])oval(w*.06,.026,y+.157,y+.192,x+w*dx,z+d*.418,plant,5);
  }
  slab(-.065,.924,-.204,.213,.052,.166,ivory);
  slab(-.065,.975,-.204,.165,.006,.112,'#387c91');
 }else{
  oval(.468,.415,.051,.117,0,0,ivory,16);
  oval(.36,.327,.114,.56,0,0,glass,16);
  ring(curve(16,.369,.332,0,.146,0),curve(16,.369,.332,0,.536,0),[glass,dark,glass],true);
  for(let i=0;i<10;i++){const a=i*Math.PI/5;slab(.385*Math.cos(a),.106,.346*Math.sin(a),.023,.545,.023,rim);}
  const roof=[[.455,.407,.535,-.024],[.476,.419,.602,-.03],[.391,.344,.709,-.055],[.295,.246,.811,-.071],[.185,.155,.89,-.077],[.069,.060,.918,-.083]];
  for(let i=0;i<roof.length-1;i++){
   const [a,b,y,x]=roof[i],[aa,bb,yy,xx]=roof[i+1];
   ring(curve(16,a,b,x,y,0),curve(16,aa,bb,xx,yy,0),i<2?[ivory]:[ivory,'#c9dfda','#a8c6ca',rim],false,i===roof.length-2);
  }
  oval(.063,.058,.921,.962,-.083,0,'#4198a4');
  for(const side of [-1,1])oval(.065,.067,.108,.21,side*.351,.174,plant,7);
 }
}
function coastalBuilding(o,p){
 const previous=material;
 coastalModelGeometry(o,p,(x,y,z,w,h,d,c,m)=>{material=m;box(x,y,z,w,h,d,c);},
  (vertices,faces,c,m,g)=>{material=m;mesh(vertices,faces,c,g);});
 material=previous;
}
function coastalShore(gx,gz){
 // A decorative coast outside the editable area; not terrain for movement.
 box(gx+13.13,-.09,gz,2.30,.075,27.94,'#caba90');
 box(gx+12.32,-.11,gz,.64,.13,27.7,'#a9a99b');
 box(gx+15.65,-.23,gz,2.86,.07,27.98,'#438f9c');
 box(gx+20.16,-.26,gz,6.18,.07,27.98,'#2a708f');
 for(let i=0;i<10;i++){
  box(gx+14.71+(i%3)*.35,-.153,gz-13+i*2.67,1.4,.004,.058,'#a7cbc0',.11,true);
  box(gx+18.03+(i%4)*.74,-.182,gz-11.8+i*2.61,1.21,.004,.043,'#5d9ca9',.06,true);
 }
}
function withArchitecture(game){
 const normaliseSource=[houseProfile,normaliseArchitecture,coastalModelGeometry].map(f=>f.toString()).join('\n');
 return normaliseSource+'\n'+game
  .replace(/const cfg=(normaliseCity|normaliseFinishedScene|normaliseVoxels)\(window.KRUEKA_GAME,normalise\)/,'const cfg=normaliseArchitecture(window.KRUEKA_GAME,raw=>$1(raw,normalise))')
  .replace(/model=(normaliseCity|normaliseFinishedScene|normaliseVoxels)\(\{objects:\[e.data.object\]\},normalise\)/,'model=normaliseArchitecture({objects:[e.data.object]},raw=>$1(raw,normalise))')
  .replace('function objectMesh(o,p){const s=o.size;',cedarHouse.toString()+"\n"+coastalBuilding.toString()+"\n"+coastalShore.toString()+"\n  const architecturalMeshCache=new WeakMap();\n  function objectMesh(o,p){const s=o.size;\n    if(o.type==='house'&&o.houseProfile){let entry=architecturalMeshCache.get(o);if(entry&&entry.layer===drawLayer){for(const t of entry.faces)triangles.push(t);}else{const start=triangles.length;o.houseProfile==='cedar-gable'?cedarHouse(o,p):coastalBuilding(o,p);architecturalMeshCache.set(o,{layer:drawLayer,faces:triangles.slice(start)});}return;}")
  .replace("box(gx,-.062,gz,23.96,.058,27.96,'#7c9763');", "material=zoneObjects[viewZone].some(o=>o.houseProfile)?22:0;box(gx,-.062,gz,23.96,.058,27.96,'#7c9763');material=0;if(cfg.coastalPreview&&viewZone===0&&!zones.some(z=>z.x>gx&&z.z===gz))coastalShore(gx,gz);")
  .replace('  float fog=clamp((vDepth-28.0)',`  if(m>17.5&&m<22.5){
   if(m<18.5){
    vec2 grainUV=uv*vec2(19.0,8.0);
    float grain=.985+.041*sin(grainUV.x+sin(grainUV.y*.37)*1.7)+.028*sin(grainUV.x*3.18+sin(grainUV.y*2.17)*1.31);
    col*=mix(1.0,grain,detail);
   }else if(m<19.5){
    vec3 V=normalize(uFinishEye-vWorld);
    vec3 NN=axis>1.5?vec3(sign(V.x),0.,0.):vec3(0.,0.,sign(V.z));
    #ifdef CAR_REFLECTIONS
    vec3 rawN=cross(dFdx(vWorld),dFdy(vWorld));
    if(dot(rawN,rawN)>.000001)NN=faceforward(normalize(rawN),-V,normalize(rawN));
    #endif
    vec3 ray=reflect(-V,NN);
    float grazing=pow(1.0-max(.0,dot(NN,V)),3.0);
    float horizon=ray.y+.53;
    float sky=smoothstep(-.18,.61,horizon);
    vec3 air=mix(vec3(.66,.77,.87),vec3(.24,.45,.73),sky);
    float cloud=sin(ray.x*11.+horizon*2.-1.08)+.52*sin(ray.x*21.-horizon*23.)+.32*sin(ray.x*41.+horizon*12.);
    float cloudMask=smoothstep(.06,1.11,cloud)*smoothstep(-.10,.17,horizon);
    air=mix(air,vec3(.93,.92,.88),cloudMask*.63);
    vec3 land=mix(vec3(.17,.24,.134),vec3(.37,.47,.24),smoothstep(-.88,-.3,ray.y));
    vec3 reflected=mix(land,air,smoothstep(-.18,-.10,horizon+.026*sin(ray.x*8.)+.019*sin(ray.x*20.)));
    float glint=pow(max(0.,dot(ray,normalize(vec3(-.59,.52,.61)))),38.0);
    // Analytic sky reflection; not reflections of buildings in the world.
    col=mix(col*.63,reflected,.47+.41*grazing)+vec3(.60,.48,.31)*glint*.27;
   }else if(m<20.5){
    vec2 slab=uv*vec2(2.8,3.2);slab.x+=.33*mod(floor(slab.y),2.0);
    vec2 dst=abs(fract(slab)-.5);
    float gap=smoothstep(.462,.499,max(dst.x,dst.y));
    float strata=.96+.064*grit(floor(slab))+.023*sin(uv.y*61.0+1.41*sin(uv.x*29.0))+.028*grit(floor(uv*29.0));
    col*=mix(1.0,strata-gap*.25,detail);
   }else if(m<21.5){
    float joints=smoothstep(.88,.98,abs(sin(uv.y*21.0)));
    col*=mix(1.0,.82+.12*grit(floor(uv*18.0))+.18*joints,detail);
   }else{
    float longWave=.92+.09*sin(uv.x*.61+sin(uv.y*.67))+.095*sin(uv.y*1.8+sin(uv.x*1.27));
    vec2 blades=vec2(uv.x+uv.y*.16,uv.y)*vec2(36.,18.);
    float stalk=smoothstep(.24,.50,abs(fract(blades.x)-.5))*(.45+.55*grit(floor(blades)));
    col*=vec3(.94,.98,.85)*longWave*mix(1.0,.73+.25*grit(floor(blades))+.30*stalk,detail);
   }
  }
  float fog=clamp((vDepth-28.0)`);
}
const architecturalWorldGame=withArchitecture(proximityGame),architecturalCityGame=withArchitecture(cityGame);
const architecturalVoxelGame=withArchitecture(voxelGame),architecturalVoxelCityGame=withArchitecture(voxelCityGame);
const materialArchitecturalVoxelGame=withArchitecture(materialVoxelGame),materialArchitecturalVoxelCityGame=withArchitecture(materialVoxelCityGame);
const legacyArchitecturalVoxelGame=withArchitecture(legacyVoxelGame),legacyArchitecturalVoxelCityGame=withArchitecture(legacyVoxelCityGame);
function normalisePublishedScene(raw){return normaliseArchitecture(raw,normaliseVoxels); }

function canUpgradePieceEngine(game){return !!stockPreviewGame(game);}

const themes={station:'Estación neón',forest:'Bosque de cristales',island:'Isla flotante'},lights={cryo:'Azul frío',alert:'Alerta roja',sunset:'Atardecer',daylight:'Luz de la mañana'},types={crystal:'Cristal',crate:'Bloque',pillar:'Columna',tree:'Árbol',drone:'Dron',beacon:'Baliza',house:'Casa','village-cottage':'Casa de cal y tejas','village-timber':'Casa de entramado','village-market':'Mercado con toldo','village-mill':'Molino de viento','village-keep':'Castillo de la ribera','village-field':'Campo de trigo','village-square':'Plaza de piedra',car:'Auto decorativo',road:'Camino',wall:'Muro',rock:'Roca',lamp:'Farola',arch:'Arco',mountain:'Montaña',airplane:'Avión decorativo',shield:'Escudo de fantasía',staff:'Vara de luz',character:'Personaje de escena'};
function create(legacy=false,city=false,voxel=false,architecture=false){
  const objects=[[-7,8],[7,7],[-5,2],[6,1],[-7,-5],[7,-8],[0,-7]].map(([x,z],i)=>({id:'crystal-'+i,type:'crystal',label:'Cristal '+(i+1),x,z,size:1,height:1.5,color:'#67e8f9'}));
  objects.push(...[[-4,6],[4,3],[-3,-2],[5,-5]].map(([x,z],i)=>({id:'block-'+i,type:'crate',label:'Bloque '+(i+1),x,z,size:2,height:1.2,color:'#526889'})),...[[0,4],[-4,-6]].map(([x,z],i)=>({id:'drone-'+i,type:'drone',label:'Dron '+(i+1),x,z,size:1,height:1,color:'#fb7185'})),{id:'beacon-0',type:'beacon',label:'Baliza',x:8,z:-3,size:1,height:2.5,color:'#a5b4fc'});
  const cfg=mapNormalise({title:'Exploradores 3D',objects});
  return {'index.html':'<!doctype html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Exploradores 3D</title><link rel="stylesheet" href="style.css"></head><body><main><header><div><small>KRUEKA · MI MUNDO 3D</small><h1 id="game-title"></h1></div><button id="mode">▶ Jugar</button></header><div class="toolbar"><span id="hud" role="status"></span><span id="renderer"></span><button id="pause">Pausar</button><button id="restart">Reiniciar</button></div><div class="stage"><canvas id="arena" tabindex="0" aria-label="Mundo 3D: arrastrá para girar la vista"></canvas><div class="camera"><button id="rotate-left" aria-label="Girar cámara a la izquierda">↶</button><button id="rotate-right" aria-label="Girar cámara a la derecha">↷</button></div><div class="badge">CREÁ TU PROPIO RECORRIDO</div></div><div id="controls"><button data-key="ArrowLeft" aria-label="Izquierda">←</button><button data-key="ArrowUp" aria-label="Avanzar">↑</button><button data-key="ArrowDown" aria-label="Retroceder">↓</button><button data-key="ArrowRight" aria-label="Derecha">→</button><button data-key="jump">Saltar</button></div><p id="status" role="status"></p></main><script src="game-config.js"><\/script><script src="game.js"><\/script></body></html>',
    'style.css':'*{box-sizing:border-box}body{margin:0;background:#081329;color:#eef6ff;font-family:system-ui,sans-serif;--accent:#67e8f9}main{max-width:1100px;margin:auto;padding:14px}header{display:flex;justify-content:space-between;align-items:center;gap:12px}h1{font-size:clamp(22px,3vw,32px);margin:5px 0}small{font-size:10px;letter-spacing:.18em;color:var(--accent)}button{border:1px solid #ffffff30;background:#172338;color:#e9f5ff;border-radius:10px;font:inherit;font-size:12px;padding:10px 13px;cursor:pointer;touch-action:none}#mode{background:var(--accent);color:#102238;font-weight:800;white-space:nowrap}.toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;margin:10px 0}#hud{font-weight:750;flex:1;min-width:170px}#renderer{color:#9ab0cd;font-size:10px}.stage{position:relative;border:1px solid #5a7caa66;border-radius:16px;overflow:hidden;box-shadow:0 16px 60px #0004}canvas{display:block;width:100%;height:clamp(300px,56vh,600px);touch-action:none;outline:0}.camera{position:absolute;right:12px;bottom:12px;display:flex;gap:6px}.badge{position:absolute;left:14px;top:14px;pointer-events:none;color:#abc7e1;font-size:9px;letter-spacing:.12em}#controls{display:flex;justify-content:center;gap:6px;margin:12px 0}#controls button{min-width:42px;min-height:42px}#status{font-size:12px;text-align:center;line-height:1.5;color:#a8bdd7;min-height:36px}@media(max-width:480px){main{padding:9px}#renderer{display:none}canvas{height:340px}#controls button{padding:9px 11px}.toolbar button{padding:8px}}',
    'game-config.js':StudioKits.configFile(cfg),'game.js':legacy===true?inspectableGame:city===true?(voxel===true?(architecture?architecturalVoxelCityGame:voxelCityGame):(architecture?architecturalCityGame:cityGame)):(voxel===true?(architecture?architecturalVoxelGame:voxelGame):(architecture?architecturalWorldGame:proximityGame)),
    'LEEME.md':'# Exploradores 3D\n\nTema: Escenarios 3D y reglas de un videojuego.\nCapacidad: Construir y probar un recorrido, modificando objetos y ambientación.\nIndicadores: ubico objetos; comparo dos luces; pruebo colisiones y controles; explico una mejora.\n\n1. Elegí Bases y reglas: cambiá luces, escenario y personaje.\n2. Seleccioná un objeto en la escena o en la lista; cambiá la posición, rotación y escala en X, Y y Z.\n3. Probá con Jugar: juntá cristales y llegá al arco del fondo.\n4. Si es difícil, mové un obstáculo o aumentá el tiempo.\n5. Escribí acá qué cambiaste y qué mejoró. Enviá al profe.\n\nLos controles visuales no consultan IA. El Chat puede guardar ideas pendientes de conexión.\n'};
}
function piecePreview(official=false,voxel=false){
 const source="window.KRUEKA_GAME={lighting:'daylight'};const avatarProfiles="+avatarProfiles.toString()+";const normalise="+normalise.toString()+";"+villageMesh.toString()+";("+runtime.toString()+")(true);";
 const preview=withCityPlan(withCarDesign(withPieceTransforms(official===true?showOfficialArt(improveWorldFinish(source,true)):source)));
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'"><title>Vista de la pieza</title><style>*{box-sizing:border-box}body{margin:0;background:#081329;color:#f1f5ff;font:12px system-ui}canvas{display:block;width:100%;height:100dvh;touch-action:none}nav{position:fixed;bottom:8px;left:50%;transform:translateX(-50%);display:flex;gap:8px}button{font:inherit;color:inherit;min-width:44px;min-height:38px;border:1px solid #728aa7;border-radius:8px;background:#13283c;cursor:pointer}#status{position:absolute;top:0;left:8px;right:8px}</style></head><body><span id="renderer" hidden></span><span id="game-title" hidden></span><p id="status" role="status"></p><canvas id="arena" tabindex="0" aria-label="Modelo 3D aislado: arrastrá para girarlo"></canvas><nav aria-label="Girar el modelo"><button id="rotate-left" aria-label="Girar a la izquierda">↶</button><button id="rotate-right" aria-label="Girar a la derecha">↷</button></nav><script>'+(voxel?withVoxels(preview):withArchitecture(preview))+'<\/script></body></html>';
}

function renderEditor(studio,el,raw){
  const cfg=normalisePublishedScene(raw),zone=Math.max(0,Math.min(cfg.zones.length,studio.expansionZone||0)),objects=cfg.objects.filter(o=>(o.zone||0)===zone),selected=studio.selectedSceneObject===null?null:objects.find(o=>o.id===studio.selectedSceneObject)||objects[0];studio.selectedSceneObject=selected?.id||null;
  const compatibleTypes=selected?.voxelModel?{crate:'Diseño 3D'}:studio.files?.['game.js']===create()['game.js']?types:Object.fromEntries(Object.entries(types).filter(([key])=>(key!=='character'&&!['mountain','airplane','shield','staff'].includes(key))||key===selected?.type));
  const options=(entries,value)=>Object.entries(entries).map(([id,label])=>'<option value="'+id+'" '+(id===value?'selected':'')+'>'+esc(label)+'</option>').join('');
  el.innerHTML='<div class="ks-section-label">CONSTRUÍ · ILUMINÁ · JUGÁ</div><h2>Tu mundo 3D</h2><p>Mové objetos, elegí las luces y probá tu recorrido. Estos controles funcionan sin IA.</p><div class="ks-light-grid">'+Object.entries(lights).map(([id,label])=>'<button class="ks-btn ks-light '+id+'" data-light="'+id+'" aria-pressed="'+(id===cfg.lighting)+'"><span></span>'+label+'</button>').join('')+'</div><section class="ks-settings"><h3>Ambientación y reglas</h3><label>Nombre en el juego<input data-scene="title" maxlength="60" value="'+esc(cfg.title)+'"></label><div class="ks-fields"><label>Mundo<select data-scene="theme">'+options(themes,cfg.zones[zone-1]?.theme||cfg.theme)+'</select></label><label>Color del explorador<input data-scene="avatarColor" type="color" value="'+cfg.avatarColor+'"></label><label>Velocidad<input data-scene="speed" type="number" min="2" max="9" step=".5" value="'+cfg.speed+'"></label><label>Vidas<input data-scene="lives" type="number" min="1" max="9" value="'+cfg.lives+'"></label><label>Tiempo (segundos)<input data-scene="seconds" type="number" min="30" max="300" value="'+cfg.seconds+'"></label><label>Cámara<select data-scene="camera">'+options({follow:'Seguir al personaje',orbit:'Vista general'},cfg.camera)+'</select></label><label>Calidad<select data-scene="quality">'+options({low:'Liviana',high:'Más nitidez'},cfg.quality)+'</select></label></div><button id="ks-scene-apply" class="ks-btn primary">Aplicar y probar</button></section><section class="ks-settings" id="ks-scene-objects"><h3>Objetos del mundo · '+objects.length+' / 48</h3><p>Tocá un objeto en la vista de edición o elegilo aquí. X mueve a los lados; Z, adelante y atrás.</p><div class="ks-scene-list">'+objects.map(o=>'<button class="ks-btn" data-object="'+o.id+'" aria-pressed="'+(o.id===selected?.id)+'">'+esc(o.label)+'<small>'+esc(types[o.type])+'</small></button>').join('')+'</div>'+ (selected?'<label>Nombre del objeto<input data-object-field="label" maxlength="32" value="'+esc(selected.label)+'"></label><div class="ks-fields"><label>Tipo<select data-object-field="type">'+options(compatibleTypes,selected.type)+'</select></label>'+[['x','Posición X',-10,10],['z','Posición Z',-12,12],['size','Tamaño',.4,4],['height','Altura',.5,5]].map(([id,label,min,max])=>'<label>'+label+'<input data-object-field="'+id+'" type="number" min="'+min+'" max="'+max+'" step=".5" value="'+selected[id]+'"></label>').join('')+'<label>Color<input data-object-field="color" type="color" value="'+selected.color+'"></label></div><div class="ks-scene-actions"><button id="ks-object-apply" class="ks-btn primary">Guardar objeto</button><button id="ks-object-copy" class="ks-btn">Duplicar</button><button id="ks-object-remove" class="ks-btn">Quitar</button></div>':'<p>Agregá objetos para construir tu recorrido.</p>')+'<div class="ks-scene-add"><select id="ks-object-type" aria-label="Tipo de objeto nuevo">'+options(Object.fromEntries(Object.entries(compatibleTypes).filter(([key])=>key!=='character')),'crystal')+'</select><button id="ks-object-add" class="ks-btn">＋ Agregar objeto</button></div></section><button id="ks-scene-bases" class="ks-btn">Cambiar base de juego</button><p class="ks-tip">Tus cambios se guardan en game-config.js y se pueden deshacer. Aplicar reinicia la vista del juego.</p>';
  const apply=next=>{if(studio.busy||!studio.cloudReady)return;try{const files=studio.validFiles({...studio.files,'game-config.js':StudioKits.configFile(normalisePublishedScene(next))});studio.checkpoint();studio.files=files;}catch(e){const note=document.getElementById('k3d-zone-message');if(note)note.textContent='No se pudo aplicar: '+e.message;return;}studio.changed();studio.refreshAll();studio.lock(false);};
  el.querySelectorAll('[data-light]').forEach(b=>b.onclick=()=>apply({...cfg,lighting:b.dataset.light}));
  el.querySelector('#ks-scene-apply').onclick=()=>{const next={...cfg};el.querySelectorAll('[data-scene]').forEach(x=>next[x.dataset.scene]=x.type==='number'?Number(x.value):x.value);if(zone){next.zones=cfg.zones.map((item,i)=>i===zone-1?{...item,theme:next.theme}:item);next.theme=cfg.theme;}apply(next);};
  el.querySelectorAll('[data-object]').forEach(b=>b.onclick=()=>{studio.selectedSceneObject=b.dataset.object;window.Studio3D.renderEditor(studio,el,cfg);if(el.querySelector('#k3d-manual'))el.querySelector('#k3d-manual').open=true;document.getElementById('ks-frame')?.contentWindow?.postMessage({type:'krueka-scene-highlight',id:b.dataset.object},'*');});
  if(selected){
    el.querySelector('#ks-object-apply').onclick=()=>{const changed={...selected};el.querySelectorAll('[data-object-field]').forEach(x=>changed[x.dataset.objectField]=x.type==='number'?Number(x.value):x.value);apply({...cfg,objects:cfg.objects.map(o=>o.id===selected.id?changed:o)});};
    el.querySelector('#ks-object-remove').onclick=()=>apply({...cfg,objects:cfg.objects.filter(o=>o.id!==selected.id)});
    el.querySelector('#ks-object-copy').onclick=()=>add({...selected,x:Math.min(10,selected.x+1.5),label:selected.label+' copia'});
  }
  function add(source){if(objects.length>=48)return;const object={id:'o-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),type:'crystal',label:'Objeto nuevo',x:0,z:0,size:1,height:1.5,color:'#67e8f9',...source,zone};object.id='o-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);studio.selectedSceneObject=object.id;apply({...cfg,objects:[...cfg.objects,object]});}
  el.querySelector('#ks-object-add').onclick=()=>add({type:el.querySelector('#ks-object-type').value,label:types[el.querySelector('#ks-object-type').value]+' nuevo'});
  for(const id of ['ks-object-add','ks-object-copy']){const b=el.querySelector('#'+id);if(b){b.dataset.limitReached=String(objects.length>=48);b.disabled=studio.busy||!studio.cloudReady||objects.length>=48;}}
  el.querySelector('#ks-scene-bases').onclick=()=>studio.showKits();
}
window.Studio3D={normalise:normalisePublishedScene,coastalModelGeometry,voxelPalette,cleanVoxelModel,voxelGeometry,cityStyle,houseProfile,cityGraph,cityTraffic,advanceCityCars,cityCarPose,cleanCarDesign,canUpgradePieceEngine,pieceTransformGroups,cleanPieceTransform,pieceMatrix,piecePoint,pieceBounds:voxelBounds,layout:worldLayout,cleanRules:cleanLinkedRules,approachReached,create,renderEditor,piecePreview,avatarProfiles,previewFiles,villageMesh};
StudioKits.catalog.unshift({id:'explore3d',icon:'🧊',title:'Exploradores 3D',tag:'Mundos, luces y objetos',description:'Construí una escena 3D, explorá y abrí el portal.',challenge:'Compará dos luces, mové un obstáculo y explicá cómo cambia el recorrido.'});
const originalCreate=StudioKits.create.bind(StudioKits),originalArt=StudioKits.art.bind(StudioKits);
const originalConfig=StudioKits.configFile.bind(StudioKits);
StudioKits.configFile=function(cfg){
 const pretty=originalConfig(cfg);
 if(cfg?.kind!=='explore3d'||pretty.length<70000)return pretty;
 return '/* Mapa 3D. Editá las zonas y sus piezas en el taller. */\nwindow.KRUEKA_GAME = '+JSON.stringify(cfg)+';\n';
};
StudioKits.create=id=>id==='explore3d'?create():originalCreate(id);
StudioKits.art=id=>id==='explore3d'?'<svg viewBox="0 0 190 65" role="img" aria-label="Mundo 3D" xmlns="http://www.w3.org/2000/svg"><path d="M15 46L95 9l80 37-80 18z" fill="#243f5f"/><path d="M50 28l15-9 15 9v21l-15 9-15-9z" fill="#a5b4fc"/><path d="M65 19v39m-15-30l15 9 15-9" stroke="#e0e7ff" fill="none"/><path d="M119 17l9-14 9 14-9 17z" fill="#67e8f9"/><path d="M115 45h31" stroke="#67e8f9" stroke-width="3"/><path d="M32 46l61 15 62-15" stroke="#4bbde2" fill="none"/></svg>':originalArt(id);
})();
