import { SectionCard } from "@/components/dashboard/section-card";
import type { ReportMetrics } from "@/lib/checkin/metrics";

function percentage(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(Math.round((value / total) * 100), 100);
}

function LegendRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="flex items-center gap-2 text-admin-muted">
        <span className={`h-2 w-2 rounded-full ${tone}`} />
        {label}
      </span>
      <span className="font-medium text-admin-ink tabular-nums">{value}</span>
    </div>
  );
}

function ProgressBar({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percent = percentage(value, total);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="text-admin-muted">{label}</span>
        <span className="font-medium text-admin-ink tabular-nums">
          {value} / {total}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-admin-bg">
        <div className="h-full rounded-full bg-sage-dark" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function AttendanceCard({ metrics }: { metrics: ReportMetrics }) {
  const checkedPercent = percentage(metrics.checkedPasses, metrics.granted);

  return (
    <SectionCard title="Asistencia" description="Pases registrados sobre pases otorgados.">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div
          className="relative grid h-36 w-36 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-sage-dark) 0 ${checkedPercent}%, var(--color-admin-bg) ${checkedPercent}% 100%)`,
          }}
          role="img"
          aria-label={`${checkedPercent}% de pases con check-in`}
        >
          <div className="grid h-28 w-28 place-items-center rounded-full bg-white text-center">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-admin-ink tabular-nums">
                {checkedPercent}%
              </p>
              <p className="text-xs text-admin-muted">
                {metrics.checkedPasses} / {metrics.granted} pases
              </p>
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <LegendRow label="Confirmados" value={metrics.confirmedGuests} tone="bg-emerald-500" />
          <LegendRow label="Check-in completo" value={metrics.full} tone="bg-sage-dark" />
          <LegendRow label="Parciales" value={metrics.partial} tone="bg-amber-400" />
          <LegendRow label="Sin llegar" value={metrics.noShows} tone="bg-rose-400" />
          <LegendRow
            label="Pendientes / declinados"
            value={metrics.pending + metrics.declined}
            tone="bg-slate-300"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <ProgressBar
          label="Pases confirmados"
          value={metrics.confirmedPasses}
          total={metrics.granted}
        />
        <ProgressBar label="Pases con check-in" value={metrics.checkedPasses} total={metrics.granted} />
      </div>
    </SectionCard>
  );
}
