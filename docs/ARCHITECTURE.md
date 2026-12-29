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
| fight | `mkFoe()`, `foeE()` (energía rival), `foeQ()`/`foeDraw()` (cola de cartas del rival), `foePlan()` (cadena que jugará), `foeForecast()` (total anunciado), `intentHTML()` (intención sobre el rival), `startFight()`, `layout()` (medidas en `L`), `foeScale()`, `drawFoe()`, `drawPl()`, `layHand()` (abanico), `deal()`, `envTick()`, `startTurn()`, `checkAuto()` (fin de turno automático), jugar carta, botón Terminar turno (`$('endt').onclick`: turno rival en bucle de combo), `foePlay()`, `checkPhase()`, `winFight()`, `loseFight()` |
| boot | espera a que carguen las imágenes y llama `start()` (o `claude.hot.ready(start)` cuando corre como artifact de Claude) |

## Estado
- `S`: guardado permanente (recursos, niveles de edificios, objetos, equipo, árbol `S.tree`, victorias).
- `run`: la cacería actual (vida, mazo, mapa, botín). `null` fuera de cacería.
- `F`: la pelea actual (mano, mazo, descarte, efectos, rivales). `null` fuera de pelea.
- `L`: medidas de la pantalla de pelea, se recalcula en `layout()`.

## Pruebas (tests/)
- `bots.js <persona> <cacerías>`: un bot juega cacerías completas (aldea v12, mentor, escenas de fogata y cueva, premios) y revisa héroe, rival y errores. Juega las cartas llamando a `window.__tribu.play(i)` y no depende de gestos. Personas: novato, casual, agresivo, impaciente, defensivo, optimizador. `T=0|1|2` aldea mejorada en ese territorio; `MENTOR=` fija el mentor; `JSON=1` salida JSON; `DUMP=archivo` vuelca cada pelea.
- `sim.js` (`npm run sim -- [opciones]`): simulador rápido de balance. Carga el juego real (index.html) en jsdom con todos los temporizadores instantáneos, sin canvas ni audio y sin repintar los contenedores que solo dibujan (vida, estados, pilas, carteles); el bot no duerme, espera a que el juego quede quieto. Las reglas son las del juego, no una copia. ~7 cacerías por segundo con 2 procesos. Opciones: `--runs N` (por persona y mentor), `--personas optimizador,casual`, `--mentors`, `--profile fresh|aldea|veterano`, `--T 0|1|2`, `--jobs 2`, `--seed` (misma semilla = mismas cacerías), `--curve` (por paso), `--foes` (por rival), `--json` (datos crudos), `--from` (rehacer tablas de un json), `--bal '{"eliteE":2,"FOES.jefe.hp":90}'` (probar números sin tocar el juego), `--bank archivo` (guarda el estado al entrar a cada pelea) y `--replay archivo --types boss,el --reps K` (repite solo esas peleas desde el mismo estado: para afinar jefe y élites en segundos). `SIM_HTML=otro/index.html` mide otra versión (antes/después). `SIM_FULLDOM=1` repinta todo (más lento; mismos resultados con la misma semilla).
- `analitico.js` (`npm run analitico`): validación sin bots. Turno 1 exacto (todas las manos y jugadas posibles de cada mazo de mentor contra cada rival normal del Bosque) y turnos mínimos para matar a un rival que no se defiende ("pez de colores").
- Números de dificultad: tabla `BAL` en `src/game.js` (junto a MENTORS); `window.__tribu` expone BAL, TERR, MENTORS, BOSS_RULES y las fórmulas que usan las pruebas.
- `medir.js [cacerías] [procesos] [personas]`: corre bots en paralelo y da % de peleas normales ganadas en el turno 1, turnos medios por tipo, victorias de élite y jefe, y turnos en que el rival pegó más de lo anunciado (debe ser 0). `analiza.js <dump> [foe|mentor|persona]`: lo mismo por rival o mentor.
- `window.__tribu` (final de la sección fight en game.js): gancho de pruebas con S, run, F, busy, play, forecast, startRun, startFight, drawMap. `window.__tribuStats` (solo si existe) recibe una fila por turno rival y por pelea.
- `arbol.js`: compra un nodo del árbol. `reset.js`: prueba Empezar de cero.
- Corren en jsdom con los temporizadores acelerados; no prueban cómo se ve.
