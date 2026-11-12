alter table public.guests add column token_encrypted text;

create type public.notification_channel as enum ('email', 'whatsapp');
create type public.notification_type as enum ('invitation', 'reminder', 'confirmation', 'thank_you');
create type public.notification_status as enum (
  'queued',
  'sending',
  'sent',
  'failed',
  'dry_run',
  'manual'
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete cascade,
  channel public.notification_channel not null,
  type public.notification_type not null,
  status public.notification_status not null default 'queued',
  provider_id text,
  payload jsonb not null default '{}'::jsonb,
  error text,
  idempotency_key text unique,
  scheduled_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notifications_event_idx on public.notifications (event_id, created_at desc);
create index notifications_guest_idx on public.notifications (guest_id, created_at desc);
create index notifications_queue_idx on public.notifications (status, scheduled_at)
where status = 'queued';

create trigger notifications_set_updated_at
before update on public.notifications
for each row execute function public.set_updated_at();

alter table public.notifications enable row level security;

create policy "notifications_staff_all"
on public.notifications
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

grant select, insert, update, delete on public.notifications to authenticated;
grant all on public.notifications to service_role;
