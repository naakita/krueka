# Diseño 3D para Videojuegos en Krueka

- **Talleres → Diseñar → Diseño 3D**: crear y editar un modelo en capas. Las bases son originales y están hechas de bloques.
- **Usar en un videojuego** coloca una copia a través del editor de Mundo 3D. Para otro mundo, se puede descargar el modelo e importarlo con **Importar diseño 3D**. Un diseño no es un archivo de escena completa.
- El modelo se guarda con los archivos del proyecto. El JSON de intercambio usa `titulo` y `bloques`: seis colores, hasta 256 posiciones distintas con X/Y de 0 a 7 y altura Z de 0 a 3. La importación valida estos límites y se cancela sin escribir en el proyecto si no es válida.
- En el juego se edita la pieza completa. Puede ser decoración u obstáculo con una caja de colisión aproximada. Cambiar su tamaño o eliminarla no toca el diseño original.
- Este editor no importa GLB ni incluye esqueletos, edición por vértices o texturas PBR. Se prueban los mismos modelos en WebGL y modo compatible sin cuentas externas.
