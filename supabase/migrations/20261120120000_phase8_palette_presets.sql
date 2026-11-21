-- Fase 8: presets de paleta compartidos y edición de paleta por el cliente

create table public.palette_presets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  palette jsonb not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint palette_presets_name_length check (char_length(btrim(name)) between 1 and 60)
);

create unique index palette_presets_name_key
  on public.palette_presets (lower(btrim(name)));

create trigger palette_presets_set_updated_at
before update on public.palette_presets
for each row execute function public.set_updated_at();

alter table public.palette_presets enable row level security;

create policy "palette_presets_select_authenticated"
on public.palette_presets
for select
to authenticated
using (true);

create policy "palette_presets_staff_all"
on public.palette_presets
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

grant select, insert, update, delete on public.palette_presets to authenticated;
grant all on public.palette_presets to service_role;

create or replace function public.update_event_palette(
  p_event_id uuid,
  p_palette jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'No autorizado';
  end if;

  if not public.has_event_access(p_event_id) then
    raise exception 'No autorizado';
  end if;

  if not exists (select 1 from public.events where id = p_event_id) then
    raise exception 'Evento no encontrado';
  end if;

  if p_palette is null or jsonb_typeof(p_palette) <> 'object' then
    raise exception 'Paleta inválida';
  end if;

  if not (
    p_palette ?& array[
      'background',
      'cream',
      'soft',
      'accent',
      'accentDark',
      'gold',
      'ink',
      'muted'
    ]
  ) then
    raise exception 'Paleta inválida';
  end if;

  if (select count(*) from jsonb_object_keys(p_palette)) <> 8 then
    raise exception 'Paleta inválida';
  end if;

  if exists (
    select 1
    from jsonb_each_text(p_palette)
    where value !~ '^#[0-9a-fA-F]{6}$'
  ) then
    raise exception 'Color inválido';
  end if;

  update public.events
  set template_config = coalesce(template_config, '{}'::jsonb)
    || jsonb_build_object('palette', p_palette)
  where id = p_event_id;
end;
$$;

revoke all on function public.update_event_palette(uuid, jsonb) from public;
grant execute on function public.update_event_palette(uuid, jsonb) to authenticated;
