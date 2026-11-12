grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete
on public.profiles, public.clients, public.events, public.templates, public.event_members
to authenticated;

grant all
on public.profiles, public.clients, public.events, public.templates, public.event_members
to service_role;
