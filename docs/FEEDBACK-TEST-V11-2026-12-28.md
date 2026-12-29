# Tribu de Fuego — observaciones de la prueba V11
Fecha: 28–29 diciembre 2026, hora RD.
No implementar estos cambios de jugabilidad sin que Marvic indique que terminó sus pruebas / autorice el siguiente bloque. El primer intento de aldea V12 sí está autorizado como candidato visual separado.

## Jugabilidad
- Las cartas no jugadas al acabar el turno se conservan en mano: **no descartar**. El nuevo robo debe entrar con una animación clara, secuencial y satisfactoria.
- Falta la sensación de ir formando una mano/mazo y construir una estrategia propia durante la cacería. Afinar sin aumentar innecesariamente el número de cartas ni ralentizar el ritmo rápido.
- La selección de cartas de premio tiene demasiados pasos, información repetitiva y texto. Mostrar opciones juntas, selección y confirmación única; detalles adicionales bajo pulsación prolongada.
- Mapa: las placas de recompensas de los siguientes enemigos tapan la cabeza o cuerpo del protagonista (captura etapa 2 Bosque, jabalí). Que nunca se solapen. Placas fuera de la escena, mapa con trayectos naturales curvos y elevación.

## Dirección gráfica
Pasar de UI genérica de web a arte pixelado modular. Sin quemar números dinámicos en imágenes; títulos y acciones fijas pueden estar dibujados. Referencias aprobadas para ejercicio, no son capturas de versión publicada:
- Aldea: libfile_2bcc98a1ed1c8191b43c7a63af7ed57a. Primer intento V12 autorizado.
- Derrota: libfile_3aa5b95329808191939c7b2c99eb96c2.
- Selección carta: libfile_6a4b1c00240c819184a09f90863d9145.
- Objeto nuevo: libfile_f9bd8ba2c55081918a6a5c60d824537f.
- Mapa: libfile_54d61f1b24c481918315db9f815fba4d.
- Inicio: libfile_1c3ebe7ecd348191a9b52444c9f1b656.

## Audio
V11 música publicada y verificada por SHA: índice 8851f8fbebf29fc2f0ed5f46186eb4f69caada32, deployment dpl_5nMCgPBfaYvVzWu9BBgY7W7neB4B. URL https://tribu-de-fuego-visual.vercel.app/?v=11-musica
- Waiting by the Flame (aldea, 2:27.47 loop) usuario libfile_d88561102738819185001d90204fdb03
- Before the First Rain (cacería, 1:32.04 loop) usuario libfile_3c75cad3e1208191bfb6ca4505266c59
- Volumen ajustado, transición cruzada, audio Vorbis independiente, sin reinicio entre mapa y combate. Ambas pistas originales se conservaron. Efectos de sonido en pausa por indicación de Marvic.

### Aclaración de Marvic (00:04 RD, 29 dic)
- Inspiración Inscryption: que cada carta del mazo importe; saber cuáles hay y usarlas en el momento adecuado. Guardar cartas útiles (p. ej. romper armadura) para después.
- Explorar, con cuidado, que el mazo también sea un recurso limitado (desgaste/consumo/rotura de cartas). No decidir ni implementar todavía; no hacer que el jugador piense un minuto por turno. Priorizar ritmo ágil y decisiones significativas.
- Recalibrar la recompensa por velocidad: 30 segundos es una pelea media según Marvic, medir con pruebas reales por tipo de encuentro y ajustar, no decidir por intuición. Solo anotado.
- Concepto UI combate: libfile_722be4043e648191a9413b51ad61f37f.

### Aclaración de Marvic (00:07 RD)
- Estados alterados: analizar cómo los presenta Pokémon; iconos de estado NO pueden tapar la barra de vida.
- Mostrar, posiblemente, cuatro cartas futuras del enemigo para que se pueda anticipar su estrategia.
- Explorar máximo de mano y opciones de descartar, conservar, consumir o desgastar cartas. No decidir todavía: comprobar que no se reduzca demasiado el mazo y que se conserve el ritmo rápido. Es una pregunta de diseño, no un cambio aprobado.

### Dirección creativa (00:24 RD, 29 dic, discusión; no implementar)
Marvic plantea que haya personajes de la tribu con habilidades/reglas diferentes sobre las cartas; reclutarlos o desbloquear técnicas/ataques según a quién mejoras. Posibilidad de llevar uno y dejar otros en aldea recolectando, forjando, preparándonos. Mascotas con cartas propias es hipótesis, no requisito. Jefes/retos similares a ciegas de Balatro en función de restricciones que pongan a prueba el mazo, no solo más HP. Tarot/rituales como modificadores. Consideró proyecto inicial tablero 9x9 y despliegue automático, pero lo cambió por viabilidad; buscar punto medio, no reconstrucción completa. A preservar: todo el arte y recursos generados, interfaz V13, protagonista, enemigos, cartas, fondos, música, aldea y sistema de turnos. 
Propuesta del dot (no aprobada): cazador original como líder, elegir 1 miembro/mentor de tribu (rastreadora, forjador, chamán) con 1 regla y 2–3 técnicas existentes adaptadas; una contraprestación simple al regresar si el miembro se queda en aldea. No 9x9, mascotas con barajas exclusivas ni agricultura tiempo real por ahora. Probar condiciones legibles de jefe que modifiquen reglas, retención de cartas y rutas con recompensas diferenciadas, una hipótesis por versión. 
Investigaciones y pruebas: crítica 20 evaluaciones V12 libfile_a4fe40525fcc8191a6695762b0679cbb; equipo táctico libfile_26861a7d538c8191804f1613edae9716; Hades libfile_10e47609598c81919d9e94ef1223447a; Balatro libfile_0d1c50b276148191a624180649461829. 4 cacerías reales de bots en V13 de equipos.
V13 publicada: https://tribu-de-fuego-visual.vercel.app/?v=13-ui, deployment dpl_CrL7UF7DGR1quJ9gJHpY46ykMQAW SHA1 a18070fbf94f1789c902e3a94167076bacffd197. 68 nuevos assets verificados. Arte y código backup libfile_ca9822e790908191a8c5c63b68949a87.
V14 candidato en preparación solo premios/eventos. Mockups nuevos victoria+recompensa libfile_b5971ee160688191b8d93008734f5d54 y detalle/cueva libfile_b1fa589ea14c8191b5a5d7819a918c0b. No incorporar cambios de jugabilidad.
