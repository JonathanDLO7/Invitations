# Registro de decisiones (ADR)

Decisiones arquitectónicas y de producto. No revertir sin justificar y sin agregar una nueva ADR que la reemplace.

---

## ADR-001 — Next.js full-stack
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Usar Next.js (App Router) para frontend y API en un solo repo. Simplifica despliegue (Vercel), permite Server Components/Server Actions y SSR para invitaciones con token. Se descarta SPA + API Node separada por mayor complejidad operativa.

## ADR-002 — Supabase como backend
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Postgres + Auth + Storage + RLS con migraciones versionadas. Evita construir auth y capa de datos desde cero. El acceso público del invitado no usa Auth: se resuelve con RPC `SECURITY DEFINER` validando el token.

## ADR-003 — Herramienta interna, no SaaS multi-tenant
**Fecha:** 2026-11-10 · **Estado:** Aceptada
La agencia administra todos los clientes/eventos. No hay aislamiento por organización en el MVP, solo roles (`admin`, `staff`, `cliente`) y pertenencia a eventos con RLS. Se puede evolucionar a multi-tenant en fase 2.

## ADR-004 — Link de invitado con token, sin login
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Cada invitado recibe `/i/<token>` con token de 32 bytes base64url. Se guarda `sha256(token)` en DB. No requiere cuenta ni email. Se descarta login con nombre+código por fricción y por riesgo de enumeración.

## ADR-005 — RSVP editable hasta la fecha límite
**Fecha:** 2026-11-10 · **Estado:** Aceptada
El invitado puede ajustar `passes_confirmed` (0..`passes_granted`) hasta `rsvp_deadline`; después queda solo lectura. El valor otorgado nunca se reduce al editar. Validación siempre server-side.

## ADR-006 — Plantillas en código + configuración JSONB
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Cada plantilla es un componente React con schema zod en `lib/templates/<key>/`; la instancia se guarda en `events.template_config (jsonb)`. Agregar plantillas no requiere cambios de DB. Se descarta un editor visual drag & drop en el MVP.

## ADR-007 — Email primero, WhatsApp en paralelo
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Resend para email transaccional desde el MVP. WhatsApp Cloud API requiere verificación de negocio y aprobación de plantillas; se integra en fase 5 con fallback a email/compartir manual.

## ADR-008 — El cliente final no edita la plantilla
**Fecha:** 2026-11-10 · **Estado:** Aceptada
El rol `cliente` administra invitados y consulta reportes de sus eventos, pero no modifica `template_key` ni `template_config`. La configuración visual la controla la agencia (`admin`/`staff`).

## ADR-009 — pnpm + TypeScript + Tailwind + shadcn/ui
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Convenciones del proyecto: pnpm, TypeScript estricto, Tailwind y shadcn/ui para UI; zod y react-hook-form para formularios.

## ADR-010 — Deploy en Vercel + Supabase
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Vercel para Next.js (previews por PR) y Supabase gestionado para datos/auth/storage. Cron de recordatorios con Vercel Cron protegido por `CRON_SECRET`.

## ADR-011 — Check-in con QR basado en token
**Fecha:** 2026-11-10 · **Estado:** Aceptada
El QR del invitado contiene su token (o payload firmado con `QR_SIGNING_SECRET`). El escaneo se valida en servidor y registra en `checkins`. Se permite check-in manual como respaldo.

## ADR-012 — RSVP demo persistido en localStorage
**Fecha:** 2026-11-10 · **Estado:** Temporal
Mientras no existe Supabase, el RSVP de la plantilla demo guarda la respuesta en `localStorage` por token para simular "regresar y ver los pases disponibles". No es seguro ni multidispositivo; se reemplazará por una RPC `SECURITY DEFINER` con validación server-side de pases y deadline (Fase 1/4).

## ADR-013 — Cache Components desactivado
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Se desactivan `cacheComponents` y `partialPrefetching` porque las rutas de invitación son dinámicas por token y el streaming impedía devolver 404 reales para tokens inválidos. Se prefiere renderizado dinámico convencional hasta que exista una razón de rendimiento concreta.

## ADR-014 — Ceremonia y festejo como venues separados
**Fecha:** 2026-11-10 · **Estado:** Aceptada
El evento admite dos lugares/horarios independientes: `ceremony` y `reception` (nombre, dirección, URL de mapas y hora de inicio). Ambos son opcionales y se muestran en la sección "Ceremonia y festejo". En DB se modelan como columnas `ceremony_*` y `reception_*` en `events`. Se evita un `venue` único porque bodas y XV suelen tener ceremonia y recepción en lugares/horas distintas.

## ADR-015 — Supabase solo en la nube (sin Docker)
**Fecha:** 2026-11-10 · **Estado:** Aceptada
No se usa Supabase local ni Docker por ahora. Las migraciones se escriben en `supabase/migrations` y se aplican al proyecto remoto con `supabase link` + `supabase db push`. Los tipos se generan con `supabase gen types --linked`. Si más adelante se necesita desarrollo local, se podrá instalar Docker y usar `supabase start` sin cambiar las migraciones.

## ADR-016 — Management API como vía de migraciones y tipos
**Fecha:** 2026-11-10 · **Estado:** Aceptada
La red del entorno de desarrollo bloquea conexiones Postgres al pooler (TCP conecta, pero el handshake expira), aunque HTTPS funciona. Por eso las migraciones se aplican con `POST /v1/projects/{ref}/database/query` y se registran en `supabase_migrations.schema_migrations` mediante `scripts/db-push-api.mjs` (`pnpm db:push:api`). Los tipos se generan con `GET /v1/projects/{ref}/types/typescript` (`pnpm db:types`). Ambos requieren `SUPABASE_ACCESS_TOKEN` (PAT) solo en local. El flujo CLI (`pnpm db:push`) queda como alternativa para redes que permitan Postgres.

## ADR-017 — GRANT explícitos además de RLS
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Las tablas creadas vía Management API no heredaron los privilegios por defecto de Supabase. Se agregó la migración `grants_core_tables` con `GRANT` explícitos a `authenticated` y `service_role`. RLS sigue siendo la capa de autorización por fila; los grants son requisito previo. Toda tabla nueva debe incluir grants y policies en su migración.

## ADR-018 — Storage público para imágenes de invitación
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Las imágenes de hero y galería se guardan en el bucket público `event-assets` (JPG/PNG/WebP, 5 MB). Lectura pública; escritura solo staff mediante `public.is_staff()`. La ventaja es simplicidad para una invitación pública; no se suben documentos ni datos sensibles. Si se requiere privacidad, se migrará a URLs firmadas.

## ADR-019 — Server Actions + zod para el CRUD
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Los formularios del dashboard usan Server Actions con validación zod en servidor y `useActionState` en cliente. No se agrega una API REST separada ni react-hook-form en esta fase. Las acciones verifican rol con `requireStaff()` y RLS actúa como segunda capa.

## ADR-020 — shadcn/ui como base de componentes del dashboard
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Se adopta shadcn/ui (preset Nova, base Radix) para formularios, diálogos, tablas y switches, tematizado con la paleta ivory/sage/gold y las fuentes del proyecto. Se mantiene `cn` propio en `lib/utils.ts` para no depender del paquete `cn`.

## ADR-021 — Paletas por evento con variables CSS con alcance
**Fecha:** 2026-11-10 · **Estado:** Aceptada
Los colores personalizados de Tailwind se declaran en un bloque `@theme` (no inline) para que las utilidades compilen a `var(--color-*)`. La invitación aplica `template_config.palette` como variables CSS en su contenedor, de modo que cada evento puede tener su paleta sin afectar el dashboard. Incluye presets (Actual, Champagne), editor de color pickers y verificación de contraste. El dorado se reserva para elementos decorativos; los textos usan `accent`, `muted` e `ink` con contraste AA.

## ADR-022 — Sobre de apertura animado
**Fecha:** 2026-11-10 · **Estado:** Aceptada
La invitación puede mostrar un sobre cerrado antes del contenido (`template_config.intro`). Se abre con tap/clic, swipe hacia arriba, Enter/Espacio o Escape; usa CSS 3D (solapa, carta y sello) sin dependencias nuevas, respeta `prefers-reduced-motion` y bloquea el scroll mientras está cerrado. Se muestra en cada visita. El sello usa el monograma o `intro.sealText`; el frente usa `hero.eyebrow` para adaptarse a bodas, XV u otros eventos. El CSS vive en `app/envelope.css` con clases `inv-envelope-*` porque el loader de Tailwind/Turbopack no procesa `.module.css` como módulos con hashing en este proyecto. El sello es circular con relieve y sin gotas; el sobre usa textura de papel, pliegues, sombra superior de apertura y gradientes, escala de 300 px en móvil a 680 px en desktop y tiene 56 partículas doradas tipo bokeh detrás (sin estrellas).

## ADR-023 — Tokens de invitado hash-only con regeneración
**Fecha:** 2026-11-11 · **Estado:** Aceptada
Cada invitado recibe un token de 32 bytes base64url. En DB solo se guarda `sha256(token)` y un `token_hint`; nunca el token en claro. El link completo se muestra una sola vez al crear/regenerar y en el CSV posterior a una importación. “Regenerar enlace” invalida el anterior. Esto prioriza seguridad sobre comodidad; la regeneración es la vía de recuperación.

## ADR-024 — QR de check-in firmado e independiente del link
**Fecha:** 2026-11-11 · **Estado:** Aceptada
El QR contiene `guest:<uuid>:<hmac>` firmado con `QR_SIGNING_SECRET`, no el link de invitación. Se puede generar/descargar en cualquier momento sin conocer el token y la Fase 6 lo validará en servidor. Evita mezclar la credencial de RSVP con la de check-in.

## ADR-025 — Invitación pública vía RPC y solo eventos activos
**Fecha:** 2026-11-11 · **Estado:** Aceptada
`/i/[token]` resuelve los datos con `get_invitation_by_token` (`SECURITY DEFINER`, `search_path=''`) usando el cliente anónimo del servidor. Las tablas `guests`/`guest_groups` no tienen grants a `anon`. La RPC devuelve solo el evento y el invitado del token y exige `events.status='active'`; borradores dan 404. El RSVP usa `submit_rsvp` con bloqueo `for update`, validación de deadline y límites.

## ADR-026 — Portal del cliente vía event_members
**Fecha:** 2026-11-11 · **Estado:** Aceptada
El cliente gestiona invitados con las mismas rutas/acciones que la agencia, bajo `/cliente/[eventId]/guests`, protegido por `requireEventAccess` y RLS (`has_event_access`). El acceso se asigna desde el detalle del evento vinculando por email un usuario **existente** de Supabase Auth a `event_members`; el Admin API se usa solo en servidor. No se crean cuentas ni contraseñas desde la app en esta fase.

## ADR-027 — Importación CSV/XLSX server-side
**Fecha:** 2026-11-11 · **Estado:** Aceptada
La importación se procesa en servidor con `papaparse` (CSV) y `exceljs` (XLSX), usando una plantilla fija con alias de columnas, preview, validación zod, límite de 1,000 filas / 2 MB y deduplicación por email. Los tokens se generan durante la importación y los links se entregan en un CSV descargable una sola vez.

## ADR-028 — Token cifrado para links reenviables
**Fecha:** 2026-11-11 · **Estado:** Aceptada
Se extiende ADR-023: además de 	oken_hash para resolver /i/[token], se guarda 	oken_encrypted con AES-256-GCM usando GUEST_TOKEN_ENCRYPTION_KEY. Esto permite reenviar la misma invitación y los recordatorios sin guardar el token en claro. Los invitados creados antes de esta fase no tienen el token cifrado y deben regenerar su enlace una vez. Regenerar actualiza hash, hint y cifrado.

## ADR-029 — Cola de notificaciones con cron y dry-run
**Fecha:** 2026-11-11 · **Estado:** Aceptada
Los emails se encolan en 
otifications y se procesan en lotes por un worker/cron protegido con CRON_SECRET. Hay idempotencia para recordatorios (eminder:<evento>:<invitado>:<día>). Sin RESEND_API_KEY/EMAIL_FROM o con NOTIFICATIONS_DRY_RUN=true, el envío se registra como dry_run y no sale correo real. El cron de Vercel está en ercel.json.

## ADR-030 — WhatsApp click-to-chat en lugar de Cloud API
**Fecha:** 2026-11-11 · **Estado:** Aceptada
En esta fase no se usa Meta WhatsApp Cloud API. El dashboard genera un link wa.me/<teléfono>?text=<mensaje> con el nombre del invitado y su link estable; el administrador o el cliente lo envía manualmente desde WhatsApp. Evita verificación de negocio, plantillas aprobadas y webhooks. La integración Cloud API queda como opción futura.
## ADR-031 — Check-ins parciales acumulativos
**Fecha:** 2026-11-12 · **Estado:** Aceptada
Cada check-in se guarda como una fila en checkins (pases, método, staff, fecha); un invitado puede tener varios registros parciales. guests.checked_in_passes es la suma y guests.checked_in_at el primer ingreso. Las RPC check_in_guest y undo_checkin son SECURITY DEFINER y validan staff, pertenencia y que la suma no supere passes_granted. El cliente del evento solo puede leer check-ins para reportes; no puede escribir.

## ADR-032 — Reportes y exportación CSV/XLSX
**Fecha:** 2026-11-12 · **Estado:** Aceptada
Los reportes se calculan en servidor con RLS (staff o miembro del evento) y muestran confirmaciones, check-in, completos/parciales, no-shows y desglose por grupo/mesa. La exportación se genera en un server action autorizado: CSV para invitados con columnas de check-in y XLSX con hojas “Invitados” y “Check-ins” usando exceljs. El cliente puede exportar su evento; el check-in sigue siendo staff-only.

## ADR-033 — Plantilla genérica, música de fondo y ubicaciones desde Plantilla
**Fecha:** 2026-11-13 · **Estado:** Aceptada
La plantilla `wedding-classic` se ofrece como **Clásica** para bodas, XV y otros eventos. El copy se adapta con `getEventCopy(event_type)` y los campos editables `hero.eyebrow` y `footer.closing`; se conserva la clave interna para no romper configuraciones existentes. El payload de `get_invitation_by_token` incluye `event_type`. La música se guarda en `template_config.music` y el audio en el bucket `event-assets` (15 MB; MP3/M4A/OGG/WAV) o como URL https directa; empieza al abrir el sobre y siempre hay un botón flotante para pausar/reanudar. Las ubicaciones siguen en columnas de `events` como única fuente y se editan también desde una tarjeta en Plantilla. La invitación muestra una ubicación aunque no tenga hora. El sello del sobre usa Pinyon Script (`--font-seal`) por ser una script más formal que Great Vibes.
## ADR-034 — Monogramas con estilos y música de audio directo
**Fecha:** 2026-11-13 · **Estado:** Aceptada
El monograma se centraliza en un componente compartido para el sello del sobre y el pie de la invitación. `template_config.couple.monogramStyle` admite `classic`, `botanical` y `stacked`, con `classic` como default para no romper configuraciones existentes. El editor permite elegir estilo con vista previa. La música sigue usando `template_config.music` y `event-assets`, pero solo acepta archivos de audio o URLs https directas: los links de YouTube/Spotify/Apple Music se rechazan en editor y servidor porque `<audio>` no los reproduce y el autoplay por iframe es poco fiable. El botón flotante muestra “Música”/“Pausar” y un estado de error si el audio no carga.

## ADR-035 — Tonos de sección calculados por visibilidad
**Fecha:** 2026-11-13 · **Estado:** Aceptada
Los fondos de las secciones ya no se fijan individualmente. `resolveSectionTones` recibe las secciones realmente visibles y alterna `base`, `cream` y `soft` para evitar dos bloques consecutivos con el mismo tono; la cuenta regresiva y el pie conservan `dark`. Con todas las secciones visibles se mantiene la secuencia visual actual; al ocultar una sección se reasigna el tono de la siguiente. Las fotos, mesas de regalo y ubicaciones únicas se centran con ancho máximo en lugar de quedar alineadas a la izquierda.

## ADR-036 — Dashboard limpio, reportes y exportación por route handler
**Fecha:** 2026-11-13 · **Estado:** Aceptada
El dashboard admin y el portal del cliente comparten un sistema visual más limpio: `SummaryStrip` para resúmenes compactos, KPI y tarjetas con menos ruido tipográfico, filtros integrados en la tabla y una sola acción primaria por página. Reportes se reorganiza en una narrativa de KPIs, anillo de asistencia, distribución por tabs, pendientes/parciales y detalle colapsable, eliminando métricas duplicadas. La exportación XLSX/CSV sale de un server action base64 y pasa a `GET /api/events/[eventId]/reports/export?format=`, con descarga directa y un workbook estilizado de varias hojas. Para percepción de velocidad se habilita `experimental.staleTimes` (15 s dinámico), se agregan skeletons por ruta, feedback con `useLinkStatus` y `getEventReportForViewer` se cachea con `cache()`.

## ADR-037 — Versículo editable y galería con carrusel/lightbox
**Fecha:** 2026-11-13 · **Estado:** Aceptada
La invitación incluye una sección `verse` después de Historia y antes de la galería, con texto y referencia editables; el default es 1 Corintios 13:4-7 para bodas y celebraciones. `sections.verse` permite ocultarla y `verse` se llena por default en configuraciones existentes. La galería usa `galleryLayout` (`carousel` o `grid`) y un componente cliente sin dependencias nuevas: el carrusel muestra 3 fotos en desktop, 2 en tablet y 1 en móvil, rota automáticamente cada 6 s y se pausa al interactuar; ambas vistas abren un lightbox Radix con foto completa, miniaturas, navegación y teclado. El modal precarga todas las imágenes para evitar huecos al cambiar de foto.

## ADR-038 — Presets de paleta adicionales
**Fecha:** 2026-11-20 · **Estado:** Aceptada
Se agregan los presets **Beige suave**, **Wine** y **Verde** a `palettePresets` sin eliminar ni renombrar **Actual** (`default`) ni **Champagne**. Las claves existentes se mantienen para no alterar eventos ya guardados, porque la paleta vive en `template_config.palette`. El correo reutiliza la misma paleta del evento, así que los nuevos presets también cambian los colores del HTML de email sin configuración adicional. Los tres presets nuevos cumplen contraste AA en textos (`accent`/`ink`/`muted` sobre `background`, `gold` y `cream` sobre `accentDark`) y se validan en `tests/palette.test.ts`.

## ADR-039 — Preview de WhatsApp vía Open Graph
**Fecha:** 2026-11-20 · **Estado:** Aceptada
WhatsApp no renderiza HTML en mensajes; el flujo sigue siendo click-to-chat con link. Para que el diseño se aprecie al compartir, `/i/[token]` expone Open Graph con una imagen dinámica generada por `app/i/[token]/opengraph-image.tsx` (`next/og`), usando la paleta y los festejados del evento. La imagen muestra solo datos del evento (sin nombre, correo ni pases del invitado) porque el preview puede reenviarse. La metadata define `metadataBase` desde `NEXT_PUBLIC_SITE_URL`, `openGraph`, `twitter: summary_large_image` y `robots: noindex/nofollow`. El preview solo se ve en URLs HTTPS públicas (producción o túnel), no en `localhost`, y WhatsApp puede cachearlo. La Cloud API con plantillas aprobadas queda como opción futura para envío automático (ADR-030).

## ADR-040 — Tonos de sección conscientes de la paleta
**Fecha:** 2026-11-20 · **Estado:** Aceptada
Los fondos de sección dejan de elegirse solo por nombre de tono. `resolveSectionTones` recibe las superficies reales de la paleta (`base`, `cream`, `soft`, `tint`, `dark`) y exige un contraste mínimo de `1.12:1` entre secciones adyacentes; si el tono preferido no cumple, prueba alternativas y usa `tint` como respaldo. `tint` se calcula mezclando `accentDark` sobre `background` (~20%) y se expone como `--tone-tint`. `soft` usa opacidad completa. Esto evita que `base` y `cream` (casi iguales en varias paletas) queden juntos y da más variedad a Galería, Itinerario y Versículo sin agregar configuración.

## ADR-041 — Presets compartidos y paleta editable por el cliente
**Fecha:** 2026-11-20 · **Estado:** Aceptada
Los presets built-in siguen en código y se suman presets compartidos en `palette_presets` (nombre único, `palette` jsonb). Admin y staff pueden crear y borrar presets; cualquier usuario autenticado puede leerlos. El portal del cliente gana una pestaña **Diseño** que solo expone la paleta, no el resto de la plantilla (ajuste a ADR-008). El guardado usa la RPC `SECURITY DEFINER update_event_palette`, que verifica `has_event_access`, valida las 8 claves hex y actualiza únicamente `template_config.palette`; la RLS de `events` no se amplía. Las creaciones del cliente quedan solo en su evento y no se convierten en presets. El correo y el preview Open Graph heredan la paleta elegida.

## ADR-042 — Rate limiting híbrido (memoria + Upstash)
**Fecha:** 2026-12-07 · **Estado:** Aceptada
Los endpoints públicos (`/i/[token]`, RSVP, OG image y solicitud de recuperación) tienen límite por IP y, en RSVP, también por token hasheado. `lib/security/rate-limit.ts` usa Upstash Redis si existen `UPSTASH_REDIS_REST_URL/TOKEN`; si no, cae a memoria por instancia. Esto permite operar sin infraestructura extra hoy y escalar a protección global configurando Upstash, sin cambiar el código de los endpoints. Los rechazos devuelven mensajes genéricos sin filtrar datos.

## ADR-043 — Observabilidad sin PII y hook para Sentry
**Fecha:** 2026-12-07 · **Estado:** Aceptada
Se usa un logger propio (`lib/observability/logger.ts`) que estructura el error y sanea claves sensibles (token, password, email, phone, etc.). No se envía PII a terceros por defecto. `setErrorReporter` permite conectar Sentry u otro proveedor más adelante sin tocar los puntos de captura. `app/error.tsx` y `app/global-error.tsx` muestran mensajes genéricos y ofrecen reintentar.

## ADR-044 — Gestión de usuarios y roles desde el panel
**Fecha:** 2026-12-07 · **Estado:** Aceptada
El admin puede crear usuarios en Supabase Auth con contraseña temporal, asignar rol (`admin`/`staff`/`cliente`), vincular un usuario a un `clients.user_id` (otorgando `event_members` de sus eventos) y eliminar usuarios. Las acciones viven en `lib/users/actions.ts`, exigen `requireAdmin()` y usan `service_role` solo en servidor. Reglas puras en `lib/users/rules.ts` impiden auto-degradarse o eliminar al último administrador. Se prefiere contraseña temporal sobre invitación por email para no depender de SMTP de Supabase.

## ADR-045 — Segunda plantilla `event-generic` (Moderna)
**Fecha:** 2026-12-07 · **Estado:** Aceptada
Se agrega `event-generic` con nombre visible **Moderna**: hero dividido y layout contemporáneo. Ambos templates comparten el schema `WeddingConfig` y las secciones existentes, de modo que el editor y los datos son compatibles y cambiar de plantilla no rompe la configuración. `getInvitationComponent(template_key)` elige el componente en la invitación pública y en los previews; la clave interna `wedding-classic` se conserva (ADR-033).

## ADR-046 — Recuperación de contraseña self-service
**Fecha:** 2026-12-07 · **Estado:** Aceptada
Se agrega `/forgot-password`, `/auth/callback` y `/reset-password`. El envío usa `resetPasswordForEmail` con `redirectTo` a `${NEXT_PUBLIC_SITE_URL}/auth/callback?next=/reset-password` y responde de forma genérica para evitar enumeración de cuentas. El callback intercambia `code` (PKCE) o verifica `token_hash` y el formulario usa `updateUser`. Requiere dominio público y redirect permitido en Supabase Auth; sin SMTP propio, la entrega depende del correo de Supabase.

## ADR-047 — Presets de paleta para XV
**Fecha:** 2026-12-07 · **Estado:** Aceptada
Se agregan los presets built-in **XV Rosa** (`xv-rosa`) y **XV Lila** (`xv-lila`) a `palettePresets`, manteniendo intactos los presets existentes. Ambos cumplen contraste AA en textos y se validan en `tests/palette.test.ts`. Como la paleta vive en `template_config.palette` y la plantilla la consume por roles (`--color-sage`, `--color-sand`, etc.), aplican tanto a **Clásica** como a **Moderna** sin cambios de esquema.

## ADR-048 — Plantillas XLSX de importación de invitados
**Fecha:** 2026-12-07 · **Estado:** Aceptada
Además de la plantilla CSV, se genera una plantilla XLSX con ExcelJS desde `lib/guests/import-template.ts`: hoja **Invitados** (encabezados, ejemplos, anchos, filtro y panel congelado), hoja **Instrucciones** y, para la versión por evento, hojas **Grupos** y **Mesas** con los valores existentes. La ruta `GET /api/events/[eventId]/guests/import-template` exige staff o acceso al evento y devuelve el archivo en streaming. La plantilla estática se regenera con `pnpm templates:generate`. Esto mejora la adopción y reduce errores de importación sin cambiar el parser existente (sigue aceptando los mismos alias de columnas).

## ADR-049 — Rediseño color-block de la plantilla Moderna
**Fecha:** 2026-12-07 · **Estado:** Aceptada
La plantilla **Moderna** deja de reutilizar las secciones clásicas tal cual. Se crean secciones propias (`StoryModern`, `VerseModern`, `ItineraryModern`, `DressCodeModern`, `GiftsModern`, `LocationModern`, `FooterModern`, `ModernHeading`) con layout asimétrico, títulos alineados a la izquierda y bloques de color contrastados. Para las secciones interactivas (`Countdown`, `Gallery`, `Rsvp`, `LiveRsvp`) se agrega `variant: "classic" | "modern"` para reutilizar autoplay, lightbox, pases y validaciones, cambiando solo la presentación; el valor por defecto es `classic`, por lo que **Clásica no cambia**. Moderna usa un orden distinto de secciones y un esquema de tonos propio (`modernToneScheme`) que se pasa a `resolveSectionTones`, conservando la alternancia al ocultar secciones.

## ADR-050 - Shell responsive y controles táctiles
**Fecha:** 2026-12-14 · **Estado:** Aceptada
El layout del dashboard pasa de sidebar fija con compensación `lg:pl-64` a un grid `sidebar + minmax(0, 1fr)` donde la sidebar es sticky y el contenido nunca se superpone. El estado contraído/expandido se guarda en cookie para renderizar sin parpadeo. El menú móvil usa un `Sheet` basado en Radix Dialog renderizado en portal fuera del header con `backdrop-blur`; esto evita que el filtro del header se convierta en bloque contenedor de un `position: fixed` y rompa el overlay. Los controles base usan 44 px mínimos en puntero grueso y los formularios apilan acciones en móvil. Los colores personalizados siguen en `@theme` para no romper las paletas por evento.

## ADR-051 - Plantilla Editorial aditiva
**Fecha:** 2026-12-14 · **Estado:** Aceptada
Se agrega la plantilla `editorial` (**Editorial**) como tercera opción sin modificar `wedding-classic` ni `event-generic`. Comparte `WeddingConfig`, paletas y acciones de RSVP, por lo que el editor y los eventos existentes siguen siendo compatibles. Sus secciones visuales propias viven en `lib/templates/editorial/`; para Galería y RSVP reutiliza los componentes existentes con `variant="modern"`. El renderer resuelve por `templateRegistry` con respaldo en Clásica para claves desconocidas. La migración `phase9_editorial_template` inserta la fila en `templates` por la FK de eventos; el usuario podrá elegir después entre las plantillas disponibles.

## ADR-052 - PWA instalable con offline básico y sin caché privada
**Fecha:** 2026-12-14 · **Estado:** Aceptada
La PWA usa manifest nativo de Next (`app/manifest.ts`), service worker propio en `public/sw.js` e iconos estáticos; no se agrega una dependencia de PWA. El service worker solo precachea la pantalla offline, iconos y activos `/_next/static`, usa red para navegación y muestra `offline.html` si falla. Deliberadamente no cachea HTML de `/admin`, `/cliente`, `/dashboard`, `/i/[token]`, APIs, auth ni peticiones `Range` para no filtrar datos privados ni interferir con audio/descargas. Las actualizaciones esperan confirmación del usuario antes de `skipWaiting` y recargan al tomar control. Push y check-in offline quedan fuera de alcance.

## ADR-053 - Catálogo de plantillas y cambio sin pérdida de configuración
**Fecha:** 2026-12-14 · **Estado:** Aceptada
El catálogo `/admin/templates` es la vista de comparación para admin/staff y se alimenta de `lib/templates/catalog.ts`, que exige metadatos para cada clave de `templateRegistry`. Cada plantilla tiene una vista previa demo real en `/admin/templates/[key]/preview` con datos de ejemplo y sin tocar eventos. El cambio de plantilla de un evento se hace con `changeEventTemplateAction`, valida la clave en servidor y actualiza solo `events.template_key`; como todas las plantillas comparten `WeddingConfig`, se conservan textos, paleta, secciones, invitados y RSVP. El portal del cliente sigue sin poder cambiar la plantilla (ADR-008), solo la paleta. Las listas y resúmenes muestran el nombre visible, no la clave interna.
