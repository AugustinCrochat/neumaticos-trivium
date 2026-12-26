# San Justo: perfil de Google y directorios (textos listos para pegar)

Estado al 25/12/2026: el local está abierto y **no aparece en Google Maps** (la búsqueda "Neumáticos Trivium San Justo" lleva a la ficha de Lomas del Mirador). El perfil existe en la cuenta info@trivium.ar (business.google.com/u/1/complete/l/15499372654524046633) y pedía un video del local para verificarlo.

## 1. Perfil de Google Business

| Campo | Valor |
|---|---|
| Nombre | Neumáticos Trivium |
| Categoría principal | Tienda de neumáticos |
| Categorías secundarias | Taller de balanceo y alineación; Gomería (si el buscador de categorías la ofrece) |
| Dirección | Pres. Juan Domingo Perón 2847, San Justo, B1754AZW |
| Teléfono y WhatsApp | +54 9 11 6123-9563 |
| Horario | Lunes a sábado de 9 a 19; domingo cerrado |
| Sitio web | https://neumaticos.trivium.ar/sucursales/san-justo |
| Vínculo de servicios | https://neumaticos.trivium.ar/servicios/combo-alineado-y-balanceado/san-justo |

**Descripción** (sin teléfonos ni enlaces):

> Outlet de neumáticos en San Justo, La Matanza. Vendemos cubiertas nuevas de importación directa para auto, camioneta y utilitarios, con un año de garantía. Gomería en el mismo local: alineación 3D, balanceo, rotación, arme y desarme con desmontadora automática y reparación de pinchaduras. Comprando los neumáticos acá, la colocación y las válvulas van sin cargo. Atendemos por orden de llegada, de lunes a sábado de 9 a 19. Estamos sobre Pres. Juan Domingo Perón 2847, cerca de Ramos Mejía, Villa Luzuriaga y Morón.

**Servicios con precio** (vigentes en el POS el 25/12; actualizar si cambian):

| Servicio | Precio auto | Nota |
|---|---|---|
| Alineación y balanceo (4 ruedas, con rotación) | $60.000 | camioneta $80.000 |
| Alineación | $30.000 | camioneta $40.000 |
| Balanceo (por rueda) | $10.000 | camioneta $15.000 |
| Arme y desarme (por rueda) | $10.000 | sin cargo si la cubierta es nuestra |
| Rotación | $20.000 | camioneta $30.000 |

**Fotos:** fachada (`public/images/branches/san-justo-fachada.webp`), 3 a 5 del interior y del taller, y el video de verificación.

## 2. Apenas quede verificado

1. Pasarme el link del perfil, el de reseñas y el "Insertar un mapa": con eso se cargan `mapUrl`, `reviewUrl` y `googleMapsEmbedUrl` en `src/lib/config.ts`.
2. Vincular el perfil en Merchant Center (cuenta 5832097672) y pasar el código de tienda (`googleStoreCode`) para que entre en el inventario local.
3. Cargar el link de reseña en el POS (Admin > Sucursales) para que salga con la OT por WhatsApp. Es lo que más pesa para subir en el mapa.
4. Publicar una novedad en el perfil con la nota de apertura.

## 3. Directorios (mismos datos exactos)

Bing Places (importar desde Google), Argentino.com (ficha "Neumáticos Trivium San Justo"), Apple Business, Foursquare y la página de Facebook de la sucursal. Ver `docs/citaciones-y-bing.md`.
