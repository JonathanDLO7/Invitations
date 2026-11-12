-- Fase 1: esquema base (enums, profiles, clients, templates, events, event_members)

create type public.user_role as enum ('admin', 'staff', 'cliente');
create type public.event_status as enum ('draft', 'active', 'closed');
create type public.event_type as enum ('wedding', 'quince', 'birthday', 'corporate', 'other');

create table public.templates (
  key text primary key,
  name text not null,
  description text,
  preview_url text,
  schema jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.templates (key, name, description, is_active)
values
  (
    'wedding-classic',
    'Boda clásica',
    'Plantilla elegante con arcos botánicos, tipografía serif y secciones configurables.',
    true
  ),
  (
    'event-generic',
    'Evento genérico',
    'Plantilla versátil para XV años, cumpleaños y eventos corporativos.',
    true
  )
on conflict (key) do nothing;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.user_role not null default 'cliente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  company text,
  notes text,
  user_id uuid references auth.users (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  slug text not null unique,
  title text not null,
  event_type public.event_type not null default 'wedding',
  host_names text not null,
  event_date timestamptz not null,
  timezone text not null default 'America/Mexico_City',
  rsvp_deadline timestamptz not null,
  ceremony_name text,
  ceremony_address text,
  ceremony_maps_url text,
  ceremony_starts_at timestamptz,
  reception_name text,
  reception_address text,
  reception_maps_url text,
  reception_starts_at timestamptz,
  template_key text not null references public.templates (key),
  template_config jsonb not null default '{}'::jsonb,
  status public.event_status not null default 'draft',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint events_rsvp_before_event check (rsvp_deadline <= event_date),
  constraint events_ceremony_maps_https check (
    ceremony_maps_url is null or ceremony_maps_url like 'https://%'
  ),
  constraint events_reception_maps_https check (
    reception_maps_url is null or reception_maps_url like 'https://%'
  )
);

create table public.event_members (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.user_role not null default 'cliente',
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create index clients_user_id_idx on public.clients (user_id);
create index events_client_id_idx on public.events (client_id);
create index events_status_idx on public.events (status);
create index events_template_key_idx on public.events (template_key);
create index event_members_user_id_idx on public.event_members (user_id);

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger clients_set_updated_at
before update on public.clients
for each row execute function public.set_updated_at();

create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), new.email),
    'cliente'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
