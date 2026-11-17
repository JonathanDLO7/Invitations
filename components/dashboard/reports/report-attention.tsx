"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionCard } from "@/components/dashboard/section-card";
import type { ReportGuest } from "@/lib/checkin/report";

function GuestList({ guests, empty }: { guests: ReportGuest[]; empty: string }) {
  if (guests.length === 0) {
    return <p className="py-8 text-center text-sm text-admin-muted">{empty}</p>;
  }

  return (
    <ul className="max-h-64 divide-y divide-admin-border/60 overflow-y-auto">
      {guests.map((guest) => (
        <li key={guest.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
          <span className="min-w-0 truncate text-admin-ink">{guest.full_name}</span>
          <span className="shrink-0 text-xs text-admin-muted">
            {guest.passes_confirmed - guest.checked_in_passes} pases pendientes
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ReportAttention({
  noShows,
  incompleteGuests,
}: {
  noShows: ReportGuest[];
  incompleteGuests: ReportGuest[];
}) {
  return (
    <SectionCard title="Requieren atención" description="Invitados confirmados sin check-in completo.">
      <Tabs defaultValue="pending">
        <TabsList className="h-9 bg-admin-bg">
          <TabsTrigger value="pending">Sin check-in ({noShows.length})</TabsTrigger>
          <TabsTrigger value="partial">Parciales ({incompleteGuests.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-3">
          <GuestList guests={noShows} empty="Todos los confirmados ya llegaron." />
        </TabsContent>
        <TabsContent value="partial" className="mt-3">
          <GuestList guests={incompleteGuests} empty="No hay check-ins parciales." />
        </TabsContent>
      </Tabs>
    </SectionCard>
  );
}
