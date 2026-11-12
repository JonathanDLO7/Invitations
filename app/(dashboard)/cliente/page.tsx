import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ChartColumn, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatShortDate } from "@/lib/format";

type ClientEvent = {
  id: string;
  title: string;
  event_date: string;
  timezone: string;
  status: "draft" | "active" | "closed";
};

const statusLabels: Record<ClientEvent["status"], string> = {
  draft: "Borrador",
  active: "Activo",
  closed: "Cerrado",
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

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[0.65rem] font-medium uppercase tracking-[0.35em] text-sage-dark">
          Mis eventos
        </p>
        <h1 className="mt-3 font-sans font-semibold tracking-tight text-4xl font-light text-admin-ink">Eventos asignados</h1>
        <p className="mt-2 text-sm text-admin-muted">
          Aquí verás únicamente los eventos a los que tienes acceso.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-admin-border bg-white/70 p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-admin-accent">
            <CalendarDays className="h-5 w-5" />
          </span>
          <h2 className="mt-5 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">
            Aún no tienes eventos asignados
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-admin-muted">
            Cuando la agencia vincule tu cuenta a un evento, aparecerá aquí junto con sus
            invitados y confirmaciones.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <article
              key={event.id}
              className="rounded-2xl border border-admin-border bg-white/70 p-6"
            >
              <span className="inline-flex rounded-full bg-slate-50 px-3 py-1 text-[0.6rem] font-medium uppercase tracking-[0.22em] text-sage-dark">
                {statusLabels[event.status]}
              </span>
              <h2 className="mt-4 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">{event.title}</h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-admin-muted">
                <CalendarDays className="h-4 w-4 text-admin-accent" />
                {formatShortDate(event.event_date, event.timezone)}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={`/cliente/${event.id}/guests`}
                  className="inline-flex items-center gap-2 rounded-full border border-admin-border px-4 py-2 text-[0.6rem] font-medium uppercase tracking-[0.22em] text-admin-ink transition hover:bg-sage-dark hover:text-white"
                >
                  <Users className="h-3.5 w-3.5" />
                  Gestionar invitados
                </Link>
                <Link
                  href={`/cliente/${event.id}/reports`}
                  className="inline-flex items-center gap-2 rounded-full border border-admin-border px-4 py-2 text-[0.6rem] font-medium uppercase tracking-[0.22em] text-admin-ink transition hover:bg-sage-dark hover:text-white"
                >
                  <ChartColumn className="h-3.5 w-3.5" />
                  Reportes
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
