# Arquitectura

Todo el juego es una sola página. `tools/build.py` copia `src/game.css` dentro de `<style>` y `src/game.js` dentro del último `<script>` de `index.html`. **Edita siempre `src/` y luego arma**; si editas `index.html` a mano, el próximo build lo pisa.

## index.html
- Las pantallas son `<section class="scr">`: `title`, `village`, `map`, `fight`, más la capa de ventanas `#ov` y efectos `#fx`.
- `<script id="artsz" type="application/json">`: tamaño de cada sprite de `art/`. Formato `nombre: [ancho, alto, u]`; `u` es la escala de pantalla (ver ASSETS.md). Si agregas un PNG, agrégalo aquí.

## src/game.js por secciones (en orden)
| Sección | Qué hay |
|---|---|
| Arranque de arte | `ART`, `SRC`, `DS(n)` (tamaño en pantalla), `img()`, `ico()`, `heroHTML()` (héroe por arma + capas de equipo), `frontHTML()` |
| sound & music | Web Audio: `tone`, `noise`, `music`, efectos `sfx` |
| data | `RES`, `CARDS` (30 tuyas), `START`, `EC` (cartas rivales), `ecCost`, `FOES` (mazo de cada rival y fase 2 de jefes), `ENV` (clima), `TERR` (territorios), `ITEMS`, `SLOTS`, `BLD` (edificios) |
| save | `KEY`, `fresh()`, `save()`, `load()` |
| helpers | `R`, `pick`, `shuffle`, `show(pantalla)`, `TREE` + `TP(id)` + `treeScreen()`, `AM()` (luna de sangre), `DM()` (dificultad por paso), `jmax()`, `maxHp()` |
| landscape | `BGI` (fondos PNG), `landImg()` (dibuja el fondo alineando el suelo), `land()` (fondo dibujado por código si no hay PNG), `ambient()` |
| title | menú del inicio, `resetAll()`, `drawTitleRes()` |
| village | `drawVillage()`, edificios y botones |
| equipment | `equip()`, `equipScreen()`, `itemPop()`, `dropItem()` |
| run & map | `startRun()`, `genMap()` (7 pasos, 2 caminos), `drawMap()`, `nextStep()` |
| overlays | `ov()`, `cardHTML()`, `showDeck()`, `camp()`, `cardChoice()`, `treasure()`, `cave()`, `endRun()` |
| fight | `mkFoe()`, `foeE()` (energía rival), `foeDraw()`, `startFight()`, `layout()` (medidas en `L`), `foeScale()`, `drawFoe()`, `drawPl()`, `layHand()` (abanico), `deal()`, `envTick()`, `startTurn()`, `checkAuto()` (fin de turno automático), jugar carta, botón Terminar turno (`$('endt').onclick`: turno rival en bucle de combo), `foePlay()`, `checkPhase()`, `winFight()`, `loseFight()` |
| boot | espera a que carguen las imágenes y llama `start()` (o `claude.hot.ready(start)` cuando corre como artifact de Claude) |

## Estado
- `S`: guardado permanente (recursos, niveles de edificios, objetos, equipo, árbol `S.tree`, victorias).
- `run`: la cacería actual (vida, mazo, mapa, botín). `null` fuera de cacería.
- `F`: la pelea actual (mano, mazo, descarte, efectos, rivales). `null` fuera de pelea.
- `L`: medidas de la pantalla de pelea, se recalcula en `layout()`.

## Pruebas (tests/)
- `bots.js <persona> <cacerías>`: un bot juega cacerías completas y revisa que el héroe y el rival estén en pantalla, que la aldea tenga 6 edificios y que no haya errores. Personas: novato, casual, agresivo, impaciente, defensivo, optimizador. Con `T=0|1|2` empieza con aldea mejorada en ese territorio.
- `arbol.js`: compra un nodo del árbol. `reset.js`: prueba Empezar de cero.
- Corren en jsdom con los temporizadores acelerados; no prueban cómo se ve.
