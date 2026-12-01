# Validación interna de modelos de la Ribera

El editor del taller representa su catálogo con WebGL propio y un paquete de mallas. La escena pública «Ruta del trigo» usa Three.js y GLB. No instalar Three.js en el editor ni apuntar su vista previa a modelos remotos como resultado de esta auditoría. La herramienta es para preparar recursos, no un botón de importación para alumnos.

```sh
node --test tests/auditar-modelo-3d.test.mjs
node tools/auditar-modelo-3d.mjs assets/club/ribera-modelos-1.json ejemplos/ruta-trigo/assets/arbol.glb
# Opcional: agregar como último argumento la ruta al GLB candidato.
```

El informe comprueba estructura básica, texturas internas, requisitos de carga, recuento de triángulos y límites del paquete del árbol. No decodifica ni renderiza el GLB, no certifica un archivo ajeno y no aprueba su aspecto. No se ejecutaron instaladores de terceros.

Referencias adoptadas como documentación: [create-game-assets](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/create-game-assets/SKILL.md) para coherencia y comparación visual y [threejs-gltf-loading](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/web-engines/threejs-gltf-loading/SKILL.md) para revisar las extensiones de los GLB de la escena que ya usa Three.js.

Antes de sustituir un árbol, verificar procedencia, licencia, estilo, base centrada y tamaño. Comparar ambos en el mismo encuadre, luz y equipo, con cámara cerca y lejos y varias copias juntas. Probar zoom, colocar/mover/escalar, guardar y reabrir un proyecto ficticio. Si no hay una mejora visual o de fluidez medida sin regresiones, mantener el árbol actual. Los GLB comparados no son intercambiables con la malla nativa del taller.
