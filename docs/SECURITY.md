# Checklist de seguridad (Fase 7)

Revisión de RLS, RPC, secretos y superficie pública. Actualizar al cambiar políticas o endpoints.

## RLS por tabla

| Tabla | RLS | Políticas | Notas |
|---|---|---|---|
| `profiles` | ✅ | select propio o staff; admin todo | El alta la hace el trigger `handle_new_user` (`SECURITY DEFINER`). |
| `clients` | ✅ | staff todo; cliente select vía `has_client_access` | |
| `events` | ✅ | staff todo; miembro select vía `has_event_access` | El cliente no actualiza `events`; la paleta usa RPC. |
| `templates` | ✅ | select autenticado (activas); staff todo | |
| `event_members` | ✅ | staff todo; usuario ve sus filas | |
| `guest_groups` | ✅ | `has_event_access(event_id)` | |
| `guests` | ✅ | `has_event_access(event_id)` | El cliente del evento puede gestionar invitados (ADR-008). |
| `notifications` | ✅ | staff todo | **Desviación conocida:** el plan dice que el cliente puede enviar; hoy la UI y RLS son staff-only. |
| `checkins` | ✅ | staff todo; miembro select | Escritura solo vía RPC staff. |
| `palette_presets` | ✅ | select autenticado; staff todo | ADR-041. |

Todas las tablas tienen `GRANT` explícitos a `authenticated` y `service_role` (ADR-017).

## RPC `SECURITY DEFINER`

- Todas usan `set search_path = ''` y referencian tablas con esquema completo (`public.*`).
- `get_invitation_by_token`: solo `anon`/`authenticated`; devuelve únicamente el invitado del token y exige evento `active`.
- `submit_rsvp`: bloqueo `for update`, valida deadline y `0 <= passes <= passes_granted`.
- `check_in_guest` / `undo_checkin`: exigen `is_staff()`.
- `update_event_palette`: exige `has_event_access` y valida 8 colores hex.

## Superficie pública y rate limiting

- `/i/[token]`: límite por IP (60/min) en la carga.
- `submit_rsvp` (server action): límite por IP (12/min) y por token (24/min).
- `/i/[token]/opengraph-image`: límite por IP (30/min).
- `requestPasswordResetAction`: límite por IP (5/15 min).
- Implementación híbrida: Redis (Upstash) si hay `UPSTASH_*`; si no, memoria por instancia (`lib/security/rate-limit.ts`).
- `/api/cron/reminders`: exige `Authorization: Bearer $CRON_SECRET`.

## Secretos

- `SUPABASE_SERVICE_ROLE_KEY` solo en servidor (`lib/supabase/admin.ts`, server actions/route handlers).
- `GUEST_TOKEN_ENCRYPTION_KEY` (AES-256-GCM) y `QR_SIGNING_SECRET` solo en servidor.
- Tokens de invitado: 32 bytes, hash SHA-256 en DB y token cifrado para reenvíos.
- `.env.local` ignorado por Git; secretos también en Vercel.

## Headers

`next.config.ts` agrega `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, HSTS en producción y una CSP en **Report-Only** (para no romper Next/Supabase/audio). Promover a enforcing cuando no haya reportes.

## Logs y errores

- `lib/observability/logger.ts` sanea claves sensibles (token, password, email, etc.).
- `app/error.tsx` y `app/global-error.tsx` muestran mensajes genéricos.
- No se registran tokens, IDs de invitado ni PII en logs.

## Pendientes / seguimiento

- Definir si el cliente puede enviar notificaciones (RLS + UI) o mantener staff-only.
- Revisar permitir CSP enforcing tras QA en producción.
- Configurar dominio + URLs de redirect en Supabase Auth para recuperación de contraseña.
