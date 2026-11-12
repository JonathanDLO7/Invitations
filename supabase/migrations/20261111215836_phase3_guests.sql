create type public.rsvp_status as enum ('pending', 'confirmed', 'declined');

create table public.guest_groups (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint guest_groups_name_not_blank check (length(btrim(name)) > 0),
  constraint guest_groups_event_name_unique unique (event_id, name)
);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  group_id uuid references public.guest_groups (id) on delete set null,
  full_name text not null,
  email text,
  phone text,
  token_hash text not null unique,
  token_hint text not null,
  passes_granted int not null default 1,
  passes_confirmed int not null default 0,
  rsvp_status public.rsvp_status not null default 'pending',
  rsvp_at timestamptz,
  table_name text,
  checked_in_at timestamptz,
  checked_in_passes int not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint guests_full_name_not_blank check (length(btrim(full_name)) > 0),
  constraint guests_passes_range check (
    passes_granted >= 0
    and passes_confirmed >= 0
    and passes_confirmed <= passes_granted
  ),
  constraint guests_checked_in_passes_range check (checked_in_passes >= 0)
);

create index guest_groups_event_id_idx on public.guest_groups (event_id);
create index guests_event_id_idx on public.guests (event_id);
create index guests_event_rsvp_idx on public.guests (event_id, rsvp_status);
create index guests_group_id_idx on public.guests (group_id);
create index guests_event_email_idx on public.guests (event_id, lower(email));

create trigger guest_groups_set_updated_at
before update on public.guest_groups
for each row execute function public.set_updated_at();

create trigger guests_set_updated_at
before update on public.guests
for each row execute function public.set_updated_at();

alter table public.guest_groups enable row level security;
alter table public.guests enable row level security;

create policy "guest_groups_event_access"
on public.guest_groups
for all
to authenticated
using (public.has_event_access(event_id))
with check (public.has_event_access(event_id));

create policy "guests_event_access"
on public.guests
for all
to authenticated
using (public.has_event_access(event_id))
with check (public.has_event_access(event_id));

grant select, insert, update, delete on public.guest_groups, public.guests to authenticated;
grant all on public.guest_groups, public.guests to service_role;

create function public.get_invitation_by_token(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'event', jsonb_build_object(
      'id', e.id,
      'title', e.title,
      'host_names', e.host_names,
      'event_date', e.event_date,
      'timezone', e.timezone,
      'rsvp_deadline', e.rsvp_deadline,
      'ceremony_name', e.ceremony_name,
      'ceremony_address', e.ceremony_address,
      'ceremony_maps_url', e.ceremony_maps_url,
      'ceremony_starts_at', e.ceremony_starts_at,
      'reception_name', e.reception_name,
      'reception_address', e.reception_address,
      'reception_maps_url', e.reception_maps_url,
      'reception_starts_at', e.reception_starts_at,
      'template_key', e.template_key,
      'template_config', e.template_config
    ),
    'guest', jsonb_build_object(
      'id', g.id,
      'full_name', g.full_name,
      'passes_granted', g.passes_granted,
      'passes_confirmed', g.passes_confirmed,
      'rsvp_status', g.rsvp_status::text
    )
  )
  from public.guests g
  join public.events e on e.id = g.event_id
  where g.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
    and e.status = 'active'
    and p_token ~ '^[A-Za-z0-9_-]{20,200}$'
  limit 1;
$$;

create function public.submit_rsvp(p_token text, p_passes int, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_guest public.guests%rowtype;
  v_event public.events%rowtype;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{20,200}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_token');
  end if;

  select *
  into v_guest
  from public.guests
  where token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'invalid_token');
  end if;

  select * into v_event from public.events where id = v_guest.event_id;

  if not found or v_event.status <> 'active' then
    return jsonb_build_object('ok', false, 'error', 'event_inactive');
  end if;

  if now() > v_event.rsvp_deadline then
    return jsonb_build_object('ok', false, 'error', 'deadline_passed');
  end if;

  if p_status not in ('confirmed', 'declined') then
    return jsonb_build_object('ok', false, 'error', 'invalid_status');
  end if;

  if p_status = 'confirmed' then
    if p_passes is null or p_passes < 1 or p_passes > v_guest.passes_granted then
      return jsonb_build_object('ok', false, 'error', 'invalid_passes');
    end if;

    update public.guests
    set passes_confirmed = p_passes,
        rsvp_status = 'confirmed',
        rsvp_at = now()
    where id = v_guest.id
    returning * into v_guest;
  else
    update public.guests
    set passes_confirmed = 0,
        rsvp_status = 'declined',
        rsvp_at = now()
    where id = v_guest.id
    returning * into v_guest;
  end if;

  return jsonb_build_object(
    'ok', true,
    'guest', jsonb_build_object(
      'id', v_guest.id,
      'full_name', v_guest.full_name,
      'passes_granted', v_guest.passes_granted,
      'passes_confirmed', v_guest.passes_confirmed,
      'rsvp_status', v_guest.rsvp_status::text
    )
  );
end;
$$;

revoke all on function public.get_invitation_by_token(text) from public;
revoke all on function public.submit_rsvp(text, int, text) from public;

grant execute on function public.get_invitation_by_token(text) to anon, authenticated, service_role;
grant execute on function public.submit_rsvp(text, int, text) to anon, authenticated, service_role;
