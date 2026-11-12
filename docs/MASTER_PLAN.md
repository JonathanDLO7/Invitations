# Plan Maestro — Invitations

> Documento de contexto principal para modelos de IA. Versión 1.0 — 2026-11-10.
> Estado del proyecto: **pre-inicialización** (carpeta vacía, solo documentación).

---

## 1. Visión

Plataforma interna de una agencia para crear y operar **invitaciones web de eventos** (bodas, XV años, cumpleaños, corporativos). La agencia registra clientes y eventos, configura una plantilla parametrizada, administra la lista de invitados y comparte links personalizados. Cada invitado confirma cuántos de sus pases usará; el sistema controla disponibilidad y fecha límite.

**Propuesta de valor:** reemplazar invitaciones estáticas por una experiencia web personalizada con control real de pases, confirmaciones y logística (mesas, check-in, regalos) desde un solo panel.

## 2. Objetivos

- Crear un evento y publicar su invitación en minutos.
- Personalizar plantilla por evento sin escribir código.
- Gestionar invitados a escala (import CSV, grupos, mesas).
- Link único por invitado con RSVP y control de pases.
- Saber en tiempo real cuántos asisten y cuántos pases se usaron.
- Operar check-in con QR el día del evento.

## 3. Alcance

### 3.1 Dentro del MVP

| Área | Incluido |
|---|---|
| Dashboard agencia | Login, roles, clientes, eventos, invitados, reportes, check-in |
| Roles | `admin`, `staff`, `cliente` (cliente no edita plantilla ni configuración del evento) |
| Plantillas | 2 plantillas parametrizadas (`wedding-classic`, `event-generic`) |
| Invitación pública | `/i/[token]`, responsive, con secciones configurables |
| RSVP | Selección de pases, editable hasta deadline, estado confirmado/declinado |
| Mesas de regalos | Links externos configurables por evento |
| Invitados | CRUD, grupos/familias, import CSV/Excel, asignación de mesa |
| Links | Token opaco por invitado, regenerable |
| Notificaciones | Email (Resend) y WhatsApp click-to-chat + recordatorios |
| Check-in | QR por invitado, escaneo y registro manual |
| Reportes | Totales de invitados/pases y export CSV |

### 3.2 Fuera del MVP (fase 2+)

- SaaS multi-tenant con facturación.
- Editor visual drag & drop de plantillas.
- Pagos o cobro de regalos dentro de la app.
- Multi-idioma (i18n).
- App móvil nativa.
- Analítica avanzada / embudos.
- Portal de proveedores.

## 4. Roles y permisos

| Acción | admin | staff | cliente |
|---|:--:|:--:|:--:|
| Gestionar plantillas y catálogo | ✅ | ❌ | ❌ |
| Crear/editar/eliminar clientes | ✅ | ✅ | ❌ |
| Crear/editar/eliminar eventos | ✅ | ✅ | ❌ |
| Configurar plantilla del evento | ✅ | ✅ | ❌ |
| Ver y gestionar invitados | ✅ | ✅ | ✅ (solo sus eventos) |
| Importar invitados | ✅ | ✅ | ✅ (solo sus eventos) |
| Enviar invitaciones/recordatorios | ✅ | ✅ | ✅ (solo sus eventos) |
| Check-in | ✅ | ✅ | ❌ |
| Ver reportes/exportar | ✅ | ✅ | ✅ (solo sus eventos) |
| Administrar usuarios y roles | ✅ | ❌ | ❌ |

Reglas:
- `cliente` solo ve eventos donde exista fila en `event_members`.
- `cliente` **no** edita `template_key` ni `template_config`; sí administra invitados y ve RSVP.
- `admin` puede todo. `staff` opera pero no gestiona usuarios.

## 5. Stack y arquitectura

- **Frontend + API:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui.
- **Base de datos/Auth/Storage:** Supabase (Postgres + RLS).
- **Validación:** zod + react-hook-form.
- **Email:** Resend. **WhatsApp:** click-to-chat (`wa.me`); Cloud API queda como opción futura.
- **QR:** `qrcode` (generación) + lector en navegador (ej. `html5-qrcode` / `@zxing/browser`).
- **Rate limiting:** Upstash Redis (o Vercel KV).
- **Tests:** Vitest + Playwright. **CI:** GitHub Actions. **Deploy:** Vercel.

### 5.1 Diagrama lógico

```
Navegador (dashboard / invitación pública)
        │
        ▼
Next.js en Vercel
  ├─ Server Components / Server Actions  ──►  Supabase (Postgres + RLS, Auth, Storage)
  ├─ Route Handlers (API)                ──►  Supabase admin (service_role, solo servidor)
  ├─ Cron (recordatorios)                ──►  Resend / WhatsApp click-to-chat
  └─ Webhooks (WhatsApp/Resend)          ◄──  Meta / Resend
```

Principios:
- El navegador usa `anon key` + RLS. El `service_role` nunca sale del servidor.
- Lógica crítica (RSVP, tokens, notificaciones) vive en servidor.
- Invitado público no tiene cuenta: el token es su credencial.

## 6. Modelo de datos

### 6.1 Enums

```sql
create type user_role as enum ('admin', 'staff', 'cliente');
create type event_status as enum ('draft', 'active', 'closed');
create type event_type as enum ('wedding', 'quince', 'birthday', 'corporate', 'other');
create type rsvp_status as enum ('pending', 'confirmed', 'declined');
create type notification_channel as enum ('email', 'whatsapp');
create type notification_type as enum ('invitation', 'reminder', 'confirmation', 'thank_you');
create type notification_status as enum ('queued', 'sending', 'sent', 'failed', 'dry_run', 'manual');
create type checkin_method as enum ('qr', 'manual');
```

### 6.2 Tablas

**profiles** — espejo de `auth.users` con rol.
`id uuid pk → auth.users`, `full_name text`, `role user_role default 'staff'`, `created_at`, `updated_at`.

**clients** — clientes de la agencia (festejados/contratantes).
`id uuid pk`, `name text not null`, `email text`, `phone text`, `company text`, `notes text`, `user_id uuid → auth.users null` (acceso del cliente), `created_by uuid`, `created_at`, `updated_at`.

**events**
`id uuid pk`, `client_id uuid → clients`, `slug text unique`, `title text`, `event_type event_type`, `host_names text` (nombres de festejados), `event_date timestamptz`, `timezone text default 'America/Mexico_City'`, `rsvp_deadline timestamptz`, `ceremony_name text`, `ceremony_address text`, `ceremony_maps_url text`, `ceremony_starts_at timestamptz`, `reception_name text`, `reception_address text`, `reception_maps_url text`, `reception_starts_at timestamptz`, `template_key text → templates.key`, `template_config jsonb default '{}'`, `status event_status default 'draft'`, `created_by uuid`, `created_at`, `updated_at`.

**templates**
`key text pk`, `name text`, `description text`, `preview_url text`, `schema jsonb`, `is_active boolean default true`, `created_at`.

**event_members** — acceso de usuarios a eventos.
`event_id uuid → events`, `user_id uuid → auth.users`, `role user_role`, `created_at`. PK `(event_id, user_id)`.

**guest_groups**
`id uuid pk`, `event_id uuid → events`, `name text`, `notes text`, `created_at`.

**guests**
`id uuid pk`, `event_id uuid → events`, `group_id uuid → guest_groups null`, `full_name text not null`, `email text`, `phone text`, `token_hash text unique not null`, `token_hint text` (últimos 4 para UI), `passes_granted int not null default 1`, `passes_confirmed int not null default 0`, `rsvp_status rsvp_status default 'pending'`, `rsvp_at timestamptz`, `table_name text`, `checked_in_at timestamptz`, `checked_in_passes int default 0`, `notes text`, `created_at`, `updated_at`.
Constraints: `passes_granted >= 0`, `passes_confirmed between 0 and passes_granted`.

**gift_tables**
`id uuid pk`, `event_id uuid → events`, `label text`, `url text` (solo https), `description text`, `sort_order int default 0`, `created_at`.

**notifications**
`id uuid pk`, `event_id uuid → events`, `guest_id uuid → guests null`, `channel notification_channel`, `type notification_type`, `status notification_status default 'queued'`, `provider_id text`, `payload jsonb`, `error text`, `sent_at timestamptz`, `created_at`.

**checkins**
`id uuid pk`, `guest_id uuid → guests`, `passes int not null`, `method checkin_method`, `created_by uuid`, `created_at`.

**audit_log** (opcional v1)
`id`, `actor_id`, `event_id`, `action`, `entity`, `entity_id`, `metadata jsonb`, `created_at`.

### 6.3 Índices clave

- `guests(event_id)`, `guests(event_id, rsvp_status)`, `guests(token_hash)` unique.
- `events(slug)` unique, `events(client_id)`, `events(status)`.
- `notifications(event_id, status)`, `checkins(guest_id)`.

### 6.4 RLS (resumen)

- `profiles`: cada usuario ve/edita su perfil; admin ve todos.
- `clients`, `events`, `templates`, `guest_groups`, `guests`, `gift_tables`, `notifications`, `checkins`: acceso según `is_admin()` o `has_event_access(event_id)` / pertenencia al cliente.
- `cliente` solo lectura de `events` y `templates`; escritura en `guests`, `guest_groups`, `gift_tables` de sus eventos según permisos definidos.
- Funciones helper `SECURITY DEFINER`: `is_admin()`, `is_staff()`, `has_event_access(uuid)`.
- Invitado público: sin policies abiertas; acceso solo por RPC `get_invitation_by_token(token)` y `submit_rsvp(token, passes, status)` con `SECURITY DEFINER`, que devuelven/actualizan únicamente el registro del token.

> Toda tabla nueva requiere RLS + policies + tests de aislamiento.

## 7. Reglas de negocio

### 7.1 Pases y RSVP

- `passes_granted`: máximo otorgado por la agencia. No se reduce al editar el RSVP.
- `passes_confirmed`: pases que el invitado declara usar.
- Disponible = `passes_granted - passes_confirmed`.
- El invitado puede ajustar `passes_confirmed` (0..granted) **hasta** `rsvp_deadline`.
- Después del deadline: solo lectura.
- Declinar (`declined`) guarda `passes_confirmed = 0` pero conserva historial en auditoría si existe.
- Al volver al link, el invitado ve su estado y cuántos pases le quedan.
- La UI muestra: "Te otorgamos X pases · Confirmaste Y · Te quedan Z".
- Validación siempre server-side (RPC/server action); nunca confiar en el cliente.

### 7.2 Tokens

- Generar 32 bytes aleatorios, codificar base64url (~43 chars).
- Guardar `sha256(token)` en `token_hash`; `token_hint` = últimos 4 caracteres.
- Link: `https://<dominio>/i/<token>`.
- Regenerar token invalida el anterior de inmediato.
- Rate limit por token + IP en endpoints públicos.
- Respuestas de token inválido: 404 genérico, sin filtrar información.

### 7.3 Mesas de regalos

- Configuradas en `gift_tables` y/o `template_config`.
- Solo URLs `https`.
- Se muestran como botones/tarjetas en la invitación; no hay pagos integrados en MVP.

### 7.4 Check-in

- QR contiene el token (o payload firmado con `QR_SIGNING_SECRET`).
- Escaneo registra `checkins` con `passes` ≤ `passes_confirmed` (admin puede autorizar excepciones).
- Re-escaneo no duplica: actualizar o registrar método/idempotencia.
- Check-in manual disponible en dashboard.

### 7.5 Zona horaria

- Fechas en `timestamptz`; renderizar en `events.timezone`.
- Deadline comparado en servidor con `now()`.

## 8. Flujos

### 8.1 Alta de evento (agencia)
1. Admin crea cliente.
2. Admin crea evento: tipo, festejados, fecha, lugar, deadline, plantilla.
3. Configura `template_config` (textos, colores, fotos, secciones, mesas de regalos).
4. Previsualiza y publica (`status = active`).
5. Agrega invitados (manual o CSV) con pases otorgados.
6. Envía links por email/WhatsApp.

### 8.2 RSVP (invitado)
1. Abre `/i/<token>`.
2. Servidor resuelve token → datos del evento + invitado.
3. Invitación renderiza plantilla con config.
4. Invitado elige pases y confirma o declina (si deadline lo permite).
5. Servidor valida y actualiza; devuelve estado.
6. Al reabrir, ve pases disponibles y su estado.

### 8.3 Recordatorios
1. Cron diario consulta invitados `pending` antes del deadline.
2. Encola notificaciones, aplica idempotencia (no duplicar por día).
3. Envía por canal configurado y registra estado.

### 8.4 Check-in
1. Staff abre página de check-in.
2. Escanea QR o busca invitado.
3. Registra pases usados y hora.
4. Reporte se actualiza.

## 9. Rutas y estructura

```
app/
  (public)/i/[token]/page.tsx          invitación pública
  (auth)/login/page.tsx
  (dashboard)/
    layout.tsx                         shell con navegación por rol
    admin/page.tsx                     resumen
    admin/clients/...
    admin/events/...                   lista, detalle, configuración
    admin/events/[id]/guests/...       invitados, grupos, import
    admin/events/[id]/checkin/...      escaneo y manual
    admin/events/[id]/reports/...
    admin/templates/...
    admin/settings/users/...
    cliente/[eventId]/...              vista acotada
  api/
    webhooks/whatsapp/route.ts
    webhooks/resend/route.ts
    cron/reminders/route.ts
lib/
  supabase/client.ts | server.ts | admin.ts
  templates/index.ts                   registro de plantillas
  templates/wedding-classic/{schema.ts,Invitation.tsx}
  templates/event-generic/{schema.ts,Invitation.tsx}
  rsvp/rules.ts                        validación de pases/fechas
  invitations/token.ts                 generar/hashear tokens
  notifications/{email.ts,whatsapp.ts}
  validation/                          schemas zod compartidos
components/
  ui/                                  shadcn
  dashboard/
  invitation/                          secciones reutilizables
supabase/
  migrations/
  seed.sql
docs/
```

## 10. Sistema de plantillas parametrizadas

- Cada plantilla = carpeta en `lib/templates/<key>/` con:
  - `schema.ts`: schema zod de su configuración.
  - `Invitation.tsx`: componente que recibe `{config, event, guest}`.
  - metadatos: nombre, descripción, preview.
- Registro central en `lib/templates/index.ts` (mapa `key → {schema, component, meta}`).
- `events.template_key` + `events.template_config` definen la instancia.
- Secciones estándar: hero, countdown, historia, galería, itinerario, dress code, mesas de regalos, ubicación, RSVP, contacto.
- Cada sección puede activarse/desactivarse y parametrizarse desde el dashboard.
- Las imágenes (hero y galería) se suben al bucket público `event-assets` de Supabase Storage y se guardan como URL pública en `template_config`. Límite 5 MB; JPG/PNG/WebP; escritura solo staff.
- Paleta por evento en `template_config.palette`: roles `background`, `cream`, `soft`, `accent`, `accentDark`, `gold`, `ink`, `muted`; presets Actual/Champagne y editor de color pickers con contraste AA. Se aplica con variables CSS con alcance y no afecta el dashboard.
- Apertura opcional con sobre animado en `template_config.intro` (`enabled`, `prompt`, `sealText`): tap/clic, swipe hacia arriba, teclado y `prefers-reduced-motion`.
- Agregar plantilla nueva = nuevo registro; no requiere cambios de DB.

Ejemplo de `template_config`:

```json
{
  "theme": { "primary": "#7c3aed", "accent": "#f59e0b", "font": "serif" },
  "hero": { "title": "Ana & Luis", "subtitle": "¡Nos casamos!", "imageUrl": "..." },
  "sections": { "countdown": true, "story": true, "gallery": true, "itinerary": true, "dressCode": true, "giftTables": true, "location": true, "rsvp": true },
  "story": "Nuestra historia...",
  "gallery": ["https://.../1.jpg", "https://.../2.jpg"],
  "itinerary": [{ "time": "17:00", "title": "Ceremonia" }, { "time": "19:00", "title": "Recepción" }],
  "dressCode": "Formal",
  "location": { "name": "Hacienda X", "address": "...", "mapsUrl": "https://..." }
}
```

## 11. Notificaciones

- **Email (Resend):** link de invitación, recordatorio, confirmación.
- **WhatsApp click-to-chat:** el panel genera `wa.me/<teléfono>?text=<mensaje>` con el link estable; el envío es manual. No requiere Cloud API, verificación de negocio ni plantillas de Meta.
- Registro en `notifications` para auditoría, reintentos e idempotencia.
- Envío masivo por lotes con límite de tasa.
- Fallos no bloquean el flujo principal; se reintentan o reportan.

## 12. Seguridad

- RLS en todas las tablas; políticas por rol y pertenencia.
- `service_role` solo en servidor.
- Tokens hasheados, rate limit, respuestas genéricas ante errores.
- Sanitizar contenido de plantilla (evitar XSS en textos/URLs).
- Validación zod en cliente y servidor.
- Webhooks: verificar firma (`WHATSAPP_APP_SECRET`) y token de verificación.
- Cron protegido con `CRON_SECRET`.
- No exponer PII en logs ni en respuestas de API públicas.

## 13. Roadmap por fases

### Fase 0 — Setup
- [ ] Repo git, `.gitignore`, `README.md`.
- [x] Next.js TS + Tailwind + shadcn/ui + ESLint.
- [x] Proyecto Supabase en la nube + `lib/supabase/*`.
- [ ] CI (lint, typecheck, build).
- [x] Documentación base (`AGENTS.md`, `docs/*`).
- **Aceptación:** `pnpm dev` funciona; CI pendiente.

### Fase 1 — Fundación y auth
- [x] Migraciones: enums, `profiles`, `clients`, `events`, `event_members`, `templates`.
- [x] RLS + helpers (`is_admin`, `is_staff`, `has_event_access`, `has_client_access`) + trigger `updated_at`.
- [x] Login/logout, proxy de sesión y usuario admin.
- [x] Layout dashboard con navegación por rol.
- **Aceptación:** login por rol; cliente no accede a eventos ajenos (test de aislamiento).

### Fase 2 — Clientes, eventos y plantillas
- [x] CRUD clientes.
- [x] CRUD eventos + slug.
- [x] Registro de `wedding-classic` con schema zod (`event-generic` queda para después).
- [x] Editor de `template_config` por secciones.
- [x] Preview de invitación.
- [x] Subida de imágenes a Supabase Storage.
- [x] Paletas por evento con presets y editor.
- [x] Sobre de apertura animado.
- **Aceptación:** crear evento completo y previsualizar sin errores.

### Fase 3 — Invitados
- [x] CRUD grupos e invitados (individual y masivo).
- [x] Import CSV/XLSX con plantilla, validación y deduplicación.
- [x] Generación/regeneración de tokens y links; copiar.
- [x] Generación de QR firmado de check-in.
- [x] Portal del cliente para gestionar invitados.
- **Aceptación:** importar invitados; tokens únicos; links válidos.

### Fase 4 — Invitación pública y RSVP
- [x] `/i/[token]` con carga server-side (RPC).
- [x] Render de plantilla con config y mesas de regalos.
- [x] Formulario RSVP con selección de pases.
- [x] Enforcement de deadline y límites en servidor.
- [x] Pantalla de confirmación y estado al reabrir.
- **Aceptación:** E2E de RSVP; después del deadline solo lectura; token inválido → 404.

### Fase 5 — Notificaciones
- [x] Adaptador email (Resend) + plantillas + modo dry-run.
- [x] WhatsApp click-to-chat con mensaje y link preparados.
- [x] Envío de invitaciones (individual/masivo) y recordatorios.
- [x] Cron de recordatorios + idempotencia + cola.
- [x] Log de notificaciones y reintentos básicos.
- [ ] Configurar Resend/dominio y activar envío real (pendiente de credenciales).
- **Aceptación:** envío de prueba con estados registrados; sin duplicados.

### Fase 6 — Check-in y reportes
- [x] Tabla `checkins` y check-ins parciales.
- [x] Página de escaneo QR + registro manual.
- [x] Panel de métricas: invitados, pases otorgados/confirmados, asistencia.
- [x] Export CSV + XLSX.
- **Aceptación:** escaneo actualiza datos; export coincide con dashboard.

### Fase 7 — Hardening
- [ ] Rate limiting en endpoints públicos.
- [ ] Revisión de RLS y seguridad.
- [ ] Monitoreo de errores (ej. Sentry) y logs.
- [ ] Cobertura de tests y accesibilidad/responsive.
- [ ] Prueba de carga en import y RSVP.
- **Aceptación:** checklist de seguridad + E2E completos en verde.

## 14. Testing

- **Unit (Vitest):** reglas de pases, tokens, schemas zod de plantillas, parsing CSV.
- **Integración:** RPC de RSVP y RLS (aislamiento por rol).
- **E2E (Playwright):** login → crear evento → invitar → RSVP → check-in → export.
- Seed reproducible para tests.

## 15. Deployment

- **Entornos:** local (Supabase CLI), staging, producción.
- **Vercel:** previews por PR; producción desde `main`.
- **Supabase:** migraciones por CI/CLI; backups activados.
- **Cron:** Vercel Cron para recordatorios (protegido con `CRON_SECRET`).
- **Dominio:** invitaciones en dominio de la agencia; opción de dominio por cliente en fase 2.

## 16. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Envío real de email pendiente de Resend/dominio | Dry-run con estados registrados; activar al configurar credenciales |
| Fuga de datos entre clientes | RLS + tests de aislamiento + revisión de policies |
| Links filtrados/adivinados | Tokens 32 bytes, hash, rate limit, regeneración |
| Invitado edita más pases de los otorgados | Validación server-side + constraints DB |
| Cambios de plantilla rompen eventos | Schemas zod versionados + valores por defecto |
| Zona horaria mal calculada | `timestamptz` + TZ del evento + tests |

## 17. Convenciones

- DB: `snake_case`, plural, `timestamptz`, `created_at`/`updated_at`.
- TS: `camelCase`, componentes `PascalCase`, archivos de ruta kebab-case.
- Server Components por defecto; cliente solo cuando haga falta.
- Conventional Commits. Sin commits sin pedido explícito.
- Sin comentarios en el código salvo necesidad real.

## 18. Glosario

- **Festejados:** personas homenajeadas por el evento (novios, quinceañera, etc.).
- **Cliente:** quien contrata a la agencia (puede tener acceso al dashboard).
- **Pases:** lugares asignados a un invitado/grupo.
- **RSVP:** confirmación de asistencia y número de pases.
- **Deadline:** fecha límite para confirmar/editar pases.
- **Mesa de regalos:** enlace externo a tienda o registro.
- **Plantilla:** diseño parametrizable de la invitación.
- **Token:** credencial opaca del invitado en su link.
- **Check-in:** registro de llegada el día del evento.

## 19. Próximos pasos inmediatos

1. Ejecutar Fase 0 (inicialización del repo).
2. Crear proyecto Supabase y variables de entorno.
3. Implementar Fase 1 (schema + auth + RLS).
4. Mantener `docs/STATUS.md` actualizado en cada sesión.
