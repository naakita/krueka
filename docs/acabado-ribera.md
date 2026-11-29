# Acabado visual del Pueblo de la Ribera

En **Mis talleres → Videojuegos → Retos 3D listos → Pueblo de la Ribera**, la vista editable, el juego y la ficha de pieza pueden mostrar los modelos originales de la posada, el molino, el árbol y el trigo usados en Ruta del trigo. Las copias de visualización son mallas indexadas con color de materiales por vértice, no los GLB completos con texturas PBR. Las demás piezas conservan su geometría original. Se mantienen posición, tamaño, altura, tinte, controles, reglas y guardado propios de cada proyecto.

El paquete fijo del Club se descarga una sola vez por sesión, solo para una escena compatible con detalles, sin credenciales. La ventana principal entrega ese único recurso público al iframe que lo muestra. El iframe de vista previa sigue aislado y no tiene acceso de red. Este acabado no modifica las reglas, las colisiones ni el contenido de los proyectos guardados. Un motor personalizado no se reemplaza. En modo compatible sin WebGL, o si el paquete no está disponible, se siguen usando los moldes livianos. La descarga HTML conserva el motor autónomo y no incluye el paquete visual.

Fuentes de las mallas y colores: `ejemplos/ruta-trigo/assets/{posada,molino,arbol,trigal}.glb`, arte original de Krueka con materiales CC0 de Poly Haven ya incorporados donde corresponde. `assets/club/ribera-modelos-1.json` contiene cuatro registros versionados `[vértices, índices, Base64(gzip)]`: encabezado de dos uint32, posición normalizada int16×3 y color uint8×3 por vértice, índices uint16. No incluye archivos, datos ni código del alumnado.

## Personajes de la Ribera

En **Videojuegos → Mundo 3D → Personajes** y en la ficha de una pieza, el grupo **Ribera · semirrealistas** reúne las ocho unidades de la galería. Un mundo nuevo que usa el reto Pueblo de la Ribera comienza con el aldeano y la recolectora; las escenas guardadas no cambian automáticamente de personajes. Los modelos de este grupo conservan sus colores; el control Color se usa con el molde liviano.

Las copias de malla de la galería tienen la pose fijada y el color de materiales por vértice. No son GLB completos con luces PBR, esqueletos ni ciclo de marcha. Conservan su volumen y proporciones; trasladar al explorador en el juego desplaza y gira la malla, no articula el cuerpo. Los personajes se cargan solo al verlos en el editor, cada uno desde su archivo público fijo sin credenciales, con un límite de nueve figuras de detalle simultáneas en modo liviano (13 con más nitidez). El modo Canvas, la ausencia del recurso o un HTML exportado conservan el taller/juego con un molde liviano. No se agrega una solicitud de IA ni se cambia el formato de guardado.

Las atribuciones completas, incluidos los recursos CC BY 4.0, están en [Créditos de los personajes](../assets/club/ribera-personajes-1/CREDITOS.txt) y en la ficha de pieza. El paquete de cuatro piezas del escenario anterior no se modifica.
