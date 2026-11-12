import Link from "next/link";
import { notFound } from "next/navigation";
import { Users } from "lucide-react";
import { requireEventAccess } from "@/lib/auth/guard";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SectionCard } from "@/components/dashboard/section-card";
import { ClientEventTabs } from "@/components/dashboard/events/client-event-tabs";
import { GroupCreateForm } from "@/components/dashboard/guests/group-create-form";
import { GroupRow } from "@/components/dashboard/guests/group-row";

export default async function GroupsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireEventAccess(eventId);

  const [{ data: event }, { data: groups }, { data: guests }] = await Promise.all([
    supabase.from("events").select("id, title").eq("id", eventId).maybeSingle(),
    supabase
      .from("guest_groups")
      .select("id, name, notes")
      .eq("event_id", eventId)
      .order("name", { ascending: true }),
    supabase.from("guests").select("group_id").eq("event_id", eventId),
  ]);

  if (!event) {
    notFound();
  }

  const counts = new Map<string, number>();
  for (const guest of guests ?? []) {
    if (!guest.group_id) continue;
    counts.set(guest.group_id, (counts.get(guest.group_id) ?? 0) + 1);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Invitados"
        title="Grupos"
        description={`${event.title}. Agrupa familias o mesas para organizar mejor la lista.`}
        actions={
          <Link href={`/cliente/${event.id}/guests`} className="text-sm text-admin-muted hover:text-admin-ink">
            Volver a invitados
          </Link>
        }
      />

      <ClientEventTabs eventId={event.id} />

      <SectionCard eyebrow="Organización" title="Nuevo grupo">
        <GroupCreateForm eventId={event.id} basePath={`/cliente/${event.id}/guests`} />
      </SectionCard>

      <div className="space-y-3">
        {(groups ?? []).length === 0 ? (
          <EmptyState
            icon={<Users className="h-4 w-4" />}
            title="Aún no hay grupos"
            description="Crea el primero arriba para organizar familias o mesas."
          />
        ) : (
          (groups ?? []).map((group) => (
            <GroupRow
              key={group.id}
              eventId={event.id}
              basePath={`/cliente/${event.id}/guests`}
              group={group}
              guestCount={counts.get(group.id) ?? 0}
            />
          ))
        )}
      </div>
    </div>
  );
}
