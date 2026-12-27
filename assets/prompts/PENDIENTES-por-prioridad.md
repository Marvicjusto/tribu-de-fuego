# Tribu de Fuego · Lo que falta por generar, por prioridad

Adjunta **REFERENCIA-ESTILO-adjuntar-siempre.png** en CADA prompt. Súbeme cada PNG aquí en el chat con su nombre exacto.

## Cómo funciona el juego (los dibujos tienen que respetar esto)
- **Pelea:** tu mano de cartas sale arqueada abajo, en abanico. El juego inclina cada carta, así que los marcos se dibujan rectos y de frente.
- **Rival:** tiene su propia energía (orbe rojo) y su propio mazo. Sus cartas están boca abajo hasta que las juega; solo el color del reverso dice si viene ataque, defensa o truco, para que puedas planear.
- **Aldea:** sin cartas en pantalla, solo edificios, recursos y botones.
- **Mapa:** nodos ramificados; en cada paso eliges entre 2 caminos hasta el jefe.
- **Árbol de habilidades y pasivas:** todavía NO existe en el juego (hoy se mejora con edificios y objetos con nivel). Lo construyo yo; los dibujos que necesita están al final de este archivo.
- Lo que salga escrito en una imagen de ChatGPT (números, efectos) es de ejemplo: las reglas las pone el juego.


## Estado de los dibujos (27 de diciembre)

**Ya encontrado e integrado:** ninguno todavía. El juego usa el arte que dibujé yo.

**Encontrado, pero necesita ajustes:** ninguno aquí. Los 3 que tienes en Escritorio\Cavernicola (hero-espalda, hero-frente y hero con garrote) no los puedo abrir desde aquí; cuando los subas pasan a esta lista.

**Generado antes, pero no localizado** (lo hiciste en ChatGPT; tiene que estar en tu ChatGPT o en tu PC). Súbelos con estos nombres:
- Héroe: hero-espalda.png, hero-frente.png
- Armas: arma-garrote.png, arma-hueso.png, arma-lanza.png, arma-hacha.png
- Equipo: eq-craneo.png, eq-plumas.png, eq-cuernos.png, eq-capa-lobo.png, eq-capa-oso.png, eq-costillas.png, eq-colmillos.png, eq-ambar.png, eq-sol.png
- Humanos: guerrero-hueso.png, lanzador.png, chaman-rival.png, jefe-colmillo-rojo.png
- Animales: lobo-gris.png, jabali.png, dientes-de-sable.png, oso-cavernario.png, vibora.png, mono-ladron.png, escarabajo-coraza.png, murcielago.png, mamut-lanudo.png
- Variantes: lobo-de-nieve.png, jabali-de-brasa.png, guerrero-escarcha.png, guerrero-ceniza.png, tigre-de-ceniza.png, oso-polar.png, vibora-de-cristal.png, escarabajo-de-lava.png, murcielago-de-hielo.png, mamut-de-lava.png
- Aldea: b-fogata.png, b-choza.png, b-totem.png, b-muralla.png, b-taller.png, b-estante.png
- Íconos: iconos-1.png, iconos-2.png
- Fondos: fondo-bosque.png, fondo-tundra.png, fondo-volcan.png, fondo-aldea.png

En ChatGPT las encuentras en el menú de la izquierda, en Biblioteca (o Imágenes): ahí están todas las que generó, y desde ahí se descargan una por una.

**Falta generar:** las 82 de las cartas (archivo PROMPTS-cartas.md) y las 18 de la interfaz de abajo.

## Orden recomendado
1. **Subir lo que ya generaste**, empezando por el héroe, los enemigos y los fondos. Es lo que más cambia cómo se ve el juego.
2. **Marcos y reversos de carta** (PROMPTS-cartas.md, grupos 1 y 2): 10 imágenes, y cambian la pantalla de pelea entera.
3. **Interfaz** (abajo): botones, paneles, barra de vida, energía tuya y del rival, mapa, logo y árbol de habilidades.
4. **Dibujos de tus 30 cartas** (PROMPTS-cartas.md, grupo 4).
5. **Íconos de carta** (PROMPTS-cartas.md, grupo 3).
6. **Dibujos de las 41 cartas del rival** (PROMPTS-cartas.md, grupo 5). Lo último.

## Prompts de la interfaz

### boton-turno.png
Para qué es: botón Terminar turno (el juego le escribe el texto encima). Tamaño: 1024x512.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 64x32 píxeles, ampliada sin suavizado a 1024x512 px: cada píxel es un bloque cuadrado de 16x16 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Botón grande de juego hecho de piedra tallada con correas de cuero en los lados, rectangular y ancho, con un centro liso y plano de color #3e2731 para poner texto encima. Vista totalmente de frente, plana. Fuera del botón, transparente. Entrega un PNG de 1024x512 llamado boton-turno.png.
```

### boton-turno-brillo.png
Para qué es: el mismo botón cuando ya no te quedan jugadas y brilla para que lo toques. Tamaño: 1024x512. Adjunta también boton-turno.png.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 64x32 píxeles, ampliada sin suavizado a 1024x512 px: cada píxel es un bloque cuadrado de 16x16 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. El mismo botón de la imagen adjunta, idéntico en forma y tamaño, pero encendido: el borde de piedra con brasas naranjas y doradas (#f77622, #feae34, #fee761) y el centro liso #a22633. Fuera del botón, transparente. Entrega un PNG de 1024x512 llamado boton-turno-brillo.png.
```

### boton-chico.png
Para qué es: botones secundarios (Carne seca, Saltar, Volver). Tamaño: 1024x512.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 64x32 píxeles, ampliada sin suavizado a 1024x512 px: cada píxel es un bloque cuadrado de 16x16 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Botón de juego más simple de cuero cosido con bordes de hueso, rectangular, centro liso #262b44 para poner texto encima. Vista totalmente de frente, plana. Fuera del botón, transparente. Entrega un PNG de 1024x512 llamado boton-chico.png.
```

### panel.png
Para qué es: ventanas que salen encima: recompensas, tienda, aldea, fin de cacería. Tamaño: 1536x1024.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 96x64 píxeles, ampliada sin suavizado a 1536x1024 px: cada píxel es un bloque cuadrado de 16x16 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Panel o ventana de juego hecho de una losa de piedra oscura #262b44 con marco de troncos y cuero atado en las esquinas, huesos pequeños en las 4 esquinas. El centro es liso y plano, un solo color #181425, para poner texto y cartas encima. Las 4 esquinas y los 4 bordes deben ser iguales entre sí para poder estirar el panel. Vista totalmente de frente, plana. Fuera del panel, transparente. Entrega un PNG de 1536x1024 llamado panel.png.
```

### barra-vida.png
Para qué es: marco de la barra de vida (el juego pone el relleno rojo y verde por dentro). Tamaño: 1024x256.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 64x16 píxeles, ampliada sin suavizado a 1024x256 px: cada píxel es un bloque cuadrado de 16x16 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Marco horizontal largo de barra de vida hecho de hueso y cuero, con un corazón rojo pequeño en el extremo izquierdo; el interior de la barra es un hueco rectangular 100% transparente. Vista totalmente de frente, plana. Fuera del marco, transparente. Entrega un PNG de 1024x256 llamado barra-vida.png.
```

### orbe-energia.png
Para qué es: el contador grande de energía (el juego le pone el número encima). Tamaño: 1024x1024.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Orbe redondo de energía: piedra tallada con una brasa dorada brillante en el centro (#f77622, #feae34, #fee761), el centro liso para poner un número encima. Vista de frente. Fuera del orbe, transparente. Entrega un PNG de 1024x1024 llamado orbe-energia.png.
```

### orbe-energia-vacio.png
Para qué es: el mismo orbe cuando te quedas sin energía. Tamaño: 1024x1024. Adjunta también orbe-energia.png.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. El mismo orbe de la imagen adjunta, idéntico en forma, pero apagado: brasa gris y fría (#3a4466, #5a6988). Fuera del orbe, transparente. Entrega un PNG de 1024x1024 llamado orbe-energia-vacio.png.
```

### cinta.png
Para qué es: la cinta de los avisos grandes (¡A pelear!, ¡JEFE!, Tu turno). Tamaño: 1536x512.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 96x32 píxeles, ampliada sin suavizado a 1536x512 px: cada píxel es un bloque cuadrado de 16x16 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Cinta horizontal larga de cuero rojo #a22633 con los extremos cortados en forma de cola de golondrina y costuras claras, el centro liso para poner texto encima. Vista totalmente de frente, plana. Fuera de la cinta, transparente. Entrega un PNG de 1536x512 llamado cinta.png.
```

### mapa-fondo.png
Para qué es: el fondo del mapa de la ruta de la cacería. Tamaño: 1536x1024.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 192x128 píxeles, ampliada sin suavizado a 1536x1024 px: cada píxel es un bloque cuadrado de 8x8 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Sin texto, sin letras, sin números, sin firma, sin marca de agua. Mapa dibujado sobre una piel de animal curtida, vista desde arriba, en tonos oscuros (#3e2731, #733e39, #b86f50) para que los íconos de colores resalten encima: pequeños dibujos de montañas, árboles, ríos y huellas de animales en las orillas, el centro despejado. Llena todo el cuadro hasta los bordes. Entrega un PNG de 1536x1024 llamado mapa-fondo.png.
```

### nodo-mapa.png
Para qué es: el círculo de cada parada del mapa (el ícono de pelea, fogata o jefe va encima). Tamaño: 1024x1024.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Círculo de piedra con un borde de cuerda, el centro liso #262b44 para poner un ícono encima. Vista desde arriba. Fuera del círculo, transparente. Entrega un PNG de 1024x1024 llamado nodo-mapa.png.
```

### nodo-mapa-actual.png
Para qué es: el círculo de la parada donde estás ahora. Tamaño: 1024x1024. Adjunta también nodo-mapa.png.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. El mismo círculo de la imagen adjunta, idéntico en forma, pero con el borde encendido en dorado y naranja y unas brasas alrededor. Fuera del círculo, transparente. Entrega un PNG de 1024x1024 llamado nodo-mapa-actual.png.
```

### logo.png
Para qué es: el logo de la pantalla de inicio. Tamaño: 1536x768.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 192x96 píxeles, ampliada sin suavizado a 1536x768 px: cada píxel es un bloque cuadrado de 8x8 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Logo de videojuego con el texto exacto "TRIBU DE FUEGO" en dos líneas (TRIBU DE arriba, FUEGO abajo más grande), letras gruesas talladas en piedra con llamas naranjas y doradas saliendo de la palabra FUEGO, dos garrotes cruzados detrás. Revisa que el texto diga exactamente TRIBU DE FUEGO, sin letras de más. Fuera del logo, transparente. Entrega un PNG de 1536x768 llamado logo.png.
```

### orbe-energia-rival.png
Para qué es: la energía del rival, al lado de su vida (el juego le pone el número encima). Tamaño: 1024x1024. Adjunta también orbe-energia.png.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. El mismo orbe de la imagen adjunta, idéntico en forma, pero del rival: piedra oscura y una brasa roja y morada (#a22633, #ff0044, #68386c), con pequeños colmillos tallados alrededor. Fuera del orbe, transparente. Entrega un PNG de 1024x1024 llamado orbe-energia-rival.png.
```

## Árbol de habilidades y pasivas (pantalla nueva)
El juego dibuja las líneas entre nodos; tú generas los nodos y el fondo.

### arbol-fondo.png
Para qué es: fondo de la pantalla del árbol, en la aldea. Tamaño: 1536x1024.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 192x128 píxeles, ampliada sin suavizado a 1536x1024 px: cada píxel es un bloque cuadrado de 8x8 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Sin texto, sin letras, sin números, sin firma, sin marca de agua. Pared de cueva oscura vista de frente (#181425, #262b44, #3e2731) con pinturas rupestres tenues en los bordes (manos, animales, soles) y el centro despejado y oscuro para poner los nodos encima. Llena todo el cuadro hasta los bordes. Sin texto. Entrega un PNG de 1536x1024 llamado arbol-fondo.png.
```

### nodo-arbol-bloqueado.png
Para qué es: habilidad que todavía no puedes comprar. Tamaño: 1024x1024.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Piedra redonda tallada, apagada y gris (#3a4466, #5a6988), con grietas y un candado de hueso pequeño abajo, el centro liso para poner un ícono encima. Vista de frente. Fuera de la piedra, transparente. Entrega un PNG de 1024x1024 llamado nodo-arbol-bloqueado.png.
```

### nodo-arbol-disponible.png
Para qué es: habilidad que ya puedes comprar. Tamaño: 1024x1024. Adjunta también nodo-arbol-bloqueado.png.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. La misma piedra de la imagen adjunta, idéntica en forma, sin candado, con el borde brillando en blanco y celeste (#c0cbdc, #2ce8f5), el centro liso. Fuera de la piedra, transparente. Entrega un PNG de 1024x1024 llamado nodo-arbol-disponible.png.
```

### nodo-arbol-activo.png
Para qué es: habilidad ya comprada. Tamaño: 1024x1024. Adjunta también nodo-arbol-bloqueado.png.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 32x32 píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 32x32 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. La misma piedra de la imagen adjunta, idéntica en forma, encendida en dorado y naranja (#f77622, #feae34, #fee761) con brasas alrededor, el centro liso. Fuera de la piedra, transparente. Entrega un PNG de 1024x1024 llamado nodo-arbol-activo.png.
```

### iconos-pasivas.png
Para qué es: los íconos que van dentro de cada nodo del árbol. Tamaño: 1024x1024.
```
ESTILO OBLIGATORIO (no lo cambies): pixel art real de videojuego 16-bit para un roguelike de cartas de cavernícolas prehistóricos, como la imagen de referencia adjunta (copia su estilo: tamaño de píxel, contorno, paleta y sombreado; no copies su contenido). El arte es una grilla exacta de 128x128 (16 íconos de 32x32) píxeles, ampliada sin suavizado a 1024x1024 px: cada píxel es un bloque cuadrado de 8x8 px, todos iguales y alineados a la grilla. Sin anti-aliasing, sin desenfoque, sin degradados, sin brillos suaves, sin dithering. Contorno de 1 píxel color #181425. Luz desde arriba a la izquierda. Cada material lleva 3 tonos (luz, base, sombra) y 1 píxel de brillo. Usa SOLO estos 32 colores: #181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff #3e2731 #733e39 #a22633 #e43b44 #be4a2f #d77643 #f77622 #feae34 #fee761 #ead4aa #e4a672 #b86f50 #c28569 #e8b796 #63c74d #3e8948 #265c42 #193c3e #124e89 #0099db #2ce8f5 #68386c #b55088 #f6757a #ff0044. Todo lo que esté fuera del objeto es 100% transparente (PNG con canal alfa). Sin texto, sin letras, sin números, sin firma, sin marca de agua. Una hoja de íconos de juego en una cuadrícula de 4x4 (cada celda de 256x256 px, el ícono centrado ocupando el 80% de la celda, sin líneas entre celdas). Cada ícono es una grilla de 32x32 píxeles. En orden: 1 corazón con un más (más vida), 2 gema dorada con un más (más energía), 3 mano con cartas (más cartas en la mano), 4 escudo con un más (bloqueo inicial), 5 puño con llamas (furia inicial), 6 hojas verdes (cura al ganar), 7 colmillo (más daño al primer golpe), 8 carne (más carne seca), 9 cofre (más botín), 10 bota con polvo (más rápido en el mapa), 11 ojo morado (ves la carta del rival), 12 espinas (espinas iniciales), 13 calavera tachada (resistencia al veneno), 14 sol (energía el primer turno), 15 tambor (primera carta gratis), 16 fogata (cura en la fogata). Íconos simples, gruesos y de colores vivos. Fondo transparente. Entrega un PNG de 1024x1024 llamado iconos-pasivas.png.
```
