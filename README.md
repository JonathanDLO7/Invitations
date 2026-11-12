# Invitations

Herramienta interna de una agencia para crear invitaciones web de eventos (bodas, XV, corporativos) con panel de administración, gestión de invitados, links personalizados, RSVP con pases y portal del cliente.

Estado actual: **Fase 6 completada** — fases 1–4 y 6 completas; notificaciones con tokens cifrados, cola/cron, email Resend en **dry-run** y WhatsApp click-to-chat. Fase 5 queda pendiente de configurar Resend/dominio para envío real. Ver `docs/STATUS.md`, `docs/HANDOFF.md` y `docs/MASTER_PLAN.md`.

## Requisitos

- Node.js LTS y pnpm.
- Proyecto de Supabase (ver `docs/ENV.md`).

## Inicio rápido

```bash
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000):

- `/login` — acceso al panel interno.
- `/dashboard` — redirige a `/admin` o `/cliente` según el rol.
- `/admin/clients` — CRUD de clientes.
- `/admin/events` — CRUD de eventos, plantilla y preview.
- `/admin/events/[eventId]/guests` — invitados, grupos, importación y QR.
- `/admin/events/[eventId]/checkin` — escáner QR, búsqueda manual y check-ins parciales.
- `/admin/events/[eventId]/reports` — métricas, check-in y export CSV/XLSX.
- `/cliente/[eventId]/guests` — portal del cliente para gestionar invitados.
- `/cliente/[eventId]/reports` — reportes de solo lectura del evento.
- `/i/[token]` — invitación pública real (solo eventos `active`).

## Flujo del dashboard

1. Crea un cliente y su evento.
2. Personaliza la plantilla, paleta y sobre.
3. Sube imágenes a Supabase Storage (hero y galería).
4. Agrega invitados uno por uno o importa CSV/XLSX.
5. Genera el link de cada invitado (se muestra una vez; se puede regenerar).
6. Comparte el link; el invitado confirma pases y deadline desde `/i/[token]`.
7. Envía invitaciones/recordatorios por email o comparte por WhatsApp desde el detalle del invitado.
8. El día del evento usa `/admin/events/[eventId]/checkin` para escanear QRs y registrar pases parciales.
9. Consulta `/admin/events/[eventId]/reports` y exporta CSV/XLSX.
10. Asigna acceso al cliente desde el detalle del evento para que gestione sus invitados y vea reportes.

## Plantilla, invitados y datos

- Editor visual: `events.template_config` (JSONB) con paleta, sobre y secciones.
- Links de invitado: 32 bytes aleatorios; se guarda `sha256` para resolver el link y `token_encrypted` (AES-GCM) para poder reenviarlo. El link completo se muestra al crear/regenerar y en el CSV de importación; regenerar invalida el anterior.
- Notificaciones: cola en DB + cron; email con Resend (dry-run hasta configurar API key/dominio) y WhatsApp click-to-chat (`wa.me`).
- RSVP: validación server-side con RPC `submit_rsvp` (`0 <= confirmed <= granted` y `now() <= deadline`).
- QR: payload firmado `guest:<uuid>:<hmac>` con `QR_SIGNING_SECRET`, para check-in; no contiene el link.
- Check-in: registros parciales por invitado, suma acumulada, undo y validación de pases; staff escribe y el cliente solo lee reportes.
- Reportes: métricas de invitados, pases, check-in y no-shows; exportación CSV y XLSX.
- Importación: CSV (`papaparse`) y XLSX (`exceljs`); plantilla en `public/templates/invitados.csv`; máximo 1,000 filas / 2 MB.
- Imágenes: bucket público `event-assets` (JPG/PNG/WebP, 5 MB).
- Portal del cliente: se vincula un usuario existente de Supabase Auth por email a `event_members`.

## Estructura

```
app/
  (auth)/login/                       autenticación
  (dashboard)/admin/                  panel, clientes, eventos e invitados
  (dashboard)/cliente/                eventos e invitados del cliente
  (preview)/admin/.../preview/        preview a pantalla completa
  i/[token]/                          invitación pública real + RSVP
  api/cron/reminders/                 cron de recordatorios
components/
  invitation/                         secciones de la invitación y sobre animado
  dashboard/                          formularios, tablas, editor, invitados, notificaciones, check-in y reportes
  ui/                                 shadcn/ui
lib/
  auth/                               roles y guardas
  events/                             fechas, slug y mapper
  guests/                             tokens, cifrado, reglas, QR, import e invitación pública
  checkin/                            check-in, agregados y exportación de reportes
  notifications/                      email, plantillas, WhatsApp, cola y acciones
  storage/                            subida de imágenes
  supabase/                           clientes y tipos generados
  templates/wedding-classic/          schema, palette, defaults y componente
  validation/                         schemas zod
public/templates/                     plantilla CSV de invitados
supabase/migrations/                  esquema, RLS, grants, Storage, invitados y notificaciones
scripts/                              migraciones/tipos por Management API
tests/                                Vitest
vercel.json                           cron de recordatorios
docs/                                 plan maestro, estado, decisiones, entorno
```

## Scripts

```bash
pnpm dev          # desarrollo
pnpm build        # build de producción
pnpm start        # servir build
pnpm lint         # ESLint
pnpm typecheck    # TypeScript
pnpm test         # Vitest
pnpm db:push:api  # migraciones por Management API (red sin Postgres directo)
pnpm db:types     # tipos de Supabase por Management API
```

## Documentación

- `AGENTS.md` — reglas para trabajar con IA.
- `docs/HANDOFF.md` — resumen y prompt para retomar en una nueva sesión.
- `docs/MASTER_PLAN.md` — producto, arquitectura y roadmap.
- `docs/STATUS.md` — progreso actual.
- `docs/DECISIONS.md` — decisiones (ADRs).
- `docs/ENV.md` — variables de entorno y setup.
