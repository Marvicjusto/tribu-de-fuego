# Relevo · v7 a medias (27 dic 2026)

Para el agente que siga, en cualquier programa. Lee en este orden: `AGENTS.md`, este archivo, `docs/GDD.md`, `docs/ARCHITECTURE.md`.

## Estado en una línea
`index.html` es todavía la **v6.2 jugable**. El arte nuevo (`art/*.webp`), el estilo nuevo (`src/game.css`) y las herramientas están listos. **Falta reescribir `src/game.js` y el cuerpo de `index.html`.**

**No corras `node tools/build.js` hasta tener las dos cosas:** metería el estilo nuevo con el código viejo y rompería el juego. Para volver a la v6.2: `git checkout index.html`.
Todo esto está en la rama `v7-en-curso` de GitHub; `main` sigue en la v6.2. Trabaja en esa rama. No hagas commit ni push sin que Marvic lo pida.

## Órdenes de Marvic (mandan sobre todo)
1. Los assets buenos están en su escritorio, carpeta `Cavernicola` (y `Cavernicola/Cartas`). Ya están copiados en `assets/originales/` y `assets/originales/cartas/`.
2. Las imágenes de `Cavernicola/Extra` **no están aprobadas** para el juego. No recortes nada de ellas. Dos excepciones, dichas por Marvic:
   - **La hoja de botones y barras** (`Recursos_de_interfaz_Tribu_de_Fuego-7.png`) sí se usa como asset.
   - **Los conceptos de pantalla** solo sirven para organizar: dónde va cada cosa, tamaños y jerarquía. Nunca para sacar recortes.
3. Lo que falte de arte lo genera Marvic en ChatGPT. No uses APIs pagadas. Lista abajo.
4. No forzar la paleta de 32 colores. Mantener mano arqueada, rival con su energía y cartas ocultas, aldea sin cartas, mapa de nodos ramificado y los árboles.
5. Cada cambio actualiza CHANGELOG, DECISIONS y ROADMAP en el mismo trabajo. Informes en español, cortos.
6. Marvic es exigente con qué tapa o corta qué, con que nada salga gigante y con el celular.

## Conceptos → pantalla (todos en `assets/originales/`)
| Pantalla | Concepto | Qué tomar |
|---|---|---|
| Aldea | `Aldea_de_fuego…-8`, `Aldea_cavern_cola_y_fogata_central-11` | fogata al centro, tótem detrás, choza y taller a los lados, letrero en cada edificio, recursos arriba a la derecha, menú a la izquierda, JUGAR abajo a la derecha. **Sin las cartas** que salen en el -11. |
| Pelea | `Duelo_tribal…-8`, `Tribu_de_Fuego__duelo_en_el_bosque-6` | héroe a la izquierda, rival a la derecha, cartas ocultas y energía del rival arriba, abanico abajo, mazo a la izquierda, descarte y terminar turno a la derecha |
| Inventario | `Inventario_prehist_rico…-6` | 3 columnas: héroe con ranuras y estadísticas, cuadrícula por rareza, detalle con Equipar y Mejorar |
| Mapa | `Mapa_roguelike…-9` | camino que sube con el jefe arriba, leyenda a la izquierda, biomas y progreso a la derecha |
| Habilidades | `_rbol_de_habilidades…-7` | 4 rutas alrededor de un centro, pestañas Habilidades y Mejoras, detalle a la derecha |
| Árbol de la tribu | `_rbol_de_pasivas…-10` | 4 ramas en las esquinas, centro con el héroe, detalle a la derecha |

Los números, monedas y botones de los conceptos (Misiones, Correo, Tribu, Evento, pociones) son de ejemplo. No pongas botones que no hagan nada.

## Qué se vio mal en la v6.2 (navegador real, 1366x768, 390x844, 844x390)
- **Inicio:** JUGAR estirado a todo el ancho; héroe escondido detrás en PC y horizontal; logo y menú se pisan.
- **Aldea:** edificios en 2 filas, héroe cortado abajo, panel oscuro grande y vacío, enlaces sobre la escena.
- **Mapa:** íconos muy pequeños, letreros cortados a la izquierda o encimados, línea de botín ilegible.
- **Pelea:** el costo tapa el nombre de la carta, texto diminuto, «Turno rival» tapa la carta del rival, el clima cae sobre el nombre, bloqueo cortado en celular, sombras corridas, fondo embarrado abajo, carta oculta del rival fuera de pantalla en horizontal.
- **Árbol:** los nodos se enciman. **Equipo:** lista flotante sin orden.
- **Letra:** los números de Pixelify Sans no se distinguen (2 parece 8). Se cambia por Lilita One y Fredoka.
- **Arte:** la versión anterior lo había bajado a ~64 px. Los originales están bien.

## Hecho
- [x] `tools/arte.js`: convierte originales a `art/*.webp` en buena resolución y anota tamaños en `art/medidas.json` como `[ancho, alto, u]`. Acepta pasos sueltos: `hero sprites bgs cards kit items`.
- [x] Interfaz `u_*` recortada de la hoja aprobada: botones, barras, panel, ajustes y cerrar. Probada en navegador con `game.css`.
- [x] `src/game.css` completo para todas las pantallas nuevas. Sus clases son el contrato que el HTML y el JS deben cumplir.
- [x] `tools/build.js`: mete css, js y `medidas.json` en `index.html`. Reemplaza a `build.py`; en esta PC no hay Python.
- [x] `tests/capturas.js`: captura las pantallas en los 3 tamaños.

## Falta, en este orden
### 1. `index.html` (fuera de style y script)
- Fuentes: `family=Fredoka:wdth,wght@75..100,400..700&family=Lilita+One`. Un favicon (hoy da 404).
- Cuerpo de inicio, aldea, mapa y pelea con las clases de `game.css`. **Conserva todos los ids** que usan el JS y las pruebas.

### 2. `src/game.js`: base
- `SRC` y fondos a `.webp`. Precargar todo menos `k_ e_ o_ h_`, que cargan al mostrarse.
- `frontHTML` necesita ancho y alto (por eso el héroe sale cortado).
- `drawFoe` y `drawPl` deben medir con `DS()`, no con `ART` crudo (por eso las sombras salen corridas).
- `landImg`: imagen a resolución real y suavizado activo; el fondo siempre cubre hasta abajo.

### 3. Aldea
Posiciones aproximadas (x %, base y %): tótem 50,52; choza 20,60; taller 79,60; hoguera 50,80; muro 17,90; despensa 84,88; héroe 66,88. Letrero con nombre y nivel; marca cuando alcanza para mejorar. El engranaje abre ajustes: pantalla completa, sonido, empezar de cero, volver al inicio. En horizontal deja sitio al panel derecho.

### 4. Mapa
Marca de inicio con el héroe, letreros sin cortar, paneles `#mleg` (leyenda) y `#mexp` (biomas, paso, botín, mazo).

### 5. Pelea y cartas
- Carta: `<div class="card TIPO [foec]"><div class="art" style="background-image:url(art/k_ID.webp)"></div><div class="fr"></div><span class="co">N</span><b style="--nf:TAM">nombre</b><small><span>texto</span></small></div>`. Rival: `e_ID`.
- Texto corto en la mano y completo en la vista grande `#peek`. En celular: toque rápido juega, mantener muestra la carta grande. Con ratón, pasar por encima la agranda.
- Ancho de carta: vertical ≈ ancho/4.4 (mínimo 92 px); horizontal ≈ alto/4.2. Proporción 1.5.
- «Turno rival» como letrero pequeño (`.banner.mini`) que no tape su carta. Energía del rival con monedas.

### 6. Inventario
3 columnas, los 13 objetos, bloqueados en silueta, rareza (Común, Raro, Épico, Ultrarraro), forja y carne seca. Conserva `forge`, `jerk`, `ovx`, `data-i`, `data-u`.

### 7. Árboles
- Pasivas: ramas hacia las esquinas, cerca de (34,35), (20,21) y (7,7) en espejo, sin encimarse. Siguen siendo 13 nodos.
- Habilidades activas (nuevo, `data-tab="hab"`): 4 rutas de 3 niveles, se equipa una, **un uso por pelea, sin costo de energía**. **Propuesta mía, Marvic no la ha aprobado:** Fuego, Quema 3/5/7; Armas, daño 6/9/12 que ignora bloqueo; Defensa, bloqueo 6/10/14; Caza, roba 1, roba 2 +1 energía, roba 3 +1 energía. Guardar en `S.sk` y `S.skEq`; botón `#skill` en la pelea; dibujos `h_fuego h_armas h_defensa h_caza`.

### 8. Cierre
- Armar, probar, mirar las capturas en los 3 tamaños y corregir. Revisar también campamento, cueva, tesoro, premio, final, tundra, volcán, jefe, 7 cartas o más y partida vacía.
- Borrar los `art/*.png` viejos cuando el juego use los `.webp`.
- Actualizar CHANGELOG (v7), DECISIONS, ROADMAP, GDD, ARCHITECTURE y ASSETS.

## Qué no romper (lo miran las pruebas)
- Guardado `tribu_fuego_v1`: no cambiar la clave ni los ids de `CARDS`, `FOES`, `ITEMS`, `TREE`, `SLOTS`.
- `#title [data-m="vill|play|eq|tree|reset"]`, `#rsy`, exactamente 6 `#scene .b img`, `#scene .vhero img`, `[data-b]`, `#upg`, `#go`, `[data-t]`, `.tel.atk`, `#foe img.spr`, `#pl .hero img`, `#foeinfo` con «fase 2», `.co`, `#tbuy`, `#tres`, `#vstats`, `#eqb`, `#mdeck`, `#endt`, `#mapw [data-n]`.
- `#plinfo` empieza por «vida/máxima»; `small` de la carta contiene «Daño N»; textos «Elige una carta», «ganada», «celebra».

## Comandos (Node, sin Python)
```
cd tools && npm install && node arte.js      # regenera el arte, ~1 min (solo si cambian originales)
node tools/build.js                          # arma index.html
cd tests && npm install
node bots.js casual 2 ; node bots.js optimizador 2 ; node arbol.js ; node reset.js
node bots.js novato 3 ; T=0 node bots.js optimizador 3     # si cambian reglas de pelea
npm install --no-save playwright-core && node capturas.js capturas   # Chrome en otra ruta: variable CHROME
```

## Arte que falta (lo hace Marvic en ChatGPT): 41 imágenes
El prompt de cada una ya está escrito en `assets/prompts/PROMPTS-cartas.md`; se busca por el nombre. Adjuntar siempre `REFERENCIA-ESTILO-adjuntar-siempre.png`. Guardar en `assets/originales/cartas/` con ese mismo nombre.
Mientras llegan, el juego usa escenas armadas con dibujos aprobados. **Al recibir una:** borra su línea de `CO` en `tools/arte.js` (si no, la escena provisional puede pisarla) y corre `node arte.js cards`.

1. **Primero (4):** `marco-ataque`, `carta-incendio`, `carta-pintura`, `carta-rugido`.
   El marco de ataque hoy es el de defensa recoloreado: al llegar el bueno, agrégalo a `fr` en `cards()` y quita el recoloreo.
2. **Rivales comunes (27):** `rival-` + desg, aull, hoc, carga, brasa, garr, escudo, gritoE, lanzaE, lanzas, vmord, vesc, enros, robaE, fruta, robaC, burla, capa, pinza, chupa, chillo, maldE, rayo, curaE, zarp, zarps, rugE.
3. **Oso y jefes (10):** `rival-` + abrazo, hiber, jgarr, jesc, jdob, piso, barr, lana, piso2, lava.
