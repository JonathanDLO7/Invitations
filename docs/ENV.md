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
| `UPSTASH_REDIS_REST_URL` | servidor | Rate limiting global (opcional; si falta se usa memoria). |
| `UPSTASH_REDIS_REST_TOKEN` | servidor | Rate limiting global (opcional; si falta se usa memoria). |
| `SENTRY_DSN` | servidor | Opcional; hook de observabilidad (`setErrorReporter`). |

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

## Pruebas locales con correo y WhatsApp personales (sin desplegar)

No hace falta desplegar: el servidor local (`pnpm dev`) ejecuta las server actions y procesa la cola con “Procesar cola”. El cron de Vercel no corre en local, pero no se necesita para probar.

### Email: Resend sandbox

1. Crear la cuenta de Resend con el correo personal que se usará como destinatario.
2. Crear una API key con permiso *Sending*.
3. Sin dominio verificado, Resend solo permite enviar desde `onboarding@resend.dev` hacia el correo de la propia cuenta.
4. Configurar `.env.local`:

```env
RESEND_API_KEY=re_...
EMAIL_FROM="Invitaciones <onboarding@resend.dev>"
NOTIFICATIONS_DRY_RUN=false
NEXT_PUBLIC_SITE_URL=http://192.168.X.X:3000
```

5. El invitado de prueba debe tener ese mismo correo. Los envíos a otros correos fallan con 403 y quedan en estado `failed`.
6. Para simular sin enviar nada, dejar `NOTIFICATIONS_DRY_RUN=true`.

### WhatsApp: click-to-chat

`lib/notifications/whatsapp.ts` abre `wa.me` con el mensaje y el link preparados; el envío se hace manualmente desde el WhatsApp personal. No requiere Cloud API ni plantillas de Meta.

### Links que abren en el celular

`NEXT_PUBLIC_SITE_URL` define el link de `/i/[token]`. Con `http://localhost:3000` el link solo abre en la PC. Para probar en el teléfono en la misma WiFi:

1. Ejecutar `ipconfig` y anotar la IPv4 del adaptador WiFi/Ethernet (ignorar adaptadores virtuales de VMware/Hyper-V/WSL).
2. Definir `NEXT_PUBLIC_SITE_URL=http://192.168.X.X:3000` en `.env.local` y reiniciar el server.
3. Levantar el server en todas las interfaces: `pnpm exec next dev --hostname 0.0.0.0`.
4. Permitir Node.js en el Firewall de Windows (red privada) o abrir el puerto TCP 3000.
5. Alternativa sin LAN: túnel temporal (`cloudflared tunnel --url http://localhost:3000` o `ngrok http 3000`) y usar esa URL https como `NEXT_PUBLIC_SITE_URL`.

Si la IP cambia por DHCP, actualizar la variable y reiniciar.

### Checklist de prueba

- El evento debe estar en estado `active` (la cola rechaza eventos inactivos).
- Invitado de prueba con correo = cuenta Resend y teléfono = WhatsApp personal.
- Regenerar el enlace del invitado para que exista `token_encrypted`.
- Usar envío individual, no “Enviar a todos”.

## Usuarios y recuperación de contraseña

- Los usuarios se crean desde `/admin/settings/users` con contraseña temporal.
- “¿Olvidé mi contraseña?” envía el correo de recuperación de Supabase.
- En Supabase → Authentication → URL Configuration agrega como redirect permitido:
  `${NEXT_PUBLIC_SITE_URL}/auth/callback` (y `/auth/callback?next=/reset-password`).
- Sin dominio/`NEXT_PUBLIC_SITE_URL` público, el enlace de recuperación no regresará al sitio correcto.
- El envío del correo depende del SMTP de Supabase; para producción se recomienda configurar SMTP propio.

## Rate limiting

- Sin `UPSTASH_REDIS_REST_URL/TOKEN`, el límite es en memoria por instancia (suficiente para un MVP interno).
- Con Upstash, el límite es global entre instancias de Vercel.
- Endpoints protegidos: invitación pública, RSVP, OG image y solicitud de recuperación.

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
