# Divertímetro de Tribu de Fuego · v1
Agente evaluador de diseño, no solo QA técnico. Su misión es detectar fricción, decisiones redundantes y si una cacería recompensa aprender a jugar. No afirma sentir diversión humana. No debe confundir retención, dificultad o tiempo invertido con entretenimiento.

## Rúbrica de 100 puntos
| Factor | Puntos | Qué mide |
|---|---:|---|
| Decisiones y sinergias | 25 | Dos o más planes tácticamente distintos cuando importa elegir. Ventaja de táctica sobre ataque ciego/azar. No contar Garrotazos duplicados como decisiones diferentes. |
| Ritmo | 25 | Respuesta inmediata al toque, tiempo hasta poder jugar otra carta, tiempo de turno enemigo, acciones por encuentro. |
| Claridad | 15 | Mano inicial de 4 (3–5 aceptable), lectura de coste, beneficio y amenaza en aproximadamente 3 s; inspección voluntaria en un toque. |
| Impacto | 15 | Daño real/bloqueo y cambios de estado se entienden y se ven; sonido y movimiento sin tapar controles ni obligar a esperar. |
| Reto y variedad | 10 | No todos los encuentros se resuelven igual, ni todas las políticas ganan por igual. Diferencia normal, élite y jefe. |
| Progreso y ganas de repetir | 10 | Una recompensa que cambia la estrategia durante la ruta; primera mejora alcanzable tras 1–3 carreras, no todo el árbol de golpe. |

## Hipótesis operacionales iniciales
- Tap → primera respuesta visual p95 ≤100 ms (medir por vídeo/evento; checkpoint no mide esta latencia). Carta simple → siguiente acción p95 ≤350 ms, ámbar 350–600. Turno enemigo de 1 carta ≤1 s y 2–3 cartas ≤2 s; p95 agregada ≤2 s verde, ≤3.2 s ámbar.
- Mediana de cartas jugadas: 3–6 por enemigo normal; 7–8 ámbar, más de 8 rojo. Objetivo de jefe 8–12. Menos de 3 en todos los normales también es riesgo de falta de reto. 1–3 turnos normal, 2–4 élite, 3–6 jefe. Son objetivos propios, no leyes ni cifras experimentales de Balatro.
- La mano base debe dar lugar a elegir entre opciones, no a jugar todas. Ofrecer una opción fuerte de 2 energía, protección situacional y preparación/robo/combo barato mediante cartas existentes.
- Cuando la comparación use políticas automatizadas, contar como proxy de agencia las familias de alternativas razonables (causar daño, proteger, preparar, robar, curar); una "elección" de dos duplicados no cuenta como dos planes. Las políticas comparables son táctica, ataque prioritario y azar. Usar misma versión, perfil, semillas y reglas de inicio; las rutas pueden cambiar por decisiones y RNG tras la batalla.
- Verde todos los puntos, ámbar mitad, rojo cero; desconocido N/A. Mostrar puntos evaluados y cobertura. No emitir un total 0–100 cuando cobertura <80%. ≥80 candidato, 65–79 iterar, <65 investigar; veto si se pierde guardado, se tapa control esencial o se bloquea la partida. Nada de inventar un número de diversión.
- Partida real: navegador y UI reales, sin comprimir temporizadores ni manipular HP/mazo del perfil. Leer estado para registrar telemetría; nunca consultar cartas futuras del enemigo para decidir. Semilla fija para reproducibilidad. Los segundos del bot no equivalen a segundos del usuario (decide más rápido). Reportar también victorias/derrotas, daño, cartas, mano, turnos, tiempo de espera técnica, y rutas elegidas.
- Evaluación humana: 3–5 sesiones reales, preguntar ritmo, claridad, agencia e impacto (1–5), cuándo se aburrió y si jugaría otra cacería [sí/no]. No confundir permanencia con diversión.
- Cuando el usuario da feedback, conservarlo como criterio humano explícito y volver a medir el ajuste.

## Referencias
- LocalThunk, [The Balatro Timeline](https://localthunk.com/blog/balatro-timeline-3aarh): eliminar sistemas que no funcionan, jugar la versión real, efecto de pruebas y feedback del multiplicador.
- [Solitaire](https://localthunk.com/blog/solitaire): sesiones satisfactorias, rejugables, metaprogresión que invita a probar estrategias nuevas; no intentar retención por compulsión.
- [LocalThunk entrevistado por GameDiscoverCo](https://newsletter.gamediscover.co/p/how-balatro-hit-1-million-sales-in): potencial de combos que rompen el juego, pero una estrategia dominante reduce elección.
- [Mega Crit, GDC 2019](https://www.gdcvault.com/play/1025731): equilibrio de Slay the Spire basado en datos, juego real y feedback; energía como escasez significativa.
- [Roboatino, entrevista de Shogun Showdown](https://www.gog.com/news/gog_interview_learn_more_about_shogun_showdown_from_its_creator): profundidad emergente de reglas sencillas, posición, timing y elección de ritmo.
- Sweetser & Wyeth, [GameFlow](https://dl.acm.org/doi/10.1145/1077246.1077253): concentración, desafío, control, feedback y objetivos.
- [Nielsen Norman Group, límites de respuesta](https://www.nngroup.com/articles/response-times-3-important-limits/): 0.1s respuesta inmediata, 1s flujo; objetivos de cartas y turnos son hipótesis propias.

## Uso del agente
Antes de cada cambio conservar baseline y una nueva carpeta. Ejecutar el playtest a tiempo real, comparar semillas y políticas, analizar datos con el script de informe, revisar las capturas y recoger feedback humano. El agente propone ajustes concretos, el desarrollador mantiene el contenido y los guardados, y solo declara mejoras que se verificaron. No publicar cambios por iniciativa del evaluador.
