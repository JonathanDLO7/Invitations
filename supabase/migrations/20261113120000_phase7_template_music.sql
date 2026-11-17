-- Fase 7: tipo de evento en la invitación pública y audio en Storage

create or replace function public.get_invitation_by_token(p_token text)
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
      'event_type', e.event_type::text,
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

update storage.buckets
set file_size_limit = 15728640,
    allowed_mime_types = array[
      'image/jpeg',
      'image/png',
      'image/webp',
      'audio/mpeg',
      'audio/mp4',
      'audio/ogg',
      'audio/wav'
    ]
where id = 'event-assets';
