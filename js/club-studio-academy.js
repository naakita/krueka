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
const designTheory=[
 'La silueta es el borde de la figura. Mirala de frente y de otro lado para ver si se reconoce.',
 'Una capa es un piso de bloques. Simetría X copia lo que hacés a un lado, como en un espejo.',
 'La pintura pertenece a la pieza. La luz cambia qué tan claras u oscuras se ven sus caras, sin repintarlas.',
 'En Diseño 3D armás el modelo. En el juego ubicás una copia: podés moverla o girarla sin tocar el original.',
 'Una pieza sólida frena al personaje; eso se llama colisión. Una decoración sin colisión lo deja pasar.',
 'Para probar si tu diseño funciona, observá cómo se usa, cambiá una sola cosa y repetí la prueba.'
];
const designTracks={
 casa:{type:'Edificio',name:'Casa',template:'casa',description:'Techo, ventanas y puerta',piece:'la casa',part:'el techo',aPart:'Agregá el techo',add:'Agregar techo',detail:'ventana',pair:'dos ventanas',paint:'Pintar techo',partC:'Techo',
  examples:['La base y las paredes no parecen una casa hasta que colocás el techo.','Poné una ventana a un lado para obtener otra al lado opuesto. Apagá Simetría X si querés una sola puerta.','La misma pintura del techo se ve más clara de un lado que del otro.','En el juego la entrada puede mirar al camino. Girá la copia sin mover las paredes originales.','Una casa sólida no se atraviesa. Una fachada de fondo podría quedar como decoración.','Si la casa corta el único paso, mové la copia a un costado. Comprobá que la entrada quede visible.']},
 cofre:{type:'Objeto',name:'Cofre',template:'cofre',description:'Tapa, bandas y contraste',piece:'el cofre',part:'la tapa',aPart:'Agregá la tapa',add:'Agregar tapa',detail:'banda',pair:'dos bandas',paint:'Pintar tapa',partC:'Tapa',
  examples:['El cuerpo bajo parece una caja abierta. Una tapa más alta le da forma de cofre.','En el frente poné una banda a un lado y repetilo al otro. No todas las piezas de un objeto tienen que ser simétricas.','Pintá la tapa para distinguirla de la base. La veta de madera sería una textura; acá practicás con pintura y sombra.','Girá la copia para orientar las bandas hacia el lado por donde llega el jugador.','Un cofre que se puede rodear puede ser sólido. El del fondo se puede usar como decoración.','Si el cofre tapa todo el pasillo, movelo al borde sin cambiar su tapa ni sus bandas.']},
 robot:{type:'Personaje',name:'Robot',template:'robot',fallback:'urbano',description:'Cabeza, brazos y visor',piece:'el robot',part:'la cabeza',aPart:'Agregá la cabeza',add:'Agregar cabeza',detail:'brazo',pair:'dos brazos',paint:'Pintar cabeza',partC:'Cabeza',
  examples:['El cuerpo y los pies no dicen quién es todavía. Agregá la cabeza con visor y mirá el perfil.','Hacé dos brazos con Simetría X. Después podés probar un detalle diferente en un solo brazo.','La pintura de la cabeza no cambia cuando la luz ilumina el visor desde otro lado.','Ubicá al robot junto a la ruta y girá la copia para que el visor mire hacia quien llega. Es un modelo rígido, sin articulaciones; al llevarlo al juego no se vuelve un personaje que puedas controlar.','Un robot quieto puede ser una estatua sólida o una figura que no frena el paso. Eso no lo hace moverse solo.','Para que el jugador lo reconozca sin quedarse trabado, ponelo a un costado y revisá que se vea su visor.']}
};
const supportsExtraDesigns=()=>typeof window.StudioDisenoModelos?.stampCells==='function';
const activeDesign=()=>designTracks[state.designTrack];
const designKey=(track=state.designTrack)=>track==='casa'?'diseno':'diseno-'+track;
const currentExerciseKey=route=>route==='diseno'?designKey():route;
function designLessons(){
 const meta=activeDesign(),base=window.StudioDisenoModelos.curriculum();
 return base.map((c,i)=>({title:c.title,theory:designTheory[i],example:meta.examples[i]}));
}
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
 ...(window.StudioDisenoModelos?.curriculum?[{id:'diseno',title:'Diseño 3D',icon:'◇',description:'Diseñá objetos, personajes o edificios. Elegí un ejemplo y mejoralo hasta llevarlo a un juego.',lessons:designLessons()}]:[]),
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
const state={modelProgramLive:false,modelProgramRun:0,modelProgramLesson:null,routeOverview:false,progressKey:null,designTrack:'casa',verifiedPaints:new Map(),verifiedEdges:new Set(),exercises:new Map(),route:null,routeIndex:0,main:true,index:0,overview:null,busy:false,panel:null,view:null};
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
 '#krueka-studio .ka-world-practice{margin:0 0 12px}#krueka-studio .ka-world-practice summary{cursor:pointer}#krueka-studio .ka-world-pieces{display:grid;grid-template-columns:repeat(auto-fit,minmax(122px,1fr));gap:7px}#krueka-studio .ka-world-pieces button{min-width:0;display:flex;flex-direction:column;white-space:normal}#krueka-studio .ka-world-pieces button[aria-pressed=true]{border-color:#6ee7c1;background:#16433b}#krueka-studio .ka-world-pieces svg{display:block;width:100%;max-height:115px}',
 '#krueka-studio #ka-model-program-card{margin:0 0 16px}#krueka-studio .ka a.ka-btn{text-decoration:none}#krueka-studio .ka #ka-model-proof{align-self:flex-start}#krueka-studio .ka label.ka-verify{display:flex;align-items:flex-start}#krueka-studio .ka #ka-model-progress{display:block;margin:12px 0 6px}#krueka-studio .ka #ka-model-title{margin-top:8px}#krueka-studio .ka #ka-model-title:focus{outline:2px dashed #77d9ff;outline-offset:4px}',
 '#krueka-studio .ka-design-picker .ka-actions{margin:8px 0}#krueka-studio .ka-design-picker button{text-align:left}#krueka-studio .ka-design-picker button[aria-pressed=true]{border-color:#62d6b6;background:#17473f}#krueka-studio .ka-design-reference{margin-top:10px}#krueka-studio .ka-design-reference summary{cursor:pointer}#krueka-studio .ka-design-reference a{color:#96ddff}#krueka-studio .ka-design-picker small{display:block;color:#bdd6ee}#krueka-studio .ka-mini{font-size:12px;color:#9aafc6}',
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
 state.view.innerHTML='<div class="ka-top"><div><span class="ka-eyebrow">CLUB DE INFORMÁTICA</span><h2 tabindex="-1">Cursos</h2><p>Elegí un curso. Cada práctica sigue con el mismo diseño o juego y suma algo nuevo. Al final aplicás lo aprendido en el taller.</p></div></div>'+
 '<div class="ka-grid">'+introRoutes().map(c=>'<article class="ka-card"><span class="ka-icon" aria-hidden="true">'+c.icon+'</span><small class="ka-chip">'+c.lessons.length+' LECCIONES · 4 NIVELES</small><h3>'+esc(c.title)+'</h3><p>'+esc(c.description)+'</p><div class="ka-actions"><button class="ka-btn primary" type="button" data-ka-route="'+c.id+'">Abrir curso de '+esc(c.title)+' →</button></div></article>').join('')+'</div>'+
 '<div class="ka-actions"><button class="ka-btn" type="button" id="ka-extended">Ver otros cursos de videojuegos</button></div>';
 state.view.querySelectorAll('[data-ka-route]').forEach(b=>b.onclick=()=>{state.route=b.dataset.kaRoute;state.routeOverview=true;render(studio);focusCourse();});
 state.view.querySelector('#ka-extended').onclick=()=>{state.main=false;render(studio);focusCourse();};
}
function focusCourse(){
 const heading=state.view.querySelector('h2');if(!heading)return;
 heading.tabIndex=-1;state.view.scrollTop=0;heading.focus({preventScroll:true});
}
function practice(studio,route,forceChoose=false){
 if(studio.busy||!studio.cloudReady){status(studio,'Esperá a que el taller termine de guardar y volvé a intentar.');return;}
 const title=route==='diseno'?'Diseño 3D':'Videojuegos';
 const kind=window.StudioKits?.read(studio.files)?.kind;
 const designNow=window.StudioDisenoModelos?.isDesign(studio);
 if(!forceChoose&&((title==='Diseño 3D'&&designNow)||(route==='juegos'&&kind===window.StudioEscenas?.ID))){
  studio.showTab('create');return;
 }
 const dialog=title==='Diseño 3D'?window.StudioDisenoModelos?.choose(studio):window.StudioCreative?.showOptions(studio,'juegos');
 if(!dialog){status(studio,'Volvé a Talleres y elegí '+title+'.');return;}
 const target=title==='Diseño 3D'?dialog.querySelector('[data-design-template="'+activeDesign().template+'"],[data-design-starter="'+activeDesign().template+'"]')||dialog.querySelector('[data-design-template="'+(activeDesign().fallback||'vacio')+'"]'):dialog.querySelector('[data-creative-kit="'+window.StudioEscenas.ID+'"]');
 const tip=document.createElement('p');
 tip.className='ka-notice';
 tip.textContent=title==='Diseño 3D'?'Si ya empezaste tu diseño, abrilo desde Mis proyectos. Para practicar con el ejemplo elegí '+activeDesign().name+' si está en el taller; también podés usar otro molde o empezar Desde cero.':'Para este curso elegí «Videojuego visual 2D». Si ya hiciste la clase anterior, abrí tu juego desde Mis proyectos.';
 (dialog.querySelector('.ks-kit-grid')||dialog.firstElementChild)?.before(tip);
 target?.focus();
}
function designActions(){
 const m=activeDesign();
 return [
  ['Herramienta: Agregar capa',m.aPart+'. Probá «Borde escalonado» para cambiar la silueta y girá la vista. ¿Se sigue reconociendo '+m.piece+'?',m.add,'Girá la vista para comprobar la nueva silueta.'],
  ['Herramienta: Simetría X','Activá Simetría X, colocá un detalle y comprobá si aparecen '+m.pair+'.','Agregar '+m.detail,'Prendé Simetría X antes de colocar el detalle.'],
  ['Herramienta: Paleta de colores','Elegí Azul o Violeta. Tocá '+m.part+' o usá «'+m.paint+'». Después compará las sombras con «Cambiar dirección de luz».',m.paint,'Ahora cambiá la dirección de luz sin volver a pintar.'],
  ['Herramienta: Posición y rotación','Mové la copia un paso en X y girá el modelo para orientarlo. «Girar vista» solo mueve tu mirada.','Mover copia en X','La copia conserva la pintura y sus detalles. El original queda igual.'],
  ['Herramienta: Usar como obstáculo sólido','Probá cruzar. Activá «Obstáculo sólido» y probá de nuevo para comparar.','Probar paso','Compará una prueba con la pieza sólida y otra sin colisión.'],
  ['Herramienta: Probar y corregir','Probá el camino con la pieza en medio. Después movela al costado sin cambiarle la forma ni el color.','Probar recorrido','Corregí la posición y repetí el recorrido.']
 ];
}
const gamesPractice=[
 ['Reglas: condición','Monedas para ganar',[2,3,4],3,'Probá 2 y 3 monedas. Con la meta elegida, solo 3 debe alcanzar.'],
 ['Escena: mover una pieza','Lugar del portal',['Detrás del muro','Sobre el camino'],'Sobre el camino','Compará qué pasa con el portal detrás del muro y en el camino.'],
 ['Escena: color','Señal del portal',['Gris como el fondo','Azul con borde claro'],'Azul con borde claro','Buscá que se distinga del fondo y del obstáculo.'],
 ['Reglas: puntos','Puntos por moneda',[1,2,3],2,'La meta del ejemplo es 6. Probá cuánto suman 2 y 3 monedas.'],
 ['Escena: peligro','Lugar del peligro',['En el paso único','A un costado'],'A un costado','Dejá una ruta segura que llegue a la meta.'],
 ['Escena: segundo nivel','Diseño del camino',['Igual al nivel 1','Con una bifurcación'],'Con una bifurcación','Conservá la meta y agregá una decisión nueva.'],
 ['Prueba e instrucciones','Mensaje para el jugador',['¡Suerte!','Juntá 3 monedas y entrá al portal.'],'Juntá 3 monedas y entrá al portal.','Una persona que nunca jugó tiene que entender la meta.']
];
function storedPaintKey(track){return state.progressKey+':pintura'+(track==='casa'?'':':'+track);}
function storedShapeKey(track){return state.progressKey+':forma:'+track;}
function restoreExercises(studio){
 state.exercises.clear();state.verifiedPaints.clear();state.verifiedEdges.clear();state.designTrack='casa';
 const id=studio.sid?.();
 state.progressKey=id?'krueka-cursos-guia-v1:'+id:null;
 if(!state.progressKey)return;
 try{
  const selection=localStorage.getItem(state.progressKey+':modelo');
  if(supportsExtraDesigns()&&Object.hasOwn(designTracks,selection))state.designTrack=selection;
  const marks=JSON.parse(localStorage.getItem(state.progressKey)||'[]');
  if(!Array.isArray(marks))return;
  for(const track of Object.keys(designTracks)){
   const key=designKey(track);
   if(marks.includes(key+':2')){
    const paint=localStorage.getItem(storedPaintKey(track));
    if(allowedPaint(paint))state.verifiedPaints.set(track,paint);
   }
   const steps=marks.includes(key+':0')&&localStorage.getItem(storedShapeKey(track))==='escalones';
   if(steps)state.verifiedEdges.add(track);
   const paint=designPaint(track);
   const outcomes=[{action:true,steps},{action:true,toggle:true,pair:true},{paint,color:paint},{action:true,turned:true},{toggle:true},{toggle:true}];
   outcomes.forEach((outcome,i)=>{if(marks.includes(key+':'+i))Object.assign(scopedExercise(key,i),outcome,{done:true});});
  }
  gamesPractice.forEach((_,i)=>{if(marks.includes('juegos:'+i))Object.assign(scopedExercise('juegos',i),{choice:1,done:true});});
 }catch(_e){}
}
function persistExercises(){
 if(!state.progressKey)return;
 try{
  localStorage.setItem(state.progressKey,JSON.stringify([...state.exercises].filter(([,v])=>v.done).map(([key])=>key)));
  if(supportsExtraDesigns())localStorage.setItem(state.progressKey+':modelo',state.designTrack);
  for(const track of Object.keys(designTracks)){
   if(state.verifiedEdges.has(track))localStorage.setItem(storedShapeKey(track),'escalones');
   else localStorage.removeItem(storedShapeKey(track));
  }
  for(const [track,paint] of state.verifiedPaints)localStorage.setItem(storedPaintKey(track),paint);
 }catch(_e){}
}
function exercise(route,i){return scopedExercise(currentExerciseKey(route),i);}
function scopedExercise(key,i){
 key+=':'+i;
 if(!state.exercises.has(key))state.exercises.set(key,{done:false,status:'',angle:0,color:null,paint:null,flip:false,toggle:false,action:false,turned:false,pair:false,steps:false,trials:new Set(),choice:0});
 return state.exercises.get(key);
}
const allowedPaint=color=>['#2783de','#9b70d2'].includes(color);
const designPaint=(track=state.designTrack)=>state.verifiedPaints.get(track)||'#2783de';
function designCells(D,track){
 const pal=D.palette().map(p=>p.hex);
 return D.template(designTracks[track].template).bloques.map(b=>{
  const {x,y,z}=b;
  if(track==='casa')return {...b,part:z>=2?'upper':y===6&&z===1&&[2,5].includes(x)?'pair':null,under:pal[2]};
  if(track==='cofre')return {...b,part:z===1&&y===6&&[2,5].includes(x)?'pair':z>=2&&b.color===pal[2]?'upper':null,under:pal[2]};
  return {...b,part:z===1&&[4,5].includes(y)&&[1,6].includes(x)?'pair':z>=2&&b.color===pal[0]?'upper':null,under:null};
 });
}
function isCorner(b,track){
 const {x,y,z}=b;
 if(track==='casa')return z===3&&[2,5].includes(x)&&[2,5].includes(y);
 if(track==='cofre')return z===3&&[1,6].includes(x)&&[3,5].includes(y);
 return z===2&&y===3&&[2,5].includes(x);
}
function designModel(i,e){
 const D=window.StudioDisenoModelos,track=state.designTrack,m=activeDesign();
 const paint=i>2?designPaint():e.paint,stepped=i>0?state.verifiedEdges.has(track):e.steps;
 const moved=(i>3||(i===3&&e.action))&&!(i===5&&e.toggle);
 const turned=i>3||i===3&&e.turned;
 const bloques=[],paintTarget=[];
 for(const b of designCells(D,track)){
  if((i===0&&!e.action&&b.z>=2)||(stepped&&isCorner(b,track)))continue;
  const paired=i>1||i===1&&e.action&&(b.x<4||e.pair);
  if(b.part==='pair'&&!paired&&!b.under)continue;
  let {x,y,z,color}=b;
  if(b.part==='pair'&&!paired)color=b.under;
  if(b.part==='upper'&&paint)color=paint;
  // Let the robot face the entry path instead of showing its back.
  if(turned)[x,y]=track==='robot'?[y,7-x]:[7-y,x];
  if(moved)x++;
  bloques.push({x,y,z,color});
  if(i===2&&b.part==='upper')paintTarget.push(x+':'+y+':'+z);
 }
 return D.svg({titulo:m.name,bloques},e.angle,{paintRoof:i===2,paintTarget,flipLight:e.flip});
}
function retainedExample(items){
 return items.length?'<div class="ka-reuse"><strong>Usás lo anterior</strong><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'';
}
function designHistory(i){
 if(!i)return '';
 const m=activeDesign(),items=[m.partC+' que agregaste'+(state.verifiedEdges.has(state.designTrack)?' · borde escalonado':'')];
 if(i>1)items.push(m.pair.charAt(0).toUpperCase()+m.pair.slice(1)+' en espejo');
 if(i>2){
  const name=designPaint()==='#9b70d2'?'violeta':'azul';
  items.push(state.verifiedPaints.has(state.designTrack)?'La pintura de tu '+m.part.split(' ').slice(1).join(' ')+': '+name:m.partC+(state.designTrack==='casa'?' pintado de azul para retomar la práctica':' en azul para retomar la práctica'));
 }
 if(i>3)items.push('La copia colocada y orientada en el mundo');
 if(i>4)items.push('La colisión de la pieza');
 return retainedExample(items);
}
function designPath(i,e){
 if(i<4)return '';
 const name=activeDesign().name;
 const route=i===4?(e.toggle?name+' con colisión en el camino':name+' sin colisión'):(e.toggle?'Camino libre · '+name.toLowerCase()+' al costado':name+' con colisión en el único camino');
 return '<ol class="ka-board" aria-label="Camino de prueba">'+['Inicio',route,'Meta'].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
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
const designSources='<details class="ka-notice ka-design-reference"><summary>Referencias para el profe</summary><p>Prácticas originales de Krueka: tomamos ideas de <a href="https://capacitateparaelempleo.org/cursos/view/100071" target="_blank" rel="noopener noreferrer">Creación de modelos 3D para entornos virtuales</a> y <a href="https://capacitateparaelempleo.org/cursos/view/100840" target="_blank" rel="noopener noreferrer">Gráficos, animaciones e iluminación para entornos virtuales</a> (Capacítate para el empleo). En el taller se trabaja con bloques: copiar capas suma altura, pero no es editar vértices, texturas ni animaciones. No hace falta abrir los cursos externos para seguir la ruta de Krueka.</p></details>';
function designTrackPicker(){
 if(!supportsExtraDesigns())return '<p class="ka-notice">Ejemplo: Casa. Si no ves Cofre y Robot, actualizá la página para cargar las plantillas nuevas. Tu avance se conserva.</p>';
 return '<section class="ka-notice ka-design-picker"><strong>Elegí qué querés diseñar</strong><div class="ka-actions" role="group" aria-label="Modelos del curso">'+Object.entries(designTracks).map(([id,m])=>{
  const done=Array.from({length:6},(_,i)=>scopedExercise(designKey(id),i)).filter(e=>e.done).length;
  return '<button class="ka-btn" type="button" data-ka-design-track="'+id+'" aria-pressed="'+(id===state.designTrack)+'"><span><b>'+m.name+'</b> · '+m.type+'<small>'+m.description+' · '+done+'/6</small></span></button>';
 }).join('')+'</div><p class="ka-mini">Hacés las mismas lecciones con una figura distinta. Podés cambiar de modelo sin perder tu avance en el anterior.</p></section>';
}
const modelProgramURL='data/krueka-modelado-programa.json?v=3';
const modelVideosURL='data/krueka-modelado-videos.json?v=1';
const modelLabLabels={
 'club-krueka-lab-modelado.html':'Abrir laboratorio de malla',
 'club-krueka-lab-vinculos-3d.html':'Abrir laboratorio de vínculos',
 'club-krueka-lab-terreno-3d.html':'Abrir laboratorio de terreno'
};
const modelProgramSource='https:'+'//capacitateparaelempleo.org/cursos/view/100071';
const modelMode={
 krueka:['En Krueka','Usá el taller del Club. No necesitás instalar otro programa.'],
 conceptual:['Observación y práctica','Comprobá la idea con el ejercicio propuesto. No es una función nueva del taller.']
};
let modelProgramPromise=null;
function validateModelProgram(data){
 const short=(v,max=500)=>typeof v==='string'&&v.trim()&&v.length<=max;
 const slug=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,49}$/.test(v);
 const stringList=(a,max)=>Array.isArray(a)&&a.length>=1&&a.length<=max&&a.every(x=>short(x));
 if(!data||!slug(data.id)||!short(data.title,120)||data.source?.url!==modelProgramSource||!short(data.source.title,160)||
 !Array.isArray(data.levels)||data.levels.length!==4)throw Error('Formato de programa incorrecto');
 const ids=new Set(),levels=new Set();
 for(const level of data.levels){
  if(!level||!slug(level.id)||levels.has(level.id)||!short(level.title,100)||!Array.isArray(level.lessons)||!level.lessons.length||level.lessons.length>18)throw Error('Nivel incorrecto');
  levels.add(level.id);
  for(const l of level.lessons){
   if(!l||!slug(l.id)||ids.has(l.id)||!short(l.title,120)||!short(l.summary,1000)||!short(l.check,600)||
    !Object.hasOwn(modelMode,l.mode)||(l.lab!==undefined&&!Object.hasOwn(modelLabLabels,l.lab))||!Number.isInteger(l.minutes)||l.minutes<5||l.minutes>90||
    !stringList(l.topics,18)||!stringList(l.tools,10)||!Array.isArray(l.steps)||!l.steps.length||l.steps.length>10||
    !l.steps.every(s=>s&&short(s.text,800)&&Number.isInteger(s.minutes)&&s.minutes>0)||
    l.steps.reduce((sum,s)=>sum+s.minutes,0)!==l.minutes)throw Error('Clase incorrecta');
   ids.add(l.id);
  }
 }
 return data;
}
function loadModelProgram(){
 if(!modelProgramPromise)modelProgramPromise=fetch(modelProgramURL,{credentials:'omit',referrerPolicy:'no-referrer'})
  .then(res=>{if(!res.ok)throw Error('Programa no disponible');return res.json();})
  .then(validateModelProgram).catch(error=>{modelProgramPromise=null;throw error;});
 return modelProgramPromise;
}
let modelVideosPromise=null;
function validateModelVideos(data){
 const line=(v,max)=>typeof v==='string'&&v.trim()&&v.length<=max;
 if(!data||data.source?.url!==modelProgramSource||!line(data.source.title,160)||!line(data.scope,900)||
  !Array.isArray(data.levels)||data.levels.length!==4)throw Error('Guía de videos incorrecta');
 const ids=new Set();
 for(const level of data.levels){
  if(!level||!line(level.title,110)||!Array.isArray(level.notes)||!level.notes.length||level.notes.length>30)throw Error('Nivel de videos incorrecto');
  for(const n of level.notes){
   if(!n||typeof n.id!=='string'||!/^[a-z0-9-]{1,50}$/.test(n.id)||ids.has(n.id)||!line(n.title,160)||!line(n.reminder,1000))throw Error('Nota de video incorrecta');
   ids.add(n.id);
  }
 }
 return data;
}
function loadModelVideos(){
 if(!modelVideosPromise)modelVideosPromise=fetch(modelVideosURL,{credentials:'omit',referrerPolicy:'no-referrer'})
  .then(res=>{if(!res.ok)throw Error('Guía no disponible');return res.json();})
  .then(validateModelVideos).catch(error=>{modelVideosPromise=null;throw error;});
 return modelVideosPromise;
}
function attachModelVideos(view){
 const guide=view.querySelector('#ka-model-videos'),body=guide.querySelector('[data-ka-video-body]');
 let loading=false,loaded=false;
 const run=()=>{
  if(!guide.open||loading||loaded)return;loading=true;
  body.textContent='Cargando fichas breves…';
  loadModelVideos().then(data=>{
   if(!guide.isConnected||!view.contains(guide))return;loaded=true;
   body.innerHTML='<p>'+esc(data.scope)+'</p>'+data.levels.map(level=>'<details class="ka-level" data-ka-video-level><summary>'+esc(level.title)+' · '+level.notes.length+' fichas</summary><ul>'+level.notes.map(n=>'<li data-ka-video-note><b>'+esc(n.title)+'</b><p>'+esc(n.reminder)+'</p></li>').join('')+'</ul></details>').join('');
  }).catch(()=>{
   if(!guide.isConnected||!view.contains(guide))return;
   body.textContent='No se pudieron cargar las fichas. El programa y tu avance siguen disponibles.';
   const retry=document.createElement('button');retry.type='button';retry.className='ka-btn';retry.textContent='Reintentar fichas';retry.onclick=run;body.append(retry);
  }).finally(()=>{loading=false;});
 };
 guide.addEventListener('toggle',run);
}

function modelMarked(){
 if(!state.progressKey)return new Set();
 try{
  const raw=JSON.parse(localStorage.getItem(state.progressKey+':modelado-avanzado-v1')||'[]');
  return new Set(Array.isArray(raw)?raw.filter(id=>typeof id==='string'&&/^[a-z0-9-]{1,50}$/.test(id)).slice(0,80):[]);
 }catch(_e){return new Set();}
}
function rememberModel(marked,id,finished){
 if(finished)marked.add(id);else marked.delete(id);
 try{
  if(!state.progressKey) return false;
  localStorage.setItem(state.progressKey+':modelado-avanzado-v1',JSON.stringify([...marked]));return true;
 }catch(_e){return false;}
}
function modelProgramCard(){
 return '<aside class="ka-notice" id="ka-model-program-card"><b>Seguí con Modelado 3D: programa completo</b><p>Del primer proyecto a la edición de mallas, las restricciones y el terreno. Es una ruta aparte en el navegador; tus seis prácticas siguen donde las dejaste.</p><button class="ka-btn" id="ka-model-program" type="button">Abrir programa completo de Modelado 3D →</button></aside>';
}
function drawModelProgram(studio,data,selected,notice=''){
 const lessons=data.levels.flatMap((level,i)=>level.lessons.map((l,j)=>({l,i,j})));
 const marked=modelMarked(),total=lessons.filter(({l})=>marked.has(l.id)).length;
 const chosen=lessons.find(({l})=>l.id===selected)||lessons.find(({l})=>!marked.has(l.id))||lessons[0];
 const {l,i,j}=chosen,ordinal=lessons.indexOf(chosen),mode=modelMode[l.mode],isDone=marked.has(l.id);
 state.modelProgramLesson=l.id;
 const outline=data.levels.map((level,k)=>{
  const n=level.lessons.filter(item=>marked.has(item.id)).length;
  return '<details class="ka-level" data-ka-model-level="'+(k+1)+'"'+(k===i?' open':'')+'><summary><span><b>'+esc(/^nivel\s+\d/i.test(level.title)?level.title:'Nivel '+(k+1)+' · '+level.title)+'</b><small>'+n+' de '+level.lessons.length+' hechas</small></span></summary><div class="ka-level-body">'+
   level.lessons.map((item,q)=>'<button class="ka-btn" type="button" data-ka-model-lesson="'+esc(item.id)+'"'+(item.id===l.id?' aria-current="step"':'')+'><span>'+((q+1)+'. '+esc(item.title))+'</span><small>'+(marked.has(item.id)?'✓ Hecha':esc(modelMode[item.mode][0]))+'</small></button>').join('')+'</div></details>';
 }).join('');
 const begin='<div class="ka-route-shell"><button type="button" class="ka-btn" id="ka-model-back">← Volver a Diseño 3D</button>';
 state.view.innerHTML=begin+'<header class="ka-route-hero"><span class="ka-eyebrow">CONTINUACIÓN DE DISEÑO 3D · 4 NIVELES</span><h2>'+esc(data.title)+'</h2>'+
  '<p>Clases originales de Krueka basadas en los temas del programa de Capacítate. No hay que instalar programas ni iniciar sesión en esa plataforma.</p><b id="ka-model-progress">'+total+' de '+lessons.length+' prácticas hechas</b><div class="ka-track" role="progressbar" aria-label="Avance del programa completo" aria-valuemin="0" aria-valuemax="'+lessons.length+'" aria-valuenow="'+total+'"><i style="width:'+Math.round(100*total/lessons.length)+'%"></i></div><p class="ka-mini">Tu avance es por cuenta en este navegador. No es una certificación ni una calificación.</p></header>'+
  '<section class="ka-panel" aria-labelledby="ka-model-title"><span class="ka-eyebrow">NIVEL '+(i+1)+' · CLASE '+(j+1)+' DE '+data.levels[i].lessons.length+' · '+l.minutes+' MIN</span><h3 tabindex="-1" id="ka-model-title">'+esc(l.title)+'</h3>'+
  '<p class="ka-notice"><b>'+esc(mode[0])+':</b> '+esc(l.lab?'Usá el laboratorio de esta clase y seguí los pasos. No hace falta instalar nada.':mode[1])+'</p><h4>Idea principal</h4><p>'+esc(l.summary)+'</p><h4>Temas</h4><ul>'+l.topics.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+
  '<h4>Herramientas</h4><p>'+l.tools.map(esc).join(' · ')+'</p><h4>Práctica paso a paso</h4><ol class="ka-steps">'+l.steps.map(s=>'<li><b>'+s.minutes+' min</b>'+esc(s.text)+'</li>').join('')+'</ol>'+
  '<h4>¿Cómo sabés que salió bien?</h4><p>'+esc(l.check)+'</p><label class="ka-verify"><input type="checkbox" id="ka-model-proof"'+(isDone?' checked disabled':'')+'> Ya hice la práctica y comprobé el resultado.</label>'+
  '<div class="ka-actions"><button type="button" class="ka-btn primary" id="ka-model-mark"'+(isDone?'':' disabled')+'>'+(isDone?'Quitar marca':'Marcar práctica como hecha')+'</button>'+
  (l.mode==='krueka'&&!l.lab?'<button type="button" class="ka-btn" id="ka-model-workshop">Abrir taller de Diseño 3D</button>':'')+
  (l.lab?'<a class="ka-btn" data-ka-model-lab href="'+esc(l.lab)+'" target="_blank" rel="noopener noreferrer">'+esc(modelLabLabels[l.lab])+'</a>':'')+
  (ordinal>0?'<button type="button" class="ka-btn" id="ka-model-prev">← Clase anterior</button>':'')+
  (ordinal<lessons.length-1?'<button type="button" class="ka-btn" id="ka-model-next">Siguiente clase →</button>':'')+
  '</div><p role="status" aria-live="polite" id="ka-status">'+esc(notice|| (isDone?'✓ Ya marcaste esta práctica.':''))+'</p></section>'+
  '<nav class="ka-levels" aria-label="Niveles del programa completo">'+outline+'</nav>'+
  '<details class="ka-notice ka-design-reference" id="ka-model-videos"><summary>Fichas breves de los videos</summary><div data-ka-video-body aria-live="polite"></div></details>'+
  '<p class="ka-notice ka-design-reference">Fuente docente: <a href="'+esc(data.source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(data.source.title)+'</a>. Para ver los videos originales, abrí su temario oficial.</p></div>';
 const view=state.view,proof=view.querySelector('#ka-model-proof'),mark=view.querySelector('#ka-model-mark');
 attachModelVideos(view);
 view.querySelector('#ka-model-back').onclick=()=>leaveModelProgram(studio);
 const go=id=>{drawModelProgram(studio,data,id);view.scrollTop=0;view.querySelector('#ka-model-title')?.focus({preventScroll:true});};
 proof.onchange=()=>{mark.disabled=!proof.checked;};
 mark.onclick=()=>{
  if(!isDone&&!proof.checked)return;
  if(!rememberModel(marked,l.id,!isDone)){status(studio,'No se pudo guardar la marca en este navegador. Tu práctica no se modificó.');return;}
  drawModelProgram(studio,data,l.id,isDone?'Quitaste la marca de esta práctica.':'✓ Práctica marcada. Podés seguir cuando quieras.');
  view.querySelector(isDone?'#ka-model-proof':'#ka-model-mark')?.focus({preventScroll:true});
 };
 const workshop=view.querySelector('#ka-model-workshop');if(workshop)workshop.onclick=()=>practice(studio,'diseno');
 const previous=view.querySelector('#ka-model-prev');if(previous)previous.onclick=()=>go(lessons[ordinal-1].l.id);
 const next=view.querySelector('#ka-model-next');if(next)next.onclick=()=>go(lessons[ordinal+1].l.id);
 view.querySelectorAll('[data-ka-model-lesson]').forEach(b=>b.onclick=()=>go(b.dataset.kaModelLesson));
}
function leaveModelProgram(studio){
 state.modelProgramLive=false;state.modelProgramRun++;render(studio);focusCourse();
 state.view?.querySelector('#ka-model-program')?.focus({preventScroll:true});
}
function renderModelProgram(studio){
 const view=state.view,run=++state.modelProgramRun;
 view.innerHTML='<div class="ka-route-shell"><button type="button" class="ka-btn" id="ka-model-back">← Volver a Diseño 3D</button><h2>Programa completo de Modelado 3D</h2><p id="ka-status" role="status">Cargando las clases…</p></div>';
 view.querySelector('#ka-model-back').onclick=()=>leaveModelProgram(studio);
 loadModelProgram().then(data=>{
  if(state.view!==view||!view.isConnected||!state.modelProgramLive||state.modelProgramRun!==run)return;
  drawModelProgram(studio,data,state.modelProgramLesson);focusCourse();
 }).catch(()=>{
  if(state.view!==view||!view.isConnected||!state.modelProgramLive||state.modelProgramRun!==run)return;
  status(studio,'No se pudo abrir el programa completo. Tus seis prácticas y tu avance siguen intactos.');
  const retry=document.createElement('button');retry.type='button';retry.className='ka-btn';retry.textContent='Volver a intentar';retry.onclick=()=>renderModelProgram(studio);
  view.querySelector('#ka-status').after(retry);retry.focus({preventScroll:true});
 });
}

const worldPracticeForms={cell:'Bloque',bar:'Barra',square:'Cuadrado 3×3',disk:'Disco'};
const worldPracticeFinishes={matte:['Mate','#4598cf','#3479aa','#255d8d'],wood:['Madera','#bc8b5a','#96623b','#75492d'],stone:['Piedra','#a0abae','#78878a','#54646a'],metal:['Metal','#bbd9f0','#719bb6','#4b6c82']};
function worldPracticeCells(form){
 if(form==='cell')return [[0,0]];
 if(form==='bar')return [[-1,0],[0,0],[1,0]];
 const r=form==='square'?1:2,out=[];
 for(let z=-r;z<=r;z++)for(let x=-r;x<=r;x++)if(form==='square'||x*x+z*z<=5)out.push([x,z]);
 return out.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
}
function worldPracticeSVG(piece){
 const colors=worldPracticeFinishes[piece.finish].slice(1);
 const corner=(x,y,z)=>[120+(x-z)*17,51+(x+z)*9-y*12];
 const polygon=(points,color)=>'<polygon points="'+points.map(p=>corner(...p).join(',')).join(' ')+'" fill="'+color+'" stroke="#122c43" stroke-width=".9" stroke-linejoin="round"/>';
 const cubes=worldPracticeCells(piece.form).map(([x,z])=>polygon([[x,0,z+1],[x,1,z+1],[x+1,1,z+1],[x+1,0,z+1]],colors[1])+polygon([[x+1,0,z],[x+1,0,z+1],[x+1,1,z+1],[x+1,1,z]],colors[2])+polygon([[x,1,z],[x+1,1,z],[x+1,1,z+1],[x,1,z+1]],colors[0])).join('');
 return '<svg viewBox="0 0 240 100" aria-hidden="true" focusable="false"><rect width="240" height="100" rx="12" fill="#0c2032"/><path d="M45 63 120 28 195 63 120 95Z" fill="#122e43" stroke="#2d526d"/>'+cubes+'</svg>';
}
function openCourseWorld(studio,feedback){
 if(!studio.cloudReady||studio.busy){feedback.textContent='Esperá a que tu proyecto termine de guardar.';return;}
 if(window.StudioKits?.read(studio.files)?.kind==='explore3d'){studio.showTab('create');return;}
 const choose=window.StudioCreative?.showOptions;
 const dialog=studio.dialog('Abrir Mundo 3D','<p>Si ya tenés un mundo, abrilo desde <strong>Mis proyectos</strong>. Si querés empezar otro, elegí una opción de Mundo 3D. No se crea ni se reemplaza nada hasta que elijas.</p><div class="ka-actions"><button class="ks-btn" type="button" data-ka-my-world>Mis proyectos</button><button class="ks-btn" type="button" data-ka-choose-world>Opciones de Mundo 3D</button></div>');
 dialog.querySelector('[data-ka-my-world]').onclick=()=>studio.showProjects('Elegí el Mundo 3D en el que querés practicar.');
 dialog.querySelector('[data-ka-choose-world]').onclick=()=>{
  if(!choose){studio.showKits();return;}
  choose(studio,'juegos');document.getElementById('kc-game-new-world')?.focus();
 };
}
function worldPracticeCard(){
 return '<details class="ka-notice ka-world-practice" id="ka-world-practice"><summary><b>Ensayo rápido: editá una pieza de Mundo 3D</b></summary><p>Practicá en estas piezas de muestra. Hay hasta tres piezas y el aspecto es de muestra. Lo que hagas acá no toca tu proyecto ni cambia tus notas.</p><ol><li>Elegí una forma y pulsá <b>Crear con cubos</b>.</li><li>Seleccioná la pieza nueva y cambiale el material.</li><li>Quitala con <b>Quitar (Supr)</b> o la tecla <b>Supr</b> con la pieza enfocada. Después usá <b>Deshacer</b>.</li></ol><div data-ka-world-controls></div><p data-ka-world-feedback role="status" aria-live="polite"></p><div class="ka-actions"><button type="button" class="ka-btn primary" data-ka-world-enter>Ir a mi Mundo 3D →</button></div><p>En tu mundo real, abrí <b>Crear con cubos</b>, elegí Forma y tocá una casilla del plano. Para quitar la pieza puesta en el escenario, seleccionala en la vista y usá Quitar (Supr).</p></details>';
}
function attachWorldPractice(studio){
 const root=state.view.querySelector('#ka-world-practice');if(!root)return;
 const panel=root.querySelector('[data-ka-world-controls]'),feedback=root.querySelector('[data-ka-world-feedback]');
 let sample=[{id:0,form:'cell',finish:'matte'}],active=null,history=[],serial=0,shape='cell',finished=false;
 const addSelect=(table,selected)=>Object.entries(table).map(([id,value])=>'<option value="'+id+'"'+(id===selected?' selected':'')+'>'+esc(Array.isArray(value)?value[0]:value)+'</option>').join('');
 const change=()=>{history.push({sample,active});if(history.length>14)history.shift();};
 const paint=focus=>{
  const piece=sample.find(p=>p.id===active);
  panel.innerHTML='<div class="ka-actions"><label>Forma <select data-ka-world-form>'+addSelect(worldPracticeForms,shape)+'</select></label><button type="button" class="ka-btn" data-ka-world-add '+(sample.length>=3?'disabled':'')+'>Crear con cubos</button></div><div role="group" aria-label="Piezas del escenario de ensayo" class="ka-world-pieces">'+
   sample.map(p=>'<button type="button" class="ka-btn" aria-pressed="'+(p.id===active)+'" aria-keyshortcuts="Delete" data-ka-world-piece="'+p.id+'">'+worldPracticeSVG(p)+'<span>'+esc(worldPracticeForms[p.form])+' · '+esc(worldPracticeFinishes[p.finish][0])+'</span></button>').join('')+(sample.length?'':'<p>No quedan piezas. Probá Deshacer.</p>')+'</div>'+
   '<div class="ka-actions"><label>Material de la pieza <select data-ka-world-finish '+(!piece?'disabled':'')+'>'+addSelect(worldPracticeFinishes,piece?.finish)+'</select></label><button type="button" class="ka-btn" data-ka-world-remove '+(!piece?'disabled':'')+'>Quitar (Supr)</button><button type="button" class="ka-btn" data-ka-world-undo '+(!history.length?'disabled':'')+'>Deshacer</button></div>';
  panel.querySelector('[data-ka-world-form]').onchange=e=>{shape=e.target.value;};
  panel.querySelector('[data-ka-world-add]').onclick=()=>{
   if(sample.length>=3)return;change();active=++serial;
   sample=[...sample,{id:active,form:shape,finish:'matte'}];feedback.textContent='Pieza puesta. Está seleccionada: ahora cambiale el material.';paint('[data-ka-world-piece="'+active+'"]');
  };
  const remove=()=>{
   if(!piece)return;change();sample=sample.filter(p=>p.id!==active);active=null;
   feedback.textContent='Quitaste la pieza seleccionada. Probá Deshacer para recuperarla.';paint('[data-ka-world-undo]');
  };
  panel.querySelector('[data-ka-world-remove]').onclick=remove;
  panel.querySelector('[data-ka-world-finish]').onchange=e=>{
   if(!piece)return;const material=e.target.value;change();
   sample=sample.map(p=>p.id===active?{...p,finish:material}:p);
   feedback.textContent='Cambiaste el material de la pieza seleccionada.';paint('[data-ka-world-finish]');
  };
  panel.querySelector('[data-ka-world-undo]').onclick=()=>{
   const previous=history.pop();if(!previous)return;
   const restored=previous.sample.find(p=>p.id===previous.active),recovered=restored&&!sample.some(p=>p.id===restored.id);
   sample=previous.sample;active=previous.active;
   if(recovered&&restored.id>0&&restored.finish!=='matte')finished=true;
   feedback.textContent=finished?'✓ Ensayo listo: creaste una pieza, cambiaste su material y la recuperaste después de quitarla.':'Volviste un paso atrás.';paint(active===null?'[data-ka-world-add]':'[data-ka-world-piece="'+active+'"]');
  };
  panel.querySelectorAll('[data-ka-world-piece]').forEach(b=>{
   const id=Number(b.dataset.kaWorldPiece);
   b.onclick=()=>{active=id;feedback.textContent='Pieza seleccionada.';paint('[data-ka-world-piece="'+id+'"]');};
   b.onkeydown=e=>{
    if(e.key!=='Delete'||active!==id||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();e.stopPropagation();remove();
   };
  });
  if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
 };
 root.addEventListener('toggle',()=>{if(root.open&&!panel.firstElementChild)paint();});
 root.querySelector('[data-ka-world-enter]').onclick=()=>openCourseWorld(studio,feedback);
}

function routePlan(studio,route){
 const index=firstOpen(route),g=levelFor(route,index),n=tally(route);
 const complete=n===route.lessons.length,start=n===0?'Empezar Nivel 1':complete?'Ir al desafío final':'Continuar mi curso';
 state.view.innerHTML='<div class="ka-route-shell"><button class="ka-btn" id="ka-route-back" type="button">← Todos los cursos</button>'+
 '<div class="ka-route-hero"><span class="ka-eyebrow">CURSO · 4 NIVELES</span><h2>'+esc(route.title)+'</h2><p>'+esc(route.description)+'</p>'+
 (route.id==='diseno'?designTrackPicker():'')+'<div class="ka-track" role="progressbar" aria-label="Avance del curso" aria-valuemin="0" aria-valuemax="'+route.lessons.length+'" aria-valuenow="'+n+'"><i style="width:'+Math.round(100*n/route.lessons.length)+'%"></i></div>'+
 '<p><b>'+n+' de '+route.lessons.length+' lecciones completadas</b></p><button class="ka-btn primary" id="ka-start-route" type="button">'+start+' →</button>'+
 '<p class="ka-mini">'+(complete?'Ya podés aplicar lo aprendido en el taller.':'Nivel '+g.number+', lección '+(index-g.start+1)+': '+esc(route.lessons[index].title))+'</p></div>'+
 (route.id==='diseno'?worldPracticeCard()+modelProgramCard():'')+'<h3>Plan del curso</h3>'+levelOutline(route,index)+'<p class="ka-mini">Cada práctica parte de la anterior. Completala para habilitar la que sigue. Tu avance se guarda en este navegador.</p>'+(route.id==='diseno'?designSources:'')+'</div>';
 state.view.querySelector('#ka-route-back').onclick=()=>{state.route=null;render(studio);focusCourse();};
 attachWorldPractice(studio);
 const program=state.view.querySelector('#ka-model-program');if(program)program.onclick=()=>{state.modelProgramLive=true;render(studio);focusCourse();};
 state.view.querySelector('#ka-start-route').onclick=()=>openLesson(studio,route,index);
 state.view.querySelectorAll('[data-ka-design-track]').forEach(b=>b.onclick=()=>{
  if(state.designTrack===b.dataset.kaDesignTrack)return;
  state.designTrack=b.dataset.kaDesignTrack;persistExercises();
  render(studio);
  state.view.querySelector('[data-ka-design-track="'+state.designTrack+'"]')?.focus({preventScroll:true});
 });
 bindOutline(studio,route);
}
function renderExercise(studio,route,i){
 const pg=state.view.querySelector('#ka-exercise'),e=exercise(route.id,i);
 const design=route.id==='diseno';
 const meta=activeDesign(),[label,prompt,action,hint]=design?designActions()[i]:gamesPractice[i];
 const flags=e.done?'✓ Práctica comprobada.':'';
 const storeStatus=(done,msg,focus)=>{
  if(done){
   const newPaint=design&&i===2&&allowedPaint(e.paint)&&e.paint!==state.verifiedPaints.get(state.designTrack);
   if(newPaint)state.verifiedPaints.set(state.designTrack,e.paint);
   const newShape=design&&i===0&&e.steps!==state.verifiedEdges.has(state.designTrack);
   if(newShape){if(e.steps)state.verifiedEdges.add(state.designTrack);else state.verifiedEdges.delete(state.designTrack);}
   if(!e.done||newPaint||newShape){e.done=true;persistExercises();}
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
  (i===2?'<fieldset class="ka-palette"><legend>Paleta de colores · '+meta.part+'</legend>'+window.StudioDisenoModelos.palette().filter(p=>['Azul','Violeta'].includes(p.name)).map(p=>'<button type="button" class="ka-btn" aria-pressed="'+(p.hex===e.color)+'" data-ka-color="'+p.hex+'"><span aria-hidden="true" style="background:'+p.hex+'"></span>'+p.name+'</button>').join('')+'</fieldset>':'')+
  (i===1||i>=4?'<button type="button" id="ka-ex-toggle" class="ka-btn" aria-pressed="'+e.toggle+'">'+['','Simetría X','','','Obstáculo sólido','Mover al costado'][i]+'</button>':'')+
  '<button type="button" id="ka-ex-test" class="ka-btn primary">'+action+'</button><button type="button" id="ka-ex-turn" class="ka-btn">Girar vista</button>'+
  (i===0?'<button type="button" id="ka-ex-edge" class="ka-btn" aria-pressed="'+e.steps+'">Borde escalonado</button>':'')+
  (i===2?'<button type="button" id="ka-ex-light" class="ka-btn">Cambiar dirección de luz</button>':'')+
  (i===3?'<button type="button" id="ka-ex-object-turn" class="ka-btn" aria-pressed="'+e.turned+'">Girar la copia</button>':'')+'</div>';
 }else{
  const options=action,g=gameExample(i,e);
  body=gameHistory(i)+'<ol class="ka-board" aria-label="Recorrido de ejemplo">'+g.path.map((x,j)=>'<li'+(j===g.path.length-1&&i>=2?' data-ka-sign="'+Number(g.visible)+'"':'')+'>'+esc(x)+'</li>').join('')+'</ol>'+
  '<div class="ka-actions"><label for="ka-ex-choice">'+esc(prompt)+'</label><select id="ka-ex-choice">'+options.map((x,n)=>'<option value="'+n+'"'+(n===e.choice?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'+
  (i===0||i===3?'<button id="ka-ex-two" type="button" class="ka-btn">Probar 2 monedas</button><button id="ka-ex-three" type="button" class="ka-btn primary">Probar 3 monedas</button>':'<button id="ka-ex-test" type="button" class="ka-btn primary">Probar este cambio</button>')+'</div>';
 }
 pg.innerHTML='<h4>'+esc(label)+'</h4><p>'+esc(design?prompt:gamesPractice[i][4])+'</p>'+body+
 '<p role="status" id="ka-ex-result">'+esc([e.status,flags].filter(Boolean).join(' '))+'</p><button id="ka-ex-reset" type="button" class="ka-btn">Restablecer esta práctica</button> <small>Se conserva lo aprendido en las clases anteriores. Este ejemplo no edita tu proyecto.</small>';
 const on=(sel,event,fn)=>{const control=pg.querySelector(sel);if(control)control.addEventListener(event,fn);};
 on('#ka-ex-reset','click',()=>{const done=e.done;state.exercises.delete(currentExerciseKey(route.id)+':'+i);exercise(route.id,i).done=done;renderExercise(studio,route,i);state.view.querySelector('#ka-ex-reset').focus();});
 if(design){
  pg.querySelectorAll('[data-ka-color]').forEach(b=>b.onclick=()=>{e.color=b.dataset.kaColor;storeStatus(false,'Pintura elegida. Falta pintar '+meta.part+'.','[data-ka-color="'+e.color+'"]');});
  on('#ka-ex-toggle','click',()=>{e.toggle=!e.toggle;storeStatus(false,e.toggle?'Opción activada. Probá y observá.':'Opción desactivada.','#ka-ex-toggle');});
  on('#ka-ex-edge','click',()=>{e.steps=!e.steps;storeStatus(false,e.action?'Cambió el borde. Girá la vista para comprobarlo.':'Primero completá la figura para ver el borde.','#ka-ex-edge');});
  on('#ka-ex-turn','click',()=>{e.angle=(e.angle+1)%4;storeStatus(i===0&&e.action,i===0&&e.action?'Se reconoce '+meta.piece+' al mirar desde otro ángulo.':'Giraste la vista, no el modelo.','#ka-ex-turn');});
  on('#ka-ex-light','click',()=>{e.flip=!e.flip;const color=window.StudioDisenoModelos.palette().find(p=>p.hex===e.paint)?.name;storeStatus(Boolean(color),color?'Cambió la sombra. La pintura sigue siendo '+color.toLowerCase()+'.':'Cambió la sombra, no la pintura original.','#ka-ex-light');});
  on('#ka-ex-object-turn','click',()=>{e.turned=!e.turned;storeStatus(e.action&&e.turned,e.turned?'Cambió la orientación de la copia, no la cámara. '+(e.action?hint:'Ahora mové la copia en X.'):'La copia vuelve a mirar como antes.','#ka-ex-object-turn');});
  const tryIt=()=>{
   if(i===0){e.action=true;storeStatus(false,hint,'#ka-ex-turn');}
   if(i===1){e.action=true;e.pair=e.toggle;storeStatus(e.toggle,e.toggle?'Ahora ves '+meta.pair+' en espejo.':hint,'#ka-ex-test');}
   if(i===2){if(!e.color){storeStatus(false,'Primero elegí una pintura en la Paleta.','[data-ka-color]');return;}e.paint=e.color;storeStatus(false,'Cambiaste la pintura en '+meta.part+'. '+hint,'#ka-ex-light');}
   if(i===3){e.action=true;storeStatus(e.turned,e.turned?hint:'La copia se movió. Ahora girala para cambiar hacia dónde mira.','#ka-ex-test');}
   if(i===4||i===5){e.trials.add(e.toggle);const ok=e.trials.has(true)&&e.trials.has(false);const result=i===4?(e.toggle?'El personaje choca.':'El personaje atraviesa.'):(e.toggle?'El jugador llega a la meta.':'La pieza sólida bloquea el camino.');storeStatus(ok,result+(ok?' Verificaste los dos casos.':' '+hint),'#ka-ex-test');}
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
const designTransfer='<details class="ka-notice ka-design-reference" id="ka-design-transfer"><summary>Desafío de transferencia · inventá otra pieza</summary><ol><li>Elegí algo distinto del ejemplo: una lámpara, un vehículo o un animal. Abrí «Desde cero» y usá dos formas, como Barra y Cuadrado o Disco.</li><li>Sumá un detalle con Simetría X o «Copiar capa arriba». Pintá una parte y explicá qué cambiaría si movieras la luz en vez de repintar. Girá la vista.</li><li>Probá una copia en Mundo 3D. Girala en el lugar, conservá libre el camino y pedile a alguien que pruebe si se reconoce tu pieza.</li></ol><p>Es opcional y no cambia tu avance.</p></details>';
function introLesson(studio,route){
 const i=isOpen(route,state.routeIndex)?state.routeIndex:firstOpen(route),l=route.lessons[i];state.routeIndex=i;
 const last=i===route.lessons.length-1;
 const count=route.lessons.filter((_,j)=>exercise(route.id,j).done).length;
 const cta=route.id==='diseno'?'Ir a Diseño 3D para crear mi pieza':'Ir a Videojuegos para crear mi juego';
 const g=levelFor(route,i),meta=activeDesign();
 state.view.innerHTML='<div class="ka-route-shell"><button class="ka-btn" type="button" id="ka-plan-back">← Plan del curso</button><div class="ka-top ka-lesson-top"><div><p class="ka-eyebrow">'+esc(route.title)+(route.id==='diseno'?' · '+esc(meta.name):'')+' · NIVEL '+g.number+' · LECCIÓN '+(i-g.start+1)+' DE '+(g.end-g.start)+'</p><h2 tabindex="-1">'+esc(l.title)+'</h2><p id="ka-route-progress">'+count+' de '+route.lessons.length+' lecciones completadas en este navegador.</p></div></div>'+
 '<details class="ka-lesson-plan"><summary>Ver niveles y lecciones</summary>'+levelOutline(route,i)+'</details>'+
 '<section class="ka-panel"><h3>1. Entendé la idea</h3><p>'+esc(l.theory)+'</p><h3>2. Mirá un ejemplo</h3><p>'+esc(l.example)+'</p><h3>3. Probalo en este ejemplo</h3>'+
 '<div id="ka-exercise"></div>'+
 (last?'<div class="ka-notice"><b>Desafío en el taller</b><p>'+(route.id==='diseno'?'Abrí tu diseño desde Mis proyectos o elegí un molde. Podés seguir con '+esc(meta.piece)+' o probar otro objeto o personaje. En Capa elegí 4. En Color de los bloques elegí una pintura. Usá Girar vista. Llevá una copia al juego, orientala y comprobá si queda un paso libre.':'Abrí el juego que ya empezaste o creá un Videojuego visual 2D. Dejá un camino libre y un portal visible. En Reglas usá 2 puntos por moneda y 6 para ganar. Pedile a alguien que lo pruebe sin tu ayuda antes de guardar.')+'</p><button type="button" class="ka-btn primary" id="ka-do-practice" '+(count<route.lessons.length?'disabled':'')+'>'+cta+' →</button>'+(route.id==='diseno'&&window.StudioDisenoModelos?.isDesign(studio)?' <button type="button" class="ka-btn" id="ka-other-model">Elegir otro molde</button>':'')+'<p>Completá las prácticas de esta ruta para habilitar el desafío. El taller sigue disponible desde Talleres.</p></div>'+(route.id==='diseno'?designTransfer:''):'<button class="ka-btn" type="button" data-ka-intro-lesson="'+(i+1)+'">'+(levelFor(route,i+1).number>g.number?'Ir al nivel '+levelFor(route,i+1).number:'Siguiente lección')+' →</button>')+'<p id="ka-status" role="status"></p></section></div>';
 renderExercise(studio,route,i);refreshRouteLocks(route);
 state.view.querySelector('#ka-plan-back').onclick=()=>{state.routeOverview=true;render(studio);focusCourse();};
 bindOutline(studio,route);
 const btn=state.view.querySelector('#ka-do-practice');if(btn)btn.onclick=()=>practice(studio,route.id);
 const other=state.view.querySelector('#ka-other-model');if(other)other.onclick=()=>practice(studio,route.id,true);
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
 if(state.main){if(route){if(route.id==='diseno'&&state.modelProgramLive)return renderModelProgram(studio);return state.routeOverview?routePlan(studio,route):introLesson(studio,route);}return intro(studio);}
 const p=progress(studio),c=current(studio);
 if(state.overview){overview(studio,state.overview);return;}
 if(c){lesson(studio,c,p);return;}home(studio);
}
function mount(studio){
 const panel=document.getElementById('krueka-studio');if(!panel)return;
 if(state.panel!==panel){
  state.panel=panel;state.modelProgramLive=false;state.modelProgramRun++;state.modelProgramLesson=null;state.overview=null;state.index=0;state.route=null;state.routeOverview=false;state.routeIndex=0;restoreExercises(studio);state.main=true;styles();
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