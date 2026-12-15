"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionCard } from "@/components/dashboard/section-card";
import type { ReportGroup, ReportTable } from "@/lib/checkin/report";

function EmptyRow({ label }: { label: string }) {
  return (
    <tr>
      <td colSpan={4} className="px-4 py-8 text-center text-sm text-admin-muted">
        {label}
      </td>
    </tr>
  );
}

export function ReportBreakdown({ byGroup, byTable }: { byGroup: ReportGroup[]; byTable: ReportTable[] }) {
  return (
    <SectionCard title="Distribución" description="Avance por grupo y por mesa.">
      <Tabs defaultValue="groups">
        <TabsList className="bg-admin-bg">
          <TabsTrigger value="groups">Por grupo</TabsTrigger>
          <TabsTrigger value="tables">Por mesa</TabsTrigger>
        </TabsList>

        <TabsContent value="groups" className="mt-4">
          <div className="overflow-x-auto rounded-xl border border-admin-border/70">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead className="bg-admin-bg/70 text-admin-muted">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Grupo</th>
                  <th className="px-3 py-2.5 font-medium">Invitados</th>
                  <th className="px-3 py-2.5 font-medium">Confirmados</th>
                  <th className="px-3 py-2.5 font-medium">Check-in</th>
                </tr>
              </thead>
              <tbody>
                {byGroup.length === 0 ? (
                  <EmptyRow label="Sin grupos registrados." />
                ) : (
                  byGroup.map((group) => (
                    <tr key={group.key} className="border-t border-admin-border/60">
                      <td className="px-3 py-2.5 font-medium text-admin-ink">{group.name}</td>
                      <td className="px-3 py-2.5 text-admin-muted">{group.guests}</td>
                      <td className="px-3 py-2.5 text-admin-muted">{group.confirmedPasses}</td>
                      <td className="px-3 py-2.5 text-admin-muted">
                        {group.checkedGuests} · {group.checkedPasses} pases
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="tables" className="mt-4">
          <div className="overflow-x-auto rounded-xl border border-admin-border/70">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead className="bg-admin-bg/70 text-admin-muted">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Mesa</th>
                  <th className="px-3 py-2.5 font-medium">Invitados</th>
                  <th className="px-3 py-2.5 font-medium">Check-in</th>
                  <th className="px-3 py-2.5 font-medium">Pases</th>
                </tr>
              </thead>
              <tbody>
                {byTable.length === 0 ? (
                  <EmptyRow label="Sin mesas registradas." />
                ) : (
                  byTable.map((table) => (
                    <tr key={table.name} className="border-t border-admin-border/60">
                      <td className="px-3 py-2.5 font-medium text-admin-ink">{table.name}</td>
                      <td className="px-3 py-2.5 text-admin-muted">{table.guests}</td>
                      <td className="px-3 py-2.5 text-admin-muted">{table.checkedGuests}</td>
                      <td className="px-3 py-2.5 text-admin-muted">{table.checkedPasses}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </SectionCard>
  );
}
