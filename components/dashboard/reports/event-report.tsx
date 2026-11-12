import { createClient } from "@/lib/supabase/server";
import { getEventReport } from "@/lib/checkin/report";
import { formatShortDate } from "@/lib/format";
import { ReportExportButtons } from "./report-export-buttons";

const statusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  declined: "Declinado",
} as const;

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-admin-border bg-white/70 p-5">
      <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">{label}</p>
      <p className="mt-2 font-sans font-semibold tracking-tight text-3xl font-light text-admin-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-admin-muted">{hint}</p> : null}
    </div>
  );
}

export async function EventReport({ eventId }: { eventId: string }) {
  const supabase = await createClient();
  const report = await getEventReport(supabase, eventId);

  if (!report) {
    return null;
  }

  const { event, guests, checkins, metrics, byGroup, byTable, noShows, incompleteGuests } =
    report;
  const guestNames = new Map(guests.map((guest) => [guest.id, guest.full_name]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Reporte del evento
          </p>
          <h2 className="mt-1 font-sans font-semibold tracking-tight text-3xl font-light text-admin-ink">{event.title}</h2>
        </div>
        <ReportExportButtons eventId={event.id} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Invitados" value={metrics.guests} hint="Personas o familias" />
        <StatCard
          label="Pases"
          value={`${metrics.confirmedPasses} / ${metrics.granted}`}
          hint="confirmados / otorgados"
        />
        <StatCard
          label="Check-in"
          value={`${metrics.checkedGuests} / ${metrics.guests}`}
          hint={`${metrics.checkedPasses} pases registrados`}
        />
        <StatCard
          label="Pases pendientes"
          value={metrics.pendingPasses}
          hint={`${metrics.partial} con check-in incompleto`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Check-in
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <p className="font-sans font-semibold tracking-tight text-2xl text-admin-ink">{metrics.full}</p>
              <p className="text-xs text-admin-muted">completos</p>
            </div>
            <div>
              <p className="font-sans font-semibold tracking-tight text-2xl text-admin-ink">{metrics.partial}</p>
              <p className="text-xs text-admin-muted">parciales</p>
            </div>
            <div>
              <p className="font-sans font-semibold tracking-tight text-2xl text-admin-ink">{metrics.noShows}</p>
              <p className="text-xs text-admin-muted">sin llegar</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Resumen de pases
          </p>
          <div className="mt-3 space-y-2 text-sm text-admin-muted">
            <p>
              Otorgados: <span className="text-admin-ink">{metrics.granted}</span>
            </p>
            <p>
              Confirmados: <span className="text-admin-ink">{metrics.confirmedPasses}</span>
            </p>
            <p>
              Registrados en check-in: <span className="text-admin-ink">{metrics.checkedPasses}</span>
            </p>
            <p>
              Pases confirmados pendientes:{" "}
              <span className="text-admin-ink">{metrics.pendingPasses}</span>
            </p>
            <p>
              Invitados sin ningún check-in: <span className="text-admin-ink">{metrics.noShows}</span>
            </p>
            <p>
              Pendientes / declinados:{" "}
              <span className="text-admin-ink">
                {metrics.pending} / {metrics.declined}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-admin-border bg-white/70">
          <div className="border-b border-admin-border px-5 py-3">
            <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
              Por grupo
            </p>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-sage-dark">
              <tr>
                <th className="px-4 py-2">Grupo</th>
                <th className="px-4 py-2">Invitados</th>
                <th className="px-4 py-2">Confirmados</th>
                <th className="px-4 py-2">Check-in</th>
              </tr>
            </thead>
            <tbody>
              {byGroup.map((group) => (
                <tr key={group.key} className="border-t border-admin-border">
                  <td className="px-4 py-2 text-admin-ink">{group.name}</td>
                  <td className="px-4 py-2 text-admin-muted">{group.guests}</td>
                  <td className="px-4 py-2 text-admin-muted">{group.confirmedPasses}</td>
                  <td className="px-4 py-2 text-admin-muted">
                    {group.checkedGuests} · {group.checkedPasses} pases
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-xl border border-admin-border bg-white/70">
          <div className="border-b border-admin-border px-5 py-3">
            <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
              Por mesa
            </p>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-sage-dark">
              <tr>
                <th className="px-4 py-2">Mesa</th>
                <th className="px-4 py-2">Invitados</th>
                <th className="px-4 py-2">Check-in</th>
              </tr>
            </thead>
            <tbody>
              {byTable.map((table) => (
                <tr key={table.name} className="border-t border-admin-border">
                  <td className="px-4 py-2 text-admin-ink">{table.name}</td>
                  <td className="px-4 py-2 text-admin-muted">{table.guests}</td>
                  <td className="px-4 py-2 text-admin-muted">
                    {table.checkedGuests} · {table.checkedPasses} pases
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Sin ningún check-in
          </p>
          {noShows.length === 0 ? (
            <p className="mt-3 text-sm text-admin-muted">Todos los confirmados ya llegaron.</p>
          ) : (
            <ul className="mt-3 space-y-1 text-sm text-admin-muted">
              {noShows.map((guest) => (
                <li key={guest.id}>{guest.full_name}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Check-in incompleto
          </p>
          {incompleteGuests.length === 0 ? (
            <p className="mt-3 text-sm text-admin-muted">No hay check-ins parciales confirmados.</p>
          ) : (
            <ul className="mt-3 space-y-1 text-sm text-admin-muted">
              {incompleteGuests.map((guest) => (
                <li key={guest.id} className="flex justify-between gap-3">
                  <span>{guest.full_name}</span>
                  <span className="text-admin-ink">
                    {guest.passes_confirmed - guest.checked_in_passes} pases pendientes
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-admin-border bg-white/70 p-5">
        <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
          Check-ins recientes
        </p>
        {checkins.length === 0 ? (
          <p className="mt-3 text-sm text-admin-muted">Aún no hay check-ins.</p>
        ) : (
          <ul className="mt-3 divide-y divide-admin-border">
            {checkins.slice(0, 8).map((checkin) => (
              <li key={checkin.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <span className="text-admin-ink">{guestNames.get(checkin.guest_id) ?? "Invitado"}</span>
                <span className="text-xs text-admin-muted">
                  {checkin.passes} pases · {checkin.method === "qr" ? "QR" : "Manual"} ·{" "}
                  {formatShortDate(checkin.created_at, event.timezone)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl border border-admin-border bg-white/70 p-5">
        <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
          Lista de invitados
        </p>
        <div className="mt-3 max-h-80 overflow-auto rounded-xl border border-admin-border">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-sage-dark">
              <tr>
                <th className="px-4 py-2">Invitado</th>
                <th className="px-4 py-2">Estado</th>
                <th className="px-4 py-2">Pases</th>
                <th className="px-4 py-2">Check-in</th>
              </tr>
            </thead>
            <tbody>
              {guests.map((guest) => (
                <tr key={guest.id} className="border-t border-admin-border">
                  <td className="px-4 py-2 text-admin-ink">{guest.full_name}</td>
                  <td className="px-4 py-2 text-admin-muted">{statusLabels[guest.rsvp_status]}</td>
                  <td className="px-4 py-2 text-admin-muted">
                    {guest.passes_confirmed} / {guest.passes_granted}
                  </td>
                  <td className="px-4 py-2 text-admin-muted">
                    {guest.checked_in_passes > 0 ? `${guest.checked_in_passes} pases` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
