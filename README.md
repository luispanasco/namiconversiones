# Nami Eléctrico — sitio web

Catálogo público de productos de movilidad eléctrica de Nami: estaciones de carga (Launch), baterías LiFePO4, motores, controladores, BMS, cargadores y accesorios para kits de conversión (Autolibre). **Sin precios y sin tienda online**: cada producto tiene un botón **Consultar** que abre WhatsApp con el producto y el código ya escritos.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, `@supabase/supabase-js`. Copiado del sitio de Resfriar (`resfriarWeb`), con la misma forma de datos.

## Cómo correrlo

```bash
cp .env.example .env.local   # completar las variables
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # producción
npm run lint
```

Si `npm run dev` no levanta, revisá que no haya otro `next dev` corriendo sobre esta carpeta: Next 16 no deja abrir dos a la vez.

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase web (el mismo de newLaunchWeb, Calibra y Resfriar). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key. **Nunca** la service_role. RLS deja leer solo filas `is_active = true`. |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio (metadataBase, sitemap, robots). Opcional; por defecto `http://localhost:3000`. Pendiente: dominio. |
| `NEXT_PUBLIC_BASE_PATH` | Ruta base si el sitio vive dentro de otro dominio (ej. `/electrico`). Vacía con dominio propio. |

Si faltan las de Supabase, el sitio compila igual y muestra estados vacíos.

## Datos (solo lectura)

El sitio solo lee. El que escribe es el hub (`newHub/hub-nami`), en **Admin → Web → Web Nami Eléctrico** (`/ev-web`).

- `ev_category` — slug, title, short_description, order, seo. Arrancó con las 8 categorías de `na_el` (estaciones de carga, baterías, motores, controladores, BMS, conectores, pantallas, accesorios para kit).
- `ev_family` — **la ficha que se publica** (ej. "Cargador CH4100 25 A"): category_slug, title, series, factory_ref, descripciones, `highlights`/`specs` (jsonb `[{label, value}]`), `compatibility` (text[]), `images` (paths del bucket `web-images`, bajo `ev/`), `documents` (jsonb `[{title, path}]`), `is_featured`, order, seo.
- `ev_variant` — **los códigos que se venden** (de `na_el`, el ERP de auto eléctrico): product_code, family_slug, label, voltage, order. Ej. el CH4100 de 72 V, 96 V y 144 V dentro de la misma ficha.

Todo se ordena por `order` y después título/label. Las URLs públicas de imágenes y PDFs son
`${SUPABASE_URL}/storage/v1/object/public/web-images/${path}` (`lib/supabase.ts`).
La normalización de nulls y jsonb está en `lib/data.ts`. Las páginas usan ISR con `revalidate = 60`: los cambios en Supabase aparecen en menos de un minuto.

## Páginas

- `/` — hero con los destacados (intercalados por categoría: estaciones de carga, baterías, motores, controladores…), destacados y "cómo comprar".
- `/{categoría}` — grilla con filtros (serie, compatibilidad, voltaje; cada uno aparece solo si hay más de un valor).
- `/producto/{slug}` — ficha: galería, destacados, versión (botones por `label`), **Consultar** por WhatsApp, descripción, ficha técnica, listas ("Funciones", "Incluye", "Más información"), PDF y relacionados.
- `/buscador` — buscador guiado: qué buscás → de qué voltaje.
- `/contacto` — locales y vendedores.
- `/go/{código}` — redirige a la ficha de ese código (para QR impresos y para el link "Más info" de las cotizaciones del hub). 404 si no está publicado.

## Consultas por WhatsApp

- El botón **Consultar** va al número principal (`MAIN_WHATSAPP` en `lib/contacts.ts`, el mismo que `EV_WHATSAPP` del hub en `lib/ev-web-shared.ts`: si cambia, cambiar los dos). El mensaje lleva la ficha, la versión y el código (`variantMessage`).
- **Elegir vendedor** abre la lista de vendedores por local (`LOCATIONS`).

## Pendiente

- Dominio y deploy en Vercel (con las tres variables de arriba).
- Logo propio: hoy es el de Nami + rayo + "Eléctrico" (`components/Wordmark.tsx`).
- Cargar las fichas desde el hub (nacen ocultas).
