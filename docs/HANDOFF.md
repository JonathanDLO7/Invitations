# Handoff — próxima sesión

> Documento de continuidad. Leer junto con `docs/STATUS.md` y `AGENTS.md`.
> Última actualización: 2026-12-14 (responsive, PWA, asignación de clientes y plantilla Editorial).

## Prompt listo para copiar

```text
Continúa el proyecto "Invitations" en C:\Users\jdwww\source\repos\Invitations.

Antes de tocar código lee, en este orden:
1. AGENTS.md
2. docs/HANDOFF.md
3. docs/STATUS.md
4. docs/MASTER_PLAN.md
5. docs/DECISIONS.md
6. docs/ENV.md

Contexto: herramienta interna de agencia para invitaciones web. Fases 1–4, 6 y 7 completas: Supabase cloud, auth/roles, dashboard, clientes/eventos, Storage, plantillas (Clásica y Moderna), paletas, sobre animado, invitados/grupos, importación CSV/XLSX, tokens, QR, invitación pública con RSVP persistente, portal del cliente, check-in/reportes, gestión de usuarios/roles y recuperación de contraseña.

Fase 5 en dry-run: token cifrado para reenviar links, tabla de notificaciones, cola + cron, email con Resend en modo dry-run y WhatsApp click-to-chat. El evento real está activo y tiene 1 invitado (Familia Ortiz); su enlace debe pegarse en el detalle o regenerarse para habilitar email/WhatsApp y recordatorios.

Fase 7 aplicada: migración `phase8_palette_presets` confirmada, rate limiting híbrido (memoria + Upstash opcional), logger sin PII + error boundaries, headers de seguridad, `docs/SECURITY.md`, `docs/QA.md`, script de carga y CI en `.github/workflows/ci.yml`.

Siguiente prioritario: desplegar a Vercel con variables/secretos, configurar dominio + `NEXT_PUBLIC_SITE_URL` + redirect de Supabase Auth, y correr el QA manual de `docs/QA.md` (usuarios, invitación, plantillas, check-in y reportes). Después, habilitar el link de Familia Ortiz y, si se quieren correos reales, configurar Resend.

La plantilla ya es genérica: **Clásica** sirve para bodas, XV, cumpleaños y otros eventos. Las ubicaciones/mapas se editan desde Plantilla y desde Editar evento (misma fuente en `events`). La música vive en `template_config.music` y solo acepta audio directo (MP3/M4A/OGG/WAV o URL https); YouTube se rechaza con aviso. El monograma se elige con `couple.monogramStyle` y se comparte entre el sello del sobre y el pie. Los fondos de sección se calculan con `resolveSectionTones` según lo visible. El sello del sobre usa Pinyon Script.

Reglas clave:
- La red de este entorno bloquea Postgres al pooler. Usa `pnpm db:push:api` y `pnpm db:types` (Management API; requieren SUPABASE_ACCESS_TOKEN en .env.local). No uses `pnpm db:push` salvo que la red lo permita.
- No hay Docker ni Supabase local.
- No muevas los colores personalizados de `@theme` a `@theme inline`; las paletas por evento dependen de variables CSS.
- El sobre usa `app/envelope.css` con clases `inv-envelope-*`; los `.module.css` no se procesan bien con el loader actual.
- Los links se guardan como hash + token cifrado (AES-256-GCM). No guardes tokens en claro ni los registres en logs.
- WhatsApp es click-to-chat (`wa.me`); no requiere Cloud API ni plantillas de Meta.
- Check-in: registros parciales en `checkins`; `guests.checked_in_passes` es la suma. Staff escribe; el cliente del evento solo lee reportes. El QR se valida con `QR_SIGNING_SECRET`.
- Nunca expongas SUPABASE_SERVICE_ROLE_KEY, tokens ni datos personales en cliente, logs o documentación.
- No hagas commit, push ni PR sin pedido explícito.
- Al terminar actualiza `docs/STATUS.md`; si tomas una decisión arquitectónica, agrega una ADR.
- Ejecuta `pnpm lint`, `pnpm typecheck`, `pnpm test` y `pnpm build` antes de reportar terminado.
- En la sesión 2026-11-13 Vitest funcionó correctamente (16 archivos, 64 tests). Si reaparece el error de binding nativo de rolldown, corre los tests en CI u otra máquina.
```

## Dónde nos quedamos

- **Fases 1–4 completas**: dashboard, CRUD, Storage, plantillas/paletas/sobre, invitados, import, tokens, QR, link público real, RSVP persistente y portal del cliente.
- **Feedback del editor de plantilla**: el guardado ahora muestra un resumen de errores junto al botón, hace scroll a la sección con problema, precarga ejemplos en Historia/Vestimenta y descarta filas vacías de itinerario/regalos.
- **Fase 5 en curso**:
  - `guests.token_encrypted` (AES-256-GCM) para reenviar links estables sin guardarlos en claro.
  - Tabla `notifications` con canal, tipo, estado, idempotencia, error y auditoría.
  - Cola de email + procesador por lotes + cron `/api/cron/reminders` (protegido con `CRON_SECRET`).
  - Resend + plantillas HTML; modo **dry-run** mientras no haya API key/dominio.
  - UI: envío individual/masivo, recordatorios, procesar cola e historial por invitado.
  - WhatsApp click-to-chat con mensaje y link preparados; envío manual.
- **Fase 6 completada**:
  - Tabla `checkins` con registros parciales, RPC `check_in_guest`/`undo_checkin` y agregados en `guests`.
  - Check-in con cámara (`@zxing/browser`) + búsqueda manual, QR verificado en servidor y undo.
  - Reportes admin y lectura para el cliente; export CSV/XLSX de invitados y check-ins.
- **Rediseño admin (base terminada)**:
  - Shell: sidebar fija, sheet móvil, topbar, `PageHeader`, loading y tema slate con acento sage/gold.
  - Componentes: `KpiCard`, `SectionCard`, `EmptyState`, `EventStatusBadge`, `RsvpStatusBadge` y `EventTabs`.
  - Dashboard, clientes, eventos, workspace del evento (con tabs), invitados y portal del cliente rediseñados.
  - Subpáginas del cliente con tabs `Invitados`/`Reportes`, KPIs, listas vacías y detalle con badges consistentes.
  - Tablas de reportes con scroll horizontal; normalizadas tarjetas, radios y tipografía en `app/(dashboard)` y `components/dashboard`.
  - Pendiente: QA visual en navegador (desktop/móvil).
- **Búsqueda live de invitados**:
  - `GET /api/events/[eventId]/guests/search?q=` (solo staff), debounce de 280 ms.
  - `components/dashboard/checkin/live-guest-search.tsx` reutilizable; en check-in navega a `?guest=<id>`.
- **Escáner QR**: selector de cámara, 1280×720, subida de imagen con `decodeFromImageUrl` y errores claros.
- **Plantilla genérica + música (2026-11-13)**:
  - Copy por tipo de evento y campos editables `hero.eyebrow` / `footer.closing`; un solo festejado ya no muestra “&”.
  - Plantilla visible **Clásica** para bodas, XV y celebraciones (clave interna `wedding-classic`).
  - Música en `template_config.music`; subida a `event-assets` (15 MB) o URL https; empieza al abrir el sobre y hay botón flotante.
  - Sello del sobre con Pinyon Script.
  - Tarjeta **Ubicaciones y mapas** en Plantilla: guarda en `events` (misma fuente que Editar evento).
  - La invitación muestra ubicaciones aunque no tengan hora y adapta etiquetas al tipo de evento.
- **Monogramas, tonos y centrado (2026-11-13)**:
  - `couple.monogramStyle` con **Clásico**, **Botánico** y **Apilado**; selector con preview en Plantilla.
  - `Monogram` unificado para el sello del sobre y el pie de la invitación.
  - `resolveSectionTones` recalcula fondos según secciones visibles; ocultar una sección ya no deja bloques iguales seguidos.
  - Foto única, mesa de regalo única y ubicación única centradas con ancho máximo.
  - Música: `isYouTubeUrl` bloquea YouTube en editor y servidor; el botón flotante muestra “Música”/“Pausar”.
- **Dashboard + reportes (2026-11-13)**:
  - Shell más limpio, `SummaryStrip`, KPI/section cards y empty states rediseñados.
  - Admin Home, clientes, eventos, invitados, check-in, detalle del evento y portal del cliente simplificados.
  - Reportes con anillo de asistencia, distribución por tabs, pendientes/parciales, actividad y detalle colapsable.
  - Exportación XLSX/CSV por route handler con hojas profesionalmente formateadas.
  - `staleTimes`, `loading.tsx` por evento/reportes, feedback de navegación y `getEventReportForViewer` cacheado.
- **Versículo + galería (2026-11-13)**:
  - Sección **Versículo** después de Historia, editable, con 1 Corintios 13:4-7 por defecto.
  - `galleryLayout` con **Carrusel** y **Cuadrícula**.
  - Carrusel 3/2/1 con rotación automática, pausa al interactuar, flechas, swipe y miniaturas.
  - Modal con foto completa, miniaturas, teclado y precarga para evitar imágenes en blanco.

## Evento real

- Cliente: **Jonathan y Xitlalic** (`fe377be9-2a3f-4189-9bfb-e8a24f34c254`).
- Evento: **Boda de Jonathan y Xitlalic** (`e61f381f-f3ea-40c4-af01-069f4ba8223c`), estado `active`.
- Slug: `boda-de-jonathan-y-xitlalic`.
- Fecha: 2027-10-02 17:00, `America/Ciudad_Juarez`.
- Ceremonia: **Iglesia Emmanuel 7**, Galeana, 17:00.
- Festejo: **Salón Emporium**, Av. La Raza, 19:00.
- Deadline RSVP: `2027-09-28T01:25:00Z`.
- Paleta champagne e intro activos.
- Invitados: **Familia Ortiz** (6 pases). No tiene `token_encrypted`; en su detalle puede pegar el link actual para habilitar notificaciones sin invalidarlo, o regenerarlo (invalida el anterior).
- Preview: `/admin/events/e61f381f-f3ea-40c4-af01-069f4ba8223c/preview`.

## Evento demo XV

- Cliente: **Demo · Familia Valeria**.
- Evento: **XV Años de Valeria** (`74e0ddf4-cca8-452d-bdac-fcf38130ca8b`), `quince`, `active`.
- Plantilla: **Moderna** (`event-generic`); paleta **XV Rosa** (`xv-rosa`); slug `xv-valeria-demo-2027`.
- Fecha: 2027-08-14 19:00 `America/Mexico_City`; deadline 2027-07-31.
- 3 invitados demo con link y QR: Familia Montemayor (4), Primos Valeria (2), Amiga Sofía (1).
- Se recrea/actualiza con `pnpm seed:demo-xv` (idempotente). Los QR quedan en `%TEMP%\opencode\demo-xv`.

## Siguiente

### Dashboard — QA visual
1. Revisar en navegador desktop y móvil: Home admin, clientes, eventos, workspace con tabs, invitados, check-in, reportes y portal del cliente.
2. Confirmar que los filtros integrados, tablas y acciones no se desbordan en móvil.
3. Comparar navegación en dev vs `pnpm build && pnpm start`; validar skeletons, feedback de link y cache corto.

### Reportes y exportación
1. Abrir un evento real, pulsar “Exportar Excel” y verificar la descarga directa.
2. Abrir el XLSX en Excel y Google Sheets: hojas, estilos, autofiltros, panel congelado y fechas.
3. Probar CSV en Excel con acentos y comas.
4. Revisar métricas duplicadas: los KPI, el anillo de asistencia y las tablas deben contar la misma historia sin repetir bloques.

### Plantilla — QA visual
1. Revisar la sección **Versículo** (1 Corintios 13:4-7) en móvil/desktop y editarla desde Plantilla.
2. Probar galería en **Carrusel** y **Cuadrícula**, con 1, 2 y 3+ fotos.
3. Carrusel: 3/2/1 fotos, rotación automática, pausa al pasar el mouse/enfocar, flechas, swipe y miniaturas.
4. Abrir el modal: miniaturas, flechas, teclado, cierre y confirmar que ninguna foto queda en blanco al cambiar.
4. Probar los 3 estilos de monograma en el sello y el pie (Clásico, Botánico, Apilado) con textos cortos y largos.
5. Ocultar Galería/Historia/Vestimenta y confirmar que los tonos de las secciones visibles siguen alternando.
6. Revisar con una sola foto, una sola mesa de regalo y una sola ubicación: deben quedar centradas.
7. Subir un MP3 y probar reproducción al abrir el sobre; probar pausar/reanudar y URL https externa.
8. Pegar un link de YouTube y confirmar que el editor y el servidor lo rechazan con aviso.
9. Editar ceremonia/festejo desde Plantilla con enlaces de Google Maps y confirmar el botón en la invitación.
10. Probar un evento XV de prueba sin segundo nombre y revisar hero, sobre, pie y etiquetas de ubicación.

### Fase 5 — cerrar email real
1. Crear cuenta en Resend y verificar dominio/remitente.
2. Agregar `RESEND_API_KEY` y `EMAIL_FROM` a `.env.local` y Vercel.
3. Poner `NOTIFICATIONS_DRY_RUN=false` y enviar un email de prueba al correo del administrador.
4. Enviar invitación/recordatorio a un invitado de prueba y revisar el historial.
5. Pegar el link actual de Familia Ortiz (o regenerarlo) y compartir por WhatsApp/email.

### Fase 6 — completada
- Check-in QR con cámara + manual, check-ins parciales, undo y reportes.
- Export CSV/XLSX funcionando desde reportes.
- QA de check-in/reportes 12/12.

### Fase 7 — completada
- Rate limiting híbrido en invitación, RSVP, OG y recuperación de contraseña.
- Logger sin PII + error boundaries + hook para Sentry; RLS revisado en `docs/SECURITY.md`.
- Headers de seguridad y CSP Report-Only.
- CI en `.github/workflows/ci.yml`; QA manual en `docs/QA.md`; carga en `pnpm test:load`.
- Pendiente fuera de código: deploy en Vercel, dominio, redirect de auth y QA manual.

### Extras 2026-12-07
- Gestión de usuarios/roles en `/admin/settings/users` (crear, rol, vincular cliente, eliminar con guardas).
- Segunda plantilla **Moderna** (`event-generic`).
- “Olvidé mi contraseña”: `/forgot-password`, `/auth/callback`, `/reset-password`.
- Paletas **XV Rosa** y **XV Lila**.
- Plantilla de importación Excel estática y por evento (grupos/mesas) + evento XV demo con QR.
- Rediseño **color-block** de la plantilla Moderna: secciones propias, orden distinto y variantes `modern` en Countdown/Galería/RSVP; Clásica intacta.

### Extras 2026-12-14
- Shell responsive: sidebar sticky colapsable con cookie, drawer móvil `Sheet` en portal (sin solapamiento con el header), safe areas y `min-w-0`.
- Botones/inputs/selects/tabs/diálogos renovados con objetivos táctiles de 44 px en móvil; login y recuperación actualizados.
- Listas de clientes, eventos e invitados con tarjetas móviles; reportes e importación con scroll horizontal seguro.
- Usuarios: el cliente por defecto ya no es la demo (se prioriza la boda y los no-demo); el selector es controlado y reasignar un cliente desvincula el anterior y retira accesos `event_members` de rol cliente.
- Plantilla **Editorial** (`editorial`) agregada y migración `phase9_editorial_template` aplicada. Clásica y Moderna siguen intactas; la selección de plantilla aparece automáticamente en Nuevo/Editar evento.
- PWA: manifest, iconos, service worker, pantalla offline, aviso de actualización e instalación (con instrucciones iOS). No cachea rutas privadas ni tokens.
- QA pendiente en dispositivo real: drawer móvil, modo standalone iOS/Android, instalación y aviso de actualización.

### Extras 2026-12-14 (catálogo e importación)
- Catálogo `/admin/templates` con tarjetas, uso por plantilla, preview demo real por plantilla y CTA para crear evento con plantilla preseleccionada.
- Cambio de plantilla de un evento desde **Plantilla → Cambiar plantilla**, conservando toda la configuración; selector de Ajustes corregido y validado en servidor. Filtro por plantilla en Eventos.
- Importación de invitados corregida (sin `encType` manual en form con server action) y wizard guiado de 3 pasos con archivo validado, resumen previo, confirmación y descarga de links.
- QA pendiente en navegador: probar cambio de plantilla desde la UI y flujo completo de importación con CSV/XLSX.

### Roadmap acordado (siguiente)
1. Mesas con capacidad y asignación (`event_tables` + `guests.table_id`).
2. Email de confirmación al invitado + recordatorios a seleccionados + `.ics`.
3. Check-in offline (PWA) + dashboard en vivo del día del evento.
4. Landing pública con placeholders de precios y demo.
5. Habilitar notificaciones del cliente (RLS + UI) y CSP enforcing.

## Comandos

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build

pnpm db:push:api   # migraciones por Management API (red sin Postgres)
pnpm db:types      # tipos de Supabase por Management API

pnpm templates:generate   # regenera public/templates/invitados.xlsx
pnpm seed:demo-xv         # crea/actualiza el evento XV demo y sus invitados
pnpm test:load            # prueba de carga (usa TEST_TOKEN)
```

## Notas técnicas / trampas

- `SUPABASE_ACCESS_TOKEN`, `GUEST_TOKEN_ENCRYPTION_KEY`, `CRON_SECRET`, `QR_SIGNING_SECRET` y demás secretos viven solo en `.env.local` (ignorado por Git).
- Esos secretos deben configurarse también en Vercel para producción.
- `NOTIFICATIONS_DRY_RUN=true` evita envíos reales; los registros quedan como `dry_run`.
- El cron de Vercel está en `vercel.json` y llama `/api/cron/reminders`; envía `Authorization: Bearer $CRON_SECRET`.
- La cola se puede procesar manualmente con “Procesar cola”.
- Los invitados creados antes de Fase 5 no tienen `token_encrypted`; pueden pegar su link actual en el detalle para habilitar notificaciones sin invalidarlo, o regenerarlo.
- La importación acepta CSV/XLSX; plantilla en `public/templates/invitados.csv`.
- El portal del cliente requiere que el usuario exista en Supabase Auth; se vincula por email.
- El link público solo funciona con evento `active`; el preview del admin funciona en borrador.
- El RSVP del preview es local; el RSVP público es persistente.
- `couple.monogramStyle` acepta `classic`, `botanical` y `stacked`; `classic` es el default para configuraciones anteriores.
- Los fondos de sección se calculan con `resolveSectionTones`; no fijar `bg-*` nuevos en las secciones sin actualizar ese helper.
- YouTube/Spotify/Apple Music no se aceptan como música de fondo; usar MP3/M4A o una URL directa de audio.
- El botón flotante de música está abajo a la derecha y aparece al abrir el sobre; muestra “Música”/“Pausar”.
- Reportes usa `getEventReportForViewer` con `cache()`; la exportación vive en `GET /api/events/[eventId]/reports/export?format=xlsx|csv`.
- `next.config.ts` usa `experimental.staleTimes` (15 s dinámico). Si se requiere dato inmediato, recargar la página.
- Los skeletons de evento/reportes están en `loading.tsx`; el feedback de navegación usa `useLinkStatus`.
- Rate limiting: `lib/security/rate-limit.ts` (memoria + Upstash opcional). No guardes tokens en las claves: usa `hashRateKey`.
- Observabilidad: `reportError` en `lib/observability/logger.ts` sanea PII; conecta Sentry con `setErrorReporter`.
- Usuarios: `/admin/settings/users` usa `requireAdmin()`, contraseña temporal y reglas en `lib/users/rules.ts`.
- Plantillas: `TemplateInvitation` resuelve por `templateRegistry`; claves `wedding-classic` (Clásica), `event-generic` (Moderna) y `editorial` (Editorial). Metadatos y nombres visibles en `lib/templates/catalog.ts`; catálogo en `/admin/templates` y preview demo en `/admin/templates/[key]/preview`.
- Importación: no poner `encType`/`method` manuales en `<form action={serverAction}>`; React los configura. El wizard usa validación local + preview del servidor y confirmación explícita.
- PWA: `public/sw.js` solo cachea `/_next/static`, `/icons` y `/offline.html`; nunca agregar caché de HTML privado, `/api`, auth o `/i/[token]`. El registro solo corre en producción.
- Usuarios: `pickDefaultClientId` en `lib/users/client-options.ts` prioriza cliente de boda/no-demo; `linkClientUserAction` reasigna y limpia el acceso anterior.
- Recuperación: `/forgot-password` → `/auth/callback` → `/reset-password`; requiere redirect permitido en Supabase Auth.
- CI: `.github/workflows/ci.yml` corre install, lint, typecheck, test y build en GitHub Actions (gratis en repo público).

## QA de la última sesión

- 106 tests unitarios (22 archivos), incluyendo asignación de clientes, catálogo/registro de plantillas, rate limiting, reglas de usuarios, importación XLSX, exportación y emails.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` y `pnpm build` en verde (2026-12-14).
- Migración `phase8_palette_presets` confirmada y tipos regenerados.
- QA manual pendiente en navegador (ver `docs/QA.md`): usuarios, invitación, plantillas Clásica/Moderna, check-in y reportes.

## No hacer

- No commit/push/PR sin pedido.
- No revertir ADRs sin justificar.
- No usar `service_role` en componentes cliente.
- No exponer tokens, contraseñas ni datos personales en logs o documentación.
