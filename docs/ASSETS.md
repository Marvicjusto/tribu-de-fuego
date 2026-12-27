# Arte

## Estilo fijado
- Pixel art 16-bit, chibi (cabeza grande, cuerpo robusto), colores vivos sobre fondos oscuros.
- Grilla: **64x64** héroe, enemigos y edificios; **128x128** jefes; **32x32** íconos; fondos 192x128.
- Contorno oscuro de 1 píxel (#181425), luz desde arriba a la izquierda, 3 tonos por material más 1 píxel de brillo.
- Sin anti-aliasing, sin degradados, sin brillos suaves, sin dithering. Fondo transparente (los fondos de escenario no).
- En este repo la imagen de estilo muestra el héroe del juego. Las referencias de Pinterest que se usaron al principio no se incluyen porque son de otros artistas.
- Paleta guía de 32 colores (basada en ENDESGA 32) en `assets/prompts/REFERENCIA-ESTILO-adjuntar-siempre.png` y `paleta.txt`. Es guía para generar, no se fuerza al convertir (ver DECISIONS.md).
- Héroe de espaldas en 3/4 en la pelea; enemigos de frente en 3/4 mirando al jugador.

## Dónde está cada cosa
- `art/`: lo que usa el juego. Nombres: `hero`, `hero_<arma>`, `hero_frente`, `L_<objeto>` (capas de equipo), nombres de `FOES` (`lobo`, `loboB`, `jefe`…), `b_<edificio>`, `i_<ícono>`, `bg_<bosque|tundra|volcan|aldea>`, `c_front` y `c_back` (marco y reverso de carta).
- `assets/originales/`: PNG de ChatGPT sin tocar.
- `assets/prompts/`:
  - `PROMPTS-chatgpt.md`: los 50 prompts de personajes, enemigos, aldea, íconos y fondos.
  - `PROMPTS-cartas.md`: 82 prompts de marcos, reversos, íconos y dibujos de cada carta.
  - `PENDIENTES-por-prioridad.md`: estado y 18 prompts de interfaz y del árbol.
  - `REFERENCIA-ESTILO-adjuntar-siempre.png` (se adjunta en cada prompt) y `REFERENCIA-CARTA-forma.png` (forma de la carta).

## Tamaño en pantalla (el número u)
Cada entrada de `artsz` en `index.html` es `[ancho, alto, u]`. `DS(n)` devuelve el tamaño en pantalla = tamaño real × u. Así un sprite nuevo de 64 px se ve del mismo tamaño que el viejo de 36 px pero con más detalle. Para que algo se vea más grande, sube su `u`.

## Meter un dibujo nuevo
1. Guarda el original en `assets/originales/`.
2. Conviértelo con `tools/px.py` (función `pix()`): recorta, baja a la grilla con muestreo por bloques y reduce colores. `tools/run.py` tiene el proceso completo que se usó (héroe alineado por piernas, capas de equipo por diferencia, hojas de íconos separadas por piezas, fondos a 192x128).
3. Copia el PNG a `art/` con el nombre que usa el código y agrega su tamaño a `artsz`.
4. Arma (`tools/build.py`) y prueba.

`tools/convertir.py` y `tools/capa.py` son la primera versión del convertidor (paleta fija); quedan como alternativa.
