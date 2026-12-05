/* Academia de videojuegos Krueka · cursos originales, sin contenidos de pago ni servicios externos. */
(function(){
'use strict';
if(window.KruekaAcademy)return;
const FILENAME='curso-krueka.json';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const courses=[
{id:'fundamentos',kind:'stars',icon:'🚀',name:'Fundamentos de videojuegos',level:'Principiante',desc:'Aprendé cómo funciona un videojuego, personalizá reglas y publicá una creación propia.',lessons:[
['Conocé el motor','Un motor de videojuegos une imágenes, controles y reglas para crear una experiencia interactiva.','Entrá al Studio y reconocé la vista previa, las pestañas y el botón Guardar.','Pulsá Probar y mové tu personaje usando el teclado o los botones.','Ubicá Bases y reglas y explicá para qué sirve cada control.','¿Qué diferencia hay entre editar un juego y jugarlo?'],
['Construí una escena','La escena es el lugar donde sucede el juego: fondo, personajes y obstáculos.','Abrí Bases y reglas y elegí un escenario distinto.','Cambiá el personaje o el título del juego.','Aplicá los cambios y compará visualmente el antes y el después.','¿Qué cambió en la escena sin cambiar las reglas?'],
['Agregá comportamientos','Un comportamiento determina cómo responde un objeto al movimiento o al contacto.','Jugá y observá cómo se mueve el personaje.','En Bases y reglas, compará dos velocidades posibles.','Probá nuevamente y observá el efecto sobre los obstáculos.','¿Con cuál velocidad controlaste mejor al personaje?'],
['Entendé la lógica','Las reglas responden a situaciones: si ocurre algo, entonces el juego reacciona.','Jugá y buscá un ejemplo de choque, punto o recompensa.','Abrí Código y localizá game-config.js y game.js.','Identificá qué parte es configuración y cuál contiene las reglas.','Contá un ejemplo de condición y resultado que viste en el juego.'],
['Trabajá con variables','Una variable guarda un valor que puede cambiar, como vidas, tiempo o puntos.','Abrí Bases y reglas y anotá el valor de Vidas.','Cambialo y comprobá cuántos errores admite tu juego.','Encontrá ese mismo valor dentro de game-config.js.','¿Para qué sirve guardar vidas en una variable?'],
['Diseñá tu mapa','Un mapa organiza caminos, zonas seguras, obstáculos y objetivos.','Dibujá en papel o en LEEME.md un recorrido de inicio a meta.','Jugá la base y reconocé las zonas seguras y los peligros.','En Código, explorá cómo se distribuyen los elementos de la escena.','¿Cómo harías que el recorrido tenga un comienzo y un final claros?'],
['Leé expresiones','Una expresión combina números y operaciones para calcular un resultado.','Cambiá la velocidad y observá qué número cambia en la configuración.','Buscá en game.js una suma, comparación o multiplicación.','Explicá cómo afecta ese cálculo al movimiento o la puntuación.','¿Qué operación encontraste y qué calcula?'],
['Organizá componentes','Separar recursos y reglas facilita mejorar un juego sin romper todo.','Reconocé index.html, style.css, game-config.js y game.js.','Indicá qué archivo controla la presentación y cuál la lógica.','Modificá solo una regla en Bases y reglas y comprobá que lo demás se conserva.','¿Por qué conviene mantener separados los archivos?'],
['Ajustá tamaños','El tamaño de pantalla influye en los controles y la lectura de un juego.','Probá la vista de computadora.','Activá el botón Celular y buscá si los botones son cómodos.','Regresá a computadora y anotá una mejora para pantallas pequeñas.','¿Qué problema encontraste o qué comprobaste en ambos tamaños?'],
['Mejorá el rendimiento','Un juego eficiente evita trabajo innecesario y debe responder con fluidez.','Jugá un minuto y prestá atención a la respuesta del movimiento.','Compará el mismo juego en pantalla grande y en modo celular.','Elegí un ajuste sencillo de reglas y probá si conserva la jugabilidad.','¿Qué significa que un juego funcione con fluidez?'],
['Prepará una publicación','Publicar es compartir un juego probado, sin exponer datos personales.','Elegí un título claro y escribí una breve descripción en LEEME.md.','Probá el inicio, los controles y el final del juego.','Usá Descargar para obtener una copia; pedí revisión al profe antes de compartirla públicamente.','¿Qué datos personales no deberían aparecer en un juego publicado?'],
['Afiná el control','Un control debe ser previsible y cómodo para quien juega.','Probá movimientos cortos y largos.','Ajustá la velocidad y repetí exactamente la misma prueba.','Compará teclado y controles táctiles cuando estén disponibles.','¿Qué cambio hizo más fácil controlar el juego?'],
['Combiná reglas','Las reglas interactúan: cambiar tiempo y velocidad a la vez modifica la dificultad.','Guardá una versión con tiempo y vidas originales.','Probá otra combinación de tiempo, velocidad y vidas.','Elegí la versión más justa y explicá por qué.','¿Qué dos variables influyeron juntas en el desafío?'],
['Probá situaciones especiales','Los errores suelen aparecer cuando el jugador gana, pierde o reinicia.','Jugá hasta ganar o perder.','Usá Reiniciar y comprobá qué valores vuelven a comenzar.','Registrá en LEEME.md un problema detectado o una prueba superada.','¿Qué debería pasar si el jugador se queda sin vidas?'],
['Proyecto final: tu primer juego','Una creación terminada tiene reglas claras, pruebas y explicación de las decisiones.','Personalizá título, fondo, dificultad y personaje.','Jugá dos partidas completas y corregí una dificultad.','Guardá en Krueka y usá Enviar al profe para solicitar revisión privada.','¿Qué mejoraste y cómo comprobaste que funciona?']
]},
{id:'ciudad3d',kind:'cinematic3d',icon:'🏙️',name:'Creá una aventura en ciudad 3D',level:'Intermedio',desc:'Construí una ciudad explorable con personajes, recorridos y misiones. No incluye conducción de vehículos en esta base.',lessons:[
['Conocé el escenario 3D','Un mundo tridimensional utiliza profundidad, cámaras y objetos ubicados en el espacio.','Creá la base HORIZON FORGE desde este curso.','Pulsá Probar y caminá usando los controles disponibles.','Reconocé el punto de partida y la meta de la misión.','¿Qué te permite hacer una cámara 3D que no hace una escena fija?'],
['Elegí un distrito','Un distrito reúne edificios, calles y zonas con una misma ambientación.','Abrí Bases y reglas y elegí ciudad, fábrica o puerto.','Compará dos opciones de iluminación.','Probá ambas versiones desde el mismo punto de partida.','¿Qué ambiente comunica mejor la historia de tu juego?'],
['Diseñá personajes','Los personajes deben distinguirse y cumplir una función en la historia.','Abrí la etapa Personajes del editor.','Modificá un nombre y un rasgo visual de un personaje.','Probá cómo se ve en el escenario sin cambiar a los demás.','¿Cuál es el papel de cada personaje en tu aventura?'],
['Programá el movimiento','La velocidad y el salto determinan cómo se recorre el mundo.','Probá caminar, correr y saltar.','En el editor, buscá las opciones de movimiento disponibles.','Ajustá un parámetro y repetí el recorrido anterior.','¿Qué cambió en el desplazamiento?'],
['Agregá retos','Una misión necesita obstáculos y metas alcanzables.','Observá los obstáculos y la patrulla del escenario.','Planificá un recorrido alternativo para llegar a la salida.','Probá el recorrido sin modificar el código del motor.','¿El jugador puede completar la misión sin quedar atrapado?'],
['Creá diálogos','El diálogo ayuda a explicar la historia y los objetivos.','Entrá a la etapa Acciones y voces.','Cambiá una frase de interacción; conservá los subtítulos.','Acercate al personaje y probá la interacción correspondiente.','¿El diálogo ayuda al jugador a entender qué debe hacer?'],
['Ajustá la dificultad','Una buena misión exige atención, pero permite aprender y mejorar.','Jugá la misión completa una vez.','Identificá una zona demasiado fácil o difícil.','Ajustá una regla disponible y repetí la misma ruta.','¿Cómo hiciste más justa la misión?'],
['Presentá tu ciudad 3D','El proyecto final debe reunir ambiente, personaje, recorrido y objetivo.','Elegí el mejor ambiente y revisá el diálogo.','Completá una partida, incluyendo el objetivo final.','Guardá en Krueka y enviá al profe para revisión.','¿Qué parte de tu ciudad hace que el juego sea divertido?']
]},
{id:'supervivencia',kind:'neon-rift',icon:'⚔️',name:'Supervivencia por oleadas',level:'Intermedio',desc:'Aprendé a crear desafíos de acción, enemigos, mejoras y repetición de partidas usando el juego NEON RIFT.',lessons:[
['Explorá la arena','En una arena de supervivencia, el jugador debe esquivar peligros y permanecer activo.','Creá NEON RIFT desde este curso.','Jugá y practicá movimiento, disparos y habilidad DASH.','Observá cómo comienza y termina una ronda.','¿Qué acciones ayudan a sobrevivir?'],
['Entendé las oleadas','Las oleadas organizan los enemigos en desafíos sucesivos.','Jugá hasta que aparezca una nueva oleada.','Abrí Bases y reglas y observá el control de oleadas.','Probá una versión corta y otra más larga.','¿Qué diferencia hay entre una partida de una oleada y otra de tres?'],
['Ajustá enemigos','Los enemigos crean presión mediante su movimiento y sus ataques.','Observá el patrón de los enemigos sin disparar durante unos segundos.','Abrí game-config.js para encontrar las reglas editables.','Cambiá un parámetro admitido y comprobá que no impide jugar.','¿Qué hace predecible o difícil a un enemigo?'],
['Trabajá con vidas','La cantidad de vidas determina cuánto dura un intento.','Jugá con la cantidad original de vidas.','En Bases y reglas, elegí una cantidad diferente.','Compará cuánto podés avanzar en ambas pruebas.','¿Cómo afecta el número de vidas al desafío?'],
['Diseñá una habilidad','Una habilidad especial ofrece una decisión táctica al jugador.','Probá DASH y observá cuándo vuelve a estar disponible.','Explicá cuándo conviene usarla en lugar de disparar.','Registrá una mejora que propondrías para esa habilidad.','¿Qué ventaja y qué límite tiene DASH?'],
['Equilibrá la dificultad','La dificultad depende de varios valores, no solamente de agregar enemigos.','Compará dos velocidades o dos valores de daño.','Probá cada versión con la misma estrategia.','Dejá en tu proyecto los valores que consideres más justos.','¿Qué combinación te dio un reto entretenido?'],
['Entendé la repetición','Volver a jugar permite practicar y descubrir estrategias distintas.','Terminá una partida y reiniciá.','Probá una segunda estrategia desde el comienzo.','Anotá qué información te sirvió de la partida anterior.','¿Qué aprendiste entre la primera partida y la segunda?'],
['Proyecto final: arena propia','Una arena completa combina controles claros, enemigos y dificultad equilibrada.','Poné un título propio y ajustá vidas, velocidad, daño y oleadas.','Jugá una partida hasta su final y corregí un problema.','Guardá tu juego y envialo al profe desde Krueka.','¿Cuál fue la mejora principal de tu arena?']
]},
{id:'plataformas',kind:'platform',icon:'🦊',name:'Creá un juego de plataformas',level:'Principiante',desc:'Diseñá saltos, obstáculos, recompensas y una meta en un videojuego 2D.',lessons:[
['Conocé las plataformas','Un juego de plataformas combina saltos, superficies y un objetivo.','Creá Salto al bosque desde este curso.','Jugá y reconocé el suelo, las plataformas y los peligros.','Practicá el salto hasta llegar a una recompensa.','¿Qué necesita el personaje para alcanzar una plataforma?'],
['Controlá saltos y gravedad','La gravedad hace que el personaje vuelva al suelo después de saltar.','Saltá varias veces y observá la altura aproximada.','Explorá game.js para encontrar movimiento y gravedad.','Explicá con tus palabras qué pasa al dejar de subir.','¿Qué ocurriría si no existiera gravedad?'],
['Creá recompensas','Los objetos coleccionables dan objetivos y motivan a explorar.','Recorré el juego y reconocé los cristales.','En Bases y reglas cambiá la meta de puntos.','Probá si la meta es alcanzable en una partida.','¿Cómo sabés que una meta es justa?'],
['Diseñá obstáculos','Los obstáculos invitan a controlar el tiempo y la dirección de cada salto.','Jugá buscando dónde aparecen los peligros.','Dibujá un nivel alternativo en LEEME.md con tres obstáculos.','Probá el nivel existente y explicá qué cambiarías en el motor.','¿Qué hace que un obstáculo sea difícil pero posible?'],
['Ajustá dificultad y controles','La velocidad, el tiempo y las vidas determinan la experiencia de juego.','Cambiá dos valores en Bases y reglas.','Probá la nueva combinación con teclado y, si existen, botones táctiles.','Elegí la versión más accesible y guardala.','¿Qué cambio ayudó más al jugador?'],
['Proyecto final de plataformas','Un buen juego se puede explicar, jugar, probar y mejorar.','Elegí título, personaje y escenario propios.','Terminá una partida y verificá puntos, reinicio y controles.','Guardá y enviá la versión final al profe.','¿Qué parte del juego te gustaría mejorar en una segunda versión?']
]},
{id:'mundos3d',kind:'explore3d',icon:'🏗️',name:'Laboratorio de mundos 3D',level:'Principiante e intermedio',desc:'Construí ciudades, bosques y pistas 3D con herramientas visuales de Krueka. Aprendé a exportar para Blender.',lessons:[
['Conocé el mundo tridimensional','La geometría 3D tiene alto, ancho y profundidad. La cámara permite observarla desde distintos ángulos.','Creá la base Exploradores 3D y abrí Bases y reglas.','Girá la cámara y encontrá los objetos de la escena; probá el modo liviano.','Identificá un objeto, su posición X/Z, altura y tamaño.','¿Qué diferencia hay entre mover la cámara y mover un objeto?'],
['Construí una ciudad','Los modelos simples combinados pueden representar edificios, calles y plazas.','En Laboratorio 3D elegí Ciudad low-poly y aceptá reemplazar la escena.','Reconocé las casas, la avenida, los autos decorativos y las farolas.','Cambiá la posición o el color de dos objetos y pulsá Aplicar.','¿Qué piezas ayudan a reconocer que es una ciudad?'],
['Diseñá un bosque','La distribución de árboles, rocas y caminos debe conservar un recorrido posible.','Elegí la plantilla Bosque aventura en tu proyecto.','Agregá un árbol y mové una roca desde el inspector de objetos.','Probá el juego y confirmá que podés recoger cristales.','¿Por qué es necesario dejar espacio entre obstáculos?'],
['Armá un circuito','Una pista tiene barreras, señales y objetivos, aunque todavía no incorpore conducción.','Elegí Circuito 3D y recorré el mundo con el explorador.','Duplicá un muro y modificá su tamaño y color.','Ubicá los cristales y comprobá que podés llegar al portal.','¿Cómo diseñarías una curva sin bloquear la llegada?'],
['Usá el inspector de objetos','Un inspector permite modificar objetos sin escribir directamente su código.','Seleccioná una casa o un muro en el editor.','Cambiá X, Z, altura y tamaño; guardá el objeto.','Usá Deshacer para recuperar la configuración anterior y volvé a probar.','¿Qué valor cambió la posición y cuál cambió el volumen?'],
['Comprobá tu recorrido','Un buen diseño necesita comprobar colisiones, recompensas y la ruta de llegada.','Abrí la sección Comprobá tu nivel y leé sus advertencias.','Colocá una barrera cerca del camino e identificá si dificulta la ruta.','Ajustá su posición y jugá una partida para validar la solución.','¿Por qué no alcanza con una comprobación automática del recorrido?'],
['Exportá tu trabajo a Blender','Los formatos permiten intercambiar geometría, pero no siempre conservan reglas ni animaciones.','Descargá tu escena en formato JSON para conservarla en Krueka.','Exportá el modelo OBJ y reconocé la diferencia entre ambos archivos.','Si tenés Blender disponible, abrí el OBJ; si no, describí el intercambio en LEEME.md.','¿Qué conserva un archivo OBJ y qué conserva el proyecto de Krueka?'],
['Proyecto final: mi mundo 3D','Un mundo terminado combina diseño visual, recorrido accesible y pruebas del resultado.','Elegí ciudad, bosque o circuito y personalizá al menos cinco objetos.','Comprobá cristales, ruta de salida y rendimiento en modo liviano.','Jugá la misión completa, guardá en Krueka y enviá al profe.','¿Qué aprendiste sobre diseñar un escenario que realmente se pueda jugar?']
]},
{id:'aventura3d',kind:'odyssey3d',icon:'🚙',name:'Desarrollá una aventura 3D completa',level:'Intermedio',desc:'Construí, probá y mejorá una ciudad interactiva con automóvil, personajes, objetivos y portal.',lessons:[
['Explorá Odyssey 3D','Un mundo 3D integra escenas, controles, objetivos y reglas de juego.','Creá la plantilla Odyssey 3D y pulsá Jugar.','Recorré la ciudad y localizá el automóvil, tres registros y dos terminales.','Abrí Bases y reglas y elegí una opción para modificar.','¿Qué características convierten la ciudad en un videojuego?'],
['Conducí un vehículo','Un vehículo requiere movimiento, interacción y límites del escenario.','Acercate al auto turquesa y pulsá E para subir.','Conducí con WASD o flechas y bajá pulsando E.','Compará el mismo recorrido a pie y en automóvil.','¿Qué controles y velocidades cambiaron?'],
['Diseñá tu ambiente','El color, la luz y la niebla modifican cómo se percibe la misma escena.','Abrí Bases y reglas y cambiá el barrio y la iluminación.','Personalizá el auto y activá o apagá el neón.','Probá dos ambientes y elegí el más legible.','¿Cuál de los cambios mejora la apariencia y por qué?'],
['Creá objetivos y misiones','Una misión establece lo que debemos cumplir para llegar al final.','Recuperá tres registros marcados en el minimapa.','Activá dos terminales acercándote y pulsando F.','Comprobá que el portal requiera ambos objetivos.','¿Qué sucede cuando falta una terminal por activar?'],
['Usá el minimapa','El minimapa muestra posiciones y objetivos durante el recorrido.','Observá los símbolos y la orientación del personaje.','Recuperá un registro y comprobá qué cambia en el mapa.','Localizá el portal usando el mapa y la vista 3D.','¿Qué información te sirvió para orientarte?'],
['Optimizá para las PC','La calidad gráfica debe ajustarse a los recursos del equipo.','Compará clima despejado, lluvia y niebla.','Elegí Calidad liviana y comparala con Calidad alta.','Elegí la opción que se mueva con mayor fluidez.','¿Por qué algunas PC necesitan menos efectos gráficos?'],
['Depurá tu videojuego','Depurar consiste en probar una regla, encontrar dificultades y corregirlas.','Cambiá vidas, velocidad y tiempo en el editor.','Jugá una partida completa con tu configuración.','Anotá en LEEME.md una dificultad y cómo la corregiste.','¿Qué prueba demostró que tu cambio funcionó?'],
['Proyecto final 3D','Una creación terminada permite completar sus objetivos y explicar sus decisiones.','Personalizá título, ambiente y vehículo.','Comprobá conducción, tres registros, dos terminales y portal.','Guardá en Krueka y enviá tu proyecto para revisión del profe.','¿Qué mejorarías en una segunda versión de tu videojuego?']
]}
];
const designBasics=[
 ['La silueta es el borde que ves alrededor de un objeto. En 3D, la pieza ocupa espacio hacia arriba, hacia los lados y hacia atrás.','Una base y dos paredes parecen un corral. Agregales un techo y la misma base empieza a parecer una casa.'],
 ['Una capa es un piso de bloques. La simetría copia lo que hacés a un lado, como en un espejo.','Poné una ventana cerca del borde izquierdo con Simetría X: aparece otra a la derecha. Apagala para dejar una sola puerta.'],
 ['El color pertenece a la pieza. La iluminación cambia qué tan claras u oscuras se ven sus caras.','En un bloque amarillo, el techo y el costado se ven distintos aunque hayas usado el mismo color.'],
 ['En Diseño 3D creás la pieza. En el videojuego colocás una copia donde quieras, sin cambiar la pieza original.','Llevá al mundo una copia de la casa que pintaste. Si movés la copia, la casa original queda igual.'],
 ['Una pieza sólida detiene al personaje: eso se llama colisión. Una regla dice qué debe pasar, por ejemplo mostrar un mensaje al acercarte.','Un cartel puede dejarte pasar y, al mismo tiempo, mostrar el mensaje «La salida está cerca» al acercarte.'],
 ['Una prueba te ayuda a descubrir qué entiende otra persona sin que vos la guíes.','Si la casa sólida corta el único camino, corré la copia hacia un costado y volvé a probar.']
];
const gameLessons=[
 ['Regla del portal','Una regla dice qué pasa cuando se cumple una condición.','Si entrás al portal con 3 monedas, ganás. Con 2, el portal no se abre.','Armá la regla en el laboratorio y probá con 2 y con 3 monedas.','Solo ganás con las 3 monedas y al entrar al portal.'],
 ['Mapa: de inicio a meta','El mapa organiza caminos, objetos y obstáculos. La meta debe ser alcanzable.','Si un muro cierra el único paso entre el inicio y el portal, aunque la regla funcione el juego no se puede terminar.','Dibujá inicio, 3 monedas y salida. En Escena, mové solo el portal a una casilla libre. Probá el recorrido y guardá.','Otra persona llega al portal con las 3 monedas; al reabrir sigue en su nueva posición.'],
 ['Diseño visual del juego','Forma, color y ubicación ayudan a entender qué se puede tocar y qué hay que evitar.','Una estrella amarilla se distingue de un peligro triangular aunque ambas se vean en una pantalla chica.','En Escena elegí un ambiente y cambiá el color del portal con Aplicar a la pieza. Probá sin mover la meta.','Un compañero reconoce personaje, monedas y meta sin ayuda.'],
 ['Monedas y puntos','El juego guarda la cantidad de puntos. Como ese número cambia al recoger monedas, se llama variable.','Si cada moneda suma 2, al juntar dos ves 4 puntos y al juntar tres ves 6.','En Reglas poné 2 puntos por moneda y 6 como meta. Aplicá y probá 4, 6 y Reiniciar.','4 no alcanza, con 6 ganás y al reiniciar los puntos vuelven a 0.'],
 ['Peligros y dificultad','Un reto es justo cuando se puede reconocer y evitar.','Un peligro al costado deja elegir un rodeo; en el único camino obliga a perder.','Mové el peligro en Escena y verificá en Reglas que reste una vida. Probá chocarlo y luego evitarlo.','El peligro resta una vida y se puede ganar sin tocarlo.'],
 ['Un segundo nivel','Un nivel es una parte del juego. En otro nivel podés usar las mismas reglas y dibujar un camino distinto.','Conservá el portal y las tres monedas. En el segundo mapa agregá otro camino sin cambiar cómo se gana.','Guardá el nivel 1. En Escena, abrí Otras escenas iniciales → Escena básica. Creá el nivel 2 como proyecto distinto. No se enlazan solos.','Podés jugar ambos desde Mis proyectos y explicar qué hace más desafiante al segundo.'],
 ['Prueba con otro jugador','Probar un juego es observar lo que pasa, no solo ver si abre.','Si tu compañero no entiende la meta, escribí una instrucción corta y pedile que pruebe otra vez.','Dejá que un compañero juegue en tu pantalla sin decirle el camino. Ajustá solo una cosa, probá y guardá.','Mostrás qué cambiaste y qué pasó en la segunda prueba.']
];
const introRoutes=()=>[
 ...(window.StudioDisenoModelos?.curriculum?[{id:'diseno',title:'Diseño 3D',icon:'◇',description:'De la forma y las capas a una pieza que podés usar en tu juego.',lessons:window.StudioDisenoModelos.curriculum().map((c,i)=>({title:c.title,theory:designBasics[i][0],example:designBasics[i][1],goal:c.goal,steps:c.steps,proof:c.proof}))}]:[]),
 ...(window.StudioEscenas?[{id:'juegos',title:'Videojuegos',icon:'▣',description:'De una primera regla a un mapa jugable y probado por otra persona.',lessons:gameLessons.map(([title,theory,example,practice,proof])=>({title,theory,example,steps:[[40,practice]],proof}))}]:[])
];
const levelsByRoute={
 diseno:[['Forma y volumen',2],['Color y luz',1],['Tu pieza en el juego',2],['Prueba final',1]],
 juegos:[['Reglas y mapa',2],['Diseño y puntos',2],['Retos y segundo nivel',2],['Prueba final',1]]
};
function levels(route){
 let next=0;
 return levelsByRoute[route.id].map(([name,size],index)=>{
  const start=next;next+=size;return {name,number:index+1,start,end:next};
 });
}
const tally=route=>route.lessons.filter((_,i)=>exercise(route.id,i).done).length;
const levelFor=(route,i)=>levels(route).find(l=>i>=l.start&&i<l.end);
const state={routeOverview:false,progressKey:null,verifiedPaint:null,exercises:new Map(),route:null,routeIndex:0,main:true,index:0,overview:null,busy:false,panel:null,view:null};
function progress(studio){
 try{const p=JSON.parse(String(studio.files[FILENAME]||'null'));if(p&&p.version===1&&courses.some(c=>c.id===p.courseId)&&p.done&&typeof p.done==='object'&&!Array.isArray(p.done))return p;}catch(_e){}
 return null;
}
function current(studio){const p=progress(studio);return courses.find(c=>c.id===p?.courseId)||null;}
function count(p){return Object.values(p?.done||{}).filter(x=>x&&x.complete===true).length;}
function status(studio,msg){const el=state.view?.querySelector('#ka-status');if(el)el.textContent=msg;}
async function persist(studio,p){
 if(studio.busy||!studio.cloudReady)throw Error('Tu proyecto debe estar abierto y conectado a Krueka.');
 const raw=JSON.stringify(p,null,2),files=studio.validFiles({...studio.files,[FILENAME]:raw});
 studio.checkpoint();studio.files=files;studio.changed();
 const ok=await studio.save();if(!ok)throw Error('No se pudo guardar en la nube. No cierres el proyecto; reintentá Guardar.');
}
function styles(){
 if(document.getElementById('ka-style'))return;
 const css=document.createElement('style');css.id='ka-style';
 css.textContent=[
 '#krueka-studio .ka{padding:22px;overflow:auto;height:100%;color:#eaf2ff;font:inherit}',
 '#krueka-studio .ka *{box-sizing:border-box}',
 '#krueka-studio .ka-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:20px}',
 '#krueka-studio .ka-eyebrow{font-weight:800;color:#77d9ff;font-size:11px;letter-spacing:.1em}',
 '#krueka-studio .ka h2{font-size:clamp(23px,3vw,34px);margin:8px 0;line-height:1.15}',
 '#krueka-studio .ka h3{font-size:18px;margin:0 0 8px}',
 '#krueka-studio .ka p{color:#b6c6de;line-height:1.55}',
 '#krueka-studio .ka-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}',
 '#krueka-studio .ka-card,#krueka-studio .ka-panel{border:1px solid #31465f;border-radius:16px;padding:19px;background:linear-gradient(145deg,#162338,#101927)}',
 '#krueka-studio .ka-card{display:flex;flex-direction:column;gap:9px}',
 '#krueka-studio .ka-card p{margin:0 0 auto}',
 '#krueka-studio .ka-icon{font-size:28px}',
 '#krueka-studio .ka-chip{font-size:11px;font-weight:800;color:#95ccff}',
 '#krueka-studio .ka-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border-radius:10px;padding:11px 14px;border:1px solid #536b86;background:#26364d;color:#fff;cursor:pointer;font:inherit;font-weight:700}',
 '#krueka-studio .ka-btn.primary{background:#3076e8;border-color:#518dfa}',
 '#krueka-studio .ka-btn:disabled{opacity:.5;cursor:not-allowed}',
 '#krueka-studio .ka-actions{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}',
 '#krueka-studio .ka-track{height:8px;border-radius:9px;background:#283b53;overflow:hidden}',
 '#krueka-studio .ka-track i{display:block;height:100%;background:#54cbab}',
 '#krueka-studio .ka-layout{display:grid;grid-template-columns:175px minmax(0,1fr);gap:14px}',
 '#krueka-studio .ka-outline{display:flex;flex-direction:column;gap:6px;max-height:480px;overflow:auto}',
 '#krueka-studio .ka-outline button{font:inherit;text-align:left;color:#c8dbef;border:1px solid #2e435d;background:#101b2b;border-radius:9px;padding:10px;cursor:pointer}',
 '#krueka-studio .ka-outline button[aria-current="step"]{border-color:#59b6ff;background:#163d65;color:#fff}',
 '#krueka-studio .ka-outline button:disabled{opacity:.65;cursor:not-allowed}',
 '#krueka-studio .ka-outline .done{color:#8df3bd}',
 '#krueka-studio .ka-steps{list-style:none;padding:0;display:grid;gap:12px}',
 '#krueka-studio .ka-steps li{padding:12px 14px;background:#0d1b2c;border-left:3px solid #5daeff;border-radius:9px;line-height:1.5}',
 '#krueka-studio .ka-steps b{display:block;color:#a6d9ff;font-size:12px;margin-bottom:4px}',
 '#krueka-studio .ka-verify{display:grid;gap:10px;margin:18px 0}',
 '#krueka-studio .ka-verify label{display:flex;gap:10px;align-items:flex-start;line-height:1.4}',
 '#krueka-studio .ka-verify input{width:17px;height:17px;flex:none;accent-color:#48bb93}',
 '#krueka-studio .ka textarea{width:100%;min-height:85px;resize:vertical;border:1px solid #4d6987;border-radius:10px;background:#081626;color:#fff;padding:12px;font:inherit}',
 '#krueka-studio .ka-notice{border:1px solid #46668a;padding:12px;border-radius:10px;color:#c5d8eb;font-size:12px;background:#102137}',
 '#krueka-studio .ka-model{max-width:430px;margin:0 auto 8px}#krueka-studio .ka-model svg{display:block;width:100%;max-height:250px}#krueka-studio .ka-model [data-ka-roof]{cursor:crosshair}',
 '#krueka-studio .ka-palette{min-width:0;max-width:100%;display:flex;flex-wrap:wrap;gap:8px;border:1px solid #486684;border-radius:8px}#krueka-studio .ka-palette [aria-pressed=true]{outline:3px solid #f0cb63}#krueka-studio .ka-palette span{width:18px;height:18px;border:1px solid white;border-radius:5px}',
 '#krueka-studio .ka-reuse{border-left:3px solid #56c7a6;padding:8px 10px;margin:10px 0;background:#10283b;color:#e5f3ff;border-radius:6px}#krueka-studio .ka-reuse ul{display:flex;flex-wrap:wrap;gap:4px 14px;margin:4px 0 0;padding:0 0 0 16px}#krueka-studio .ka-board{display:flex;flex-wrap:wrap;gap:6px;padding:0;list-style:none}#krueka-studio .ka-board li{border:1px solid #496a88;border-radius:8px;padding:8px 10px;background:#112238}#krueka-studio .ka-board li[data-ka-sign="1"]{background:#215eaa;border:2px solid #e4f4ff}#krueka-studio .ka-board li[data-ka-sign="0"]{color:#a9bad2;background:#354761}#krueka-studio .ka select{background:#0d1b2c;border:1px solid #536b86;border-radius:8px;padding:8px;color:#fff;max-width:100%;font:inherit}',
 '#krueka-studio .ka-route-shell{max-width:850px;margin:0 auto;min-width:0}#krueka-studio .ka-route-hero{margin:12px 0 22px;padding:clamp(16px,3vw,26px);background:linear-gradient(145deg,#172c47,#132237);border:1px solid #456485;border-radius:14px}#krueka-studio .ka-route-hero .ka-mini{margin-bottom:0}',
 '#krueka-studio .ka-levels{display:grid;gap:8px;margin:10px 0}#krueka-studio .ka-level,#krueka-studio .ka-lesson-plan{background:#152942;border:1px solid #486784;border-radius:9px;padding:0 12px}#krueka-studio .ka-level summary,#krueka-studio .ka-lesson-plan>summary{cursor:pointer;padding:12px 0;color:#e5f2ff}#krueka-studio .ka-level summary>span{display:inline-flex;gap:8px 14px;align-items:baseline;flex-wrap:wrap}#krueka-studio .ka-level small{font-size:.8em;color:#a8c8e4}#krueka-studio .ka-level-body{display:grid;gap:6px;padding:0 0 10px}#krueka-studio .ka-level-body button{display:flex;text-align:left;justify-content:space-between;flex-wrap:wrap;gap:3px 10px;min-width:0}#krueka-studio .ka-level-body button[aria-current="step"]{border-color:#6fd9f9}#krueka-studio .ka-lesson-plan{margin:0 0 14px}#krueka-studio .ka-lesson-top{margin:10px 0 0}',
 '#krueka-studio .ka-mini{font-size:12px;color:#9aafc6}',
 '@media(max-width:900px){#krueka-studio .ka-grid{grid-template-columns:1fr}#krueka-studio .ka-layout{grid-template-columns:1fr}#krueka-studio .ka-outline{max-height:180px}#krueka-studio .ka{padding:13px}}'
 ].join('');
 document.head.appendChild(css);
}
function home(studio){
 const p=progress(studio),assigned=current(studio);
 state.view.innerHTML='<button class="ka-btn" type="button" id="ka-intro-back">← Volver al inicio de Cursos</button><div class="ka-top"><div><span class="ka-eyebrow">CLUB DE INFORMÁTICA · ACADEMIA KRUEKA</span><h2>Creá videojuegos aprendiendo.</h2><p>53 lecciones originales, organizadas en seis cursos. El editor y los proyectos son de Krueka; no necesitás comprar cursos externos.</p></div></div>'+
 (assigned?'<div class="ka-panel"><b>Tu curso de este proyecto: '+esc(assigned.name)+'</b><p>'+count(p)+' de '+assigned.lessons.length+' lecciones marcadas como realizadas.</p><div class="ka-track"><i style="width:'+(100*count(p)/assigned.lessons.length)+'%"></i></div><div class="ka-actions"><button class="ka-btn primary" data-resume="'+assigned.id+'">Continuar mi curso →</button><button class="ka-btn" id="ka-submit">Enviar proyecto al profe</button></div></div>':'<p class="ka-notice">Cada curso crea un proyecto nuevo. Podés recuperar cualquiera desde «Mis proyectos» del Studio. El avance de cada curso viaja con ese proyecto cuando se guarda en Krueka.</p>')+
 '<div class="ka-grid" style="margin-top:14px">'+courses.map(c=>'<article class="ka-card"><span class="ka-icon">'+c.icon+'</span><small class="ka-chip">'+esc(c.level)+' · '+c.lessons.length+' lecciones</small><h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p><div class="ka-actions"><button class="ka-btn" data-overview="'+c.id+'">Ver temario</button><button class="ka-btn primary" data-start="'+c.id+'">Crear mi proyecto →</button></div></article>').join('')+'</div><p class="ka-mini">Importante: las casillas de avance son una autoevaluación, no una calificación automática. El profe revisa los proyectos enviados.</p><p id="ka-status" role="status" aria-live="polite"></p>';
 state.view.querySelector('#ka-intro-back').onclick=()=>{state.main=true;state.route=null;render(studio);focusCourse();};
 state.view.querySelectorAll('[data-overview]').forEach(b=>b.onclick=()=>{state.overview=b.dataset.overview;overview(studio,b.dataset.overview);});
 state.view.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>begin(studio,b.dataset.start));
 state.view.querySelectorAll('[data-resume]').forEach(b=>b.onclick=()=>{state.overview=null;state.index=0;render(studio);});
 const submit=state.view.querySelector('#ka-submit');if(submit)submit.onclick=()=>studio.submit();
}
function intro(studio){
 state.view.innerHTML='<div class="ka-top"><div><span class="ka-eyebrow">CLUB DE INFORMÁTICA</span><h2 tabindex="-1">Cursos</h2><p>Elegí un curso. Cada práctica sigue con la misma casa o el mismo juego y suma algo nuevo. Al final aplicás lo aprendido en el taller.</p></div></div>'+
 '<div class="ka-grid">'+introRoutes().map(c=>'<article class="ka-card"><span class="ka-icon" aria-hidden="true">'+c.icon+'</span><small class="ka-chip">'+c.lessons.length+' LECCIONES · 4 NIVELES</small><h3>'+esc(c.title)+'</h3><p>'+esc(c.description)+'</p><div class="ka-actions"><button class="ka-btn primary" type="button" data-ka-route="'+c.id+'">Abrir curso de '+esc(c.title)+' →</button></div></article>').join('')+'</div>'+
 '<div class="ka-actions"><button class="ka-btn" type="button" id="ka-extended">Ver otros cursos de videojuegos</button></div>';
 state.view.querySelectorAll('[data-ka-route]').forEach(b=>b.onclick=()=>{state.route=b.dataset.kaRoute;state.routeOverview=true;render(studio);focusCourse();});
 state.view.querySelector('#ka-extended').onclick=()=>{state.main=false;render(studio);focusCourse();};
}
function focusCourse(){
 const heading=state.view.querySelector('h2');if(!heading)return;
 heading.tabIndex=-1;state.view.scrollTop=0;heading.focus({preventScroll:true});
}
function practice(studio,route){
 if(studio.busy||!studio.cloudReady){status(studio,'Esperá a que el taller termine de guardar y volvé a intentar.');return;}
 const title=route==='diseno'?'Diseño 3D':'Videojuegos';
 const kind=window.StudioKits?.read(studio.files)?.kind;
 const designNow=window.StudioDisenoModelos?.isDesign(studio);
 if((title==='Diseño 3D'&&designNow)||(route==='juegos'&&kind===window.StudioEscenas?.ID)){
  studio.showTab('create');return;
 }
 const dialog=title==='Diseño 3D'?window.StudioDisenoModelos?.choose(studio):window.StudioCreative?.showOptions(studio,'juegos');
 if(!dialog){status(studio,'Volvé a Talleres y elegí '+title+'.');return;}
 const target=title==='Diseño 3D'?dialog.querySelector('[data-design-template="casa"]'):dialog.querySelector('[data-creative-kit="'+window.StudioEscenas.ID+'"]');
 const tip=document.createElement('p');
 tip.className='ka-notice';
 tip.textContent=title==='Diseño 3D'?'Si ya empezaste tu diseño, cerrá esta ventana y abrilo desde Mis proyectos. Si empezás hoy, elegí Casa o Desde cero.':'Para este curso elegí «Videojuego visual 2D». Si ya hiciste la clase anterior, abrí tu juego desde Mis proyectos.';
 (dialog.querySelector('.ks-kit-grid')||dialog.firstElementChild)?.before(tip);
 target?.focus();
}
const designActions=[
 ['Herramienta: Agregar capa','Activá Agregar techo y girá la vista. ¿Ahora se reconoce la casa desde otro lado?','Agregar techo','Girá la vista para comprobar la nueva silueta.'],
 ['Herramienta: Simetría X','Activá Simetría X. Luego agregá una ventana y mirá si aparecen dos.','Agregar ventana','Prendé Simetría X antes de colocar la ventana.'],
 ['Herramienta: Paleta de colores','Elegí Azul o Violeta en la paleta. Hacé clic en el techo (o en Pintar techo) y compará las sombras con Cambiar dirección de luz.','Pintar techo','Ahora cambiá la dirección de luz sin volver a pintar.'],
 ['Herramienta: Mover en X','Colocá una copia un paso a la derecha. El original de Diseño 3D no cambia.','Mover copia en X','La copia se movió con la misma pintura y las ventanas. El diseño original queda igual.'],
 ['Herramienta: Usar como obstáculo sólido','Probá cruzar. Activá Obstáculo sólido y probá de nuevo para comparar.','Probar paso','Compará una prueba con obstáculo sólido y otra sin él.'],
 ['Herramienta: Probar e iterar','Hacé una prueba. Si la casa bloquea el camino, movela a un costado y probá otra vez.','Probar recorrido','Corregí la posición y repetí el recorrido.']
];
const gamesPractice=[
 ['Reglas: condición','Monedas para ganar',[2,3,4],3,'Probá 2 y 3 monedas. Con la meta elegida, solo 3 debe alcanzar.'],
 ['Escena: mover una pieza','Lugar del portal',['Detrás del muro','Sobre el camino'],'Sobre el camino','Compará qué pasa con el portal detrás del muro y en el camino.'],
 ['Escena: color','Señal del portal',['Gris como el fondo','Azul con borde claro'],'Azul con borde claro','Buscá que se distinga del fondo y del obstáculo.'],
 ['Reglas: puntos','Puntos por moneda',[1,2,3],2,'La meta del ejemplo es 6. Probá cuánto suman 2 y 3 monedas.'],
 ['Escena: peligro','Lugar del peligro',['En el paso único','A un costado'],'A un costado','Dejá una ruta segura que llegue a la meta.'],
 ['Escena: segundo nivel','Diseño del camino',['Igual al nivel 1','Con una bifurcación'],'Con una bifurcación','Conservá la meta y agregá una decisión nueva.'],
 ['Prueba e instrucciones','Mensaje para el jugador',['¡Suerte!','Juntá 3 monedas y entrá al portal.'],'Juntá 3 monedas y entrá al portal.','Una persona que nunca jugó tiene que entender la meta.']
];
function restoreExercises(studio){
 state.exercises.clear();state.verifiedPaint=null;
 const id=studio.sid?.();
 state.progressKey=id?'krueka-cursos-guia-v1:'+id:null;
 if(!state.progressKey)return;
 try{
  const marks=JSON.parse(localStorage.getItem(state.progressKey)||'[]');
  if(Array.isArray(marks)) for(const r of introRoutes())r.lessons.forEach((_,i)=>{if(marks.includes(r.id+':'+i))exercise(r.id,i).done=true;});
  if(exercise('diseno',2).done){
   const paint=localStorage.getItem(state.progressKey+':pintura');
   if(allowedPaint(paint))state.verifiedPaint=paint;
  }
  const designResult=[{action:true},{action:true,toggle:true,windowPair:true},{paint:roofPaint(),color:roofPaint()},{action:true},{toggle:true},{toggle:true}];
  designResult.forEach((result,i)=>{const example=state.exercises.get('diseno:'+i);if(example?.done)Object.assign(example,result);});
  gamesPractice.forEach((_,i)=>{const example=state.exercises.get('juegos:'+i);if(example?.done)example.choice=1;});
 }catch(_e){}
}
function persistExercises(){
 if(!state.progressKey)return;
 try{
  localStorage.setItem(state.progressKey,JSON.stringify([...state.exercises].filter(([,v])=>v.done).map(([key])=>key)));
  if(state.verifiedPaint)localStorage.setItem(state.progressKey+':pintura',state.verifiedPaint);
 }catch(_e){}
}
function exercise(route,i){
 const key=route+':'+i;
 if(!state.exercises.has(key))state.exercises.set(key,{done:false,status:'',angle:0,color:null,paint:null,flip:false,toggle:false,action:false,trials:new Set(),choice:0});
 return state.exercises.get(key);
}
const allowedPaint=color=>['#2783de','#9b70d2'].includes(color);
const roofPaint=()=>state.verifiedPaint||'#2783de';
function designModel(i,e){
 const D=window.StudioDisenoModelos,data=D.template('casa');
 const [glass,,wall]=D.palette();
 data.bloques=data.bloques.filter(b=>i>0||e.action||b.z<2);
 for(const b of data.bloques){
  if(b.y===6&&b.z===1&&(b.x===2||b.x===5)){
   const visible=i>1||(i===1&&e.action&&(b.x===2||e.windowPair));
   b.color=(visible?glass:wall).hex;
  }
  const paint=i>2?roofPaint():e.paint;
  if(b.z>=2&&paint)b.color=paint;
  if((i>3||(i===3&&e.action))&&!(i===5&&e.toggle))b.x++;
 }
 return D.svg(data,e.angle,{paintRoof:i===2,flipLight:e.flip});
}
function retainedExample(items){
 return items.length?'<div class="ka-reuse"><strong>Usás lo anterior</strong><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'';
}
function designHistory(i){
 if(!i)return '';
 const items=['El techo que agregaste'];
 if(i>1)items.push('Las dos ventanas en espejo');
 if(i>2)items.push(state.verifiedPaint?'La pintura de tu techo: '+(roofPaint()==='#9b70d2'?'violeta':'azul'):'Techo pintado de azul para retomar la práctica');
 if(i>3)items.push('La copia colocada en el mundo');
 if(i>4)items.push('La casa conserva la colisión');
 return retainedExample(items);
}
function designPath(i,e){
 if(i<4)return '';
 const route=i===4?(e.toggle?'Casa sólida en el camino':'Casa sin colisión'):(e.toggle?'Camino libre · casa sólida al costado':'Casa sólida en el único camino');
 return '<ol class="ka-board" aria-label="Camino de la casa">'+['Inicio',route,'Meta'].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
}
function gameExample(i,e){
 const goal=i===0?gamesPractice[0][2][e.choice]:3;
 const pts=i===3?gamesPractice[3][2][e.choice]:i>3?2:1;
 const reach=i!==1||e.choice===1;
 const visible=i>2||(i===2&&e.choice===1);
 const safe=i!==4||e.choice===1;
 const fork=i>5||(i===5&&e.choice===1);
 const open=coins=>coins*pts>=(i>=3?6:goal);
 const path=['Inicio',goal+' monedas',reach?'Camino libre':'Muro en el paso'];
 if(i>=3)path.push(pts+' '+(pts===1?'punto':'puntos')+' por moneda');
 if(i>=4)path.push(safe?'Peligro al costado':'Peligro en el paso');
 if(i>=5)path.push(fork?'Bifurcación':'Sin camino nuevo');
 path.push('Portal');
 return {open,pts,reach,visible,safe,fork,path};
}
function gameHistory(i){
 const items=[];
 if(i>0)items.push('El portal se abre con 3 monedas');
 if(i>1)items.push('Un camino libre hasta el portal');
 if(i>2)items.push('Portal con color y borde claros');
 if(i>3)items.push('2 puntos por moneda; 6 para ganar');
 if(i>4)items.push('Peligro al costado del camino');
 if(i>5)items.push('Segundo nivel con bifurcación');
 return retainedExample(items);
}
function firstOpen(route){
 if(!route)return 0;
 const pending=route.lessons.findIndex((_,i)=>!exercise(route.id,i).done);
 return pending===-1?route.lessons.length-1:pending;
}
function isOpen(route,i){return route.lessons.slice(0,i).every((_,j)=>exercise(route.id,j).done);}
function levelHint(route){return 'Para avanzar, completá la práctica «'+route.lessons[firstOpen(route)].title+'».';}
function levelOutline(route,i){
 return '<nav class="ka-levels" aria-label="Niveles de '+esc(route.title)+'">'+levels(route).map(group=>{
  const done=route.lessons.slice(group.start,group.end).filter((_,j)=>exercise(route.id,group.start+j).done).length;
  return '<details class="ka-level" name="ka-course-levels" data-ka-level="'+group.number+'" '+(i>=group.start&&i<group.end?'open':'')+'><summary><span><strong>Nivel '+group.number+' · '+esc(group.name)+'</strong><small data-ka-level-state="'+group.number+'">'+done+'/'+(group.end-group.start)+' · '+(done===group.end-group.start?'Completo':isOpen(route,group.start)?'Disponible':'Bloqueado')+'</small></span></summary><div class="ka-level-body"><p class="ka-mini" data-ka-level-hint="'+group.number+'" '+(isOpen(route,group.start)?'hidden':'')+'>'+esc(levelHint(route))+'</p>'+route.lessons.slice(group.start,group.end).map((x,j)=>{
   const index=group.start+j,done=exercise(route.id,index).done,open=isOpen(route,index);
   return '<button class="ka-btn" type="button" data-ka-intro-lesson="'+index+'" data-ka-within="'+(j+1)+'" '+(open?'':'disabled')+' aria-current="'+(i===index?'step':'false')+'">Lección '+(j+1)+' · '+esc(x.title)+'<small>'+ (done?'Completada':open?'Disponible':'Bloqueada')+'</small></button>';
  }).join('')+'</div></details>';
 }).join('')+'</nav>';
}
function refreshRouteLocks(route){
 state.view.querySelectorAll('[data-ka-intro-lesson]').forEach(b=>{
  const idx=Number(b.dataset.kaIntroLesson),open=isOpen(route,idx),done=exercise(route.id,idx).done;
  b.disabled=!open;
  if(b.dataset.kaWithin){
   const badge=b.querySelector('small');
   badge.textContent=done?'Completada':open?'Disponible':'Bloqueada';
  }
 });
 levels(route).forEach(g=>{
  const el=state.view.querySelector('[data-ka-level-state="'+g.number+'"]');
  const done=route.lessons.slice(g.start,g.end).filter((_,j)=>exercise(route.id,g.start+j).done).length;
  if(el)el.textContent=done+'/'+(g.end-g.start)+' · '+(done===g.end-g.start?'Completo':isOpen(route,g.start)?'Disponible':'Bloqueado');
  const hint=state.view.querySelector('[data-ka-level-hint="'+g.number+'"]');
  if(hint){hint.hidden=isOpen(route,g.start);hint.textContent=levelHint(route);}
 });
}
function openLesson(studio,route,target){
 if(!isOpen(route,target))return;
 state.routeOverview=false;state.routeIndex=target;render(studio);focusCourse();
}
function bindOutline(studio,route){
 state.view.querySelectorAll('[data-ka-intro-lesson]').forEach(b=>b.onclick=()=>openLesson(studio,route,Number(b.dataset.kaIntroLesson)));
}
function routePlan(studio,route){
 const index=firstOpen(route),g=levelFor(route,index),n=tally(route);
 const complete=n===route.lessons.length,start=n===0?'Empezar Nivel 1':complete?'Ir al desafío final':'Continuar mi curso';
 state.view.innerHTML='<div class="ka-route-shell"><button class="ka-btn" id="ka-route-back" type="button">← Todos los cursos</button>'+
 '<div class="ka-route-hero"><span class="ka-eyebrow">CURSO · 4 NIVELES</span><h2>'+esc(route.title)+'</h2><p>'+esc(route.description)+'</p>'+
 '<div class="ka-track" role="progressbar" aria-label="Avance del curso" aria-valuemin="0" aria-valuemax="'+route.lessons.length+'" aria-valuenow="'+n+'"><i style="width:'+Math.round(100*n/route.lessons.length)+'%"></i></div>'+
 '<p><b>'+n+' de '+route.lessons.length+' lecciones completadas</b></p><button class="ka-btn primary" id="ka-start-route" type="button">'+start+' →</button>'+
 '<p class="ka-mini">'+(complete?'Ya podés aplicar lo aprendido en el taller.':'Nivel '+g.number+', lección '+(index-g.start+1)+': '+esc(route.lessons[index].title))+'</p></div>'+
 '<h3>Plan del curso</h3>'+levelOutline(route,index)+'<p class="ka-mini">Cada práctica parte de la anterior. Completala para habilitar la que sigue. Tu avance se guarda en este navegador.</p></div>';
 state.view.querySelector('#ka-route-back').onclick=()=>{state.route=null;render(studio);focusCourse();};
 state.view.querySelector('#ka-start-route').onclick=()=>openLesson(studio,route,index);
 bindOutline(studio,route);
}
function renderExercise(studio,route,i){
 const pg=state.view.querySelector('#ka-exercise'),e=exercise(route.id,i);
 const design=route.id==='diseno';
 const [label,prompt,action,hint]=design?designActions[i]:gamesPractice[i];
 const flags=e.done?'✓ Práctica comprobada.':'';
 const storeStatus=(done,msg,focus)=>{
  if(done){
   const newPaint=design&&i===2&&allowedPaint(e.paint)&&e.paint!==state.verifiedPaint;
   if(newPaint)state.verifiedPaint=e.paint;
   if(!e.done||newPaint){e.done=true;persistExercises();}
  }
  e.status=msg;
  renderExercise(studio,route,i);state.view.querySelector(focus)?.focus({preventScroll:true});
  refreshRouteLocks(route);
  const final=state.view.querySelector('#ka-do-practice');if(final)final.disabled=!route.lessons.every((_,j)=>exercise(route.id,j).done);
  const progress=state.view.querySelector('#ka-route-progress');if(progress)progress.textContent=route.lessons.filter((_,j)=>exercise(route.id,j).done).length+' de '+route.lessons.length+' lecciones completadas en este navegador.';
 };
 let body='';
 if(design){
  body=designHistory(i)+'<div id="ka-design-preview" class="ka-model">'+designModel(i,e)+'</div>'+designPath(i,e)+'<div class="ka-actions">'+
  (i===2?'<fieldset class="ka-palette"><legend>Paleta de colores · pintura del techo</legend>'+window.StudioDisenoModelos.palette().filter(p=>['Azul','Violeta'].includes(p.name)).map(p=>'<button type="button" class="ka-btn" aria-pressed="'+(p.hex===e.color)+'" data-ka-color="'+p.hex+'"><span aria-hidden="true" style="background:'+p.hex+'"></span>'+p.name+'</button>').join('')+'</fieldset>':'')+
  (i===1||i>=4?'<button type="button" id="ka-ex-toggle" class="ka-btn" aria-pressed="'+e.toggle+'">'+['','Simetría X','','','Obstáculo sólido','Mover casa al costado'][i]+'</button>':'')+
  '<button type="button" id="ka-ex-test" class="ka-btn primary">'+action+'</button><button type="button" id="ka-ex-turn" class="ka-btn">Girar vista</button>'+
  (i===2?'<button type="button" id="ka-ex-light" class="ka-btn">Cambiar dirección de luz</button>':'')+'</div>';
 }else{
  const options=action,g=gameExample(i,e);
  body=gameHistory(i)+'<ol class="ka-board" aria-label="Recorrido de ejemplo">'+g.path.map((x,j)=>'<li'+(j===g.path.length-1&&i>=2?' data-ka-sign="'+Number(g.visible)+'"':'')+'>'+esc(x)+'</li>').join('')+'</ol>'+
  '<div class="ka-actions"><label for="ka-ex-choice">'+esc(prompt)+'</label><select id="ka-ex-choice">'+options.map((x,n)=>'<option value="'+n+'"'+(n===e.choice?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'+
  (i===0||i===3?'<button id="ka-ex-two" type="button" class="ka-btn">Probar 2 monedas</button><button id="ka-ex-three" type="button" class="ka-btn primary">Probar 3 monedas</button>':'<button id="ka-ex-test" type="button" class="ka-btn primary">Probar este cambio</button>')+'</div>';
 }
 pg.innerHTML='<h4>'+esc(label)+'</h4><p>'+esc(design?prompt:gamesPractice[i][4])+'</p>'+body+
 '<p role="status" id="ka-ex-result">'+esc([e.status,flags].filter(Boolean).join(' '))+'</p><button id="ka-ex-reset" type="button" class="ka-btn">Restablecer esta práctica</button> <small>Se conserva lo aprendido en las clases anteriores. Este ejemplo no edita tu proyecto.</small>';
 const on=(sel,event,fn)=>{const control=pg.querySelector(sel);if(control)control.addEventListener(event,fn);};
 on('#ka-ex-reset','click',()=>{const done=e.done;state.exercises.delete(route.id+':'+i);exercise(route.id,i).done=done;renderExercise(studio,route,i);state.view.querySelector('#ka-ex-reset').focus();});
 if(design){
  pg.querySelectorAll('[data-ka-color]').forEach(b=>b.onclick=()=>{e.color=b.dataset.kaColor;storeStatus(false,'Pintura elegida. Todavía no cambió la casa.','[data-ka-color="'+e.color+'"]');});
  on('#ka-ex-toggle','click',()=>{e.toggle=!e.toggle;storeStatus(false,e.toggle?'Opción activada. Probá y observá.':'Opción desactivada.','#ka-ex-toggle');});
  on('#ka-ex-turn','click',()=>{e.angle=(e.angle+1)%4;storeStatus(i===0&&e.action,i===0&&e.action?'La casa conserva el techo al mirar desde otro ángulo.':'Giraste la vista, no el modelo.','#ka-ex-turn');});
  on('#ka-ex-light','click',()=>{e.flip=!e.flip;const color=window.StudioDisenoModelos.palette().find(p=>p.hex===e.paint)?.name;storeStatus(Boolean(color),color?'Cambió la sombra. La pintura sigue siendo '+color.toLowerCase()+'.':'Cambió la sombra, no la pintura original.','#ka-ex-light');});
  const tryIt=()=>{
   if(i===0){e.action=true;storeStatus(false,hint,'#ka-ex-turn');}
   if(i===1){e.action=true;e.windowPair=e.toggle;storeStatus(e.toggle,e.toggle?'Aparecieron dos ventanas en espejo.':hint,'#ka-ex-test');}
   if(i===2){if(!e.color){storeStatus(false,'Primero elegí una pintura en la Paleta.','[data-ka-color]');return;}e.paint=e.color;storeStatus(false,'Cambiaste la pintura del techo. '+hint,'#ka-ex-light');}
   if(i===3){e.action=true;storeStatus(true,hint,'#ka-ex-test');}
   if(i===4||i===5){e.trials.add(e.toggle);const ok=e.trials.has(true)&&e.trials.has(false);const result=i===4?(e.toggle?'El personaje choca.':'El personaje atraviesa.'):(e.toggle?'El jugador llega a la meta.':'La casa sólida bloquea el camino.');storeStatus(ok,result+(ok?' Verificaste los dos casos.':' '+hint),'#ka-ex-test');}
  };
  on('#ka-ex-test','click',tryIt);
  on('#ka-design-preview','click',event=>{if(i===2&&event.target.closest('[data-ka-roof]'))tryIt();});
 }else{
  on('#ka-ex-choice','change',event=>{e.choice=Number(event.target.value);e.trials.clear();e.status='Cambio aplicado al ejemplo. Ahora probalo.';storeStatus(false,e.status,'#ka-ex-choice');});
  const run=coins=>{
   const g=gameExample(i,e),goalOk=!g.open(2)&&g.open(3);
   if(i===0||i===3){
    e.trials.add(coins);
    const total=coins*g.pts;
    storeStatus(goalOk&&e.trials.size===2,coins+' monedas'+(i===3?' = '+total+' puntos':'')+'. '+(g.open(coins)?'La meta se abre.':'La meta sigue cerrada.')+(!goalOk?' Ajustá la regla para que solo ganen con 3 monedas.':''),coins===2?'#ka-ex-two':'#ka-ex-three');
   }else{
    const derived={1:g.reach,2:g.visible,4:g.safe,5:g.fork,6:action[e.choice]===hint};
    const correct=goalOk&&g.reach&&g.safe&&(i===1||g.visible)&&derived[i];
    const reports={1:['El muro bloquea el paso.','El portal queda al final del camino libre.'],2:['El portal se mezcla con el fondo.','Se distingue por color y borde.'],4:['Para pasar estás obligado a tocar el peligro.','Todavía hay un camino para evitarlo.'],5:['No hay ninguna decisión nueva.','El segundo recorrido tiene dos opciones.'],6:['El jugador no sabe qué reunir ni dónde ir.','El jugador conoce la cantidad y la meta.']};
    const reused=correct?(i>3?' La regla sigue funcionando: 4 puntos no alcanzan; 6 abren el portal.':' Con 2 monedas sigue cerrado; con 3 sí abre.'):'';
    storeStatus(correct,reports[i][correct?1:0]+reused,'#ka-ex-test');
   }
  };
  on('#ka-ex-test','click',()=>run());on('#ka-ex-two','click',()=>run(2));on('#ka-ex-three','click',()=>run(3));
 }
}
function introLesson(studio,route){
 const i=isOpen(route,state.routeIndex)?state.routeIndex:firstOpen(route),l=route.lessons[i];state.routeIndex=i;
 const last=i===route.lessons.length-1;
 const count=route.lessons.filter((_,j)=>exercise(route.id,j).done).length;
 const cta=route.id==='diseno'?'Ir a Diseño 3D para crear mi pieza':'Ir a Videojuegos para crear mi juego';
 const g=levelFor(route,i);
 state.view.innerHTML='<div class="ka-route-shell"><button class="ka-btn" type="button" id="ka-plan-back">← Plan del curso</button><div class="ka-top ka-lesson-top"><div><p class="ka-eyebrow">'+esc(route.title)+' · NIVEL '+g.number+' · LECCIÓN '+(i-g.start+1)+' DE '+(g.end-g.start)+'</p><h2 tabindex="-1">'+esc(l.title)+'</h2><p id="ka-route-progress">'+count+' de '+route.lessons.length+' lecciones completadas en este navegador.</p></div></div>'+
 '<details class="ka-lesson-plan"><summary>Ver niveles y lecciones</summary>'+levelOutline(route,i)+'</details>'+
 '<section class="ka-panel"><h3>1. Entendé la idea</h3><p>'+esc(l.theory)+'</p><h3>2. Mirá un ejemplo</h3><p>'+esc(l.example)+'</p><h3>3. Probalo en este ejemplo</h3>'+
 '<div id="ka-exercise"></div>'+
 (last?'<div class="ka-notice"><b>Desafío en el taller</b><p>'+(route.id==='diseno'?'Abrí tu casa desde Mis proyectos o empezá con el molde Casa. Conservá su forma y sus ventanas. En Capa elegí 4. En Color de los bloques elegí una pintura y pintá el techo. Usá Girar vista. Después llevá tu casa al juego y probá si deja pasar.':'Abrí el juego que ya empezaste o creá un Videojuego visual 2D. Dejá un camino libre y un portal visible. En Reglas usá 2 puntos por moneda y 6 para ganar. Pedile a alguien que lo pruebe sin tu ayuda antes de guardar.')+'</p><button type="button" class="ka-btn primary" id="ka-do-practice" '+(count<route.lessons.length?'disabled':'')+'>'+cta+' →</button><p>Completá las prácticas de esta ruta para habilitar el desafío. El taller sigue disponible desde Talleres.</p></div>':'<button class="ka-btn" type="button" data-ka-intro-lesson="'+(i+1)+'">'+(levelFor(route,i+1).number>g.number?'Ir al nivel '+levelFor(route,i+1).number:'Siguiente lección')+' →</button>')+'<p id="ka-status" role="status"></p></section></div>';
 renderExercise(studio,route,i);refreshRouteLocks(route);
 state.view.querySelector('#ka-plan-back').onclick=()=>{state.routeOverview=true;render(studio);focusCourse();};
 bindOutline(studio,route);
 const btn=state.view.querySelector('#ka-do-practice');if(btn)btn.onclick=()=>practice(studio,route.id);
}
function overview(studio,id){
 const c=courses.find(x=>x.id===id);if(!c)return home(studio);
 state.view.innerHTML='<button class="ka-btn" id="ka-back">← Volver a cursos</button><div class="ka-top"><div><span class="ka-eyebrow">'+esc(c.level)+' · '+c.lessons.length+' CLASES DE 60 MINUTOS</span><h2>'+c.icon+' '+esc(c.name)+'</h2><p>'+esc(c.desc)+'</p></div></div><section class="ka-panel"><h3>Qué vas a aprender</h3><ol>'+c.lessons.map(l=>'<li style="margin:9px 0">'+esc(l[0])+' — '+esc(l[1])+'</li>').join('')+'</ol><button class="ka-btn primary" id="ka-start">Crear mi proyecto y empezar →</button></section><p id="ka-status" role="status" aria-live="polite"></p>';
 state.view.querySelector('#ka-back').onclick=()=>{state.overview=null;home(studio)};
 state.view.querySelector('#ka-start').onclick=()=>begin(studio,id);
}
async function begin(studio,id){
 const c=courses.find(x=>x.id===id);if(!c||state.busy)return;
 if(studio.busy||!studio.cloudReady){status(studio,'Ingresá con tu código personal y comprobá que tu proyecto esté conectado.');return;}
 if(!confirm('Este curso creará un proyecto NUEVO en Mis proyectos. Tu trabajo actual no se borrará. ¿Continuar?'))return;
 state.busy=true;status(studio,'Creando tu proyecto en Krueka…');
 try{
  const before=studio.projectId;
  await studio.createKit(c.kind);
  if(!studio.cloudReady||studio.projectId===before||StudioKits.read(studio.files)?.kind!==c.kind)throw Error('No se pudo confirmar la creación del proyecto. Revisá Mis proyectos.');
  const p={version:1,courseId:c.id,done:{}};
  await persist(studio,p);
  state.index=0;state.overview=null;studio.showTab('academy');
 }catch(e){status(studio,e.message||'No se pudo iniciar el curso.');}
 finally{state.busy=false;}
}
function lesson(studio,c,p){
 const i=Math.max(0,Math.min(c.lessons.length-1,state.index));state.index=i;
 const l=c.lessons[i],done=p.done[String(i)],completed=count(p),percent=Math.round(100*completed/c.lessons.length);
 state.view.innerHTML='<div class="ka-top"><div><button class="ka-btn" id="ka-catalog">← Cursos</button><p class="ka-eyebrow">'+esc(c.name)+' · '+(i+1)+' / '+c.lessons.length+'</p><h2>'+esc(l[0])+'</h2><p>'+esc(l[1])+'</p></div></div>'+
 '<div class="ka-track" role="progressbar" aria-valuemin="0" aria-valuemax="'+c.lessons.length+'" aria-valuenow="'+completed+'" aria-label="Lecciones realizadas"><i style="width:'+percent+'%"></i></div><p class="ka-mini">'+completed+' de '+c.lessons.length+' lecciones realizadas. Proyecto: '+esc(studio.title)+'</p>'+
 '<div class="ka-layout"><nav class="ka-outline" aria-label="Lecciones del curso">'+c.lessons.map((x,j)=>'<button data-lesson="'+j+'" aria-current="'+(j===i?'step':'false')+'" class="'+(p.done[String(j)]?.complete?'done':'')+'">'+(p.done[String(j)]?.complete?'✓ ':'')+(j+1)+'. '+esc(x[0])+'</button>').join('')+'</nav>'+
 '<section class="ka-panel"><span class="ka-eyebrow">ACTIVIDAD GUIADA · 60 MINUTOS</span><h3>Hacé esto en tu juego</h3><ol class="ka-steps">'+[l[2],l[3],l[4]].map((a,j)=>'<li><b>'+['10 min · OBSERVÁ','20 min · CONSTRUÍ','20 min · PROBÁ'][j]+'</b>'+esc(a)+'</li>').join('')+'</ol>'+
 '<div class="ka-actions"><button id="ka-editor" class="ka-btn">✎ Abrir editor</button><button id="ka-play" class="ka-btn primary">▶ Probar juego</button><button id="ka-code" class="ka-btn">Ver archivos</button></div>'+
 '<div class="ka-notice"><b>Últimos 10 minutos: explicá y comprobá.</b><p>'+esc(l[5])+'</p></div>'+
 '<div class="ka-verify"><label><input id="ka-check-work" type="checkbox"> Hice los cambios de esta lección.</label><label><input id="ka-check-test" type="checkbox"> Probé mi juego y observé el resultado.</label><label for="ka-note">Explicá qué hiciste y cómo salió la prueba (al menos 15 caracteres).</label><textarea id="ka-note" maxlength="600" placeholder="Cambié… Lo probé… Aprendí…">'+esc(done?.note||'')+'</textarea></div>'+
 '<div class="ka-actions"><button id="ka-complete" class="ka-btn primary" '+(done?.complete?'disabled':'')+'>'+(done?.complete?'✓ Lección registrada':'Registrar esta lección')+'</button><button id="ka-submit" class="ka-btn">Enviar proyecto al profe</button></div>'+
 '<p class="ka-mini">Registro personal de avance, no nota automática. Guardá y esperá «✓ Guardado en Krueka» antes de cerrar.</p><p id="ka-status" role="status" aria-live="polite"></p>'+
 '<div class="ka-actions"><button id="ka-prev" class="ka-btn" '+(i===0?'disabled':'')+'>← Anterior</button><button id="ka-next" class="ka-btn" '+(i===c.lessons.length-1?'disabled':'')+'>Siguiente →</button></div></section></div>';
 state.view.querySelector('#ka-catalog').onclick=()=>home(studio);
 state.view.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{state.index=Number(b.dataset.lesson);render(studio)});
 state.view.querySelector('#ka-editor').onclick=()=>studio.showTab('create');
 state.view.querySelector('#ka-play').onclick=()=>studio.playCurrent();
 state.view.querySelector('#ka-code').onclick=()=>{if(!document.getElementById('ks-code').classList.contains('on'))studio.toggleCode();};
 state.view.querySelector('#ka-submit').onclick=()=>studio.submit();
 state.view.querySelector('#ka-prev').onclick=()=>{state.index--;render(studio)};
 state.view.querySelector('#ka-next').onclick=()=>{state.index++;render(studio)};
 state.view.querySelector('#ka-complete').onclick=async()=>{
  if(state.busy)return;
  const work=state.view.querySelector('#ka-check-work').checked,test=state.view.querySelector('#ka-check-test').checked,note=state.view.querySelector('#ka-note').value.trim();
  if(!work||!test){status(studio,'Primero realizá el trabajo y comprobá tu juego. Después marcá las dos casillas.');return;}
  if(note.length<15){status(studio,'Escribí al menos 15 caracteres para explicar lo que aprendiste.');return;}
  if(progress(studio)?.courseId!==c.id){status(studio,'Abriste otro proyecto. Volvé a elegir tu curso.');return;}
  state.busy=true;status(studio,'Guardando tu avance en Krueka…');
  try{const next={...p,done:{...p.done,[String(i)]:{complete:true,note:note.slice(0,600),date:new Date().toISOString()}}};await persist(studio,next);render(studio);status(studio,'Lección registrada y guardada con tu proyecto.');}
  catch(e){status(studio,e.message||'No se pudo guardar el avance.');}
  finally{state.busy=false;}
 };
}
function render(studio){
 if(!state.view?.isConnected)return;state.view.className='ks-tool ka';
 const route=introRoutes().find(r=>r.id===state.route);
 if(state.main){if(route)return state.routeOverview?routePlan(studio,route):introLesson(studio,route);return intro(studio);}
 const p=progress(studio),c=current(studio);
 if(state.overview){overview(studio,state.overview);return;}
 if(c){lesson(studio,c,p);return;}home(studio);
}
function mount(studio){
 const panel=document.getElementById('krueka-studio');if(!panel)return;
 if(state.panel!==panel){
  state.panel=panel;state.overview=null;state.index=0;state.route=null;state.routeOverview=false;state.routeIndex=0;restoreExercises(studio);state.main=true;styles();
  const tabs=panel.querySelector('.ks-tabs'),button=document.createElement('button');
  button.className='ks-btn';button.dataset.tab='academy';button.textContent='Cursos';button.type='button';button.setAttribute('aria-pressed','false');button.onclick=()=>studio.showTab('academy');const homeButton=tabs.querySelector('[data-tab="home"]');if(homeButton)homeButton.after(button);else tabs.prepend(button);
  const work=panel.querySelector('.ks-work'),view=document.createElement('section');
  view.id='ks-academy';view.className='ks-tool ka';view.hidden=true;work.insertBefore(view,work.firstChild);state.view=view;
 }
}
function install(){
 const studio=window.StudioIA;if(!studio||studio.__academyInstalled)return false;
 const show=studio.showTab,adopt=studio.adopt;
 studio.showTab=function(name){
  mount(this);
  const result=show.call(this,name==='academy'?'create':name);
  if(state.view){state.view.hidden=name!=='academy';if(name==='academy'){const editor=document.getElementById('ks-create');if(editor)editor.hidden=true;this.tab='academy';render(this);}state.panel?.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===name)));}
  return result;
 };
 studio.adopt=function(p){const result=adopt.call(this,p);state.index=0;state.overview=null;if(this.tab==='academy')render(this);return result;};
 studio.__academyInstalled=true;return true;
}
window.KruekaAcademy={courses,progress,install,render,introRoutes};
install();
})();