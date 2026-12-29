# V15 · Tribu/Mentores — candidato local
Base V13 integrada. NO publicado. Parche composable V14: copiar `qa/v15/patch_v15.py` y ejecutar `python patch_v15.py <ruta candidato V14>`, copiando los 5 archivos `art/mentor_*.webp`. El script valida anclas antes de escribir HTML, y replica CSS y JS a src. No se modifica la base. Validación sintáctica contra V14-premios incluida.

## Reglas
- Balance 6 exclusivamente nuevas cacerías: una elección de mentor previa a salir, confirmación CTA. Conserva cartas no jugadas, rellena hasta objetivo 4/5 incl. mejora y robo del enemigo, efectos de robo hasta 8. Descarte voluntario de una carta por turno desde Mano, confirmación en dos toques, va a descarte y no gasta energía, ni roba. El resto de cartas se conserva. Los saves ≤5 mantienen reglas antiguas. Checkpoints guardan elección/flags de turno.
- Rastreadora: primera carta de robo por turno suma 1; inicio Pedrada y Esquivar en lugar de cartas existentes. Forjador: primer golpe contra escudo elimina hasta 3 antes del ataque, salvo Lanza (ya rompe), inicio Lanza + Hacha de piedra. Chamán: primera carta de quema añade 1 Quema; inicio Antorcha + Incendio. Mazo de 10 en todos. No se altera desgaste ni rareza de recompensas.
- Jefe Colmillo: +6 escudo turnos pares. Lanza, Quema, ataques sucesivos; Mamut: si cierras sin escudo +1 energía rival, bloquear o rematar antes; Mamut lava: cada 3 turnos aplica Quema 3 si no juegas defensa o carta de Quema antes de cerrar. La regla aparece en mapa al llegar al nodo jefe, rutas/guía y distintivo HUD táctil. No aumenta vida ni cambia el premio por ≤3 turnos.
- Se conserva agotamiento original al recircular descarte; no se altera carta agotada/consumible ni el balance del resto. Descarte no agota carta.
- Personajes nuevos de atlas transparente recortado, título artístico del mockup aprobado. Placas de bosque/aldea/volcán reutilizan recursos.

## QA
Tres cacerías completas en navegador móvil 390×844, sin aceleración de reloj, mediante UI (heurística automatizada, no humanos). 
- Rastreadora bosque semilla 137: 5 peleas, victoria, 30 cartas, jefe 5 turnos 29 HP; 46.23 s ejecución total bot.
- Forjador tundra semilla 349: 5 peleas, victoria, 22 cartas, jefe 3 turnos 60 HP; 30.82 s. Inicialmente Mazazo, cambiado a Hacha para no ganar 25 daño bruto y fomentar defensa; retesteado.
- Chamán volcán semilla 721 (perfil progreso): 4 peleas, victoria, 24 cartas, jefe 4 turnos 21 HP; 40.74 s. 
- Ningún error JS. Las cifras de tiempo reflejan automatización, no estiman duración humana.
- `mechanics/mechanics.json`: pruebas controladas via fixtures guardados, no partidas naturales. Roba 2 con Pedrada, retiene 4 tras descarte de 1, energía igual, se conserva al reanudar; descarte solo una vez. V5 descarta las 4 al cerrar; inicio nuevo conserva saldo. Chamán Quema 5 primera y 4 segunda. Forjador retira bloqueo. Bosque +6 en turno par, Volcán Quema 3 (2 tras tick, cero con defensa), Tundra 3 vs 2 cartas rivales cuando se termina sin/con escudo. Errores: 0.
- `visual_check.py` valida mapa/tooltip/HUD 360×740 con regla antes de combate. Capturas.
- Próxima prueba necesaria: humanos, comparar misma semilla y equipo con los 3 roles, dificultad normal. No afirmar que resultados demuestran balance definitivo. La Tundra equipada sigue fácil; Volcán ya exige más. No aplicar otro nerf global sin medir.
