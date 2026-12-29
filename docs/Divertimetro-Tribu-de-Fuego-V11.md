# Divertímetro · Tribu de Fuego · V10 contra V11
**28 de diciembre de 2026.** Prueba de juego real en el navegador, en vertical y horizontal. Política táctica, de daño prioritario, de azar y planificador aproximado. Se jugaron diez cacerías completas o hasta derrota, sin modificar las reglas, HP ni temporizadores; únicamente se fijaron las semillas y perfiles iniciales para comparar. Son agentes de prueba, no personas: su tiempo de decisión es menor que el humano.

## 1. Ritmo y tamaño de mano
Comparación con las mismas dos semillas/perfiles y política táctica. La ruta puede variar por decisiones, y el RNG posterior no es idéntico.
| Indicador (mediana, salvo p95) | V10 | V11 |
|---|---:|---:|
| Cartas que juegas en un combate normal | 7 | 3,5 |
| Tiempo real de ejecución de combate normal | 8,34 s | 4,02 s |
| Cartas que juegas contra el jefe | 13,5 | 10 |
| Tiempo contra el jefe | 20,11 s | 11,18 s |
| Carta simple → nueva acción, p95 | 450 ms | 263 ms |
| Turno enemigo → jugador, p95 | 4,39 s | 2,20 s |
| Cartas en mano | 6 | 4 |
| Cacería completa del agente | 62,48 s | 38,91 s |

Se preservaron las nueve etapas y todos los sistemas de progreso de V10. Reducción de animaciones bloqueantes, menos vida y escudo de esponja en enemigos normales, algunas cartas de ataque más contundentes y una lanza de dos energías en el mazo inicial. No hay cartas, rivales, niveles ni imágenes nuevas. La mano base es de 4, hasta 5 por mejora; efectos de robo pueden ampliar hasta 8. Se conserva la inspección y comparación de cartas, lodo, barajado, daño real y demás efectos. La mano de cuatro cartas se distribuye casi sin solaparse en vertical.

## 2. ¿Sirve pensar?
| Perfil y semilla | Táctica | Priorizar ataque | Azar |
|---|---|---|---|
| Bosque fresco, 137 | Victoria, 27 cartas | Derrota contra jefe, 25 cartas | Derrota contra jefe, 34 cartas |
| Tundra con progreso, 349 | Victoria, 22 cartas | Victoria, 30 cartas | Victoria, 35 cartas |

Planificador aproximado extra: victorias en Bosque semilla 721 y Tundra semilla 811, 20 cartas por cacería. Completó las nueve etapas. Las decisiones tácticas ahorran acciones o evitan derrota en las dos pruebas comparables, pero no es una demostración estadística. El perfil avanzado todavía tolera errores, lo cual debe comprobar Marvic en partida. La vida neta perdida en Tundra táctica aumentó de 31 a 65 (suma de pérdidas netas entre peleas); menos espera no implica menos dificultad. Las políticas de azar y ataque también eligieron rutas/cambios de mazo según el mismo criterio de exploración.

## 3. Divertímetro parcial (no inventar puntuación global)
- V10: 12,25/32,5 puntos de los indicadores técnicos evaluables.
- V11: 28,5/32,5 puntos de los indicadores técnicos evaluables.
- Cobertura 32,5/100 de la rúbrica global: ritmo y tamaño de mano. El tiempo p95 de respuesta está calculado desde input hasta checkpoint para cartas simples no letales; no mide el primer destello visual.
- Proxy de primeras decisiones no triviales con al menos dos opciones razonables: 85% (20 turnos) → 65% (17 turnos). El método por turnos excluye remates obvios y acciones forzadas. No cuenta cada carta duplicada como plan nuevo. En dos semillas extra se enumeraron planes legales aproximados sin consultar las cartas sin robar: 10 turnos no triviales; solo 1 mostró varias categorías de planes Pareto. El simulador estima únicamente la primera amenaza anunciada; no conoce futuros robos ni segundas acciones enemigas. Es una señal para seguir refinando, no una nota de diversión.
- No declarar que la V11 es 88/100 divertida. Falta feedback humano sobre claridad, satisfacción, profundidad y deseo de repetir. Test humano sugerido: 3 cacerías con V11, responder «¿quieres jugar otra?» y «¿en qué momento te cansaste de elegir?»; distinguir entre perder por estrategia y esperar animaciones.

## 4. Referencias del agente
- [LocalThunk: The Balatro Timeline](https://localthunk.com/blog/balatro-timeline-3aarh) y [Solitaire](https://localthunk.com/blog/solitaire): probar el juego real, eliminar sistemas débiles, diseñar para sesiones satisfactorias y rejugables.
- [LocalThunk entrevistado por GameDiscoverCo](https://newsletter.gamediscover.co/p/how-balatro-hit-1-million-sales-in): los combos pueden ser poderosos, una estrategia dominante reduce elección.
- [Mega Crit, GDC 2019](https://www.gdcvault.com/play/1025731): balance utilizando partidas, datos y feedback.
- [Roboatino: Shogun Showdown](https://www.gog.com/news/gog_interview_learn_more_about_shogun_showdown_from_its_creator): reglas sencillas con interacciones, posición y timing.
- [GameFlow](https://dl.acm.org/doi/10.1145/1077246.1077253) y [tiempos de respuesta interactiva](https://www.nngroup.com/articles/response-times-3-important-limits/). Los límites propios de cartas/turnos y la rúbrica son hipótesis para Tribu de Fuego, no métricas oficiales de esos juegos.

## 5. Cómo reutilizar el agente Divertímetro
La rúbrica y fuentes están en docs/DIVERTIMETRO.md. El código de prueba real divertida-playtest.py, planificador de turnos divertida_plan.py y resumen divertimetro-report.py se incluyen en qa/divertimetro. Se requieren Python con Playwright, Node.js y Chromium. Ejecutar con la carpeta de una versión como primer argumento, por ejemplo visual-v11; variantes: strategy (Tundra ataque/azar), strategy-bosque, extra (otros seeds con planificador). El reporte lee los JSON producidos. Archivo portable: establecer TRIBU_CHROME si se desea usar un Chromium instalado; si no, usar Chromium de Playwright. El agente evalúa y recomienda; no publica por su cuenta.

## 6. Estado
V11 candidata probada a tiempo real y técnicamente; V10 publicada. No se borraron partidas ni mejoras. Cacerías activas anteriores conservan el balance y se benefician de transiciones más cortas si se actualiza el código. Las nuevas cacerías usarán balance 5. 
