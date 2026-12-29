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
| landscape | `BGI` (fondos PNG), `landImg()` (dibuja el fondo alineando el suelo; la portada horizontal usa `v18TitleTop()` para dejar el horizonte al 58 %), `land()` (fondo dibujado por código si no hay PNG), `ambient()`. Los fondos CSS de V18 (portada vertical, aldea, pantallas encima) están en `src/v18-fondos.css`; sus imágenes nuevas salen de `tools/v18_fondos.py` → `art/v18/` |
| title | menú del inicio, `resetAll()`, `drawTitleRes()` |
| village | `drawVillage()`, edificios y botones |
| equipment | `equip()`, `equipScreen()`, `itemPop()`, `dropItem()` |
| run & map | `startRun()`, `genMap()` (7 pasos, 2 caminos), `drawMap()`, `nextStep()` |
| overlays | `ov()`, `cardHTML()`, `showDeck()`, `camp()`, `cardChoice()`, `treasure()`, `cave()`, `endRun()` |
| fight | `mkFoe()`, `foeE()` (energía rival), `foeQ()`/`foeDraw()` (cola de cartas del rival), `foePlan()` (cadena que jugará), `foeForecast()` (total anunciado), `intentHTML()` (intención sobre el rival), `startFight()`, `layout()` (medidas en `L`), `foeScale()`, `drawFoe()`, `drawPl()`, `layHand()` (abanico), `deal()`, `envTick()`, `startTurn()`, `checkAuto()` (fin de turno automático), jugar carta, botón Terminar turno (`$('endt').onclick`: turno rival en bucle de combo), `foePlay()`, `checkPhase()`, `winFight()`, `loseFight()` |
| V18 animaciones (justo después de `flyCard()`) | Todo con GSAP (`GS()` devuelve `gsap` o `null` si no cargó / movimiento reducido; entonces cada función usa su camino viejo). `v18deal` (robar en arco), `v18shuffle`, `v18toDiscard`, `v18fly` (jugar), `v18recoil` (aplastado del que recibe), `v18shake`, `v18busyRects`/`v18place`/`v18clear` (los números nunca tapan banner ni textos), `v18pop` (números), `v18badge`, `v18enemyCard` (volteo de la carta rival), `v18screen` (cambio de pantalla), `v18ovIn`/`v18ovOut` (overlays), `v18reveal`/`v18rewardFly` (premio), respuesta de botones. CSS en `src/v18-anim.css` (clase `html.v18gs` cuando GSAP está activo) |
| boot | espera a que carguen las imágenes y llama `start()` (o `claude.hot.ready(start)` cuando corre como artifact de Claude) |

## Estado
- `S`: guardado permanente (recursos, niveles de edificios, objetos, equipo, árbol `S.tree`, victorias).
- `run`: la cacería actual (vida, mazo, mapa, botín). `null` fuera de cacería.
- `F`: la pelea actual (mano, mazo, descarte, efectos, rivales). `null` fuera de pelea.
- `L`: medidas de la pantalla de pelea, se recalcula en `layout()`.

## Pruebas (tests/)
- `bots.js <persona> <cacerías>`: un bot juega cacerías completas (aldea v12, mentor, escenas de fogata y cueva, premios) y revisa héroe, rival y errores. Juega las cartas llamando a `window.__tribu.play(i)` y no depende de gestos. Personas: novato, casual, agresivo, impaciente, defensivo, optimizador. `T=0|1|2` aldea mejorada en ese territorio; `MENTOR=` fija el mentor; `JSON=1` salida JSON; `DUMP=archivo` vuelca cada pelea.
- `medir.js [cacerías] [procesos] [personas]`: corre bots en paralelo y da % de peleas normales ganadas en el turno 1, turnos medios por tipo, victorias de élite y jefe, y turnos en que el rival pegó más de lo anunciado (debe ser 0). `analiza.js <dump> [foe|mentor|persona]`: lo mismo por rival o mentor.
- `window.__tribu` (final de la sección fight en game.js): gancho de pruebas con S, run, F, busy, play, forecast, startRun, startFight, drawMap. `window.__tribuStats` (solo si existe) recibe una fila por turno rival y por pelea.
- `arbol.js`: compra un nodo del árbol. `reset.js`: prueba Empezar de cero.
- Corren en jsdom con los temporizadores acelerados; no prueban cómo se ve.

## V19 integrada
V19 incluye src/v19-mundo.css y src/v18-v19-cartas.css; tools/build.py recoge módulos v18 y v19. Los contratos de recursos y etiquetas de nodo usan V19_WORLD_ART/V19_NODE_TAGS y los de carta V19_CARD_ART/TAGS para evitar colisiones. run.v19 habilita rutas, clima y keywords nuevos; run.v19collection migra la colección del mazo legado. tests/mundo.js valida mapas y compatibilidad de combate; tests/v19-cartas.js colección, límites, migración, economía y cartas; tests/sim.js ejecuta cacerías reales con medidas 390×844 sin esperas. No simula renderizado visual ni gestos táctiles.

Los cinco cuadros V19 de Piel de oso y Carne asada se usan mediante v19HeroPose/v19HeroPoseSrc, solo si no hay arma no compatible o piezas de equipo que se desalinearían. Fuentes PNG en notas-fondos/nuevas y las referencias originales en notas-fondos/referencias-google.
