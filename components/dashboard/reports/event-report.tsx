import { KpiCard } from "@/components/dashboard/kpi-card";
import type { EventReportData } from "@/lib/checkin/report";
import { AttendanceCard } from "./attendance-card";
import { GuestDetailTable } from "./guest-detail-table";
import { RecentActivity } from "./recent-activity";
import { ReportAttention } from "./report-attention";
import { ReportBreakdown } from "./report-breakdown";
import { ReportExportButtons } from "./report-export-buttons";

export function EventReport({ report }: { report: EventReportData }) {
  const { event, guests, checkins, metrics, byGroup, byTable, noShows, incompleteGuests, groupNames } =
    report;
  const guestNames = new Map(guests.map((guest) => [guest.id, guest.full_name]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-admin-muted">
          Actualizado ahora · {metrics.checkedPasses} de {metrics.granted} pases registrados ·{" "}
          {metrics.checkedGuests} de {metrics.guests} invitados con check-in
        </p>
        <ReportExportButtons eventId={event.id} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Invitados"
          value={metrics.guests}
          hint={`${metrics.confirmedGuests} confirmados`}
        />
        <KpiCard
          label="Pases"
          value={
            <span>
              {metrics.confirmedPasses}
              <span className="text-lg font-normal text-admin-muted"> / {metrics.granted}</span>
            </span>
          }
          hint="Confirmados / otorgados"
        />
        <KpiCard
          label="Check-in"
          value={
            <span>
              {metrics.checkedPasses}
              <span className="text-lg font-normal text-admin-muted"> / {metrics.granted}</span>
            </span>
          }
          hint={`${metrics.checkedGuests} de ${metrics.guests} invitados con registro`}
        />
        <KpiCard
          label="Pendientes"
          value={metrics.pendingPasses}
          hint={`${metrics.partial} con check-in incompleto`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <AttendanceCard metrics={metrics} />
        <ReportBreakdown byGroup={byGroup} byTable={byTable} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ReportAttention noShows={noShows} incompleteGuests={incompleteGuests} />
        <RecentActivity checkins={checkins} guestNames={guestNames} timezone={event.timezone} />
      </div>

      <GuestDetailTable guests={guests} groupNames={groupNames} />
    </div>
  );
}
