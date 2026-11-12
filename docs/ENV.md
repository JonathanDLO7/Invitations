# Entorno y setup

## Requisitos

- Node.js LTS y pnpm.
- Proyecto de Supabase en la nube. **No se usa Docker/Supabase local** por ahora.
- Supabase CLI como dev dependency (`pnpm supabase ...`) solo para `link`/comandos locales.
- Resend (opcional hasta configurar dominio). WhatsApp funciona por click-to-chat, sin API de Meta.

## Variables de entorno

Completar `.env.local` (nunca commitear). Referencia en `.env.example`.

| Variable | Ámbito | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | público | URL del proyecto: `https://<ref>.supabase.co`. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | público | Publishable/anon key (sujeta a RLS). |
| `SUPABASE_SERVICE_ROLE_KEY` | **solo servidor** | Secret/service key. Bypassa RLS. Nunca en cliente. |
| `SUPABASE_ACCESS_TOKEN` | **solo tooling local** | PAT de Supabase para migraciones/tipos por Management API. |
| `SUPABASE_DB_PASSWORD` | **solo tooling local** | Opcional; solo si se usa `pnpm db:push` por CLI. |
| `NEXT_PUBLIC_SITE_URL` | público | URL base para links de invitación. |
| `GUEST_TOKEN_ENCRYPTION_KEY` | **solo servidor** | Base64 de 32 bytes. Cifra `guest.token_encrypted` para reenviar links. |
| `RESEND_API_KEY` | servidor | API key de Resend. Si falta, email en dry-run. |
| `EMAIL_FROM` | servidor | Remitente verificado (ej. `invitaciones@dominio.com`). |
| `NOTIFICATIONS_DRY_RUN` | servidor | `true` evita envíos reales y registra `dry_run`. |
| `CRON_SECRET` | servidor | Protege `/api/cron/reminders`. |
| `QR_SIGNING_SECRET` | servidor | Firma de payloads de QR de check-in. |
| `WHATSAPP_PHONE_NUMBER_ID` | reservado | No se usa con click-to-chat. |
| `WHATSAPP_ACCESS_TOKEN` | reservado | No se usa con click-to-chat. |
| `WHATSAPP_VERIFY_TOKEN` | reservado | No se usa con click-to-chat. |
| `WHATSAPP_APP_SECRET` | reservado | No se usa con click-to-chat. |
| `UPSTASH_REDIS_REST_URL` | servidor | Rate limiting (opcional fase 7). |
| `UPSTASH_REDIS_REST_TOKEN` | servidor | Rate limiting (opcional fase 7). |

## Flujo recomendado (Management API sobre HTTPS)

Este entorno bloquea conexiones Postgres al pooler, así que se usa la Management API:

```bash
pnpm install
pnpm supabase link --project-ref <ref>   # una vez
pnpm db:push:api                          # aplica migraciones nuevas y registra historial
pnpm db:types                             # genera lib/supabase/database.types.ts
pnpm dev
```

Requiere `SUPABASE_ACCESS_TOKEN` en `.env.local` (Dashboard → Account → Access Tokens).

## Generar secretos locales

```bash
# GUEST_TOKEN_ENCRYPTION_KEY (base64, 32 bytes)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# CRON_SECRET / QR_SIGNING_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Resend (cuando esté listo)

1. Crear cuenta en Resend.
2. Verificar un dominio y configurar DNS.
3. Definir `EMAIL_FROM` con un remitente del dominio verificado.
4. Agregar `RESEND_API_KEY` en `.env.local` y Vercel.
5. Cambiar `NOTIFICATIONS_DRY_RUN=false`.
6. Enviar un email de prueba y revisar el historial del invitado.

Mientras no exista API key/dominio, los envíos quedan en estado `dry_run` y no salen correos reales.

## Cron

- `vercel.json` programa `/api/cron/reminders` a diario.
- El endpoint exige `Authorization: Bearer $CRON_SECRET`.
- Los envíos encolados también se pueden procesar manualmente con “Procesar cola”.

## Notas

- `SUPABASE_SERVICE_ROLE_KEY` y secretos solo en servidor; nunca en componentes cliente.
- No subir `.env.local` ni secretos al repo.
- Los signups públicos están desactivados; crear usuarios desde el dashboard o Admin API.
- WhatsApp es click-to-chat (`wa.me`); no requiere Cloud API ni aprobación de plantillas.
- Los invitados creados antes de Fase 5 no tienen `token_encrypted`; en su detalle se puede pegar el link actual para habilitar notificaciones sin invalidarlo, o regenerar el enlace.
- El link público solo funciona con eventos `active`.
- La importación acepta CSV/XLSX (máx. 1,000 filas / 2 MB); plantilla en `public/templates/invitados.csv`.
- El portal del cliente vincula un usuario existente de Supabase Auth por email a `event_members`.
