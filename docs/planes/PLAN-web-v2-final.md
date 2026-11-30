# Plan: web Don Franco v2 — contenido real, rediseño, SEO local y lista para agentes de IA

Fecha: 30/11/2026 · Autor: CEO FRC Gourmet · Repo: GabFrank/don-franco-website (rama base `main`, commit 61d1fb1)

## 1. Situación
- La v1 está en vivo en donfrancorestaurante.com (droplet DigitalOcean; el deploy automático está apagado desde abril).
- La v2 (Astro 7 + panel admin React + Cloudflare Pages Functions/D1/R2) está en `main`, sin publicar. Hay vista previa estática en `v2-preview.don-franco-v2.pages.dev`.
- La revisión del 30/11 con las skills `frontend-design` (Anthropic), `claude-seo` (seo-local, seo-technical) encontró: aspecto de plantilla, CTAs duplicados en celular, reseñas inventadas, cervezas genéricas, imágenes rotas (Stout, 2 de 3 fotos de galería), ~2 MB en la carga inicial, sin Open Graph ni canonical, title/H1 sin ciudad, schema sin teléfono y con rating fijo, menú solo en imagen, una sola URL.

## 2. Objetivo
Publicar una web que (a) dé hambre y lleve a pedir o reservar por WhatsApp en un toque, (b) aparezca en Google para "restaurante / hamburguesas / cerveza artesanal Salto del Guairá", y (c) la puedan leer y citar los asistentes de IA (ChatGPT, Gemini, Copilot, Perplexity) y los agentes que ya consultan restaurantes.

## 3. Decisiones previas (del propietario)
| # | Decisión | Recomendación |
|---|---|---|
| D1 | Hosting | **Cloudflare Pages** (único donde anda el panel admin; CDN y HTTPS incluidos). Requiere reinstalar la app de GitHub y permiso DNS del token |
| D2 | Quién junta fotos reales (platos, local, cervezas) y textos de las cervezas | Marketing coordina; Maestro Cervecero da nombres/estilos/IBU/ABV |
| D3 | Teléfono público y si se toman reservas | Número de WhatsApp actual como teléfono; reservas por WhatsApp |
| D4 | Menú web: precios visibles o no | Con precios (es lo que más buscan y lo que leen los agentes) |

## 4. Fases

### Fase 1 — Contenido real y SEO base (bloquea la publicación)
1. Quitar las 2 reseñas inventadas. Mostrar nota y cantidad reales desde Google Places (corregir `PLACES_API_KEY` vs `GOOGLE_PLACES_API_KEY` y cargar `placeId`). Si no hay clave, mostrar solo el enlace a Google Maps.
2. Cervezas reales con foto propia (o quitar la sección hasta tenerlas).
3. Arreglar imágenes rotas; pasar fotos de Drive a assets del build o R2 (script `migrate:media` ya existe).
4. `<head>`: title "Don Franco | Hamburguesas, cerveza artesanal y parrilla en Salto del Guairá", meta description, `link rel=canonical`, Open Graph + Twitter Card con foto 1200×630, `lang="es-PY"`, apple-touch-icon y `site.webmanifest`.
5. JSON-LD `Restaurant` completo: `telephone`, `geo` (5+ decimales), `hasMenu`, `acceptsReservations`, `image` reales, `sameAs` (Instagram, Facebook, Maps, TripAdvisor), `openingHoursSpecification`. `aggregateRating` solo si viene de Places en vivo; si no, se quita.
6. Teléfono visible con `tel:` en Contacto y footer (NAP idéntico al de la ficha de Google).
7. `robots.txt` que permita explícitamente a los rastreadores de IA de búsqueda (OAI-SearchBot, ChatGPT-User, PerplexityBot, Google-Extended, Applebot-Extended, ClaudeBot) y `sitemap.xml` con todas las URLs y `lastmod`.

### Fase 2 — Rediseño con identidad propia (skill frontend-design)
1. Dirección estética definida a partir del logo y `paleta de colores.png`: tipografía display con carácter (no Inter/Oswald), texto en una sans legible, autohospedadas (`font-display: swap`).
2. Portada: foto protagonista, propuesta corta, "Abierto hoy 17–00 h" calculado, dos CTAs (Pedir por WhatsApp · Ver menú).
3. Un solo CTA persistente en celular (barra inferior); eliminar el botón flotante duplicado.
4. Historia: alineada a la izquierda, línea de tiempo 2018 → 2020 con la paleta (sin etiquetas verdes).
5. Layouts no simétricos (galería tipo mosaico, cervezas en carrusel horizontal en celular), estados de foco y contraste AA.
6. Mapa con "fachada": imagen estática + botón que carga el iframe al tocar.

### Fase 3 — Páginas dedicadas y velocidad
1. `/menu` en HTML (categorías, platos, descripción, precio en ₲) con schema `Menu`/`MenuSection`/`MenuItem`/`Offer`. Fuente: `menu-digital.json` editable desde el panel admin. (Opcional futuro: generarlo desde el catálogo de la tienda online de FRC Gourmet para que precios web y sistema coincidan.)
2. `/cerveceria` (historia de la fábrica, estilos, dónde se consigue) y `/delivery` (zonas, horario, cómo pedir).
3. Sección de preguntas frecuentes (horario, delivery, reservas, estacionamiento, chopp para eventos) con schema `FAQPage`, redactada "respuesta primero".
4. Imágenes con `astro:assets` (AVIF/WebP, `srcset`, `width/height`), lazy en todo lo que no está arriba. Meta: carga inicial < 500 KB, LCP < 2,5 s en 4G, CLS < 0,1.
5. Lighthouse móvil ≥ 90 en Rendimiento, Accesibilidad, Buenas prácticas y SEO.

### Fase 4 — Lista para agentes de IA (patrones 2026)
Orden de valor real según el relevamiento (no todos influyen igual):
1. **Schema.org completo y consistente** (fases 1 y 3): es lo que hoy usan de verdad Google, ChatGPT y Gemini para responder "dónde comer en Salto del Guairá".
2. **HTML semántico renderizado en el servidor** (Astro ya lo hace) y contenido "respuesta primero".
3. **`/llms.txt`** (y `/llms-full.txt`): resumen en Markdown del restaurante con enlaces a menú, horarios, delivery y contacto. Barato; no mueve rankings, pero lo leen agentes y asistentes.
4. **`/menu.json` público** (mismos datos del menú en JSON con schema.org) enlazado desde llms.txt: menú legible por máquinas para agentes que piden o comparan.
5. **WebMCP** (`document.modelContext.registerTool`, borrador W3C, origin trial en Chrome 149–156 y Edge): exponer herramientas de solo lectura `ver_menu`, `horario_hoy`, `como_pedir`. Con detección de soporte y sin romper nada si el navegador no lo tiene. Experimental: va detrás de una bandera y se activa cuando el propietario lo apruebe.
6. Fuera de la web (tareas para Marketing): ficha de Google al día, **Bing Places** (alimenta ChatGPT y Copilot), **Apple Business Connect**, TripAdvisor; mismo nombre, dirección y teléfono en todos.
- No se hace por ahora: NLWeb (sin adopción medible y pide un servidor de consultas) ni MCP de servidor propio.

### Fase 5 — Publicación
1. Variables de producción en Cloudflare (`ADMIN_API_TOKEN`, `ACCESS_AUD`, `ACCESS_TEAM_DOMAIN`, `ENVIRONMENT=production`, `GDRIVE_API_KEY`, `GOOGLE_PLACES_API_KEY`) y Cloudflare Access para `/admin`.
2. Vista previa desde la rama, revisión del propietario en celular y compu con capturas.
3. Con su OK: apuntar el dominio a Pages, redirección 301 de `www` y de cualquier URL vieja de la v1, alta en Google Search Console y Bing Webmaster con el sitemap.
4. La v1 queda en el droplet una semana como vuelta atrás.

## 5. Cómo se trabaja
- Ramas `bot/ceo-frc-gourmet/web-*` desde `main`, un PR por fase, merge solo con OK del propietario.
- Cada PR: `npm run build` y `astro check` sin errores, Lighthouse móvil, validación del JSON-LD (validator.schema.org / Rich Results Test), capturas en 390 px y 1440 px.
- No se toca el dominio ni el DNS sin OK explícito.

## 6. Riesgos
| Riesgo | Mitigación |
|---|---|
| Faltan fotos y datos reales y la publicación se estanca | Fase 1 permite ocultar secciones sin contenido en vez de dejar relleno |
| Cambio de DNS deja la web caída | TTL bajo antes, v1 viva una semana, vuelta atrás en minutos |
| Precios web desactualizados | Menú editable en el panel; a futuro, generado desde FRC Gourmet |
| WebMCP cambia (ya movió de `navigator` a `document`) | Detrás de bandera, detección de soporte, solo lectura |
| Rating fijo considerado engañoso | Solo dato en vivo de Places o nada |

## 7. Fuera de alcance
Reservas con agenda propia, pedidos online pagos (eso es la tienda de FRC Gourmet, PR #370/#372), blog.
