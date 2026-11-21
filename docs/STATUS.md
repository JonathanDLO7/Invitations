# Estado del proyecto

> Actualizar al final de cada sesión de trabajo. Fuente de verdad para retomar el proyecto.

**Última actualización:** 2026-11-20
**Fase activa:** Diseño de paleta, presets y portal del cliente
**Estado general:** Fases 1–4 y 6 completas; Fase 5 en dry-run hasta configurar Resend. La plantilla incluye monogramas, tonos automáticos y música directa. Correos por tipo de evento, presets de paleta (5 built-in) y preview de WhatsApp vía Open Graph. El cliente ya puede elegir la paleta de su evento desde Diseño usando los presets compartidos. Falta aplicar la migración Fase 8 (token inválido), QA visual y configurar Resend.

## Progreso por fase

| Fase | Descripción | Estado |
|---|---|---|
| 0 | Setup (Next.js, Tailwind, docs, CI, Supabase) | 🟡 Casi listo (falta CI y Git) |
| 1 | Fundación y auth (schema, RLS, roles) | ✅ Hecho |
| 2 | Clientes, eventos y plantillas | ✅ Hecho |
| 3 | Invitados (CRUD, import, tokens, QR) | ✅ Hecho |
| 4 | Invitación pública y RSVP | ✅ Hecho |
| 5 | Notificaciones (email/WhatsApp) | 🟡 Email dry-run + WhatsApp click-to-chat; falta Resend/dominio |
| 6 | Check-in y reportes | ✅ Hecho |
| 7 | Hardening | ⬜ Siguiente |

Leyenda: ⬜ pendiente · 🟡 en curso · ✅ hecho · 🔴 bloqueado

## Hecho

- Alcance, stack, roles, modelo de datos y documentación base.
- Proyecto Next.js 16 + React 19 + TypeScript + Tailwind 4 (pnpm).
- Scripts `dev`, `build`, `start`, `lint`, `typecheck` (todos en verde).
- Plantilla `wedding-classic` parametrizada con zod:
  - Hero con nombres, fecha y ornamentos botánicos.
  - Cuenta regresiva en vivo.
  - Historia, galería, itinerario, código de vestimenta.
  - Mesas de regalos (solo URLs `https`) y ceremonia/festejo con lugar, hora y mapa independientes.
  - RSVP con selección de pases y estado al regresar.
- Ruta pública `/i/[token]` con datos demo y 404 para token inválido.
- Responsive y paleta ivory/sage/gold con fuentes Cormorant Garamond + Great Vibes.
- Registro de plantillas en `lib/templates/index.ts`.
- Supabase CLI instalada, `supabase/config.toml` y clientes (`lib/supabase/{client,server,admin}.ts`).
- Migraciones Fase 1 escritas:
  - `init_schema`: enums, `profiles`, `clients`, `templates`, `events` (con `ceremony_*`/`reception_*`), `event_members`, triggers e índices.
  - `rls_policies`: RLS + helpers `is_admin`, `is_staff`, `has_event_access`, `has_client_access`.
- Auth y dashboard (código):
  - `proxy.ts` + `lib/supabase/session.ts` con refresh de sesión y protección de rutas.
  - `/login` con email/password y redirección segura.
  - Layout del dashboard con navegación por rol y logout.
  - `/dashboard` redirige según rol; `/admin` con conteos; `/cliente` con eventos filtrados por RLS.
- `pnpm db:push` cambiado a `supabase db push --remote` (CLI 3.x usa local por defecto).
- Verificado: `/login` responde 200 y `/admin` sin sesión redirige a `/login?next=/admin`.
- Base de datos remota:
  - 3 migraciones aplicadas vía Management API (`init_schema`, `rls_policies`, `grants_core_tables`) y registradas en `supabase_migrations.schema_migrations`.
  - `GRANT` explícitos para `authenticated`/`service_role`; sin ellos PostgREST devolvía `permission denied`.
  - Tipos generados en `lib/supabase/database.types.ts`; clientes tipados con `Database`.
  - Signups públicos desactivados (`disable_signup = true`).
  - Prueba E2E temporal: crear usuario, login, perfil propio, templates visibles, clientes ocultos por RLS y borrado en cascada. Todo OK.
  - Prueba con usuario admin temporal: ve todos los perfiles y puede consultar clientes/eventos. Todo OK.
- Usuario administrador real creado y promovido a `admin` (perfil con nombre "Jonathan").
- Fase 2 (clientes, eventos y plantilla):
  - shadcn/ui instalado y tematizado con la paleta ivory/sage/gold.
  - CRUD de clientes y eventos con Server Actions, zod y RLS.
  - Slug automático, fechas con timezone, ceremonia y festejo separados.
  - Bucket público `event-assets` con RLS (lectura pública, escritura solo staff).
  - Editor completo de `template_config`: pareja, hero, historia, galería, itinerario, vestimenta, regalos, RSVP y visibilidad.
  - Subida de imágenes (JPG/PNG/WebP, 5 MB) desde el editor.
  - Preview real de la invitación con RSVP en modo demostración (sin persistir).
  - Dashboard con agenda, conteos y accesos rápidos.
  - Tests unitarios (Vitest): 22 pruebas de slug, fechas, defaults, paletas y validaciones.
  - QA E2E temporal: CRUD, plantilla, Storage, RLS y render de páginas. 15/15 comportamientos verificados.
- Personalización avanzada (Fase 2.1):
  - Paleta por evento en `template_config.palette` con preset **Actual** y **Champagne**, editor de color pickers y verificación de contraste AA.
  - Los colores se aplican con variables CSS con alcance; el dashboard conserva su paleta.
  - Sobre de apertura animado en `template_config.intro`: tap/clic, swipe hacia arriba, teclado y `prefers-reduced-motion`; se muestra en cada visita.
  - Sello de cera circular con relieve (sin gotas), sobre responsive (hasta 680 px en laptop), textura de papel, pliegues, sombra superior de apertura y 56 partículas doradas tipo bokeh cayendo detrás.
  - Evento real actualizado: paleta champagne, sobre activo, hora 17:00, ceremonia/festejo corregidos y slug `boda-de-jonathan-y-xitlalic`.
  - Tests y QA de paleta/sobre: 22 unitarios y 11/11 checks de render.
- Fase 3 (invitados, tokens y QR):
  - Migración `guest_groups`/`guests` + enum `rsvp_status`, constraints, índices, grants y RLS para staff y miembros del evento.
  - RPCs `get_invitation_by_token` y `submit_rsvp` con hash SHA-256 y validación server-side de pases/deadline.
  - CRUD de invitados y grupos, filtros, conteos y detalle con QR.
  - Tokens de 32 bytes: solo se guarda el hash; link visible una vez y regeneración que invalida el anterior.
  - Importación CSV y XLSX con plantilla, vista previa, validación, deduplicación por email y CSV de links descargable una sola vez.
  - QR de check-in firmado con `guest_id` + HMAC (`QR_SIGNING_SECRET`), independiente del link.
- Fase 4 (invitación pública y RSVP):
  - `/i/[token]` resuelve el invitado por RPC anónima; solo eventos `active`.
  - Render real con paleta, sobre y configuración del evento.
  - RSVP persistente con server action; estado y pases se conservan al volver; deadline y límites validados en servidor.
  - Token inválido/evento inactivo → 404.
- Portal del cliente:
  - Asignación de acceso por email desde el detalle del evento (usuario existente en Supabase Auth).
  - Rutas `/cliente/[eventId]/guests`, nuevo, detalle, grupos e importación reutilizando los mismos componentes y acciones.
  - El cliente puede gestionar invitados/grupos/importar; no accede a rutas de agencia ni a otros eventos.
- Tests/QA: 64 unitarios; QA core 14/14, portal del cliente 12/12, notificaciones 4/4 y check-in/reportes 12/12.
- Fase 5 (notificaciones, en curso):
  - Token cifrado en DB (`token_encrypted`, AES-256-GCM) para reenviar el mismo link sin guardarlo en claro.
  - Tabla `notifications` con canal, tipo, estado, idempotencia, error y auditoría.
  - Cola de email + procesador por lotes + cron `/api/cron/reminders`.
  - Adaptador Resend y plantillas HTML con branding; modo **dry-run** mientras no haya API key/dominio.
  - UI: envío individual, envío masivo, recordatorios, procesar cola e historial por invitado.
  - WhatsApp **click-to-chat**: abre `wa.me` con mensaje y link preparados; sin Cloud API ni plantillas Meta.
- Fase 6 (check-in y reportes):
  - Enum `checkin_method` y tabla `checkins` con **registros parciales** (varios por invitado).
  - RPCs `check_in_guest` y `undo_checkin` staff-only; los pases se acumulan y validan contra `passes_granted`.
  - `guests.checked_in_at` / `checked_in_passes` se actualizan como agregados.
  - Página de check-in con cámara (`@zxing/browser`) + búsqueda manual, verificación de QR, registro parcial y undo.
  - Reportes staff y lectura para el cliente: confirmaciones, check-in, completos/parciales, no-shows y desglose por grupo/mesa.
  - Exportación CSV y XLSX de invitados y check-ins.
  - QA: 12/12 check-in/reportes (RPC, límites, undo, RLS y UI).
- Rediseño del panel admin:
  - Shell nuevo con sidebar fija, navegación móvil, topbar, tema slate y acento sage/gold.
  - Tokens `--color-admin-*`, `--color-taupe`, `PageHeader` y estados de carga.
  - Componentes compartidos: `KpiCard`, `SectionCard`, `EmptyState`, `EventStatusBadge`, `RsvpStatusBadge` y `EventTabs`.
  - Dashboard con KPIs, agenda de próximos eventos, atajos y preview destacado.
  - Listas de clientes y eventos con KPIs, búsqueda, filtros y tablas compactas.
  - Workspace del evento con tabs (Resumen, Plantilla, Invitados, Check-in, Reportes, Ajustes) y KPIs de invitados/pases/check-in.
  - Portal del cliente rediseñado con KPIs y tarjetas de evento.
  - Subpáginas del cliente pulidas: tabs de evento (`Invitados`/`Reportes`), KPIs de invitados, grupos con `SectionCard`, importación/nuevo invitado y detalle con `RsvpStatusBadge`.
  - Tablas de reportes con scroll horizontal y badges consistentes; listas vacías con `EmptyState`.
  - Normalización de tarjetas (`bg-white`, `rounded-xl`) y eliminación de clases tipográficas contradictorias.
- Búsqueda live de invitados:
  - `GET /api/events/[eventId]/guests/search?q=` (staff) con búsqueda por nombre, correo, teléfono o últimos 4 del token.
  - Componente `LiveGuestSearch` con debounce de 280 ms, usado en check-in; navega al invitado o al formulario de registro.
- Escáner QR mejorado:
  - Selector de cámara, resolución ideal 1280×720, subida de imagen (`decodeFromImageUrl`) y mensajes de error claros.
- Plantilla genérica y música (2026-11-13):
  - Copy por tipo de evento: boda, XV, cumpleaños, corporativo y otros; el hero y el sobre usan `hero.eyebrow` editable.
  - Un solo festejado ya no muestra “&”; el cierre del pie es configurable.
  - Plantilla visible renombrada a **Clásica** para bodas, XV y celebraciones.
  - Música de fondo en `template_config.music` con subida a Storage (MP3/M4A/OGG/WAV, 15 MB) o URL https; inicia al abrir el sobre y tiene botón flotante.
  - Bucket `event-assets` ampliado a audio; `get_invitation_by_token` devuelve `event_type`.
  - Nuevo sello del sobre con fuente Pinyon Script.
- Ubicaciones desde Plantilla:
  - Tarjeta **Ubicaciones y mapas** con lugar, dirección, enlace de Google Maps y hora para ceremonia/festejo.
  - Guarda en los campos existentes de `events` (misma fuente que Editar evento).
  - La invitación muestra la ubicación aunque no tenga hora y adapta etiquetas al tipo de evento.
- Monogramas y composición (2026-11-13):
  - `couple.monogramStyle` con 3 estilos: **Clásico**, **Botánico** y **Apilado**.
  - Componente `Monogram` unificado para el sello del sobre y el pie de la invitación.
  - Selector con vista previa en **Plantilla → Festejados**; los eventos existentes usan `classic` por defecto.
- Tonos y centrado (2026-11-13):
  - `resolveSectionTones` recalcula los fondos según las secciones visibles; al ocultar una sección no quedan dos bloques con el mismo tono.
  - Foto única, mesa de regalo única y ubicación única se centran con ancho máximo.
- Música segura (2026-11-13):
  - `isYouTubeUrl` bloquea links de YouTube en el editor y en el servidor con un mensaje claro.
  - El editor recomienda Pixabay Music, Uppbeat, Free Music Archive y Chosic.
  - El control flotante ahora muestra “Música”/“Pausar” y un aviso si el audio falla.
- Rediseño de dashboard y reportes (2026-11-13):
  - Shell más limpio: topbar sin duplicar rol/nombre, sidebar con estado activo sutil y feedback de navegación (`useLinkStatus`).
  - Componentes compartidos: `SummaryStrip`, `KpiCard` más ligero, `SectionCard`, `PageHeader` y `EmptyState` con menos ruido visual.
  - Admin Home, clientes, eventos, invitados, check-in, detalle del evento y portal del cliente simplificados; filtros integrados en la tabla.
  - Reportes: KPIs, anillo de asistencia, distribución por grupo/mesa con tabs, pendientes/parciales, actividad reciente y detalle de invitados colapsable.
  - Exportación XLSX por `GET /api/events/[eventId]/reports/export` con hojas Resumen, Invitados, Check-ins, Por grupo, Por mesa y Atención; estilos, filtros, panel congelado y anchos.
  - Exportación CSV sin base64 en el cliente y descarga directa.
  - Rendimiento: `staleTimes` (15 s dinámico/180 s estático), `loading.tsx` del evento y reportes, deduplicación de reportes y consultas paralelas.
- Versículo y galería interactiva (2026-11-13):
  - Sección **Versículo** editable después de Historia, con **1 Corintios 13:4-7** por defecto y referencia editable.
  - `galleryLayout` con modos **Carrusel** y **Cuadrícula**.
  - Carrusel con **3 fotos en desktop, 2 en tablet y 1 en móvil**, rotación automática cada 6 s, pausa al interactuar, flechas, swipe y miniaturas.
  - Modal/lightbox con foto completa, miniaturas, anterior/siguiente, teclado y precarga de todas las fotos para evitar huecos.
  - El carrusel es el default; los eventos existentes lo reciben al parsear la configuración.
- Copy de correos por tipo de evento (2026-11-20):
  - Asunto y cuerpo usan `getEventPhrase(event_type, nombres)`: “la boda de…”, “los XV años de…”, “el cumpleaños de…”, “el evento de…” y “el festejo de…”.
  - El eyebrow deja de estar fijo a “Nuestra boda” y usa `getEventCopy(event_type).eyebrow`.
  - El cuerpo ya no inserta `event.title` crudo; se corrige la gramática del correo.
  - El nombre del invitado se muestra en un badge destacado (“Invitación personal para”).
  - Tests nuevos en `tests/email-templates.test.ts` (frases por tipo, XV sin “boda”, badge y escapado HTML).
- Paletas nuevas y preview de WhatsApp (2026-11-20):
  - Presets **Beige suave**, **Wine** y **Verde** agregados sin tocar **Actual** ni **Champagne**.
  - Los nuevos presets cumplen contraste AA y se validan en `tests/palette.test.ts`.
  - `app/i/[token]/opengraph-image.tsx` genera una imagen 1200×630 con la paleta del evento para el preview de WhatsApp.
  - Metadata de `/i/[token]` con `metadataBase`, `openGraph`, `twitter: summary_large_image` y `robots: noindex/nofollow`.
  - El preview no incluye datos del invitado (solo evento) por privacidad.
- Tonos, presets y portal de diseño (2026-11-20):
  - `resolveSectionTones` ahora usa las superficies de la paleta y exige contraste mínimo 1.12:1 entre secciones; agrega `tint` y `soft` a opacidad completa.
  - `toneSurfaces`/`mixHex` y `--tone-tint` en `paletteToCssVars`; tests para las 5 paletas y paletas planas.
  - Migración `phase8_palette_presets`: tabla `palette_presets` (RLS staff) y RPC `update_event_palette` (valida acceso + 8 hex, solo toca `template_config.palette`).
  - `PaletteEditor` compartido: presets built-in + compartidos, guardar/borrar presets (admin/staff) y resumen de contraste.
  - Portal del cliente: pestaña **Diseño** (`/cliente/[eventId]/design`), guardado de paleta y vista previa (`/cliente/[eventId]/preview`).

## Siguiente

1. Aplicar la migración `phase8_palette_presets` y regenerar tipos (bloqueado por `SUPABASE_ACCESS_TOKEN` inválido).
2. QA de tonos de sección en las 5 paletas y de la pestaña **Diseño** del cliente (guardar, presets compartidos y vista previa).
3. QA visual en navegador (desktop/móvil) del nuevo dashboard, reportes, check-in y portal del cliente.
4. Probar la exportación Excel desde un evento real: abrir en Excel/Google Sheets y revisar hojas, filtros y estilos.
5. Comparar navegación en `pnpm dev` vs `pnpm build && pnpm start`; confirmar skeletons y cache corto.
6. QA de plantilla: monogramas, tonos al ocultar secciones, centrado de únicos y música.
7. QA de versículo y galería: carrusel 3/2/1 con autoplay y pausa, flechas, swipe, miniaturas, modal con teclado, cuadrícula y una sola foto.
8. Configurar Resend (cuenta, API key y dominio/remitente verificado) y desactivar `NOTIFICATIONS_DRY_RUN` para envío real.
9. Habilitar notificaciones para el invitado existente (Familia Ortiz): pegar su link actual en el detalle o regenerarlo.
10. Fase 7: hardening (rate limiting, monitoreo, accesibilidad, cobertura y revisión de RLS).
11. Agregar CI y conectar repo Git cuando esté disponible.

## Notas técnicas

- `Cache Components` está desactivado para tener renderizado dinámico convencional y 404 reales en `/i/[token]`.
- Las imágenes SVG están permitidas en `next/image` vía `dangerouslyAllowSVG` (solo para placeholders locales).
- Los links nuevos se guardan como hash + token cifrado. El hash resuelve el link público; el cifrado permite reenviarlo. Los invitados creados antes de esta fase no tienen `token_encrypted` y deben regenerar su enlace para notificaciones.
- El QR de check-in es un payload firmado `guest:<uuid>:<hmac>` y no contiene el link de invitación.
- Check-in: solo staff escribe; el cliente del evento puede leer check-ins y reportes. Los pases se acumulan por registros parciales y no pueden superar `passes_granted`.
- Importación: CSV con `papaparse`, XLSX con `exceljs`; máximo 1,000 filas / 2 MB.
- El portal del cliente usa `event_members`; el usuario debe existir en Supabase Auth y se vincula por email desde el detalle del evento.
- Email: `RESEND_API_KEY` + `EMAIL_FROM`; sin ellos o con `NOTIFICATIONS_DRY_RUN=true` los envíos quedan como `dry_run`.
- WhatsApp no usa API: se abre `wa.me/<teléfono>?text=<mensaje>` y el administrador/cliente envía manualmente.
- Cron de recordatorios protegido por `CRON_SECRET`; programado en `vercel.json`.
- La cola se puede procesar manualmente con “Procesar cola” en invitados.
- La red de este entorno bloquea conexiones Postgres al pooler; migraciones y tipos se hacen por HTTPS con `pnpm db:push:api` y `pnpm db:types` (`SUPABASE_ACCESS_TOKEN`).
- La música vive en `template_config.music`; el audio se sube al bucket `event-assets` (15 MB, MP3/M4A/OGG/WAV) o se pega una URL https directa.
- La música arranca al abrir el sobre (gesto del usuario). Sin sobre, solo se reproduce con el botón flotante.
- YouTube, Spotify y Apple Music no se aceptan como música de fondo: `<audio>` no reproduce esos links y el autoplay de un iframe es poco fiable. Usa MP3/M4A o una URL directa de audio.
- `couple.monogramStyle` (`classic`, `botanical`, `stacked`) define el monograma del sello y del pie; `classic` es el default para configuraciones anteriores.
- `verse` y `sections.verse` controlan la sección bíblica; el texto y la referencia son editables y el default es 1 Corintios 13:4-7.
- `galleryLayout` admite `carousel` y `grid`; el carrusel es el default y muestra 3/2/1 fotos con rotación automática. El modal de fotos usa el `Dialog` de Radix, precarga las imágenes y ofrece miniaturas.
- Los fondos de las secciones se calculan con `resolveSectionTones(visibleKeys, toneSurfaces(palette))`; exige contraste mínimo `1.12:1` entre secciones y usa `tint` (`--tone-tint`) como respaldo. No volver a fijar `bg-*` en cada sección sin actualizar el helper.
- `soft` se aplica con `bg-sand` a opacidad completa; `tint` usa `bg-[var(--tone-tint)]`.
- Los presets compartidos viven en `palette_presets` (nombre único, RLS: lectura autenticada, escritura staff). Los built-in siguen en `palettePresets`.
- El cliente solo puede modificar `template_config.palette` mediante la RPC `update_event_palette`; no se amplió la RLS de `events`. Sus colores quedan en su evento y no se guardan como preset.
- Las ubicaciones siguen en columnas de `events`; la tarjeta de Plantilla y Editar evento escriben la misma fuente.
- El dashboard usa `staleTimes` con 15 s para navegación dinámica; si se necesita dato inmediato, recargar o volver a entrar.
- La exportación XLSX/CSV vive en `GET /api/events/[eventId]/reports/export?format=` y no usa server actions ni base64 en el cliente.
- Reportes reutiliza `getEventReportForViewer` con `cache()` para evitar consultas duplicadas en la misma petición.
- `loading.tsx` del evento y de reportes proveen skeletons; las rutas hijas del cliente usan el loading del grupo.
- La plantilla interna sigue siendo `wedding-classic` por compatibilidad, pero la UI la llama **Clásica** y el copy se adapta con `getEventCopy(event_type)`.
- El sello del sobre usa `Pinyon Script` (`--font-seal`), además de Cormorant Garamond y Great Vibes.
- **Nota del entorno (2026-11-13):** `pnpm test` pasó con 16 archivos y 64 tests. Si reaparece el error del binding nativo de rolldown, correr los tests en CI u otra máquina.
- shadcn/ui se inicializó con preset `nova` y base Radix; los tokens de color y fuentes se ajustaron al diseño del proyecto.
- Los colores personalizados viven en un bloque `@theme` (no inline) para que las utilidades usen `var(--color-*)` y se puedan sobreescribir por evento con variables CSS con alcance.
- El sobre usa transformaciones 3D y variables de la paleta; no agrega dependencias.
- El loader de Tailwind/Turbopack trata los `.module.css` como CSS global, así que el sobre usa `app/envelope.css` con clases prefijadas `inv-envelope-*`. No reintroducir un CSS module para esta animación sin verificar el hashing.
- Storage: bucket público `event-assets`; las imágenes se guardan como URL pública en `template_config`.
- Los tests unitarios corren con `pnpm test`.

## Bloqueos / decisiones abiertas

- **Git no está instalado** en el entorno actual; el repo aún no se inicializó.
- **`SUPABASE_ACCESS_TOKEN` inválido (HTTP 401):** la migración `phase8_palette_presets` no se aplicó. Actualizar el PAT en `.env.local` y correr `pnpm db:push:api` + `pnpm db:types`. Los tipos se agregaron a mano para mantener `typecheck` en verde.
- **Resend**: falta cuenta, API key y dominio/remitente verificado para envío real. Mientras tanto se usa `NOTIFICATIONS_DRY_RUN=true`.
- **Invitado existente**: Familia Ortiz necesita pegar su link actual (o regenerarlo) para habilitar email/WhatsApp y recordatorios.
- Definir dominio final de producción y dominio de invitaciones.

## Bitácora de sesiones

| Fecha | Sesión | Resumen |
|---|---|---|
| 2026-11-10 | Kickoff | Definición de scope y creación de documentación maestra. |
| 2026-11-10 | Setup + boda | Next.js inicializado, plantilla `wedding-classic` y RSVP demo funcionando. |
| 2026-11-10 | Datos y venues | Nombres Jonathan & Xitlalic, 2 oct 2027, Salón Emporium y ceremonia/festejo separados. |
| 2026-11-10 | DB remota | Migraciones aplicadas por Management API, grants, tipos, signups off y QA de RLS. |
| 2026-11-10 | Admin | Usuario admin promovido y RLS de admin validada con usuario temporal. |
| 2026-11-10 | Fase 2 | shadcn/ui, CRUD clientes/eventos, Storage, editor de plantilla, preview y tests. |
| 2026-11-10 | Paleta + sobre | Preset champagne, editor de paleta, sobre animado y evento real corregido. |
| 2026-11-10 | Sobre refinado | Sello de cera realista, tamaño responsive y partículas doradas. |
| 2026-11-10 | Sobre v2 | Sombra superior de apertura, sello circular sin gota y más partículas. |
| 2026-11-10 | Sobre v3 | Faldón inferior atenuado y diagonales/sombra enfocadas desde las esquinas superiores. |
| 2026-11-11 | Fase 3 | Invitados, grupos, import CSV/XLSX, tokens, QR firmado y RLS. |
| 2026-11-11 | Fase 4 | `/i/[token]` real, RSVP persistente y portal del cliente. |
| 2026-11-11 | Feedback guardado | Resumen de errores junto al botón, ejemplos en secciones y filas vacías descartadas. |
| 2026-11-11 | Fase 5 | Token cifrado, notificaciones, cola/cron dry-run, email Resend y WhatsApp click-to-chat. |
| 2026-11-12 | Fase 6 | Check-in QR con parciales, undo, reportes admin/cliente y export CSV/XLSX. |
| 2026-11-13 | Plantilla + música | Copy por tipo de evento, ubicaciones/mapas en Plantilla, música de fondo y sello Pinyon Script. |
| 2026-11-13 | Monogramas + tonos | 3 estilos de monograma, tonos automáticos al ocultar secciones, centrado de únicos y guard anti-YouTube. |
| 2026-11-13 | Dashboard + reportes | Shell limpio, páginas simplificadas, dashboard de reportes, export XLSX/CSV profesional y mejoras de navegación. |
| 2026-11-13 | Versículo + galería | Sección bíblica editable, carrusel/cuadrícula y modal de foto completa. |
| 2026-11-10 | Supabase base | CLI + config, clientes de Supabase y migraciones de esquema/RLS listas para `db push`. |
| 2026-11-10 | Auth + dashboard | Proxy de sesión, login, layout y páginas por rol; push pendiente de DB password. |
| 2026-11-20 | Docs pruebas locales | Flujo de pruebas con Resend sandbox, WhatsApp click-to-chat y links por LAN documentado en `docs/ENV.md`. |
| 2026-11-20 | Correos por tipo | Frase por tipo de evento, badge del invitado y tests de emails. |
| 2026-11-20 | Paletas + OG | Presets beige/wine/verde y preview Open Graph para links de WhatsApp. |
| 2026-11-20 | Tonos + Diseño | Tonos conscientes de paleta, presets compartidos y pestaña Diseño del cliente (migración pendiente por token). |
