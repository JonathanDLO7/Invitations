import { describe, expect, it } from "vitest";
import { computeReportMetrics, type MetricGuest } from "@/lib/checkin/metrics";

function guest(partial: Partial<MetricGuest>): MetricGuest {
  return {
    rsvp_status: "confirmed",
    passes_granted: 4,
    passes_confirmed: 4,
    checked_in_passes: 0,
    ...partial,
  };
}

describe("computeReportMetrics", () => {
  it("cuenta un invitado parcial con pases pendientes", () => {
    const metrics = computeReportMetrics([
      guest({ passes_granted: 6, passes_confirmed: 6, checked_in_passes: 1 }),
    ]);
    expect(metrics.noShows).toBe(0);
    expect(metrics.partial).toBe(1);
    expect(metrics.pendingPasses).toBe(5);
  });

  it("cuenta completo cuando llegaron los pases confirmados", () => {
    const metrics = computeReportMetrics([
      guest({ passes_confirmed: 2, checked_in_passes: 2 }),
    ]);
    expect(metrics.full).toBe(1);
    expect(metrics.pendingPasses).toBe(0);
  });

  it("cuenta no-show cuando no hay ningún check-in", () => {
    const metrics = computeReportMetrics([
      guest({ passes_confirmed: 3, checked_in_passes: 0 }),
    ]);
    expect(metrics.noShows).toBe(1);
    expect(metrics.pendingPasses).toBe(3);
  });

  it("ignora invitados pendientes para no-shows", () => {
    const metrics = computeReportMetrics([
      guest({ rsvp_status: "pending", passes_confirmed: 0, checked_in_passes: 0 }),
    ]);
    expect(metrics.noShows).toBe(0);
    expect(metrics.pending).toBe(1);
  });
});
