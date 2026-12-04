# Inspector XYZ de Mundo 3D

Seleccioná un objeto en el visor, en la lista «Objetos de escena» o en el plano.
A la derecha, en **Propiedades del objeto · XYZ**, cambiá lo que quieras y pulsá
**Aplicar cambios** (o Enter). El mundo queda visible. Para un objeto nuevo, la
ficha lateral mantiene la muestra independiente y el paso de ubicación.

* **Posición**: X y Z son coordenadas en la zona; Y es la altura sobre el suelo.
* **Rotación**: grados sobre cada eje local; el pivote es el pie de la pieza.
* **Escala**: multiplicador independiente por eje. 1 conserva el tamaño base.

Los valores se conservan al guardar y reabrir; los controles usan los archivos
privados de cada proyecto, sin nuevos permisos ni servicios. Los mundos sin
transformaciones conservan el formato anterior. Si el proyecto usa código de
motor propio, el editor no lo reemplaza para habilitar transformaciones.

Las rutas se comprueban con una caja de obstáculo aproximada. La elevación,
rotación y escala de un cristal, personaje o dron son visuales: la interacción
del jugador sigue usando X y Z. Exportar OBJ conserva la transformación como
geometría simplificada, sin materiales ni animaciones. No hay controles de
arrastre XYZ sobre el lienzo ni física por triángulo.
