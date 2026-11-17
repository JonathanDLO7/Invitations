import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ChartColumn, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatShortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { SummaryStrip } from "@/components/dashboard/summary-strip";
import { EmptyState } from "@/components/dashboard/empty-state";
import { EventStatusBadge } from "@/components/dashboard/status-badge";

type ClientEvent = {
  id: string;
  title: string;
  event_date: string;
  timezone: string;
  status: "draft" | "active" | "closed";
};

export default async function ClientEventsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("events")
    .select("id, title, event_date, timezone, status")
    .order("event_date", { ascending: true });

  const events = (data ?? []) as ClientEvent[];
  const activeCount = events.filter((event) => event.status === "active").length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Mis eventos"
        title="Eventos asignados"
        description="Aquí verás únicamente los eventos a los que tienes acceso."
      />

      <SummaryStrip
        items={[
          { label: "Eventos", value: events.length },
          { label: "Activos", value: activeCount },
        ]}
      />

      {events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-4 w-4" />}
          title="Aún no tienes eventos asignados"
          description="Cuando la agencia vincule tu cuenta a un evento, aparecerá aquí junto con sus invitados y confirmaciones."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {events.map((event) => (
            <article
              key={event.id}
              className="flex flex-col rounded-2xl border border-admin-border/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.035)]"
            >
              <div className="flex items-center justify-between gap-3">
                <EventStatusBadge status={event.status} />
                <span className="text-xs text-admin-muted">
                  {formatShortDate(event.event_date, event.timezone)}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-semibold tracking-tight text-admin-ink">
                {event.title}
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/cliente/${event.id}/guests`}>
                    <Users className="h-3.5 w-3.5" />
                    Invitados
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href={`/cliente/${event.id}/reports`}>
                    <ChartColumn className="h-3.5 w-3.5" />
                    Reportes
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
