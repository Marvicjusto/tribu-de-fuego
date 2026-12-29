# Diseño del juego (GDD)

## Bucle principal
1. **Aldea:** gastas recursos en edificios, objetos y el Árbol de la tribu. En la aldea no hay cartas en pantalla.
2. **Cacería:** eliges territorio (Bosque, Tundra, Volcán) y recorres un mapa de 7 pasos. En cada paso eliges entre 2 caminos hasta el jefe.
3. **Pelea:** 1 contra 1, el héroe de espaldas abajo a la izquierda y el rival de frente arriba a la derecha (vista tipo Pokémon). Tu mano de cartas sale arqueada en abanico abajo.
4. **Regreso:** ganes o pierdas vuelves con botín (si pierdes, la mitad). Lo gastas en la aldea y vuelves a salir.

## Pantallas
- **Inicio:** logo y recursos arriba, menú lateral (Aldea, Cacería, Equipo, Árbol de la tribu, Empezar de cero) y botón grande JUGAR abajo (empieza una cacería).
- **Aldea:** edificios (en 2 filas por ahora), territorios, estadísticas y botones Equipo, Árbol y Salir de cacería.
- **Mapa:** nodos de pelea, élite, fogata, tesoro, cueva y jefe unidos por líneas.
- **Pelea**, **Equipo/inventario**, **Árbol de la tribu**, ventanas de recompensa.

## Recursos y economía
- Carne (c), Madera (m), Piedra (p), Hueso (h).
- Animales dan sobre todo carne; humanos dan madera y piedra; élites y jefes dan hueso.
- Multiplicadores: territorio (Bosque 1, Tundra 1.7, Volcán 2.5), Despensa (+25% por nivel), caza rápida: ganar en 2 turnos o menos (normal), 3 (élite) o 3 (jefe) da ×1.25 (el reloj de la pelea cuenta turnos); ¡Remate! (matar con 4 o más de sobra) da +1 hueso; el jefe deja trofeo completo (carne, madera y piedra ×4, 6 huesos), Luna de sangre (+20% por nivel) y el nodo Rastreador (+25% de carne).
- **Carne seca:** se lleva a la cacería, cura 12 en plena pelea sin gastar energía. Máximo 2 + Despensa/2 (+1 con Despensa honda).

## Edificios (3 niveles cada uno)
Hoguera (+8 vida por nivel), Choza del chamán (más opciones de carta, curar al ganar, carta rara inicial), Tótem del sol (energía y mano), Muralla (bloqueo inicial), Taller (armas y mejoras), Despensa (botín y carne seca).

## Equipo
4 ranuras: arma, cabeza, cuerpo, collar. Cada objeto sube de nivel en el Taller y se ve sobre el héroe.
- Armas: garrote, hueso, lanza, hacha (cada una cambia el dibujo completo del héroe).
- Cabeza: casco de cráneo, penacho de plumas, cuernos. Cuerpo: piel de lobo, coraza de costillas, piel de oso. Collar: colmillos, ámbar, disco del sol.

## Árbol de la tribu (pasivas permanentes)
Centro: Fuego de la tribu (gratis). 4 ramas de 3 nodos; cada nodo abre el siguiente de su rama.
- **Fuerza:** 1 Furia inicial → Espinas 1 → 1 Furia más.
- **Supervivencia:** +6 vida → curas 4 al ganar → +8 vida.
- **Energía de fuego:** +1 energía en el primer turno → +1 carta en el primer turno → los turnos pares también tienen 3 de energía.
- **Bestias:** +25% carne → +1 carne seca máxima → siempre ves la próxima carta del rival.
Costos: nivel 1 ~3 hueso + 6 de otro recurso; nivel 2 ~6 hueso + 10 y 6; nivel 3 ~10-12 hueso + 14 y 10.

## Pelea
- **Tu energía:** 3 en turnos impares y 2 en pares (4/3 con Tótem nivel 3). Es un nerf a propósito: elegir carta tiene que importar.
- **Mano:** 5 cartas (6 con Tótem nivel 2). Si no tienes energía ni cartas jugables, el turno termina solo (salvo que haya una carta gratis).
- **Mazo:** inicial de 10 cartas variadas. Cuando se acaba, se rebaraja el descarte y pierdes vida (Cansancio, sube cada vez).
- **Cartas nuevas:** después de cada pelea, en tesoros y en cuevas eliges 1 de 3 (o 4 con la Choza). En la fogata puedes quemar una carta.
- **Tipos de carta:** Ataque, Defensa, Habilidad, Poder y Maldición (no hace nada; jugarla la saca).
- **Rival:** tiene su propio mazo y su propia energía (normal 2, élite 3, jefe 2 y +1 en la fase 2; +1 desde el paso 5 y en el Volcán). La energía que no gasta se guarda (máximo +2). Al empezar tu turno arma su plan: la cadena de cartas (hasta 3) que podrá pagar con la energía de su próximo turno. Sobre él ves el total de ese turno: daño (con Furia y Carga ya sumadas), Bloqueo, cuántas cartas trae e iconos de efectos. Las cartas siguen boca abajo: solo el color de cada reverso dice si es ataque, defensa o truco. Si cambias algo (Débil, Furia) el total se recalcula. El clima y el veneno no están en ese número: el clima de cada 3 turnos se avisa el turno anterior. Cuando juega, la carta sale grande en el centro.
- **Costo de las cartas rivales:** 1 = ataque de 4 o menos, truco, defensa menor de 10; 2 = ataque de 5 a 11, varios golpes, cura o con efecto; 3 = ataque de 12 o más o defensa de 12 o más.
- **Efectos:** Furia (+daño), Débil (−25% daño), Bloqueo (se pierde al acabar el turno salvo cartas que lo guardan), Quema y Veneno (daño por turno; el veneno baja 1 por turno y Hierbas lo cura), Espinas, Racha (sube 1 cuando juegas una carta de otro tipo que la anterior: ataque, defensa, habilidad/poder; la primera del turno no suma; máximo +3 a cada golpe del turno), Trampa, robo de carta, robo de energía, Maldición.
- **Clima por territorio:** Viento (bosque), Ventisca (tundra), Lluvia de ceniza (volcán). Jefes en fase 2: Tambores, Avalancha, Erupción.
- **Jefes:** Jefe Colmillo Rojo (bosque), Mamut lanudo (tundra), Mamut de lava (volcán). A la mitad de su vida pasan a fase 2: meten cartas nuevas a su mazo y cambian el clima. Cada uno tiene una ley que se lee en el mapa, la fogata y la pelea: Colmillo Rojo gana 2 de Furia si juegas 3 cartas o más en un turno; al Mamut lanudo los golpes de menos de 6 le hacen 0 (Quema y Espinas sí entran); con el Mamut de lava cada Quema que le pones te quema a ti la mitad.
- **Mentores (al salir de cacería):** Rastreadora (la primera carta guardada de un turno a otro que juegas cada turno cuesta 1 menos; mazo con Pedrada y Esquivar), Forjador (tu Bloqueo baja a la mitad en vez de perderse al empezar el turno; Hacha y Embestida), Chamán (la Quema del rival no baja; Antorcha e Incendio).
- **Bosque:** los rivales normales tienen +35% de vida y nunca menos de 26.

## Dificultad
- Vida rival ×(1 + 0.06 × paso) y daño rival ×(1 + 0.05 × paso). Territorios más duros multiplican vida y daño.
- Luna de sangre (después de ganar el Volcán): cada nivel sube todo un 12%.
- Meta: con la aldea sin mejoras se cae cerca del jefe; con mejoras se gana la mayoría.

## Empezar de cero
Botón en el menú del inicio y arriba en la aldea. Pide confirmar y borra todo el guardado.

## V19 (prueba, mundo y cartas)
Las cacerías nuevas tienen nueve etapas en tres tramos; minijefe obligatorio en etapa seis y jefe final en nueve. La elección de senda compromete rutas posteriores. Clima por tramo, nuevos enemigos con palabras clave y ataques especiales; tótem de rescate limitado. Mochila en la aldea: colección persistente y mazo de 10–16 cartas, más dos técnicas del mentor. Recursos con función principal diferenciada: madera para edificios, piedra para equipo, hueso para aprender cartas, carne para curación. La rama de historia nueva no forma parte de esta entrega. Los guardados V18 en curso conservan sus reglas anteriores de mapa y se migran sin regalar el mazo inicial.
