import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEventAccess } from "@/lib/auth/guard";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClientEventTabs } from "@/components/dashboard/events/client-event-tabs";
import { GuestForm } from "@/components/dashboard/guests/guest-form";
import { createGuestAction } from "@/lib/guests/guest-actions";

export default async function NewGuestPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireEventAccess(eventId);

  const [{ data: event }, { data: groups }] = await Promise.all([
    supabase.from("events").select("id, title").eq("id", eventId).maybeSingle(),
    supabase
      .from("guest_groups")
      .select("id, name")
      .eq("event_id", eventId)
      .order("name", { ascending: true }),
  ]);

  if (!event) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Invitados"
        title="Nuevo invitado"
        description={`${event.title}. Al guardar se genera un link único que solo se muestra una vez.`}
        actions={
          <Link href={`/cliente/${event.id}/guests`} className="text-sm text-admin-muted hover:text-admin-ink">
            Volver a invitados
          </Link>
        }
      />

      <ClientEventTabs eventId={event.id} />

      <div className="rounded-xl border border-admin-border bg-white p-6 sm:p-8">
        <GuestForm
          action={createGuestAction}
          eventId={event.id}
          basePath={`/cliente/${event.id}/guests`}
          groups={groups ?? []}
          submitLabel="Crear invitado"
          cancelHref={`/cliente/${event.id}/guests`}
        />
      </div>
    </div>
  );
}
