# Ruta del taller de videojuegos
Siete módulos originales para una clase de una hora: 10 minutos de demostración, 35 de construcción, 10 de prueba y 5 para guardar y explicar. Ruta independiente del borrador de cursos generales. El referente docente es el resumen público del [proyecto final de videojuegos de la UAB](https://www.coursera.org/learn/videojuegos-capstone#modules): probar una demo, tomar decisiones de diseño/arte/programación y revisarlas con otra persona.

1. Abrir por **Club → Talleres → Programá y jugá** o desde **Mis talleres → Videojuegos**. Seguir el módulo 1, abrir el laboratorio, crear la regla y ejecutar los tres casos.
2. En las clases 2 a 5 se conserva un juego 2D y se cambia una cosa por encuentro. La clase 6 usa un segundo proyecto porque no hay transición integrada entre los dos niveles de esta herramienta. La clase 7 se demuestra de forma privada, sin publicar.
3. La página de ruta, el laboratorio y la ficha no reciben datos ni necesitan cuenta propia. El laboratorio está en una página separada y su regla solo dura mientras esa página sigue abierta. Los proyectos de las clases 2 a 7 usan el guardado del Club ya existente; la ruta no agrega acceso ni modifica permisos.

## Revisión pedagógica
Gemini recomendó hacer visible el estado del portal, separar «listo» de «victoria», limitar la edición gráfica y cerrar con evidencia breve. Se incorporaron el aviso visual y textual, las tres pruebas, 15 minutos para arte y una demostración sin pistas. Para evitar prometer una duplicación que este flujo no ofrece, se conserva el nivel anterior guardado y se abre «Escena básica» para el segundo.

## Verificación
- `node --test tests/club-lab-portal.test.cjs tests/club-videojuegos-ruta.test.cjs`: regla, portada/enlaces, mapa, aspecto, puntuación, peligro, dos proyectos separados y corrección.
- `NODE_PATH=… node tests/club-videojuegos-ruta-browser.test.cjs`: navegador con portada, acordeón, ficha y partida completa a 1280, 390 y 320 px.
- En un equipo real del Club, ingresar con dos perfiles ficticios autorizados, guardar y reabrir con el primero, y comprobar que el segundo no ve su proyecto. No usar códigos reales en CI. Si la PC no abre el laboratorio o falla la red, usar la ficha en papel.
