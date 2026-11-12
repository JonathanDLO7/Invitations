"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SearchGuest = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  token_hint: string;
  passes_granted: number;
  passes_confirmed: number;
  checked_in_passes: number;
  rsvp_status: "pending" | "confirmed" | "declined";
};

const statusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  declined: "Declinado",
} as const;

export function LiveGuestSearch({
  eventId,
  mode,
}: {
  eventId: string;
  mode: "checkin" | "guests";
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchGuest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = query.trim();
  const visibleResults = trimmed.length >= 2 ? results : [];

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/events/${eventId}/guests/search?q=${encodeURIComponent(value)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("No se pudo buscar.");
        }

        const data = (await response.json()) as { results?: SearchGuest[] };
        setResults(data.results ?? []);
      } catch (searchError) {
        if (searchError instanceof Error && searchError.name === "AbortError") return;
        setError("No se pudo buscar. Intenta de nuevo.");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [eventId, query]);

  function selectGuest(guest: SearchGuest) {
    if (mode === "checkin") {
      router.push(`/admin/events/${eventId}/checkin?guest=${guest.id}`);
    } else {
      router.push(`/admin/events/${eventId}/guests/${guest.id}`);
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Escribe nombre, teléfono, correo o …ABCD"
          className="h-10 pl-9"
          aria-label="Buscar invitado"
        />
        {loading ? (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-admin-muted" />
        ) : null}
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}

      {visibleResults.length > 0 ? (
        <ul className="divide-y divide-admin-border rounded-xl border border-admin-border bg-white">
          {visibleResults.map((guest) => (
            <li key={guest.id}>
              <button
                type="button"
                onClick={() => selectGuest(guest)}
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition hover:bg-slate-50"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-admin-ink">{guest.full_name}</span>
                  <span className="block truncate text-xs text-admin-muted">
                    {guest.email ?? guest.phone ?? `…${guest.token_hint}`} ·{" "}
                    {guest.passes_confirmed}/{guest.passes_granted} pases ·{" "}
                    {statusLabels[guest.rsvp_status]}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 text-[0.6rem] font-medium uppercase tracking-[0.18em]",
                    guest.checked_in_passes > 0 ? "text-sage-dark" : "text-admin-muted",
                  )}
                >
                  {guest.checked_in_passes > 0 ? `${guest.checked_in_passes} registrados` : "Seleccionar"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {mountedMessage(trimmed, loading, error, visibleResults.length)}
    </div>
  );
}

function mountedMessage(query: string, loading: boolean, error: string | null, count: number) {
  if (error || loading || count > 0 || query.length < 2) return null;
  return <p className="text-xs text-admin-muted">Sin coincidencias para “{query}”.</p>;
}
