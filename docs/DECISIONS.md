# Decisiones

| Fecha | Decisión | Por qué |
|---|---|---|
| Dic 27, 2026 | Peleas 1 contra 1 con vista tipo Pokémon (héroe de espaldas, rival de frente) | Lo pidió Marvic; se lee mejor en celular que una fila de enemigos |
| Dic 27 | El rival tiene mazo y energía propios y combina hasta 3 cartas | Antes solo golpeaba; ahora cambia cómo juegas |
| Dic 27 | Las cartas del rival van boca abajo, pero el color del reverso dice el tipo | Para poder planear la defensa; si se quieren ocultas del todo es un cambio pequeño |
| Dic 27 | Energía del jugador 3/2 alternada (4/3 con Tótem) | Había demasiada energía; elegir carta tiene que costar |
| Dic 27 | Fin de turno automático si no hay jugadas | Pedido de Marvic; evita tocar el botón sin sentido |
| Dic 27 | Mazo que se acaba con Cansancio | Para que el mazo importe y la pelea no se alargue |
| Dic 27 | Dificultad que sube por paso | Como roguelike, llegar lejos tiene que costar |
| Dic 27 | Un solo árbol (pasivas) en vez de árbol de habilidades y árbol de pasivas | Las pasivas encajan con los sistemas que ya existen; habilidades activas sería otro sistema (pendiente) |
| Dic 27 | No forzar la paleta fija de 32 colores al convertir el arte de ChatGPT | Con la paleta forzada los dibujos se veían peor; cada sprite conserva sus colores (≤48) |
| Dic 27 | Armas como dibujo completo del héroe (hero_<arma>), no como capa | El brazo levantado cambia la pose; recortar solo el arma no funcionaba |
| Dic 27 | Ámbar y disco del sol dibujados a mano | Su color se confundía con la piel y no se podían recortar |
| Dic 27 | Jabalí gris con rayas rojas sin usar | El Jabalí de brasas ocupa ese lugar; el gris queda en assets/originales |
| Dic 27 | Aldea todavía en 2 filas | Falta repartir los edificios alrededor de la fogata como en el concepto |
| Dic 27 | Tribu y Evento fuera del menú | El juego no tiene nada que mostrar ahí todavía; un botón vacío confunde |
| Dic 27 | Texto de las cartas lo pone el juego, no la imagen | Para que se lea y se pueda cambiar; números escritos en imágenes de ChatGPT son de ejemplo |
| Dic 27 | Marco y reverso de carta sacados de la hoja de interfaz de ChatGPT | Es la dirección visual que eligió Marvic |
| Dic 29 (V18) | El rival planifica toda su cadena al empezar tu turno y la intención enseña el total | Las muertes llegaban por daño que no se veía (solo se anunciaba la 1.ª carta) |
| Dic 29 (V18) | La Racha sube solo al cambiar de tipo; la primera carta del turno no suma | Antes ganaba "juega lo barato primero"; ahora alternar es una decisión |
| Dic 29 (V18) | Vida del Bosque +35% y mínimo 26 (el pedido era +20%) | Con +20% los bots ganaban en el turno 1 el 18% y la media era 2.3 turnos; con +35%/26 es 8% y 2.6 |
| Dic 29 (V18) | Una sola ley por jefe (quitadas Coraza tribal, Estampida y Ritual) | Una regla que se lee en el mapa; las anteriores eran ventajas del jefe sin salida clara |
| Dic 29 (V18) | Rastreadora: solo la primera carta guardada por turno | Con todas las guardadas ganaba 69% de cacerías contra 13-19% de los otros |
| Dic 29 (V18) | Caza rápida por turnos (2/3/3) y el reloj muestra turnos | El reloj contaba segundos pero el bono era por turnos; con ≤3 salía casi siempre |
| Dic 29 (V18) | Tambor: la carta enseña su coste real y el aviso va en el panel | Poner 0 en toda la mano mentía: solo una sale gratis |
| Dic 29 (V18) | El tutorial va en la primera pelea real, no en una de práctica | Una pelea extra antes de cazar alarga el arranque; la primera pelea del Bosque es fácil y enseña lo mismo |
| Dic 29 (V18) | El tutorial escucha el resultado (cartas jugadas, turno del rival), no el gesto | El gesto para jugar cambia (arrastrar, clic, toque-toque); el texto del gesto vive en TUTO_PLAY |
| Dic 29 (V18) | Onboarding apagado bajo automatización salvo ?tuto=1 | Las pruebas de los otros agentes y los bots no deben chocar con marcas ni viñetas |
| Dic 29 (V18) | La Historia se conserva aparte de la cinemática V16 | La cinemática no se toca (es de Marvic); la Historia explica quién eres, la amenaza y la meta |
| Dic 29 (V18) | Jugadores con partida guardada también ven Historia y tutorial una vez | No tenían ni uno ni otro; ambos se saltan con un toque |

| Dic 29 (V18) | Animaciones con GSAP 3 (+CustomEase); sin GSAP o con movimiento reducido se usa el camino viejo | Es la librería de animación más usada en juegos web y webs premium, gratis, precisa en tiempos y curvas; el juego no puede depender de ella para funcionar |
| Dic 29 (V18) | Jugar una carta tarda unos 300 ms hasta el impacto; lo demás (deshacerse, números) corre sin frenar el turno | Con 115 ms no se leía; más de 450 ms se siente lento al jugar varias cartas |
| Dic 29 (V18) | La carta del rival se queda 0,5–0,9 s para leerla y 0,3 s si ya salió en esa pelea | Que se alcance a leer sin alargar los turnos con cartas repetidas |
| Dic 29 (V18) | Los números se colocan lejos de banners y textos y se apartan si un banner llega después | Bug visto: el "−18" tapaba "¡El volcán despierta!" en la pelea del Mamut de lava |
| Dic 29 (V18) | La insignia de daño total solo sale si dice algo que el número no dice | Con un solo golpe sin bloqueo eran dos "−6" encima del rival |
| Dic 29 (V18) | Transiciones de pantalla solo con opacidad (más escala del paisaje de fondo) | Escalar o mover la pantalla entera falseaba las medidas que el juego toma al dibujarla |
| Dic 29 (V18) | Fondos: nunca `100% 100%`; lo que sobra se rellena con margen generado del mismo arte (reflejo corto + oscurecido en escalones) | Estirar deformaba portada y escenas; las franjas de otra imagen se veían como recorte roto |
| Dic 29 (V18) | El premio de carta en PC usa el altar como fondo entero con el altar al 64 % del ancho | Las cartas quedan sobre el altar en cualquier recorte, sin caja |

## V19 · Alcance de integración (29 dic 2026)
Marvic prioriza acabar las ramas de Mundo y Cartas. Historia se conserva en v19-historia sin unirla todavía. Ideas nuevas del día (gestos, combos, equipo/armas como mazos, recursos adicionales y arte modular) quedan como propuestas no aprobadas. No se cambia main/premium-v18, guardado ni IDs existentes. Las pruebas de esta entrega se hacen matemáticamente en jsdom con dimensiones verticales; no se afirma QA visual.
