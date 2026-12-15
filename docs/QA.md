# QA manual (responsive, accesibilidad y flujos)

Ejecutar antes de publicar. Marcar desktop (≥1280), tablet (768) y móvil (390).

## Acceso y usuarios

- [ ] Login con admin; redirección a `/admin`.
- [ ] "¿Olvidaste tu contraseña?" abre `/forgot-password` y muestra confirmación genérica.
- [ ] El enlace de recuperación llega, abre `/reset-password` y permite guardar una contraseña nueva.
- [ ] `/admin/settings/users`: crear usuario (admin/staff/cliente) con contraseña temporal.
- [ ] Cambiar rol; no permite auto-degradarse ni quitar al último admin.
- [ ] Vincular un usuario a un cliente le da acceso a sus eventos en `/cliente`.
- [ ] Eliminar usuario pide confirmación y no permite borrar al último admin.
- [ ] Solo el admin ve el ítem "Usuarios" en la navegación.

## Invitación pública

- [ ] `/i/[token]` abre con evento `active`; borrador o token inválido → 404.
- [ ] Sobre animado: tap, swipe, teclado; se respeta `prefers-reduced-motion`.
- [ ] Sin mover el mouse, la cuenta regresiva y las secciones se ven bien en móvil.
- [ ] RSVP: confirmar/declinar, pases dentro del límite; después del deadline solo lectura.
- [ ] Tras muchos intentos RSVP aparece "Demasiados intentos" (rate limit).
- [ ] Enlace de WhatsApp/OG se ve con la paleta del evento en producción (HTTPS).

## Plantillas

- [ ] Plantilla **Clásica**: hero, monogramas (los 3 estilos), versículo, galería carrusel/cuadrícula.
- [ ] Plantilla **Moderna**: hero dividido, imagen o iniciales, secciones y RSVP.
- [ ] Ocultar secciones recalcula tonos sin dos bloques iguales seguidos.
- [ ] Música: subir MP3 y reproducir al abrir el sobre; URL https; YouTube rechazado.

## Dashboard y reportes

- [ ] Home admin, clientes y eventos con KPIs y tablas sin desbordes en móvil.
- [ ] Workspace del evento con tabs (Resumen, Plantilla, Invitados, Check-in, Reportes, Ajustes).
- [ ] Check-in con cámara y búsqueda manual; check-ins parciales y undo.
- [ ] Exportar XLSX y CSV; abrir en Excel/Sheets (hojas, estilos, acentos).

## Accesibilidad

- [ ] Navegación completa con Tab; foco visible.
- [ ] Inputs con `label` asociado y mensajes de error legibles.
- [ ] Imágenes decorativas con `alt=""`; imágenes de contenido con alt útil.
- [ ] Contraste AA en textos de la paleta (ya cubierto por tests de paleta).
- [ ] Botones/íconos con `aria-label` cuando no tienen texto.
- [ ] Zoom al 200% sin pérdida de contenido en formularios clave.
