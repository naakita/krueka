const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const course='club-krueka-videojuegos.html',lab='club-krueka-lab-portal.html';
test('Las siete clases tienen herramienta, práctica y evidencia con enlaces del Club',()=>{
 const html=read(course),cards=[...html.matchAll(/<details class="lesson" id="clase-(\d)"[^>]*>([\s\S]+?)<\/details>/g)];
 a.deepEqual(cards.map(x=>Number(x[1])),[1,2,3,4,5,6,7]);
 for(const [_,i,card] of cards){a.match(card,/Herramienta:/);a.equal((card.match(/<li>/g)||[]).length,3,i);a.match(card,/Listo cuando:/)}
 for(const f of ['club-krueka.html','js/club-studio-creative.js','js/club-studio-game-builder.js'])a.ok(read(f).includes(course),f);
 for(const m of html.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g))if(!m[1].startsWith('https:'))a.ok(read(m[1].split('?')[0]).length>0,m[1]);
 a.ok(read(lab).includes(course+'#clase-1'));a.match(read('assets/club/ficha-portal.pdf'),/^%PDF/);
});
const ctx={StudioKits:{catalog:[],configFile:JSON.stringify,create(){},art(){}},StudioIA:{renderCreator(){},switchProject(){}},StudioHeroes:{},document:{},console};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(read('js/club-studio-game-builder.js'),ctx);
const G=ctx.StudioEscenas;
const config=()=>JSON.parse(JSON.stringify(G.starter()));
const routes={two:['R','R','U','U','R','R','U','U','R','R','R','R','R','D'],third:['L','L','R','R']};
function make(){return {dataset:{},style:{},append(){},replaceChildren(){},focus(){}}}
function game(config){
 const nodes={}; for(const i of ['title','score','arena','msg','reset'])nodes[i]=make();
 let keys;const document={title:'',getElementById:i=>nodes[i],createElement:make,addEventListener:(k,f)=>{if(k==='keydown')keys=f},querySelectorAll:()=>[]};
 vm.runInNewContext(G.files(config)['game.js'],{document,window:{KRUEKA_GAME:G.clean(config)}});
 return {nodes,press(s){for(const dir of s)keys({key:'Arrow'+({U:'Up',D:'Down',L:'Left',R:'Right'})[dir],preventDefault(){}})}};
}
test('Escena y arte: mover el portal y cambiar su color conservan las reglas, y la escena se puede terminar',()=>{
 const c=config();const exit=c.objects.find(o=>o.type==='exit');exit.y=0;exit.color='#ffdd22';c.theme='sunset';
 const again=JSON.parse(JSON.stringify(G.clean(c)));a.equal(again.objects.find(o=>o.type==='exit').color,'#ffdd22');a.equal(again.theme,'sunset');
 a.equal(G.inspect(again).length,0);a.deepEqual(again.rules,c.rules);const run=game(again);
 run.press([...routes.two.slice(0,-1),'D','L','L','R','R','U','U']);a.match(run.nodes.msg.textContent,/Ganaste/);
});
test('Puntos: 4 no gana, 6 gana; reiniciar limpia puntos y vidas',()=>{
 const c=config();c.rules.find(x=>x.when==='coin').amount=2;c.rules.find(x=>x.when==='exit').amount=6;const run=game(c);
 run.press(routes.two);a.match(run.nodes.score.textContent,/Puntos: 4/);a.match(run.nodes.msg.textContent,/6 puntos/);
 run.press(routes.third);a.match(run.nodes.score.textContent,/Puntos: 6/);a.match(run.nodes.msg.textContent,/Ganaste/);
 run.nodes.reset.onclick();a.match(run.nodes.score.textContent,/Puntos: 0 · Vidas: 3/);
});
test('Peligro: cuesta una vida sin bloquear la alternativa, y se puede probar de nuevo',()=>{
 const c=config();Object.assign(c.objects.find(o=>o.type==='hazard'),{x:2,y:5});const run=game(c);
 run.press(['R']);a.match(run.nodes.score.textContent,/Vidas: 2/);a.match(run.nodes.msg.textContent,/volviste al inicio/);
 run.press(['U','R','R','D',...routes.two.slice(2),...routes.third]);a.match(run.nodes.msg.textContent,/Ganaste/);
 a.equal(G.inspect(c).length,0);
});
test('Segundo proyecto: dos monedas y meta 2; corregir y repetir conserva el nivel 1',()=>{
 const first=config(),before=JSON.stringify(first),c=JSON.parse(JSON.stringify(G.starter('blank')));
 const h=c.objects.find(x=>x.type==='hero'),exit=c.objects.find(x=>x.type==='exit');Object.assign(h,{x:1,y:2});Object.assign(exit,{x:4,y:2});
 c.objects.push({id:'uno',type:'coin',x:2,y:2},{id:'dos',type:'coin',x:3,y:3});
 c.rules=[{when:'coin',amount:1},{when:'exit',amount:3}];a.match(G.inspect(c)[0],/solo hay 2/);
 c.rules[1].amount=2;a.equal(G.inspect(c).length,0);const run=game(c);
 run.press(['R','R','R']);a.doesNotMatch(run.nodes.msg.textContent,/Ganaste/);
 run.press(['D','L','R','U']);a.match(run.nodes.msg.textContent,/Ganaste/);a.equal(JSON.stringify(first),before);
});
