import { SectionCard } from "@/components/dashboard/section-card";
import { RsvpStatusBadge } from "@/components/dashboard/status-badge";
import type { ReportGuest } from "@/lib/checkin/report";

export function GuestDetailTable({
  guests,
  groupNames,
}: {
  guests: ReportGuest[];
  groupNames: Map<string, string>;
}) {
  return (
    <SectionCard
      title="Detalle de invitados"
      description={`${guests.length} ${guests.length === 1 ? "registro" : "registros"} en este evento.`}
    >
      <details className="group">
        <summary className="cursor-pointer list-none text-xs font-medium text-sage-dark">
          Ver tabla completa
        </summary>
        <div className="mt-3 max-h-96 overflow-auto rounded-xl border border-admin-border/70">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="sticky top-0 bg-admin-bg/95 text-admin-muted backdrop-blur">
              <tr>
                <th className="px-4 py-2.5 font-medium">Invitado</th>
                <th className="px-4 py-2.5 font-medium">Grupo / mesa</th>
                <th className="px-4 py-2.5 font-medium">Pases</th>
                <th className="px-4 py-2.5 font-medium">Estado</th>
                <th className="px-4 py-2.5 font-medium">Check-in</th>
              </tr>
            </thead>
            <tbody>
              {guests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-admin-muted">
                    Aún no hay invitados.
                  </td>
                </tr>
              ) : (
                guests.map((guest) => (
                  <tr key={guest.id} className="border-t border-admin-border/60">
                    <td className="px-4 py-2.5 font-medium text-admin-ink">{guest.full_name}</td>
                    <td className="px-4 py-2.5 text-admin-muted">
                      {guest.group_id ? groupNames.get(guest.group_id) ?? "Grupo" : "Sin grupo"}
                      {guest.table_name ? ` · ${guest.table_name}` : ""}
                    </td>
                    <td className="px-4 py-2.5 text-admin-muted tabular-nums">
                      {guest.passes_confirmed} / {guest.passes_granted}
                    </td>
                    <td className="px-4 py-2.5">
                      <RsvpStatusBadge status={guest.rsvp_status} />
                    </td>
                    <td className="px-4 py-2.5 text-admin-muted tabular-nums">
                      {guest.checked_in_passes > 0 ? `${guest.checked_in_passes} pases` : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </details>
    </SectionCard>
  );
}
