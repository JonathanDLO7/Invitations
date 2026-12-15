# AGENTS.md

Guía para modelos de IA que trabajen en este repositorio. **Leer antes de escribir cualquier código.**

## Orden de lectura obligatorio

0. `docs/HANDOFF.md` — resumen de la última sesión y prompt para continuar.
1. `docs/MASTER_PLAN.md` — contexto completo del producto, arquitectura y modelo de datos.
2. `docs/STATUS.md` — qué está hecho, qué sigue y bloqueos actuales.
3. `docs/DECISIONS.md` — decisiones tomadas (no las reviertas sin justificarlo).
4. `docs/ENV.md` — variables de entorno y setup local.

## Resumen del proyecto

Herramienta interna de una agencia para crear invitaciones web de eventos (bodas, XV, etc.). Incluye dashboard con roles (`admin`, `staff`, `cliente`), plantillas parametrizadas, gestión de invitados (CRUD, import CSV, grupos, mesas), link público por invitado con token, RSVP con pases editable hasta fecha límite, mesas de regalos, check-in QR y notificaciones por email/WhatsApp.

## Stack

- Next.js (App Router) + TypeScript + Tailwind + shadcn/ui
- Supabase (Postgres, Auth, Storage, RLS) con migraciones versionadas
- zod + react-hook-form para validación
- Resend (email), Meta WhatsApp Cloud API, `qrcode`
- Vitest + Playwright
- pnpm
- Deploy: Vercel + Supabase

## Comandos (una vez inicializado el proyecto)

```bash
pnpm install
pnpm dev                 # servidor local
pnpm build               # build de producción
pnpm lint                # ESLint
pnpm typecheck           # tsc --noEmit
pnpm test                # Vitest
pnpm templates:generate  # regenera public/templates/invitados.xlsx
pnpm seed:demo-xv        # evento XV demo (idempotente)
pnpm test:load           # carga manual (usa TEST_TOKEN)
pnpm test:e2e            # Playwright
supabase start           # Supabase local (requiere Docker; no usado por ahora)
pnpm db:push             # aplicar migraciones por CLI (requiere red Postgres)
pnpm db:push:api         # aplicar migraciones por Management API (HTTPS)
pnpm db:types            # generar tipos por Management API
pnpm db:types:cli        # generar tipos por CLI vinculada
pnpm supabase login      # autenticar CLI (una vez)
pnpm supabase link --project-ref <ref>  # vincular proyecto (una vez)
```

> Si un comando no existe todavía, créalo en `package.json` siguiendo estas convenciones.

## Reglas duras de seguridad y datos

- `SUPABASE_SERVICE_ROLE_KEY` **solo** en servidor (route handlers, server actions, scripts). Nunca en componentes cliente ni con prefijo `NEXT_PUBLIC_`.
- Toda tabla expuesta debe tener **RLS habilitado** y políticas explícitas.
- El invitado público **no se autentica**: accede solo a través de `/i/[token]` resolviendo el token en el servidor (RPC `SECURITY DEFINER` o route handler con service role). Nunca exponer IDs secuenciales ni datos de otros invitados.
- Validar en servidor: `0 <= passes_confirmed <= passes_granted` y `now() <= rsvp_deadline`. Nunca confiar en el cliente.
- Tokens de invitado: 32 bytes aleatorios (base64url), almacenar **hash** (`sha256`), no el token en claro.
- URLs de mesas de regalos: solo `https:`.
- No registrar secretos, tokens ni datos personales en logs.

## Convenciones

- DB: `snake_case`, tablas en plural, FKs `<tabla_singular>_id`, `created_at`/`updated_at` con `timestamptz`.
- TS: `camelCase` para variables/funciones, `PascalCase` para componentes/tipos, rutas en kebab-case.
- Server Components por defecto; `"use client"` solo cuando sea necesario.
- No agregar comentarios salvo que aporten contexto no obvio.
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
- No hacer commit, push ni PR sin pedido explícito del usuario.

## Mapa de archivos

```
app/i/[token]                       invitación pública + RSVP real
app/(auth)/login                    autenticación
app/(dashboard)/admin/...           panel de agencia (clientes, eventos, invitados, check-in, reportes)
app/(dashboard)/cliente/...         panel del cliente (sus eventos, invitados y reportes)
app/(preview)/.../preview           preview a pantalla completa
app/forgot-password                 solicitud de recuperación de contraseña
app/reset-password                  nueva contraseña (tras callback)
app/auth/callback                   intercambio de código/token de Supabase
app/api/webhooks/whatsapp           webhook Meta (reservado; no usado con click-to-chat)
app/api/webhooks/resend             eventos de email (opcional)
app/api/cron/reminders              recordatorios programados
lib/supabase/{client,server,admin}.ts
lib/templates/<key>/                registro + schema zod + componente + defaults + paleta
lib/templates/event-copy.ts         textos por tipo de evento (boda, XV, cumpleaños, etc.)
lib/templates/event-generic/        plantilla Moderna (comparte schema con Clásica)
lib/validation/                     schemas zod de formularios
lib/events/                         fechas/timezone, slug, mapper y acceso de clientes
lib/guests/                         tokens, cifrado, reglas, QR, import e invitación pública
lib/checkin/                        check-in, agregados y exportación de reportes
lib/notifications/                  email, plantillas, WhatsApp, cola y acciones
lib/security/                       rate limiting (memoria + Upstash opcional)
lib/observability/                  logger sin PII + hook para Sentry
lib/users/                          acciones y reglas de usuarios/roles
lib/storage/                        subida/borrado de imágenes y audio en Storage
components/{ui,invitation,dashboard}
components/dashboard/notifications/ envío, recordatorios y cola
components/dashboard/checkin/       escáner QR, formulario y undo
components/dashboard/reports/       métricas y exportación
components/dashboard/events/event-locations-form.tsx  ubicaciones y Google Maps
components/invitation/envelope-intro.tsx  sobre animado de apertura
components/invitation/MusicPlayer.tsx     música de fondo y control flotante
public/templates/                   plantilla CSV de invitados
scripts/                            db:push:api, db:types, load-test, templates, seed-demo-xv
.github/workflows/ci.yml            CI (lint, typecheck, test, build)
vercel.json                         cron de recordatorios
tests/                              Vitest
supabase/migrations/
docs/
```

## Flujo de trabajo para cada sesión de IA

1. Leer `docs/STATUS.md` y confirmar la fase activa.
2. Implementar el siguiente ítem pendiente en el orden del roadmap.
3. Actualizar `docs/STATUS.md` al terminar (hecho / siguiente / bloqueos).
4. Si se toma una decisión arquitectónica nueva, agregar una ADR en `docs/DECISIONS.md`.
5. Ejecutar `lint`, `typecheck` y tests relevantes antes de reportar terminado.

## Definición de terminado (DoD)

- Código con tipos correctos, sin `any` injustificado.
- `pnpm lint` y `pnpm typecheck` en verde.
- Tests del flujo tocado pasando (unit o E2E según aplique).
- RLS/políticas revisadas si se agregó o modificó una tabla.
- `docs/STATUS.md` actualizado.
