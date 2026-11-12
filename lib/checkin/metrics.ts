export type MetricGuest = {
  rsvp_status: "pending" | "confirmed" | "declined";
  passes_granted: number;
  passes_confirmed: number;
  checked_in_passes: number;
};

export type ReportMetrics = {
  guests: number;
  granted: number;
  confirmedPasses: number;
  checkedPasses: number;
  checkedGuests: number;
  confirmedGuests: number;
  pending: number;
  declined: number;
  full: number;
  partial: number;
  noShows: number;
  pendingPasses: number;
};

export function computeReportMetrics(guests: MetricGuest[]): ReportMetrics {
  return guests.reduce<ReportMetrics>(
    (acc, guest) => {
      acc.guests += 1;
      acc.granted += guest.passes_granted;
      acc.confirmedPasses += guest.passes_confirmed;
      acc.checkedPasses += guest.checked_in_passes;

      if (guest.rsvp_status === "pending") acc.pending += 1;
      if (guest.rsvp_status === "declined") acc.declined += 1;
      if (guest.checked_in_passes > 0) acc.checkedGuests += 1;

      if (guest.rsvp_status === "confirmed") {
        acc.confirmedGuests += 1;
        acc.pendingPasses += Math.max(guest.passes_confirmed - guest.checked_in_passes, 0);

        if (guest.passes_confirmed > 0 && guest.checked_in_passes >= guest.passes_confirmed) {
          acc.full += 1;
        } else if (guest.checked_in_passes > 0 && guest.checked_in_passes < guest.passes_confirmed) {
          acc.partial += 1;
        } else if (guest.checked_in_passes === 0) {
          acc.noShows += 1;
        }
      }

      return acc;
    },
    {
      guests: 0,
      granted: 0,
      confirmedPasses: 0,
      checkedPasses: 0,
      checkedGuests: 0,
      confirmedGuests: 0,
      pending: 0,
      declined: 0,
      full: 0,
      partial: 0,
      noShows: 0,
      pendingPasses: 0,
    },
  );
}
