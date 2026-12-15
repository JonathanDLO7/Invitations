-- Fase 9: nueva plantilla de invitación "Editorial" (aditiva; conserva Clásica y Moderna)

insert into public.templates (key, name, description, is_active)
values (
  'editorial',
  'Editorial',
  'Nueva versión mejorada: composición de revista, hero fotográfico con marco, tipografía editorial y secciones de alto contraste. Para cualquier evento.',
  true
)
on conflict (key) do update
set
  name = excluded.name,
  description = excluded.description,
  is_active = true;
