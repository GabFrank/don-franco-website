-- ============================================================
-- DON FRANCO SEED DATA
-- Generado automáticamente desde src/content/*.json
-- Fecha: 2026-11-30T20:58:22.844Z
-- ============================================================


-- SETTINGS (configuración global)
INSERT INTO settings (key, value, description) VALUES
  ('menuMode', 'png', 'Modo de visualización del menú: png|digital|both'),
  ('whatsapp', '595983327600', 'Número de WhatsApp de contacto'),
  ('phone', '+595 983 327600', 'Teléfono público (igual que la ficha de Google)'),
  ('placeId', '', 'Google Place ID para reseñas');

-- TEXT BLOCKS (textos editables del sitio)
INSERT INTO text_blocks (id, key, section, body, visible, sort_order) VALUES
  ('1796072302844-26x90tg5r', 'hero.title', 'hero', 'DON FRANCO', 1, 0),
  ('1796072302844-onj8swsyo', 'hero.tagline', 'hero', 'RESTAURANTE ARTESANAL', 1, 1),
  ('1796072302844-igc13r4hg', 'hero.description', 'hero', 'Hamburguesas artesanales, cerveza casera y parrilla en Salto del Guairá.', 1, 2),
  ('1796072302844-ho0tr8poi', 'hero.ctaText', 'hero', 'VER MENÚ', 1, 3),
  ('1796072302844-a3mf28wl4', 'story.title', 'story', 'NUESTRA HISTORIA', 1, 0),
  ('1796072302844-8ivrdtjej', 'story.paragraph.0', 'story', 'Don Franco nace de nuestra pasión por lo artesanal.', 1, 1),
  ('1796072302844-lr07x2p8s', 'story.paragraph.1', 'story', 'Todo comenzó en 2018, cuando inauguramos en Salto del Guairá la primera fábrica de cerveza artesanal de la región. Lo que empezó como curiosidad se transformó en oficio: aprender, experimentar y crear productos hechos con tiempo, dedicación y personalidad.', 1, 2),
  ('1796072302844-wq7yp870r', 'story.paragraph.2', 'story', 'En ese camino descubrimos que una buena cerveza siempre encuentra su mejor compañía en una gran comida. Así, en 2020 decidimos dar el siguiente paso y abrir Don Franco Restaurante.', 1, 3),
  ('1796072302844-r7wzwu6ba', 'story.paragraph.3', 'story', 'Hoy combinamos esa misma filosofía artesanal en la cocina: hamburguesas autorales, cortes premium, porciones generosas, pizzas y sabores pensados para disfrutarse sin apuro.', 1, 4),
  ('1796072302844-jm36u47yj', 'beers.title', 'beers', 'Nuestras cervezas artesanales', 1, 0),
  ('1796072302844-g48ut0rpw', 'reviews.title', 'reviews', 'LO QUE DICEN NUESTROS CLIENTES', 1, 0),
  ('1796072302844-xercbnihy', 'footer.tagline', 'footer', 'Restaurante Artesanal', 1, 0),
  ('1796072302844-kj406wbo4', 'footer.legalText', 'footer', 'Todos los derechos reservados.', 1, 1);

-- IMAGES (imágenes para cervezas)
INSERT INTO images (id, key, section, r2_key, alt, visible, sort_order) VALUES
  ('1796072302844-0eezkkzpt', 'beer.ipa', 'beer', '/beers/ipa.svg', 'IPA', 1, 0),
  ('1796072302844-tocow38fy', 'beer.lager', 'beer', '/beers/lager.svg', 'Lager', 1, 1),
  ('1796072302844-osam630dj', 'beer.stout', 'beer', '/beers/stout.svg', 'Stout', 1, 2);

-- BEERS (cervezas artesanales)
INSERT INTO beers (id, name, style, notes, image_id, visible, sort_order) VALUES
  ('1796072302844-mb9o5pz01', 'IPA', 'India Pale Ale', 'Amarga y aromática con notas cítricas', '1796072302844-0eezkkzpt', 1, 0),
  ('1796072302844-sok53m9xl', 'Lager', 'Cerveza clara', 'Suave y refrescante, perfecta para acompañar', '1796072302844-tocow38fy', 1, 1),
  ('1796072302844-nw2cdn8pb', 'Stout', 'Cerveza oscura', 'Cremosa con sabores tostados y chocolate', '1796072302844-osam630dj', 1, 2);

-- MENU CATEGORIES
INSERT INTO menu_categories (id, title, visible, sort_order) VALUES
  ('1796072302844-31z11l9wp', 'Hamburguesas', 1, 0),
  ('1796072302844-49zeepgeq', 'Pizzas', 1, 1),
  ('1796072302844-kjhg1nb6u', 'Cortes Premium', 1, 2),
  ('1796072302844-6cs3c9lp9', 'Bebidas', 1, 3),
  ('1796072302844-2ctfpub20', 'Postres', 1, 4);

-- MENU ITEMS
INSERT INTO menu_items (id, category_id, name, description, price, badge, image_id, visible, sort_order) VALUES
  ('1796072302845-efpf526fk', '1796072302844-31z11l9wp', 'Don Franco Classic', 'Medallón de carne 180g, queso cheddar, lechuga, tomate, cebolla caramelizada, salsa especial', 45000, NULL, NULL, 1, 0),
  ('1796072302845-r6j7w6dxy', '1796072302844-31z11l9wp', 'Bacon BBQ', 'Medallón de carne 180g, bacon crispy, queso cheddar, cebolla frita, salsa BBQ casera', 52000, NULL, NULL, 1, 1),
  ('1796072302845-2sex4asl6', '1796072302844-31z11l9wp', 'Craft Burger', 'Doble medallón 360g, queso azul, rúcula, tomate seco, cebolla caramelizada, reducción balsámica', 68000, 'Premium', NULL, 1, 2),
  ('1796072302845-b8xdezi2y', '1796072302844-49zeepgeq', 'Margherita', 'Salsa de tomate, mozzarella, albahaca fresca, aceite de oliva', 38000, NULL, NULL, 1, 0),
  ('1796072302845-oxjnr5apv', '1796072302844-49zeepgeq', 'Pepperoni', 'Salsa de tomate, mozzarella, pepperoni italiano', 42000, NULL, NULL, 1, 1),
  ('1796072302845-fgfd25mtu', '1796072302844-49zeepgeq', 'Cuatro Quesos', 'Mozzarella, gorgonzola, provolone, parmesano', 48000, NULL, NULL, 1, 2),
  ('1796072302845-jb393m6fm', '1796072302844-kjhg1nb6u', 'Bife de Chorizo', '300g, con guarnición de papas rústicas y ensalada', 85000, 'Premium', NULL, 1, 0),
  ('1796072302845-rxva4teq2', '1796072302844-kjhg1nb6u', 'Entraña', '350g, marinada con chimichurri, papas y ensalada', 75000, NULL, NULL, 1, 1),
  ('1796072302845-zrfnma6fx', '1796072302844-6cs3c9lp9', 'Cerveza Artesanal IPA', 'Don Franco Brewery - 500ml', 22000, 'Artesanal', NULL, 1, 0),
  ('1796072302845-mcoajn9vi', '1796072302844-6cs3c9lp9', 'Cerveza Artesanal Lager', 'Don Franco Brewery - 500ml', 20000, 'Artesanal', NULL, 1, 1),
  ('1796072302845-tyvu6ehxo', '1796072302844-6cs3c9lp9', 'Cerveza Artesanal Stout', 'Don Franco Brewery - 500ml', 24000, 'Artesanal', NULL, 1, 2),
  ('1796072302845-4knjka22d', '1796072302844-6cs3c9lp9', 'Agua Mineral', '500ml', 8000, NULL, NULL, 1, 3),
  ('1796072302845-4hpukjznt', '1796072302844-6cs3c9lp9', 'Gaseosa', 'Coca-Cola, Sprite, Fanta - 500ml', 10000, NULL, NULL, 1, 4),
  ('1796072302845-pg1w4n915', '1796072302844-2ctfpub20', 'Brownie con Helado', 'Brownie casero con helado de vainilla y salsa de chocolate', 25000, NULL, NULL, 1, 0),
  ('1796072302845-r2hmq1fk7', '1796072302844-2ctfpub20', 'Flan Casero', 'Con dulce de leche', 18000, NULL, NULL, 1, 1);

-- MENU PAGES
INSERT INTO menu_pages (id, title, r2_key, visible, sort_order) VALUES
  ('1796072302845-14cvokaee', 'Menú página 1', 'https://lh3.googleusercontent.com/d/1Aea-cwx1nz5k0qhProcCUTHgtqPxWD7p=w2000', 1, 0),
  ('1796072302845-sykykvz67', 'Menú página 2', 'https://lh3.googleusercontent.com/d/10jHeyfqqlUOZdrLLOChRqXnTJrxSur9I=w2000', 1, 1),
  ('1796072302845-w75debvit', 'Menú página 3', 'https://lh3.googleusercontent.com/d/1dDXbp8L3ySSvdJbWN9AqVlbJLAZ9i8Fv=w2000', 1, 2),
  ('1796072302845-wdk2ov09n', 'Menú página 4', 'https://lh3.googleusercontent.com/d/1v2oINjXbRdq0gA5I77osMx1AfrfwXjuz=w2000', 1, 3),
  ('1796072302845-ev38fu8n9', 'Menú página 5', 'https://lh3.googleusercontent.com/d/1PsCVfMR2EvUkU-9uM6S8hI5BzPkQpcAo=w2000', 1, 4),
  ('1796072302845-h5tzhuif0', 'Menú página 6', 'https://lh3.googleusercontent.com/d/1zN1M9R4-Vs704wmrUnvz69C42J4byTdA=w2000', 1, 5),
  ('1796072302845-62cf7e77j', 'Menú página 7', 'https://lh3.googleusercontent.com/d/1CGe3p0ySs-5RWfVE5dSdt5ka7aaS7WFW=w2000', 1, 6),
  ('1796072302845-jphp98wz4', 'Menú página 8', 'https://lh3.googleusercontent.com/d/1vKQF7MqJ1lI2fv0c8winHWmGSXIbRHMq=w2000', 1, 7),
  ('1796072302845-v2rb7uq1n', 'Menú página 9', 'https://lh3.googleusercontent.com/d/1ZsjHJ98VtZXtnLNikq5kGSGhMXlSq2VJ=w2000', 1, 8),
  ('1796072302845-fxf6m2mpf', 'Menú página 10', 'https://lh3.googleusercontent.com/d/1CHHzEkpaMMRWCRuHB1dnBQOj7ttj915t=w2000', 1, 9),
  ('1796072302845-8qsvgxnqh', 'Menú página 11', 'https://lh3.googleusercontent.com/d/1idjeaYr7E9LO8P6rGt9x5AGcxfMbppZ_=w2000', 1, 10),
  ('1796072302845-w862zgh9b', 'Menú página 12', 'https://lh3.googleusercontent.com/d/1K0fXUbpHq4Mtxdk8Bq5064ycw0V5Nd4l=w2000', 1, 11);

-- REVIEW QUOTES

-- REVIEW STATS
INSERT INTO review_stats (rating, review_count, block_visible) VALUES
  (0, 0, 1);

-- CONTACT INFO
INSERT INTO contact_info (whatsapp, address, hours) VALUES
  ('595983327600', 'Av. Paraguay c/ 30 de julio, Salto del Guairá, Paraguay', 'Todos los días 17:00 - 00:00');
