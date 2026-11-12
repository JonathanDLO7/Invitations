-- Fase 1: RLS y funciones de autorización

create function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_user_role() = 'admin'::public.user_role;
$$;

create function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_user_role() in ('admin'::public.user_role, 'staff'::public.user_role);
$$;

create function public.has_event_access(target_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_staff() or exists (
    select 1
    from public.event_members em
    where em.event_id = target_event_id
      and em.user_id = auth.uid()
  );
$$;

create function public.has_client_access(target_client_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_staff() or exists (
    select 1
    from public.event_members em
    join public.events e on e.id = em.event_id
    where e.client_id = target_client_id
      and em.user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.events enable row level security;
alter table public.templates enable row level security;
alter table public.event_members enable row level security;

create policy "profiles_select_own_or_staff"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_staff());

create policy "profiles_admin_all"
on public.profiles
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "clients_staff_all"
on public.clients
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

create policy "clients_client_select"
on public.clients
for select
to authenticated
using (public.has_client_access(id));

create policy "events_staff_all"
on public.events
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

create policy "events_client_select"
on public.events
for select
to authenticated
using (public.has_event_access(id));

create policy "templates_authenticated_select"
on public.templates
for select
to authenticated
using (is_active or public.is_staff());

create policy "templates_staff_all"
on public.templates
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

create policy "event_members_staff_all"
on public.event_members
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

create policy "event_members_select_own"
on public.event_members
for select
to authenticated
using (user_id = auth.uid());
