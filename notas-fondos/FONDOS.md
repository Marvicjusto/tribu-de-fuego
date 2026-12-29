# Tribu de Fuego — fondos, referencias de interfaz y adaptación

**Estado documentado:** V17, publicada en https://tribu-de-fuego-visual.vercel.app/?v=17-proporciones. Base del código: commit `982be148ac31069ee6e8f8cf93ba741616dfa7b6`. Este documento no modifica el juego.

## 1. Qué se quiso conseguir

La dirección era pasar de la interfaz genérica de botones, placas y texto a un videojuego pixel art coherente con la tribu: fondos que cuenten una historia, personajes apoyados en el suelo, marcos ilustrados integrados, cartas y premios que se distingan claramente, y una lectura rápida de recursos y combate. Marvic envió capturas de las pantallas actuales; se crearon diseños de referencia de cómo deberían verse, y después se recortaron piezas para integrarlas como elementos funcionales. No se pretendía usar una única captura estática para fingir que el juego funciona.

- **Móvil vertical:** formato prioritario, probado históricamente en 390 × 844 y 360 × 740/800 píxeles CSS. Se prioriza la escena, controles táctiles, texto legible y ausencia de solapamientos. Las referencias principales se generaron a 879 × 1790 o resoluciones verticales similares.
- **Móvil horizontal / PC:** 844 × 390 como prueba horizontal y 1363 × 936 en navegador de escritorio; no son tamaños fijos. El diseño cambia mediante `isLand()` (ancho > alto × 1.05) y CSS adaptativo. Para PC y horizontal se prefieren ilustraciones panorámicas de 1672 × 941 o de 1536 × 1024; la cámara rellena el área con escala uniforme y recorte, no con deformación.
- **Separación entre arte y lógica:** números de vida, recursos, coste, daño, cartas, rutas y botín proceden del estado real del juego. Los marcos, encabezados fijos, botones ilustrados y fondos son activos gráficos independientes.

## 2. Capturas originales de Marvic y los rediseños correspondientes

`capturas-originales/` conserva los JPEG tal como llegaron, con sus nombres originales (incluidas las copias reenviadas que tienen nombres distintos). Son evidencias de la interfaz anterior y no fondos limpios. No se han recortado ni convertido. `referencias-generadas/` conserva los PNG completos de los mockups recuperados, con sus nombres tal como se guardaron; tampoco se han modificado. Las referencias muestran datos ilustrativos que NO deben convertirse en estado del juego.

| Pantalla | Captura original de Marvic | Diseño generado completo (archivo en referencias-generadas/) | Activos del juego y método |
|---|---|---|---|
| Aldea, edificios y progresión | `1002023397.jpg`, 23:47 | `exec-fd8ac67d-5260-4b56-83a1-61ca1db1e28c.png` (879 × 1790) | `art/v12/scene.webp` (879 × 772) y `scene_choza.webp`, `scene_totem.webp`, `scene_taller.webp`, `scene_muro.webp`, `scene_hoguera.webp`, `scene_hero.webp`, `scene_despensa.webp`. Se recortó la región (0,136,879,908) y se hicieron huecos transparentes para las siete piezas. `header_*`, `hunt`, `nav_*` y `world_*` se recortaron por separado. |
| Portada / inicio | `1002023400.jpg` | `exec-ea461ee8-19ff-4736-8284-5d0198f40f3a.png` (879 × 1790) | `art/v13-ald-ui/title_bg.webp` (879 × 1790), `title_logo.webp`, `title_resources.webp`, `title_hero.webp`, `title_vill.webp`, `title_hunt.webp`, `title_equipment.webp`, `title_tree.webp`, `title_play.webp`, `title_continue.webp`, `title_reset.webp`. Se cortaron el logotipo, botones, héroe y recursos y se limpiaron los números del marco. El fondo conserva huecos donde se superponen las piezas. |
| Mapa / minimapa | `1798515779363.jpeg`, `1002023390.jpg` | `exec-8089b623-0ff9-4d77-b4a4-ff664e289efb.png` (878 × 1791) | `art/v13map/` contiene marco de etapa, título, minimapa, destinos, bolsa, botones y etiqueta del jugador, cortados del mockup. El terreno es INDEPENDIENTE del mockup: `terrain_bosque.webp`, `terrain_tundra.webp`, `terrain_volcan.webp` de 512 × 1024. No se recortaron rutas fijas: caminos SVG y nodos reales se dibujan en `drawMap()`. |
| Combate / vida / cartas | `1002023391.jpg` | `exec-5deb4081-7d96-49bd-aeb8-56e3c25ab5cb.png` (879 × 1790) | `art/v13_combat/`: `header.webp`, `timer.webp`, `pause.webp`, `command.webp`, `draw.webp`, `discard.webp`, `hand.webp`, `turn.webp`, `mat_cuero.webp` (879 × 550). La bandeja se reconstruyó con cuero limpio y los bordes recortados. `arena_bosque.webp` (1122 × 1402) es otro escenario limpio; no es un recorte verificable del mockup con personajes incrustados. |
| Carta de recompensa e inspección | `1002023395.jpg`, `1002023395(1).jpg` | `exec-57892730-8bde-419e-995b-934a004f6bb0.png` (900 × 1748), luego `exec-cd2811b2-26bb-4f58-8378-e27670ce8a1e.png` (852 × 1846) y `exec-f703286f-f9f9-411d-ab3a-6ab0bbdd3b0a.png` (1278 × 1230) | `art/v13-premios/altar.webp` (864 × 266) fue recortado de (18,921,882,1187). V14 separó encabezados, marcos, botones Añadir/Ver/Comparar/Saltar, flechas y paneles. `art/v14-premios/reward_bg.webp` (852 × 1846) es el fondo de recompensa, no se ha comprobado el proceso completo de limpieza de su PNG. Las cartas siguen siendo objetos del juego. |
| Objeto de tribu / premio de equipo | `1798515799700.jpeg`, `1002023394.jpg`, `1002023394(1).jpg` | `exec-bc348619-b54d-4eda-b4e4-7eed54a3ddb2.png` | `art/v13-premios/title_item.webp` (recorte con máscara alfa) y `art/v13-premios/sanctuary.webp` (900 × 1125). El santuario procede de una imagen separada, `exec-a55678c1-c28f-4b5f-92a9-7acd39eeeb04.png`, cuyo original no se recuperó; el objeto y estadísticas son dinámicos. |
| Derrota | `1002023396.jpg` | `exec-742dea56-dcae-4f98-b055-ab069bdfcebf.png` (879 × 1790) | `art/v13-premios/lose_scene.webp` (879 × 561), recorte (0,100,879,661), `lose_title.webp`, decoración de estadísticas y botón de regreso. |
| Victoria / fin de cacería | `1002023158.jpg` | `exec-ee50ebc3-46eb-4258-9232-2614211ebf0c.png` (863 × 1822) | `art/v13-premios/win_scene.webp` (863 × 457), recorte superior (0,0,863,457), `win_title.webp`, marcos de desbloqueo y botín. |
| Equipo e inventario | `1002023421.jpg`, `1002023422.jpg` | Atlas `exec-f384b5e1-ac77-4c6e-b89b-fa59f8f0c122.png` no recuperado | `art/v13-ald-ui/header_equipment.webp`, `wood_panel.webp`, `slot.webp`, `check.webp`; el mismo atlas dio recursos para árbol, tapetes y ajustes. Se recortaron piezas y se hizo transparente únicamente el fondo oscuro conectado a los bordes. El inventario se genera por datos de partida. |
| Cueva / historia | Rediseño a partir del feedback de las pantallas de eventos | `exec-f703286f-f9f9-411d-ab3a-6ab0bbdd3b0a.png` | `art/v14-premios/cave_scene.webp` (618 × 531), recorte (650,119,1268,650); marcos de título, acción y cabecera y pie separados. La fogata y otros eventos conservan `art/story_*.webp` (508 × 508), según la decisión y resultado. |
| Mentores | Propuesta V15 de tres estilos de mazo | `exec-f835bbab-cb55-4b4b-bbcb-845d2f2a35e7.png` (862 × 1825) | `art/mentor_header.webp`, `mentor_nameplate.webp`, `mentor_hunt.webp`, `mentor_scene_rastreadora.webp`, `mentor_scene_forjador.webp`, `mentor_scene_chaman.webp` y retratos. La realización no fue una captura estática; las reglas y selección son dinámicas. |
| Cinemática | `1798520488385.jpeg` | No se generó un mockup nuevo: se reutilizó arte ilustrado del juego | V16 empleó `art/video/intro-tribu.mp4` (480 × 854); recorte original del vídeo 480 × 1030, de y=88 a y=942, para quitar barras negras. V17 sustituyó botones genéricos con `art/u_brown.webp` y `art/ui_gold_n.webp`. |

**Nota:** los JPEG duplicados se conservaron porque son envíos distintos, con su nombre respectivo. Las horas de algunas referencias son de RD; no representan horas del juego.

## 3. Fondos base anteriores (originales sin alterar y correspondencias)

Además de las capturas y los mockups, se conserva en `fondos-base-originales/` la colección original recuperable que ya estaba en `assets/originales/`. Los nueve PNG cotejan byte por byte con los originales completos de la biblioteca, mediante hashes de Git. Los cuatro primeros son fondos limpios; los cinco restantes son composiciones de referencia históricas, no fondos utilizables sin separar elementos. Los dos títulos que contienen dos puntos usan el nombre de archivo original registrado en el repo, compatible con Windows; se indica su título exacto para no perder la referencia.

| Original de imagen | Dimensiones | Archivo del juego / finalidad |
|---|---:|---|
| Claro prehistórico bajo las estrellas.png | 1536 × 1024 | `art/bg_bosque.webp`; fondo del bosque, respaldo de combate e inicio del mapa. Existe PNG simplificado histórico `art/bg_bosque.png`. |
| Claro nevado bajo aurora nocturna.png | 1536 × 1024 | `art/bg_tundra.webp`; tundra, respaldo visual. PNG histórico `art/bg_tundra.png`. |
| Claro volcánico con lava al fondo.png | 1536 × 1024 | `art/bg_volcan.webp`; volcán y respaldo visual. PNG histórico `art/bg_volcan.png`. |
| Aldea cavernícola al atardecer.png | 1536 × 1024 | `art/bg_aldea.webp`; portada/aldea antiguas y respaldo. PNG histórico `art/bg_aldea.png`. |
| Aldea de fuego prehistórica.png | 1774 × 887 | Concepto de aldea de escritorio. No existe correspondencia de recorte exacto verificada con la composición V12. |
| Aldea cavernícola y fogata central.png | 1671 × 941 | Concepto de composición de la aldea y fogata, no un recorte directo verificado de `scene.webp`. |
| Duelo tribal con cartas en abanico.png | 1672 × 941 | Boceto de combate y cartas, referencia visual, no fondo limpio en uso. |
| Tribu de Fuego: duelo en el bosque.png | 1774 × 887 | Archivo original del repo `Tribu_de_Fuego__duelo_en_el_bosque-6.png`; referencia de combate de escritorio. |
| Mapa roguelike prehistórico: bosque, tundra y volcán.png | 1672 × 941 | Archivo original del repo `Mapa_roguelike_prehist_rico__bosque__tundra_y_volc_n-9.png`; concepto inicial de ruta, NO es el atlas nuevo. |

La comparación de los cuatro PNG principales con los WebP actuales de igual tamaño dio correlación de imagen entre 0.9936 y 0.9990, confirmando que son las mismas ilustraciones, con diferencias propias de la codificación y tratamiento. El proceso original del repositorio `tools/run.py` creaba PNG de 192 × 128 con BOX, color reducido a 64 tonos sin dithering; después se recuperaron los WebP de 1536 × 1024 para calidad mayor.

### Nuevos fondos sin PNG de origen recuperado

- `art/bg_{bosque,tundra,volcan,aldea}_vertical_nuevo.webp` (941 × 1672) y `art/bg_{bosque,tundra,volcan,aldea}_horizontal_nuevo.webp` (1672 × 941): ilustraciones adaptadas por orientación, no un simple estiramiento de los cuatro originales. No se encontró el PNG sin procesar ni una trazabilidad exacta. Se conservan los ocho WebP actuales en `art/`.
- `art/map_{bosque,tundra,volcan}.webp` (720 × 720), `art/overworld_{bosque,tundra,volcan}.webp` (508 × 1024): mapas previos y fondos de exploración horizontal. La documentación V8 indica que hubo un atlas de tres terrenos y un altar, pero el archivo maestro no está recuperado.
- `art/v13map/terrain_*.webp` (512 × 1024): `qa/modules/mapa/mapa-v13-assets.py` cita el atlas `exec-f79e5d7b-d4a5-4ae5-8436-f149bdd24b27.png`, recortado en tres tercios iguales, WebP calidad 86. Su original PNG no se localizó.
- `art/reward_altar.webp` (1024 × 1024), `art/v13-premios/sanctuary.webp`, `art/v13_combat/arena_bosque.webp`, escenas `art/story_*.webp`: son archivos actuales del juego, pero no se encontraron todos sus archivos maestros de generación. No se inventó ni se recreó un PNG a partir del WebP para llamarlo original.

## 4. Código y cómo se adaptó

La publicación de Vercel ejecuta `index.html` autocontenido. Los módulos `src/game.css` y `src/game.js` son código de trabajo integrado de versiones anteriores; las últimas correcciones están en el HTML servido, no deben confundirse con una reconstrucción automáticamente sincronizada.

- `tools/run.py`, `tools/px.py`, `tools/convertir.py`: tratamiento histórico de fondos y arte.
- `qa/aldea-v12-assets.py` y `qa/aldea-v12-patch.py`: recortes de aldea, marcos independientes y posiciones de edificios. En `index.html`: `V12_TILES`, `v12rect()`, `drawVillage()`, `#village.v12-village`.
- `qa/modules/aldea-ui/v13-ald-ui-assets.py`: segmentos de portada, atlas de inventario y títulos. En `index.html`: `#title.v13-title`, `#ov.v13-equipment`, `#ov.v13-tree`, ajustes y tapetes.
- `qa/modules/mapa/mapa-v13-assets.py` y `mapa-v13-patch.py`: marco, atlas y ruta. En `index.html`: `drawMap()`, `fitWorld()`, `#mapw.geoMap`. V17 preserva la razón ancho/alto de los mapas; las posiciones de rutas, hitboxes y minimapa comparten la misma geometría.
- `qa/modules/combate/combate-v13-assets.py`: recortes, máscara y reconstrucción del tapete. En `index.html`: estilo `v13-combat-style`, `landImg()`, `layout()`, `foeScale()`. La versión V17 usa un único factor de escala para dibujar cielo y suelo, manteniendo el horizonte alineado. El fondo de bosque vertical usa `background-size:cover` y anclaje inferior.
- `qa/modules/premios/premios-v13-assets.py`, `qa/premios-v14-assets.py`, `qa/premios-v14.css`: cortes de escena, máscaras poligonales y marcos visuales. En `index.html`: `#ov.altarReward`, `#ov.immersiveStory`, `#ov.gearView`, `#ov.runSummary`; V17 aplica `cover` o `contain`, la cueva mantiene 618:531 y otras escenas cuadradas.
- `qa/v15/patch_v15.py`: selección y efectos de mentor. `qa/v17-proporciones.py`: cambios de proporciones, aldea modular, mapa y botones de intro.
- V16/V17: estilos `intro-v16-css`, `showIntroV16()` y `v17-proportions` dentro de `index.html`.

## 5. Qué salió mal y qué queda pendiente

1. En varias pantallas se superpusieron una UI antigua y una textura/imagen nueva. Los rótulos quedaban duplicados o pequeños. Los mockups no siempre fueron divididos en marcos completamente limpios.
2. Se forzó `background-size:100% 100%` o `object-fit:fill` en varias fases. En pantallas de otras proporciones el arte se estiraba; el fondo de combate llegó a dibujar cielo y suelo con escalas diferentes. V17 corrige la escala de los componentes indicados y preserva hitboxes, pero hay que volver a comprobar en móviles reales: los bordes de paneles, especialmente portada y placas decorativas, siguen con reglas heredadas y la aldea puede mostrar zonas de relleno en horizontal.
3. El preview ampliado de cartas podía ocultar vida y ataque previsto. No basta con que la carta se vea: hay que poder comparar daño con vida rival sin cerrar la inspección. Los estados apilados son demasiado pequeños y pueden invadir la zona de información. Pendiente de corregir.
4. En premios, mentores e inventario se observaron estilos mezclados, texto rozando marcos y espacios sobrantes. V14/V15 mejoraron composición, pero no se considera cerrada la auditoría visual.
5. No se pudo realizar una nueva captura automática vertical en V15–V17: faltaba el navegador local de pruebas y su descarga quedó bloqueada. En V16 se comprobó reproducción/salto y en V17 la aldea y mapa en el navegador horizontal de producción; el usuario probó móvil por su cuenta.
6. Algunos PNG de generación nuevos y el atlas de equipamiento no se recuperaron. Sus nombres conocidos están anotados donde corresponde. Las imágenes que sí se incluyen son originales comprobables; los fondos actuales comprimidos permanecen en `art/`. No se hacen pasar derivados por originales.

**Alcance:** este commit añade solamente `notas-fondos/`. No cambia `index.html`, recursos de juego, balance, código existente ni la publicación de Vercel. 

## 6. V18 · Fondos: qué quedó resuelto y qué falta (Dic 29, 2026)

Revisado contra el código y las imágenes, en 390×844, 360×740, 390×664 (iPhone con barras), 844×390, 1440×900 y 1920×1080. Hojas antes/después: `qa/v18-fondos/hojas/` (fuera del repo, en la máquina de trabajo). Las notas de arriba eran de otra IA; esto es lo que se comprobó.

**Correcciones a las notas de arriba**
- `src/game.js` y `src/game.css` sí son ahora la fuente (desde V18 `index.html` se arma con `tools/build.py`); los bloques `v13-*`, `v14-*`, `v15-*`, `v17-proportions` siguen solo dentro de `index.html` y se pisan desde `src/v18-*.css`.
- `art/v12/scene.webp` y `art/v13-ald-ui/title_bg.webp` tienen huecos con alfa donde van las piezas; debajo del alfa hay basura de color (restos del recorte). No se puede usar su RGB tal cual: hay que componer sobre un color o sobre las piezas.
- La escena de la aldea NO es un recorte de `bg_aldea.webp` ni de los `*_nuevo` (comparado por correlación): solo coincide con el diseño de referencia `exec-fd8ac67d…`, cuyo cielo de arriba trae pintada la cabecera. Por eso el margen se generó del borde de la propia escena.

**Resuelto (V18)**
1. Ningún fondo se estira. La portada vertical estaba a `100% 100%`: en 390×664 se deformaba ~20 %. Ahora `#title` mantiene 879:1790 y `art/v18/portada_v18_ext.webp` (1479×2230, margen 300/220 px) cubre lo que sobra.
2. Aldea: franjas de `bg_aldea_vertical_nuevo` (otro dibujo, otra escala) arriba en PC y a los lados en horizontal. Ahora `art/v18/aldea_v18_ext.webp` (1135×1028, escena + edificios + 128 px por lado) va dentro de la composición (`::before`), así que escala con ella; si la zona es más ancha, se recorta cielo/follaje (máx. 22 %).
3. Portada PC/horizontal: `landImg()` la anclaba abajo; en 844×390 no había cielo. `v18TitleTop()` deja el horizonte al 58 %.
4. Premio de carta PC/horizontal: caja con foto del altar sobre color plano. Ahora `art/v18/premio_v18_horizontal.webp` (2048×1024, altar al 64 %) es el fondo entero y cae bajo las cartas.
5. Fogata, cueva/eventos, mentor, objeto nuevo, resumen de cacería en PC/horizontal: color plano → paisaje del lugar (`bg_aldea/bosque/tundra/volcan.webp`) oscurecido, elegido por CSS (`:has(#fight.on[data-v13-zone])` / `.geoViewport.biomeN`).
6. Mapa PC/horizontal: asomaba `map_*.webp` en la franja de abajo; ahora barra lisa oscura.
- Cómo se generan: `python3 tools/v18_fondos.py` (reflejo corto de la orilla y oscurecido en escalones de 4 px para que siga siendo pixel art; no es desenfoque).

**Pendiente**
- Mapa en PC: `fitWorld()` hace el mundo tan ancho como la pantalla (`width=max(W,H*ratio)`), así que `overworld_*.webp` (508×1024) se amplía ×2.8 en 1440 y ×3.8 en 1920 y se ve blando (el WebP original ya es blando; `image-rendering:pixelated` ya estaba). Hace falta, en la lógica del mapa: limitar la ampliación (p. ej. alto del mundo ≤ 2× el visor y centrar) o un terreno horizontal nuevo a 1672×941 generado en ChatGPT. No se tocó porque `fitWorld/drawMap` es de otro agente.
- En 1920×1080 las pantallas encima (mentor, fogata, cueva, objeto, resumen) siguen siendo cajas pequeñas en el centro: el fondo ya no es plano, pero el contenido no escala. Es maquetación, no fondo.
- Mentor en 844×390: los textos de las tres tarjetas se montan unos sobre otros (maquetación V15, no fondo).
- Pelea en 844×390: la zona libre mide ~185 px; en tundra y volcán se pierde casi todo el cielo (la aurora). Para verlo haría falta un fondo panorámico más ancho que 16:9 (≈ 21:9) generado aparte.
- Eventos en vertical: el dibujo cuadrado arriba y debajo marrón liso; la referencia `exec-f703286f…` (panel derecho) pone la escena a pantalla completa con el texto encima. Requiere cambiar la maquetación de `immersiveScene`.
- Los `*_vertical_nuevo` tienen dos tercios de suelo vacío; en peleas verticales solo se ve el tercio de arriba más algo de suelo, bien, pero si se usan en otra pantalla vertical quedará un suelo enorme sin detalle.
