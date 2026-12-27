# Tribu de Fuego

Roguelike de cartas (deckbuilder) en pixel art de cavernícolas prehistóricos. Cuidas tu aldea, sales de cacería por un mapa de nodos ramificados, peleas 1 contra 1 con cartas contra animales y tribus rivales, vuelves con recursos y mejoras la tribu para la próxima cacería.

- **Género:** roguelike deckbuilder por turnos, con base que se mejora entre partidas (meta-progresión).
- **Plataformas:** navegador en celular (vertical y horizontal) y PC.
- **Peleas:** cortas, pensadas para durar menos de un minuto (las de jefe pueden durar más).

## Cómo jugarlo
No hay que instalar nada. Abre `index.html` en un navegador desde un servidor (las imágenes están en `art/`, así que abrirlo con doble clic puede bloquear la carga en algunos navegadores):

```
python3 -m http.server 8000
```

Luego abre http://localhost:8000. También funciona subiendo la carpeta tal cual a Vercel, Netlify o GitHub Pages (sitio estático, sin build).

## Stack
- HTML + CSS + JavaScript sin librerías ni frameworks. Todo el juego vive en `index.html`; el código fuente editable está en `src/`.
- Sprites PNG en `art/` dibujados con `image-rendering: pixelated`.
- Sonido y música generados con Web Audio (no hay archivos de audio).
- Guardado en `localStorage` (clave `tribu_fuego_v1`).
- Herramientas de arte en Python (Pillow, numpy, scipy). Pruebas con Node + jsdom.

## Estructura
```
tribu-de-fuego/
├── index.html          juego completo, listo para abrir (se arma con tools/build.py)
├── src/
│   ├── game.js         toda la lógica: datos, aldea, mapa, pelea, guardado
│   └── game.css        estilos
├── art/                sprites finales que usa el juego (PNG)
├── assets/
│   ├── originales/     imágenes originales de ChatGPT, sin tocar
│   └── prompts/        prompts de ChatGPT, imagen de estilo y referencias
├── tools/              scripts de arte y de build
├── tests/              pruebas con bots (jsdom)
├── docs/               diseño, arquitectura, decisiones, arte, pendientes
├── AGENTS.md           guía para el próximo agente
└── CLAUDE.md           igual que AGENTS.md
```

## Editar
1. Cambia `src/game.js` o `src/game.css`.
2. Arma el juego: `python3 tools/build.py`.
3. Prueba: `cd tests && npm install && npm test`.

## Documentación
- [docs/GDD.md](docs/GDD.md): diseño del juego y reglas.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): cómo está hecho el código.
- [docs/DECISIONS.md](docs/DECISIONS.md): decisiones tomadas y por qué.
- [docs/ASSETS.md](docs/ASSETS.md): estilo de arte y cómo meter dibujos nuevos.
- [docs/ROADMAP.md](docs/ROADMAP.md): lo que falta.
- [docs/CHANGELOG.md](docs/CHANGELOG.md): versiones.
