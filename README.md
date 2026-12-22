# JCL Automoción — web y catálogo de vehículos

Web comercial para **JCL Automoción** (Pol. Ind. El Majuelo, Peñaflor, Sevilla): portada, catálogo con filtros, ficha por vehículo con contacto por WhatsApp, panel privado para gestionar el stock, SEO local y datos estructurados.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Zod · sharp · Supabase (opcional) · Vitest.

---

## 1. Puesta en marcha

```bash
npm install
cp .env.example .env.local
npm run hash-password      # pide la contraseña del panel y genera ADMIN_PASSWORD_HASH + SESSION_SECRET
# pega ambas líneas en .env.local y rellena ADMIN_EMAIL
npm run dev                # http://localhost:3000   · panel: http://localhost:3000/admin
```

Producción:

```bash
npm run build && npm start
```

> **Importante (caché):** las páginas públicas se pre-renderizan en el build con los datos que haya en ese momento y se actualizan solas cada vez que se guarda algo en el panel. Por eso **el build debe ejecutarse con las mismas variables de entorno que producción** (mismo `DATA_DRIVER`, misma base de datos).

## 2. Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sí (prod.) | Dominio definitivo. En Vercel, si falta, se usa el dominio de producción del proyecto. Se usa en canonicals, sitemap, Open Graph y JSON-LD. |
| `ADMIN_EMAIL` | Sí | Email de acceso al panel. |
| `ADMIN_PASSWORD_HASH` | Sí | Hash scrypt (genéralo con `npm run hash-password`). La contraseña nunca se guarda en claro. |
| `SESSION_SECRET` | Sí | Secreto aleatorio ≥ 32 caracteres para firmar la sesión. |
| `DATA_DRIVER` | No | `local` (por defecto) o `supabase`. |
| `LOCAL_DATA_DIR` | No | Carpeta de datos del driver local (por defecto `./data`). |
| `SUPABASE_URL` | Si `supabase` | URL del proyecto. |
| `SUPABASE_SERVICE_ROLE_KEY` | Si `supabase` | Clave de servidor. **Nunca** con prefijo `NEXT_PUBLIC_`. |
| `SUPABASE_BUCKET` | No | Bucket de fotos/vídeos (por defecto `vehicles`). |

Sin las tres variables del panel, `/admin` muestra "no configurado" y no permite entrar (no hay usuario por defecto).

## 3. Almacenamiento de datos

- **`local`** — catálogo en `data/vehicles.json` y fotos en `data/uploads/`. Escritura atómica. Válido para desarrollo y para un servidor propio (VPS) con disco persistente y **una sola instancia**. Haz copia de seguridad de `data/`.
- **`supabase`** (recomendado en Vercel/serverless) — PostgreSQL + Storage:
  1. Crea un proyecto en Supabase.
  2. SQL Editor → ejecuta [`supabase/schema.sql`](supabase/schema.sql) (tabla, índices, RLS y bucket).
  3. Añade `DATA_DRIVER=supabase`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.
  4. Los vídeos se suben directamente del navegador a Supabase con URL firmada (sin límite de tamaño del servidor).

## 4. Despliegue

**Vercel:** importa el repo, define las variables de entorno (Production **y** Build), `DATA_DRIVER=supabase`, despliega y apunta el dominio. **VPS:** `npm ci && npm run build && npm start` detrás de Nginx/Caddy con HTTPS; puede usar `local` o `supabase`.

No se ha desplegado nada ni se ha tocado ninguna cuenta externa.

## 5. Guía del panel (para JCL)

Entra en **tudominio/admin** con tu email y contraseña. Funciona en el móvil.

**Añadir un coche**
1. **+ Añadir vehículo**.
2. **Fotos**: pulsa *Añadir fotos* (galería o cámara). La primera es la portada; reordena con ← → o *Portada*. Las fotos se reducen y se les quita la ubicación GPS automáticamente.
3. Rellena **marca, modelo, año, km, combustible, cambio, categoría** y precio (vacío = "Consultar precio").
4. **Especificaciones** y **equipamiento** (uno por línea): solo lo que figure en la documentación. Lo que dejes vacío no aparece.
5. **Guardar borrador** (no se ve en la web) o **Publicar**. *Vista previa* muestra la ficha antes de publicarla.

**Marcar como reservado o vendido** — en el listado, cambia el desplegable de estado. Efectos:
- *Reservado*: sigue visible con la etiqueta y el aviso correspondiente.
- *Vendido*: la ficha se mantiene como "Vendido", sale del stock, de los destacados, del sitemap y Google deja de indexarla.
- *Archivar*: desaparece de la web pública (se puede desarchivar).
- *Eliminar*: borrado definitivo con sus fotos; exige escribir `ELIMINAR`.

**Destacar** — marca "Destacar en la portada" (o *Destacar* en el listado). La portada muestra hasta 6: primero los destacados, después los más recientes.

La URL de un coche se fija la primera vez que se publica (no cambia aunque edites el nombre). Las URL antiguas o mal escritas con el mismo código final redirigen a la correcta.

**Cartel con QR**: botón *Cartel con QR* en el listado. Abre una hoja A4 con el precio, los datos y un QR que lleva a la ficha; imprímela o guárdala en PDF y ponla en la luna del coche.

**Imagen para Instagram**: descarga una imagen vertical (1080×1920) con la foto, el nombre y el precio, lista para historias o estados de WhatsApp.

## Funciones para el comprador

- **Tono**: el público incluye gente mayor y poco acostumbrada al móvil. Palabras corrientes (nada de «stock», «ficha» o «equipamiento»), iconos siempre con su nombre escrito y letra un 6 % mayor (`html` en `globals.css`). Los nombres del menú están en `src/config/nav.ts`.
- **Fotos** (`/descubrir`): coches a pantalla completa; vertical para cambiar de coche, horizontal para sus fotos, doble toque para guardar.
- **Presupuesto** (portada): cuentarrevoluciones que cuenta en directo cuántos coches entran.
- **Asistente** (`/asistente`): cuatro preguntas y los coches que encajan, con el motivo. Reglas en [`src/lib/vehicles/match.ts`](src/lib/vehicles/match.ts).
- **Comparador** (`/comparar`), **guardados** y **vistos hace poco** (`/guardados`): se guardan solo en el navegador del visitante.
- **Pedir visita** y **aviso si entra un coche así**: preparan un mensaje de WhatsApp; la web no almacena datos personales.
- **Gasto mensual en combustible** en la ficha, si el consumo está en l/100 km.
- **Miniatura propia al compartir** (`/compartir/[slug]`): foto, nombre y precio al pegar el enlace en WhatsApp.

**Encendido del hero:** `site.media.heroLights` marca la posición de los faros en la foto. Al cambiar la foto hay que volver a medirlos o ponerlo en `null`.

## Modo demostración (para enseñar la web)

Por defecto el catálogo muestra el Audi RS 6 y el BMW M4 de ejemplo; `DEMO_VEHICLES=0` los quita todos (hacerlo al publicar el stock real). Con `DEMO_VEHICLES=1` muestra los 6 **vehículos de ejemplo** (o solo algunos con `DEMO_VEHICLES=rs6,m4`, el nombre de su foto en `public/demo`) ([`src/lib/demo/vehicles.ts`](src/lib/demo/vehicles.ts)) para poder enseñar la web antes de tener stock:

- Cada tarjeta y ficha lleva la etiqueta **«Ejemplo»** y un aviso de que no está a la venta.
- No entran en el sitemap ni en los datos estructurados, y con el modo activo **toda la web es `noindex`**.
- **No activarlo nunca en la web pública** (borra la variable y vuelve a compilar).

Créditos de fotos (licencias libres): Nissan Qashqai — Wikimedia Commons, CC0; Audi Q5 Sportback — Wikimedia Commons «2023 Audi Q5 quattro front», CC BY-SA 4.0; Ford Mustang, Porsche Panamera, BMW M4, Audi RS 6 y la foto del hero (`public/hero/hero-temporal.webp`) — Unsplash (Licencia Unsplash). La foto del hero es **provisional**: sustituir por una foto propia de JCL.

## 6. Configuración del negocio

Todo está centralizado en [`src/config/site.ts`](src/config/site.ts): teléfono, WhatsApp, dirección, coordenadas, horario, servicios, logo y material audiovisual. Lo que vale `null` **no se muestra** en la web ni en el JSON-LD.

- **WhatsApp:** número en `site.whatsappNumber`; mensajes en [`src/lib/whatsapp.ts`](src/lib/whatsapp.ts). Todas las URL se generan con `encodeURIComponent`. Nunca se envía nada automáticamente.
- **Hero con vídeo/foto real:** copia los archivos a `public/media/` y rellena `site.media.heroVideo` / `heroPoster` (y `showroomPhoto`).
- **Servicios opcionales** (financiación, tasación, parte de pago, prueba de conducción): `site.optionalServices`, todos en `false`. No hay simulador de cuotas; si se activa financiación hará falta información legal real (proveedor, TIN, TAE, importe total…).

## 7. SEO, datos estructurados y AEO

- Metadatos únicos por página y por vehículo (title con marca, modelo, año y precio), canonicals, Open Graph.
- `sitemap.xml` dinámico: solo páginas públicas y vehículos **disponibles o reservados**. `robots.txt` bloquea `/admin` y `/api`.
- JSON-LD: `AutoDealer` (con geo, área de servicio e Instagram), `WebSite`, `BreadcrumbList`, `FAQPage` (preguntas visibles en la portada y en contacto) y `Car`+`Product`+`Offer` por vehículo, con disponibilidad real. **Sin reseñas ni valoraciones inventadas.**
- Páginas propias por tipo (`/vehiculos/tipo/seminuevos`) y por marca (`/vehiculos/marca/audi`), con `ItemList`. Solo se indexan y entran en el sitemap si hay stock real.
- Vendidos con `noindex`; borradores y archivados devuelven 404.
- Redirecciones 308: `/coches` y `/stock` → `/vehiculos`, `/lavado` y `/centro-de-lavado` → `/` (el centro de lavado se retiró de la web a petición del cliente).
- Pendiente tras publicar: alta en Google Search Console, enviar el sitemap, validar con la [Prueba de resultados enriquecidos](https://search.google.com/test/rich-results) y enlazar la web desde la ficha de Google Business Profile.

## 8. Seguridad

- Contraseña con scrypt; sesión firmada HMAC-SHA256 en cookie `HttpOnly`, `Secure` (producción), `SameSite=Strict`, 8 h.
- Cada Server Action y la ruta de subida verifican la sesión **en servidor**; la subida exige además el mismo origen.
- Login limitado a 5 intentos / 15 min por IP (en memoria; en serverless con varias instancias conviene complementar con el firewall de la plataforma).
- Validación con Zod de todos los datos; solo se aceptan imágenes del propio almacenamiento.
- Archivos validados por su firma binaria (no por la extensión); las fotos se re-codifican con sharp (WebP, máx. 2400 px, sin EXIF).
- Content-Security-Policy: solo recursos propios, el almacenamiento de fotos y el mapa de Google. Los scripts en línea siguen permitidos (`unsafe-inline`) porque las páginas son estáticas y Next.js los necesita.
- Cookie de sesión con prefijo `__Host-` en producción; el límite de intentos usa la IP que añade el proxy, no la que declara el cliente.
- Cabeceras: `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS; `/admin` con `no-store` y `noindex`.
- Supabase: RLS activado sin políticas públicas; solo el servidor accede con la service-role key.

## 9. Pruebas ejecutadas

```bash
npm run typecheck   # TypeScript sin errores
npm run lint        # ESLint sin errores
npm test            # 36 tests unitarios (asistente, comparador, consumo, avisos, filtros, ordenación, URL, WhatsApp, slugs, contraseñas, tokens, validación, detección de archivos)
npm run build       # build de producción correcto
```

En la primera versión se ejecutó además una prueba end-to-end (28 comprobaciones) contra el servidor de producción con datos temporales, que luego se borraron: login correcto/incorrecto y cookie segura; cookie falsificada; subida de foto (conversión a WebP, eliminación de EXIF); rechazo de archivo disfrazado, de otro origen y sin sesión; Server Actions sin sesión, con imágenes externas y con datos no válidos; alta y publicación; aparición en portada, catálogo, ficha y sitemap; enlace de WhatsApp con el vehículo y la referencia; JSON-LD; redirección de slug; marcar vendido (noindex, fuera de sitemap y destacados); archivar (404) y eliminar con confirmación.

**Rendimiento móvil medido** (build de producción en local, iPhone 14 emulado, CPU 4× más lenta, red ~9 Mbps / 150 ms, mediana de 3 cargas, 6 coches de ejemplo):

| Página | FCP | LCP | CLS | Peso total |
|---|---|---|---|---|
| Portada | 660 ms | 736 ms | 0 | 1.120 KB |
| Catálogo | 620 ms | 636 ms | 0 | 1.153 KB |
| Descubrir | 596 ms | 608 ms | 0 | 622 KB |
| Ficha | 656 ms | 668 ms | 0 | 984 KB |

Es una medición de laboratorio en local, sin CDN ni latencia real de servidor: hay que confirmar con PageSpeed Insights / Search Console una vez publicada.

**No medido todavía:** Core Web Vitals reales de usuarios (CrUX), auditoría de accesibilidad con lector de pantalla y revisión visual en dispositivos reales. Hay que hacerlo con contenido real en el dominio final.

## 10. Pendiente / materiales necesarios de JCL

1. **Logo original en SVG.** Ahora se usa el PNG de su web jclautomocion.com (1074 px) con el fondo blanco eliminado (`public/brand/jcl-logo.png`), y el avatar de Instagram como favicon. Confirmar el rojo corporativo exacto (ahora `#C91F2C`, orientativo).
2. ~~Dirección exacta~~ → tomada de su web: Polígono Industrial El Majuelo, Nave 26, 41470 Peñaflor (Sevilla). Email: automocionjcl@gmail.com.
3. **Horario** de apertura (la web dice "consúltanos el horario").
4. **Razón social, CIF y domicilio social** para el Aviso legal y la Privacidad. Los textos legales son **borradores** marcados como pendientes de revisión profesional.
5. **Fotos y vídeos reales en alta resolución**: la foto de la fachada de su web solo tiene 739 px. Faltan fotos del interior, y un vídeo para el hero. Sin ellos, la web usa una composición tipográfica (no se han usado imágenes de terceros).
6. **Stock real**: el catálogo arranca vacío y muestra un aviso de "stock en actualización". JCL debe dar de alta sus coches desde el panel.
7. Confirmar el funcionamiento del servicio a la carta (los textos son genéricos a propósito).
8. Confirmar la zona de influencia (`site.areaServed`).

**Limitaciones técnicas conocidas**
- Con el driver `local`, los archivos subidos y luego descartados sin guardar quedan en disco (no afecta a la web).
- Las redirecciones de slugs antiguos y las de acceso al panel se resuelven durante el streaming (redirección del lado cliente con código 308 en el payload), no como cabecera HTTP.
- Las animaciones usan CSS + IntersectionObserver en lugar de GSAP: mismo efecto con 0 KB extra de JavaScript. Todas respetan `prefers-reduced-motion`.

## Estructura

```
src/
  app/
    (site)/            web pública: portada, vehiculos/, vehiculos/[slug], a-la-carta, sobre-nosotros, contacto, legales
    admin/             panel: login, listado, nuevo, [id], [id]/vista-previa, actions.ts (Server Actions)
    api/admin/upload/  subida de fotos/vídeos
    media/[...path]/   sirve archivos del driver local
    sitemap.ts · robots.ts
  components/          layout/, home/, vehicles/, admin/, ui/
  config/              site.ts (datos del negocio), nav.ts
  lib/
    auth/              contraseñas, tokens, sesión, rate limit
    data/              repositorio (local | supabase) y lecturas cacheadas
    vehicles/          tipos + validación (Zod), filtros, formato
    seo/jsonld.ts · whatsapp.ts · media/sniff.ts
supabase/schema.sql · scripts/hash-password.mjs · tests/
```

### Datos tomados de jclautomocion.com (24/11/2026)

Su web actual (WordPress) contiene datos reales mezclados con **texto de plantilla de una clínica dental** (teléfonos, testimonios y servicios en /vehiculos/ y /contacto/), que no se han usado. Se ha tomado solo lo que es claramente del negocio: Nave 26 y CP 41470, email, «más de 20 años de experiencia», «garantía mecánica y revisión antes de la entrega», valores (transparencia, atención personalizada, ubicación), la foto de la fachada (cuyo rótulo indica también «Importación») y el logo. El número de meses de garantía no aparece: no se muestra.
