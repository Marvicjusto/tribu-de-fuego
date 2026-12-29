# Tribu de Fuego · Documento de traspaso (29 de diciembre de 2026)

Pega este documento entero en ChatGPT. Al final están los prompts de imágenes, listos para empezar.

## 1. Qué es y dónde está

- **Juego:** roguelike de cartas (deckbuilder) en pixel art sobre cavernícolas. Cuidas tu aldea, sales de cacería por un mapa de nodos, peleas 1 contra 1 con cartas contra animales y tribus rivales que también juegan cartas, vuelves con recursos y mejoras la tribu.
- **Plataforma:** página web en un solo archivo (HTML, CSS y JS sin framework). Se prueba en celular vertical; PC y horizontal no son prioridad ahora.
- **Repo:** https://github.com/Marvicjusto/tribu-de-fuego
  - `main`: la V17 de antes, más la carpeta `notas-fondos/`. Es la que está publicada en https://tribu-de-fuego-visual.vercel.app. No se tocó.
  - `premium-v18`: la versión nueva que funciona (entregas 1 a 6). Es la buena.
  - `v19-mundo`, `v19-cartas`, `v19-historia`: trabajo de la V19 a medias, sin probar y sin unir.
- **Prueba de la V18:** está en un proyecto de Vercel aparte, `tribu-de-fuego-v18`, en la cuenta de Marvic. La versión publicada no cambió. Cada despliegue de prueba se abre con un enlace para compartir que dura 23 horas; el último fue la entrega 6 (commit 353a70d).

## 2. Qué se hizo desde que me pasaron el proyecto

1. **Auditoría** (otro hilo): 3 cacerías jugadas, el código leído y 5 cambios priorizados. El combate se resolvía con "juega lo barato primero" y las muertes llegaban por daño del rival que no se veía venir.
2. **Orden del código:** `src/` estaba atrasado frente a `index.html`, y armar el juego borraba la V17. Sincronicé `src/` con la V17 y reescribí `tools/build.py`. Ahora `src/` es la fuente y `index.html` se arma solo.
3. **Librería de animación:** GSAP 3.15 con Flip y CustomEase, en `lib/`. Es la más usada en juegos web comerciales y es gratis con todos sus plugins desde 2025.
4. **Trabajo en paralelo:** cada parte en su rama y su carpeta de trabajo (git worktree), con un agente por parte. Yo unía las ramas una a una, hacía una prueba corta en celular, subía a GitHub y daba un enlace por entrega.
5. **Entregas de la V18** (todas en `premium-v18`):
   1. **Jugabilidad:**
      - El rival enseña el total de su turno (daño, Bloqueo y cuántas cartas trae). En la simulación, 0 turnos con más daño del anunciado.
      - La Racha sube solo si alternas tipo de carta.
      - Los rivales normales del Bosque tienen +35% de vida.
      - Mentores con regla: Rastreadora, la primera carta guardada que juegas cada turno cuesta 1 menos. Forjador, el Bloqueo no se pierde. Chamán, la Quema del rival no baja.
      - Leyes de jefe: Colmillo Rojo gana Furia si juegas 3 cartas o más; al Mamut lanudo los golpes de menos de 6 le hacen 0; tu Quema sobre el Mamut de lava te quema a ti.
      - Botín: el jefe da más que una élite. Caza rápida por turnos y ¡Remate!.
      - Cartas con su número real, Tambor sin el bug del costo, un solo término ("Bloqueo") y el clima avisado un turno antes.
   2. **Tutorial, historia y mapa:** Historia de 4 viñetas, primera pelea guiada, consejos de una línea la primera vez, mapa que se arrastra con el dedo y el video de intro nuevo en vertical.
   3. **Animaciones:** robar en arco, jugar con impulso e impacto, carta del rival que se voltea, números que esquivan los banners, fundidos entre pantallas y premio que se revela.
   4. **Fondos:** usan los originales de `notas-fondos/` y nada sale estirado.
   5. **Carga liviana:** en tu celular no cargaba. Las imágenes pasaron de 23 MB a 10.5 MB, los fondos se bajan solo cuando hacen falta, la página baja 4.3 MB al abrir en vez de 8.4 MB, y el video pasó de 6.4 MB a 3.5 MB, sale solo la primera vez y arranca en silencio si el sonido está bloqueado.
   6. **Interfaz:**
      - Un clic o un segundo toque juega la carta.
      - Mano en abanico.
      - El fin de turno no se come el clic.
      - El mazo va en 3 columnas.
      - La carta del rival ya no se queda flotando en el mapa.
   7. **Balance:** el Forjador conserva todo su Bloqueo. El Volcán tiene menos vida y daño: con la aldea mejorada, cacerías ganadas de 5% a 11%.
   8. **Pelea en celular:**
      - Caras y vidas siempre a la vista; la causa era la barra del navegador en Android.
      - Cartas más grandes y en arco.
      - Racha fija debajo de tu vida.
      - Robar y barajar visibles.
      - Jefes más grandes.
      - Gestos del héroe por tipo de carta, rival "golpeado" y vida con trozo blanco.
      - Golpe final con destello y cámara lenta.
   9. **Aldea:**
      - Se elige el mentor dentro de la aldea.
      - El mentor se ve en el mapa y en la pelea, y reacciona cuando actúa su regla.
      - Edificios construidos frente a sin construir, recursos que vuelan al mejorar y pantalla de ¡Nuevo! con puntos.
6. **Plan grande V19** (Claude Doc "Tribu de Fuego · Plan grande (V19)", https://claude.ai/artifact/WTRLSF1UDYrARQZLdLmBep):
   - Visión: la última tribu humana guarda el Fuego Común en un mundo donde las bestias también piensan. Hay 3 facciones: Clan Colmillo (Colmillo Rojo es humano y se volvió bestia), Pueblo del Mamut y Culto de la Brasa.
   - Qué entra, qué se pospone y qué se descarta, en 7 fases.
   - 46 imágenes pedidas.
7. **V19 a medias:** 3 agentes empezaron mundo y enemigos, cartas y economía, e historia y eventos. Un corte de uso los paró. Su trabajo está guardado tal cual en las ramas `v19-*`, sin probar ni unir.

## 3. Qué falta, qué está a medias y qué está roto

### A medias en las ramas v19 (sin probar, sin unir)
- **`v19-mundo`** (unas 950 líneas nuevas):
  - Mapa en 3 tramos con minijefe, rama comprometida y jefe obligatorio.
  - Palabras clave y versiones de rivales.
  - Jefes con fases y golpe definitivo.
  - Frases según el progreso, Tótem de vidas extra y clima por tramo.
  - No sé qué parte quedó terminada: hay que revisarlo con `git diff premium-v18 v19-mundo`.
- **`v19-cartas`** (unas 610 líneas):
  - Etiquetas, cartas nuevas (Congelar, Quemar carta, Sangre por energía, Vaciar la mano, Rastrear y cartas de orden).
  - Mochila en la aldea, recursos con sentido propio, edificios frente al Árbol, bordes y pinturas desbloqueables, y marco de carta mejorado con CSS.
  - Parcial.
- **`v19-historia`** (unas 520 líneas): historia nueva, introducción por facción, eventos con riesgo, carta a la fogata, objetivos de tramo y línea reactiva al volver a la aldea. Parcial.

### Lo que Marvic pidió hoy y no se hizo
1. **Gestos de la mano (bug):** ver la carta choca con deslizar el dedo para recorrer la mano. Lo que pidió:
   - Mantener el dedo presionado amplía la carta, y al soltar vuelve a su tamaño.
   - Deslizar a izquierda o derecha levanta la carta bajo el dedo en su sitio del abanico, sin la vista grande.
   - Ningún gesto debe jugar una carta por error.
2. **Números de daño y combo tipo Balatro:** "¡pam, pam!", "Combo ×2". El número crece y se sacude más cuanto más alto es el daño. El combo se rompe cuando el rival te pega.
3. **Maldiciones con más peso:** que cuesten más energía y estorben de verdad.
4. **Animaciones de habilidades y cartas raras:** un fondo de pixel art por capas que se mueve cuando se usa la habilidad (sensación de velocidad).
5. **Rastreador de recursos:** un botón en la aldea y en el mapa para ver qué recursos faltan para construir o mejorar algo, y poder marcar un objetivo.
6. **Armas fabricadas en la aldea:** encontrarlas hechas en la cacería debe ser raro.
   - Cada arma cambia la forma de jugar: solo mejora las cartas de su tipo (la lanza no mejora un puñetazo) y tiene un efecto bueno y uno malo.
   - Su idea más grande: que las armas sean cartas o mazos, como en Hades, donde cambiar de arma cambia cómo juegas. Ver cómo lo hace Slay the Spire.
7. **Botín siempre:** los rivales sueltan restos (grasa, colmillo, piel, palo) que sirven para fabricar cosas concretas, por ejemplo grasa para hacer flecha de fuego.
8. De sus notas de la madrugada, todavía sin hacer:
   - Fondos animados por capas para el inicio y la aldea, con paralaje leve.
   - 2 cuadros mínimo por rival.
   - Encuentros con personajes.
   - Panel de testers simulados y caza de bugs en vertical.

### Problemas conocidos en premium-v18
- Con 7 u 8 cartas en la mano solo se ve el costo y un trozo de cada una.
- Los gestos de golpe son movimientos del dibujo quieto: se leen, pero son sutiles. Falta arte en cuadros.
- El mentor en la pelea es pequeño y mira de frente: falta arte de espaldas.
- Los números de daño a veces caen sobre la cara del rival.
- La cámara lenta del golpe final no se probó en un teléfono real.
- En el navegador de prueba sin GPU, el fondo animado de la pelea (`#amb` y el canvas `#fland`) es muy pesado. Puede dar tirones en un Android flojo; hay que revisarlo.

## 4. Archivos y cómo trabajar

- `src/game.js`: todo el juego. **Ojo: todo el archivo está dentro de un bloque `{ ... }`.** Un script externo no puede reemplazar sus funciones, así que el código nuevo va dentro de `game.js`.
- `src/game.css`: estilos base.
- `src/v18-*.css` y `src/v19-*.css`: estilos nuevos por área. `build.py` los mete solos.
- `index.html`: se arma con `python3 tools/build.py`. **Nunca se edita a mano.** Lo único fijo a mano es el `<video>` de la intro.
- `lib/`: GSAP, Flip y CustomEase.
- `art/`: sprites y fondos en WebP. `art/video/intro-tribu-v2.mp4` es la intro.
- `tests/`:
  - `bots.js`: bots en jsdom que juegan por `window.__tribu.play(i)`.
  - `medir.js` y `analiza.js`: números de balance.
  - El simulador rápido `sim.js` está en la rama `v18b-balance`. Corre cientos de cacerías en segundos; se usa con `--jobs 2`.
- `docs/`: GDD, CHANGELOG, DECISIONS y ARCHITECTURE.
- `notas-fondos/`: originales de los fondos y FONDOS.md.
- **No tocar:**
  - La clave de guardado `tribu_fuego_v1`.
  - Los ids de CARDS, FOES, ITEMS y TREE, y el orden de SLOTS, porque rompen el progreso.
  - La carpeta `assets/originales/`.
- **Reglas de diseño que no se cambian sin preguntar:**
  - Mano en abanico.
  - Rival con energía y mazo propios, con cartas boca abajo.
  - Aldea sin cartas en pantalla.
  - Mapa de nodos.
  - Árbol de la tribu.
  - Peleas cortas.
- **Gusto de Marvic:**
  - Nada tapa textos ni caras.
  - Nada de cajas ni cápsulas.
  - Fondos oscuros y colores vivos.
  - Animaciones que se reproducen solas.
  - Textos cortos en español.
  - Criterio duro al revisar.
  - Informes con porcentaje de avance, sin saludo y sin pregunta al final.

## 5. Prompts de imágenes para ChatGPT

### Cómo usarlos
1. Un chat por grupo. En cada prompt adjunta **una captura del juego actual** (por ejemplo, la pelea en el celular) y **el sprite actual del personaje o rival** que corresponda. Sacas los sprites de la carpeta `art/` del repo, como `hero.webp`, `jefe.webp` o `lobo.webp`.
2. Pega el prompt tal cual. Si sale con fondo, borroso o con texto, responde: "Repite exactamente igual, con fondo transparente, píxeles cuadrados nítidos y sin texto."
3. Para cuadros de animación, genera **un cuadro por imagen** con la misma pose base y cambia solo lo que dice el prompt. ChatGPT mantiene mejor el personaje así que en una tira.
4. Nombra cada archivo como dice el prompt y súbelo al repo, a `notas-fondos/nuevas/`, o pásaselo a Claude.

### Bloque de estilo (pégalo al inicio de CADA prompt)
```
ESTILO OBLIGATORIO: pixel art de videojuego comercial, el MISMO estilo, tamaño de píxel, paleta y sombreado que la captura del juego y el sprite adjuntos (cópialos con exactitud; no cambies el diseño del personaje). Píxeles cuadrados nítidos, sin anti-aliasing, sin desenfoque, sin degradados suaves. Contorno oscuro de 1 píxel alrededor de la silueta. Luz desde arriba a la izquierda. Colores vivos sobre fondo oscuro. Fondo 100% transparente (PNG con canal alfa) salvo que el prompt diga "fondo opaco". Sin texto, sin números, sin marco, sin firma, sin marca de agua. Mismo encuadre y escala que el sprite adjunto, para que los cuadros encajen uno encima del otro.
```

### A. Héroe (adjunta `art/hero.webp`), PNG de 415×480 cada cuadro
1. `hero-golpe-1.png` a `hero-golpe-4.png`: "El mismo cavernícola de espaldas en tres cuartos mirando a la derecha. Cuadro 1: carga el garrote hacia atrás. Cuadro 2: da un paso adelante. Cuadro 3: el garrote golpea al frente con un arco de movimiento. Cuadro 4: vuelve a la guardia."
2. `hero-lanzar-1.png` a `hero-lanzar-4.png`: "Mismo personaje. Cuadro 1: echa el brazo atrás con una antorcha. Cuadro 2: torso girado. Cuadro 3: brazo extendido soltando la antorcha. Cuadro 4: mano vacía, vuelve a la guardia."
3. `hero-cubrirse-1.png` y `hero-cubrirse-2.png`: "Mismo personaje agachado y con los brazos cruzados frente a la cara, con una piel de oso como escudo. Cuadro 2: el mismo, recibiendo un impacto, con el cuerpo un poco hacia atrás."
4. `hero-curar-1.png` a `hero-curar-3.png`: "Mismo personaje comiendo un trozo de carne asada. Cuadro 1: la lleva a la boca. Cuadro 2: muerde. Cuadro 3: sonríe con energía y el pecho inflado."
5. `hero-golpeado-1.png` y `hero-golpeado-2.png`: "Mismo personaje recibiendo un golpe: retrocede con los ojos cerrados y una mueca. Cuadro 2: se recupera, con los pies firmes."
6. `hero-caer-1.png` a `hero-caer-4.png`: "Mismo personaje cayendo de rodillas y apoyándose en el garrote. En los cuadros 3 y 4 se levanta con el pecho brillando en naranja, como si un tótem lo salvara."

### B. Jefes (adjunta su sprite actual)
7. `jefe-colmillo-fase2.png` (531×560, adjunta `art/jefe.webp`): "Colmillo Rojo, guerrero humano con pelo rojo, pieles y huesos. Fase 2: furioso, ojos brillando en rojo, pintura de guerra fresca, garrote en alto, vapor de rabia saliéndole del cuerpo."
8. `jefe-colmillo-ulti.png` (531×560): "Colmillo Rojo cargando su golpe definitivo: aúlla al cielo con el garrote en las dos manos, con dos lobos sombra a sus costados."
9. `mamut-golpeado.png` y `mamut-ulti.png` (644×560, adjunta `art/mamut.webp`): "Mamut lanudo. Golpeado: echa la cabeza atrás con los ojos cerrados. Golpe definitivo: se alza sobre las patas traseras con hielo bajo las patas."
10. `mamutL-golpeado.png` y `mamutL-ulti.png` (621×560, adjunta `art/mamutL.webp`): "Mamut de lava. Golpeado: grietas de lava que se abren en la piel. Golpe definitivo: ruge con lava saliéndole de la boca y del lomo."

### C. Rivales (adjunta el sprite de cada uno), 2 cuadros, mismo tamaño que su sprite
11. Para cada rival, `<id>-golpe.png` ("el mismo animal o guerrero lanzando su ataque, con el cuerpo hacia adelante") y `<id>-golpeado.png` ("el mismo, retrocediendo por un golpe, con los ojos cerrados"). Lista de ids y tamaños:
    - lobo 446×440, loboB 480×440
    - jabali 495×440, jabaliF 560×430
    - guerrero 369×440, guerreroB y guerreroF 482×440
    - lanzador 419×440, chaman 443×440
    - vibora 439×440, viboraB 366×440
    - mono 442×440
    - escarabajo 504×440, escarabajoF 560×401
    - murcielago 526×440, murcielagoB 560×354
    - tigre 459×440, tigreF 560×427
    - oso 541×560, osoB 609×560

### D. Minijefes y soldados nuevos (adjunta una captura de la pelea y un rival parecido como guía de escala)
12. `serpiente-gigante.png` (560×440): "Serpiente gigante del pantano, minijefe del bosque, verde oscuro con escamas doradas, enroscada y lista para atacar." Más `-golpe` y `-golpeado`.
13. `soldado-clan.png` (420×440): "Soldado humano del Clan Colmillo: piel de lobo en la cabeza, lanza y escudo de hueso, pintura roja." Más 2 cuadros.
14. `rastreador-clan.png` (480×440): "Rastreador del Clan Colmillo con un perro lobo atado con una cuerda." Más 2 cuadros.
15. `anciano-mamut.png` (560×500): "Anciano del Pueblo del Mamut: un mamut viejo y sabio, de pie sobre dos patas, con collares de hueso y una manta tejida." Más 2 cuadros.
16. `sacerdote-brasa.png` (480×480): "Sacerdote del Culto de la Brasa: humano encorvado con máscara de obsidiana, cuencos con brasas y túnica quemada." Más 2 cuadros.

### E. Mentores (adjunta `art/mentor_<nombre>.webp`)
17. `mentor-<rastreadora|forjador|chaman>-pelea-1..4.png` (256×256): "El mismo mentor, de espaldas en tres cuartos mirando a la derecha como el héroe, en reposo y respirando (4 cuadros)."
18. `mentor-<nombre>-reaccion-1..4.png` (256×256): "Chamán alza el bastón con fuego; Forjador golpea su escudo con el martillo; Rastreadora tensa el arco."

### F. Fondos por capas, inicio y aldea (adjunta `art/bg_aldea_vertical_nuevo.webp` y la pantalla de inicio), vertical 941×1672
19. `aldea-capa-lejos.png`, fondo opaco: "Solo el cielo del atardecer morado y naranja, el sol y las montañas lejanas, del mismo paisaje adjunto. Sin árboles cercanos ni aldea."
20. `aldea-capa-medio.png`, transparente: "Solo los árboles medios, la cascada y las chozas lejanas del mismo paisaje, con el cielo transparente."
21. `aldea-capa-cerca.png`, transparente: "Solo las plantas, flores y rocas del primer plano, en los bordes de abajo y a los lados, con el centro transparente."
22. Lo mismo para la pantalla de inicio: `inicio-capa-lejos.png`, `inicio-capa-medio.png` y `inicio-capa-cerca.png`.
23. **Ciclos para animar los fondos:**
    - `aves-1..6.png` (48×32): "Un ave en vuelo, 6 cuadros del aleteo."
    - `cascada-1..8.png` (96×192): "Agua de cascada cayendo, 8 cuadros en bucle."
    - `hojas-1..6.png` (24×24): "Una hoja girando al viento."
    - `humo-1..8.png` (32×32): "Humo de fogata."
    - `chispa-1..6.png` (16×16): "Brasa que sube."

### G. Fondos de habilidad y de cartas raras (capas para animar al usarlas), 720×400
24. `hab-fuego-lejos.png` (opaco) y `hab-fuego-cerca.png` (transparente): "Fondo de acción para una habilidad de fuego: rayas de velocidad naranja y lenguas de fuego que salen del centro hacia los bordes, en dos capas, una lejana y una cercana."
25. Lo mismo para `hab-armas` (rayas plateadas y destellos de golpe), `hab-defensa` (círculo de piedra y escudos azules) y `hab-caza` (huellas y hojas que pasan rápido, en verde).
26. `rara-brillo-1..6.png` (400×600, transparente): "Destello dorado que recorre el borde de una carta, 6 cuadros, solo el brillo."

### H. Cartas
27. Marcos nuevos, uno por tipo (400×600, transparente en el centro para el dibujo y el texto): `marco-ataque.png` (piedra y cuero rojo), `marco-defensa.png` (piedra y azul), `marco-habilidad.png` (madera y verde), `marco-poder.png` (hueso y morado) y `marco-maldicion.png` (madera podrida, negro y verde enfermo). "Marco de carta de juego en pixel art, con espacio arriba a la izquierda para el costo, una franja para el nombre, una ventana grande para el dibujo y una zona de texto abajo. Sin texto."
28. `reverso-carta.png` (400×600): "Reverso de carta con la fogata de la tribu en el centro, piedra tallada y cuero."
29. Dibujos de cartas nuevas (480×318, fondo opaco, como los dibujos actuales; adjunta `art/k_antorcha.webp` de guía): `k_congelar` (el héroe sopla hielo sobre la garra de una bestia), `k_quemar_carta` (una carta del rival ardiendo en la fogata), `k_sangre_energia` (el héroe se corta la palma y una luz naranja le sube por el brazo), `k_vaciar_mano` (el héroe lanza todas sus piedras a la vez), `k_rastrear` (el héroe agachado leyendo huellas en el barro), `k_flecha_fuego` (una flecha con punta de grasa ardiendo).
30. 3 bordes especiales (400×600, solo el marco): `borde-bosque` (lianas y hojas), `borde-tundra` (hielo y pieles) y `borde-volcan` (obsidiana y brasas).

### I. Aldea e interfaz
31. Terreno sin construir para los 6 edificios, con el suelo transparente: choza 329×225, tótem 196×231, taller 296×216, empalizada 256×210, hoguera 200×208 y despensa 279×211. "Terreno marcado para construir, con estacas, cuerdas, piedras apiladas y un poco de andamio de madera."
32. Hoguera, Choza y Tótem en nivel medio y máximo, a los mismos tamaños: "más grande, con más detalle, adornos de hueso y fuego más vivo".
33. Aldea en 3 eras (941×1672, opaco): campamento, poblado y villa, del mismo paisaje de la aldea.
34. Iconos de etiqueta (96×96): `tag-fuego`, `tag-bloqueo`, `tag-vida`, `tag-piedra`, `tag-bestia` y `tag-veneno`.
35. `totem-vida.png` y `totem-vida-roto.png` (96×96): un pequeño tótem tallado con una llama, entero y partido.
36. Restos para fabricar (96×96): `resto-grasa`, `resto-colmillo`, `resto-piel` y `resto-palo`.
37. Armas fabricadas, una por tipo (200×200, adjunta `art/o_lanza.webp` de guía): `arma-garrote`, `arma-lanza`, `arma-hacha`, `arma-escudo` y `arma-arco`.
38. `placa-nuevo.png` (600×160, sin texto): placa de madera y piedra para el aviso de "¡Nuevo!".

### J. Historia
39. Una ilustración por facción (508×508, opaca), como las escenas actuales:
    - `faccion-colmillo`: Colmillo Rojo con sus guerreros y lobos frente a una hoguera robada.
    - `faccion-mamut`: el Pueblo del Mamut en la nieve, con prendas y amuletos.
    - `faccion-brasa`: el Culto de la Brasa alrededor de un cráter de lava.
40. `fuego-comun-1..3.png` (508×508): la hoguera de la tribu en 3 tamaños (pequeña, media y grande), con la tribu alrededor.

**Si quieres empezar por poco:** genera primero el 1, el 2, el 5, el 7, el 27, el 12 y las capas 19 a 21. Eso es lo que más cambia cómo se siente el juego.
