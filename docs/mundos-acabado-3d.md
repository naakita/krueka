# Acabado visual de mundos 3D editables

El acabado detallado se aplica en la vista previa del motor conocido de Videojuegos, tanto al editar como al usar Jugar. No reescribe el HTML, JavaScript ni la configuración de los proyectos guardados. Tampoco cambia las colisiones, cristales, reglas, cuentas ni cámara. El archivo HTML autónomo conserva el motor básico y, sin WebGL, Krueka conserva la vista compatible.

Cada zona usa un acabado según el terreno y sus propias piezas. La ciudad tiene asfalto, veredas, marcas, árboles, viviendas, edificios y luminarias; la villa, piedra, tejas, caminos, murallas y vegetación; la mina, roca irregular, madera, rieles y lámparas. Los perfiles costero, de hielo y de estación conservan sus propias paletas. El catálogo conserva tamaños, posición y color y añade detalles a las piezas compartidas, incluido mobiliario, vehículos y accesorios decorativos. Los personajes Ribera mantienen sus mallas; la villa nueva arranca con modelos Ribera y el barrio y la mina tienen guías con casco y ropa de trabajo. No hay animación de articulaciones en este cambio.

En una zona urbana, la altura respecto al ancho distingue el edificio de la casa. Los originales Casa Los Lapachos, Edificio La Esquina y Luminaria urbana están en un paquete compacto de mallas con color por vértice, que solo se solicita cuando se usa alguna de las tres. Sus variantes se encuentran en Construcción urbana. Las piezas genéricas conservan el acabado correspondiente a su zona si se usan fuera de la ciudad. Los créditos de la colección urbana se conservan en `assets/club/ciudad-creditos.txt`.

Se mantienen el aislamiento de los iframes y el modo compatible. Los colores y relieves se generan localmente, y solo se dibuja la zona que se está inspeccionando o jugando y las vecinas. No se añaden dependencias de nube ni se migran proyectos.

### Piezas de la Ribera

Mercado de lona, torre de guardia y plaza de adoquines: tres modelos originales de Krueka creados en Blender, reducidos y empaquetados con color por vértice. Se usan en los tipos existentes de mercado, castillo/torre y plaza; las torres de piedra en una villa también los pueden mostrar. La plaza conserva una altura visual pequeña para no ocultar el suelo jugable. La puerta de la torre es decorativa. No cambian los nombres, la colocación, los choques ni los archivos de ningún proyecto. Las piezas anteriores siguen como vista compatible cuando no hay WebGL o no carga el paquete.
