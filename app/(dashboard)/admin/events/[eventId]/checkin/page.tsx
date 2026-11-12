import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, QrCode, Search, Users } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { verifyGuestQr } from "@/lib/guests/qr";
import { computeReportMetrics } from "@/lib/checkin/metrics";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LiveGuestSearch } from "@/components/dashboard/checkin/live-guest-search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { QrScanner } from "@/components/dashboard/checkin/qr-scanner";
import { CheckinForm } from "@/components/dashboard/checkin/checkin-form";
import { UndoCheckinButton } from "@/components/dashboard/checkin/undo-checkin-button";

const rsvpLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  declined: "Declinado",
} as const;

export default async function CheckinPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ qr?: string; guest?: string }>;
}) {
  const { eventId } = await params;
  const filters = await searchParams;
  const { supabase } = await requireStaff();

  const { data: event } = await supabase
    .from("events")
    .select("id, title, event_date, timezone")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) {
    notFound();
  }

  const [{ data: groups }, { data: guestStats }] = await Promise.all([
    supabase
      .from("guest_groups")
      .select("id, name")
      .eq("event_id", eventId)
      .order("name", { ascending: true }),
    supabase
      .from("guests")
      .select("passes_granted, passes_confirmed, rsvp_status, checked_in_passes")
      .eq("event_id", eventId),
  ]);

  const groupNames = new Map((groups ?? []).map((group) => [group.id, group.name]));

  const stats = computeReportMetrics(guestStats ?? []);

  let guest = null;
  let qrError: string | null = null;
  let method: "qr" | "manual" = "manual";

  if (filters.qr) {
    method = "qr";
    try {
      const verified = verifyGuestQr(filters.qr);
      if (!verified) {
        qrError = "El QR no es válido o fue alterado.";
      } else {
        const { data } = await supabase
          .from("guests")
          .select(
            "id, full_name, email, phone, group_id, passes_granted, passes_confirmed, rsvp_status, checked_in_at, checked_in_passes, table_name",
          )
          .eq("id", verified.guestId)
          .eq("event_id", eventId)
          .maybeSingle();
        guest = data;
        if (!guest) {
          qrError = "El invitado no pertenece a este evento.";
        }
      }
    } catch {
      qrError = "No se pudo validar el QR. Revisa QR_SIGNING_SECRET.";
    }
  } else if (filters.guest) {
    const { data } = await supabase
      .from("guests")
      .select(
        "id, full_name, email, phone, group_id, passes_granted, passes_confirmed, rsvp_status, checked_in_at, checked_in_passes, table_name",
      )
      .eq("id", filters.guest)
      .eq("event_id", eventId)
      .maybeSingle();
    guest = data;
    if (!guest) {
      qrError = "El invitado no existe en este evento.";
    }
  }

  let checkins: {
    id: string;
    passes: number;
    method: "qr" | "manual";
    created_at: string;
  }[] = [];

  if (guest) {
    const { data } = await supabase
      .from("checkins")
      .select("id, passes, method, created_at")
      .eq("guest_id", guest.id)
      .order("created_at", { ascending: false });
    checkins = data ?? [];
  }

  const { data: recent } = await supabase
    .from("checkins")
    .select("id, guest_id, passes, method, created_at")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false })
    .limit(10);

  const recentGuestIds = [...new Set((recent ?? []).map((row) => row.guest_id))];
  const recentProfiles = recentGuestIds.length
    ? (
        await supabase
          .from("guests")
          .select("id, full_name")
          .in("id", recentGuestIds)
      ).data
    : [];
  const recentNames = new Map(
    (recentProfiles ?? []).map((profile) => [profile.id, profile.full_name]),
  );

  const checked = guest ? checkins.reduce((sum, row) => sum + row.passes, 0) : 0;
  const remaining = guest ? Math.max(guest.passes_granted - checked, 0) : 0;
  const unconfirmedRemaining = guest
    ? Math.max(guest.passes_confirmed - checked, 0)
    : 0;
  const defaultPasses = Math.max(Math.min(unconfirmedRemaining || 1, remaining), 1);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Check-in"
        title={event.title}
        description={`${formatShortDate(event.event_date, event.timezone)} · ${stats.checkedGuests} invitados con check-in`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}`}>Volver al evento</Link>
            </Button>
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}/reports`}>Reportes</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-3 rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            <QrCode className="h-3.5 w-3.5" />
            Escanear QR
          </p>
          <QrScanner eventId={event.id} />
        </div>

        <div className="space-y-3 rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            <Search className="h-3.5 w-3.5" />
            Búsqueda de invitados
          </p>
          <LiveGuestSearch eventId={event.id} mode="checkin" />
        </div>
      </div>

      {qrError ? (
        <Alert variant="destructive">
          <AlertDescription>{qrError}</AlertDescription>
        </Alert>
      ) : null}

      {guest ? (
        <div className="space-y-4 rounded-xl border border-admin-border bg-white/80 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
                Invitado
              </p>
              <h2 className="mt-1 font-sans font-semibold tracking-tight text-3xl font-light text-admin-ink">{guest.full_name}</h2>
              <p className="mt-1 text-sm text-admin-muted">
                {[
                  guest.group_id ? groupNames.get(guest.group_id) : null,
                  guest.table_name,
                  guest.email,
                  guest.phone,
                ]
                  .filter(Boolean)
                  .join(" · ") || "Sin datos adicionales"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  guest.rsvp_status === "confirmed"
                    ? "default"
                    : guest.rsvp_status === "declined"
                      ? "destructive"
                      : "secondary"
                }
              >
                {rsvpLabels[guest.rsvp_status]}
              </Badge>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/admin/events/${event.id}/guests/${guest.id}`}>Ver invitado</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-admin-bg p-3">
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Otorgados</p>
              <p className="mt-1 font-sans font-semibold tracking-tight text-2xl text-admin-ink">{guest.passes_granted}</p>
            </div>
            <div className="rounded-xl bg-admin-bg p-3">
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Confirmados</p>
              <p className="mt-1 font-sans font-semibold tracking-tight text-2xl text-admin-ink">{guest.passes_confirmed}</p>
            </div>
            <div className="rounded-xl bg-admin-bg p-3">
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Registrados</p>
              <p className="mt-1 font-sans font-semibold tracking-tight text-2xl text-admin-ink">{checked}</p>
            </div>
            <div className="rounded-xl bg-admin-bg p-3">
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Restantes</p>
              <p className="mt-1 font-sans font-semibold tracking-tight text-2xl text-admin-ink">{remaining}</p>
            </div>
          </div>

          {guest.rsvp_status !== "confirmed" ? (
            <p className="rounded-xl border border-admin-border bg-admin-bg p-3 text-xs leading-relaxed text-admin-muted">
              Este invitado no ha confirmado asistencia. Puedes registrar hasta sus pases
              otorgados; se recomienda verificar con la persona.
            </p>
          ) : null}

          {remaining > 0 ? (
            <CheckinForm
              eventId={event.id}
              guestId={guest.id}
              method={method}
              maxPasses={remaining}
              defaultPasses={defaultPasses}
            />
          ) : (
            <p className="rounded-xl border border-admin-border bg-admin-bg p-3 text-sm text-admin-muted">
              Check-in completo para este invitado.
            </p>
          )}

          {checkins.length > 0 ? (
            <div>
              <p className="mb-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
                Registros de check-in
              </p>
              <ul className="divide-y divide-admin-border rounded-xl border border-admin-border bg-admin-bg px-3">
                {checkins.map((checkin) => (
                  <li key={checkin.id} className="flex items-center justify-between gap-3 py-2">
                    <div>
                      <p className="text-sm text-admin-ink">
                        {checkin.passes} {checkin.passes === 1 ? "pase" : "pases"} ·{" "}
                        {checkin.method === "qr" ? "QR" : "Manual"}
                      </p>
                      <p className="text-xs text-admin-muted">
                        {formatShortDate(checkin.created_at, event.timezone)}
                      </p>
                    </div>
                    <UndoCheckinButton eventId={event.id} checkinId={checkin.id} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-admin-border bg-white/70 p-4">
          <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Con check-in</p>
          <p className="mt-1 font-sans font-semibold tracking-tight text-3xl text-admin-ink">{stats.checkedGuests}</p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-4">
          <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Pases registrados</p>
          <p className="mt-1 font-sans font-semibold tracking-tight text-3xl text-admin-ink">
            {stats.checkedPasses}
            <span className="text-base text-admin-muted"> / {stats.granted}</span>
          </p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-4">
          <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Completos / parciales</p>
          <p className="mt-1 font-sans font-semibold tracking-tight text-3xl text-admin-ink">
            {stats.full} <span className="text-base text-admin-muted">/ {stats.partial}</span>
          </p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-4">
          <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">Sin ningún check-in</p>
          <p className="mt-1 font-sans font-semibold tracking-tight text-3xl text-admin-ink">{stats.noShows}</p>
        </div>
      </div>

      <div className="rounded-xl border border-admin-border bg-white/70 p-5">
        <p className="mb-3 flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
          <Users className="h-3.5 w-3.5" />
          Check-ins recientes
        </p>
        {(recent ?? []).length === 0 ? (
          <p className="text-sm text-admin-muted">Aún no hay check-ins en este evento.</p>
        ) : (
          <ul className="divide-y divide-admin-border">
            {(recent ?? []).map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <p className="text-sm text-admin-ink">
                    {recentNames.get(row.guest_id) ?? "Invitado"}
                  </p>
                  <p className="text-xs text-admin-muted">
                    {row.passes} {row.passes === 1 ? "pase" : "pases"} ·{" "}
                    {row.method === "qr" ? "QR" : "Manual"} ·{" "}
                    {formatShortDate(row.created_at, event.timezone)}
                  </p>
                </div>
                <CalendarDays className="h-4 w-4 text-admin-accent" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
