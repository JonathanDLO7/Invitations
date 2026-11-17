import { SectionCard } from "@/components/dashboard/section-card";
import { formatDateTime } from "@/lib/format";
import type { ReportCheckin } from "@/lib/checkin/report";

export function RecentActivity({
  checkins,
  guestNames,
  timezone,
}: {
  checkins: ReportCheckin[];
  guestNames: Map<string, string>;
  timezone: string;
}) {
  return (
    <SectionCard title="Actividad reciente" description="Últimos registros de check-in.">
      {checkins.length === 0 ? (
        <p className="py-8 text-center text-sm text-admin-muted">Aún no hay check-ins.</p>
      ) : (
        <ul className="space-y-3">
          {checkins.slice(0, 8).map((checkin) => (
            <li key={checkin.id} className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sage-dark" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-admin-ink">
                  {guestNames.get(checkin.guest_id) ?? "Invitado"}
                </p>
                <p className="text-xs text-admin-muted">
                  {checkin.passes} {checkin.passes === 1 ? "pase" : "pases"} ·{" "}
                  {checkin.method === "qr" ? "QR" : "Manual"} ·{" "}
                  {formatDateTime(checkin.created_at, timezone)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
