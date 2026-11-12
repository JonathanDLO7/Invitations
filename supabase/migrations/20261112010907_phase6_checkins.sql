create type public.checkin_method as enum ('qr', 'manual');

create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid not null references public.guests (id) on delete cascade,
  passes int not null,
  method public.checkin_method not null default 'manual',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint checkins_passes_positive check (passes > 0)
);

create index checkins_event_idx on public.checkins (event_id, created_at desc);
create index checkins_guest_idx on public.checkins (guest_id, created_at desc);

alter table public.checkins enable row level security;

create policy "checkins_staff_all"
on public.checkins
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

create policy "checkins_event_member_select"
on public.checkins
for select
to authenticated
using (public.has_event_access(event_id));

grant select, insert, update, delete on public.checkins to authenticated;
grant all on public.checkins to service_role;

create function public.check_in_guest(
  p_guest_id uuid,
  p_passes int,
  p_method public.checkin_method
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_guest public.guests%rowtype;
  v_checked int;
  v_checkin public.checkins%rowtype;
begin
  if not public.is_staff() then
    raise exception 'No autorizado' using errcode = '42501';
  end if;

  select *
  into v_guest
  from public.guests
  where id = p_guest_id
  for update;

  if not found then
    raise exception 'Invitado no encontrado' using errcode = 'P0002';
  end if;

  if p_method is null then
    raise exception 'Método inválido' using errcode = '22023';
  end if;

  if p_passes is null or p_passes <= 0 then
    raise exception 'Pases inválidos' using errcode = '22023';
  end if;

  select coalesce(sum(passes), 0)
  into v_checked
  from public.checkins
  where guest_id = p_guest_id;

  if v_checked + p_passes > v_guest.passes_granted then
    raise exception 'Pases excedidos' using errcode = '22023';
  end if;

  insert into public.checkins (event_id, guest_id, passes, method, created_by)
  values (v_guest.event_id, p_guest_id, p_passes, p_method, auth.uid())
  returning * into v_checkin;

  update public.guests
  set checked_in_at = coalesce(v_guest.checked_in_at, now()),
      checked_in_passes = v_checked + p_passes
  where id = p_guest_id;

  return jsonb_build_object(
    'ok', true,
    'checkin_id', v_checkin.id,
    'checked_in_passes', v_checked + p_passes,
    'remaining', v_guest.passes_granted - (v_checked + p_passes)
  );
end;
$$;

create function public.undo_checkin(p_checkin_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_checkin public.checkins%rowtype;
  v_total int;
  v_first timestamptz;
begin
  if not public.is_staff() then
    raise exception 'No autorizado' using errcode = '42501';
  end if;

  select *
  into v_checkin
  from public.checkins
  where id = p_checkin_id
  for update;

  if not found then
    raise exception 'Check-in no encontrado' using errcode = 'P0002';
  end if;

  delete from public.checkins where id = p_checkin_id;

  select coalesce(sum(passes), 0), min(created_at)
  into v_total, v_first
  from public.checkins
  where guest_id = v_checkin.guest_id;

  update public.guests
  set checked_in_passes = v_total,
      checked_in_at = v_first
  where id = v_checkin.guest_id;

  return jsonb_build_object(
    'ok', true,
    'checked_in_passes', v_total,
    'checked_in_at', v_first
  );
end;
$$;

revoke all on function public.check_in_guest(uuid, int, public.checkin_method) from public;
revoke all on function public.undo_checkin(uuid) from public;

grant execute on function public.check_in_guest(uuid, int, public.checkin_method) to authenticated, service_role;
grant execute on function public.undo_checkin(uuid) to authenticated, service_role;
