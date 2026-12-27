# Guía para el próximo agente

**Qué es:** Tribu de Fuego, roguelike de cartas de cavernícolas en pixel art. Juego de una sola página, sin dependencias. Dueño: Marvic. Lee `README.md` y `docs/GDD.md` antes de tocar nada.

> **Hay una versión 7 a medias. Lee `docs/RELEVO.md` antes de tocar nada:** dice qué está hecho, qué falta y qué arte se puede usar.

## Cómo trabajar
1. Edita `src/game.js` y `src/game.css`, nunca `index.html` directo (el build lo pisa).
2. `node tools/build.js` para armar `index.html`.
3. `cd tests && npm install && npm test`. Si cambias reglas de pelea, corre también `node bots.js novato 3` y `T=0 node bots.js optimizador 3` y mira las victorias y los turnos.
4. Revisa en un navegador real (`node tests/capturas.js`) antes de decir que algo se ve bien. Las pruebas no ven la pantalla.
5. **Regla de Marvic:** cada vez que cambies el juego, actualiza en el mismo trabajo `docs/CHANGELOG.md` (versión nueva), `docs/DECISIONS.md` (si decidiste algo) y `docs/ROADMAP.md` (si cambió lo pendiente), sin que te lo pidan. Si cambias reglas o pantallas, actualiza también `docs/GDD.md` y `docs/ARCHITECTURE.md`.

## Reglas de diseño que no se cambian sin preguntar
- Mano de cartas arqueada en abanico durante la pelea.
- El rival con energía y mazo propios, cartas boca abajo hasta que las juega.
- Aldea sin cartas en pantalla.
- Mapa de nodos ramificados por territorio (bosque, tundra, volcán).
- Árbol de la tribu (pasivas permanentes).
- Energía del jugador limitada (3/2) y dificultad que sube.
- Peleas cortas (meta: menos de un minuto las normales).

## Estilo
- Arte: ver `docs/ASSETS.md`. Fondos oscuros, colores vivos, nada de cajas encima de todo.
- Textos del juego en español, claros y cortos.
- Los números o reglas que aparezcan escritos en imágenes de ChatGPT son de ejemplo: las reglas viven en el código.

## Qué NO tocar
- `assets/originales/`: originales de ChatGPT, solo se copian.
- La clave de guardado `tribu_fuego_v1`: cambiarla borra el progreso de los jugadores.
- El orden de ranuras del equipo (`SLOTS`) y los ids de `CARDS`, `FOES`, `ITEMS`, `TREE`: el guardado los usa.

## Cómo le gusta trabajar a Marvic
- Informes en español, directos, con porcentaje de avance; sin saludo y sin pregunta al final.
- Crítica dura de tu propio trabajo, sin optimismo.
- Si algo no se puede hacer como lo pidió, dilo y da opciones; no lo cambies por otra cosa sin avisar.
- Las imágenes se generan con su ChatGPT o Gemini, no con APIs pagadas.
