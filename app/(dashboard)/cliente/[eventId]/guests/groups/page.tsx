import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEventAccess } from "@/lib/auth/guard";
import { PageHeader } from "@/components/dashboard/page-header";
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

      <div className="rounded-2xl border border-admin-border bg-white/70 p-6">
        <h2 className="mb-4 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Nuevo grupo</h2>
        <GroupCreateForm eventId={event.id} basePath={`/cliente/${event.id}/guests`} />
      </div>

      <div className="space-y-3">
        {(groups ?? []).length === 0 ? (
          <div className="rounded-2xl border border-admin-border bg-white/70 p-8 text-center text-sm text-admin-muted">
            Aún no hay grupos. Crea el primero arriba.
          </div>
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
