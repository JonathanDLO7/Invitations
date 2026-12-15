"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Check, Heart, Minus, Plus } from "lucide-react";
import { formatShortDate } from "@/lib/format";
import type { InvitationGuest, RsvpStatus } from "@/lib/templates/types";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../SectionHeading";
import { ModernHeading } from "@/lib/templates/event-generic/sections/ModernHeading";

type StoredRsvp = {
  status: Exclude<RsvpStatus, "pending">;
  passes: number;
  savedAt: string;
};

type RsvpProps = {
  token: string;
  guest: InvitationGuest;
  deadline: string;
  timezone: string;
  note?: string;
  contact?: {
    name?: string;
    phone?: string;
  };
  demo?: boolean;
  preview?: boolean;
  tone?: SectionTone;
  variant?: "classic" | "modern";
};

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

const storageListeners = new Set<() => void>();

function subscribeStorage(callback: () => void) {
  storageListeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    storageListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function emitStorageChange() {
  storageListeners.forEach((listener) => listener());
}

function readStorage(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function getServerStored() {
  return null;
}

function useStoredRsvp(key: string) {
  const subscribe = useCallback((callback: () => void) => subscribeStorage(callback), []);
  const getSnapshot = useCallback(() => readStorage(key), [key]);
  return useSyncExternalStore(subscribe, getSnapshot, getServerStored);
}

const clockSubscribe = (callback: () => void) => {
  const interval = window.setInterval(callback, 30_000);
  return () => window.clearInterval(interval);
};

const getClockSnapshot = () => Math.floor(Date.now() / 1000);

const getServerClockSnapshot = () => null;

function useClock() {
  return useSyncExternalStore(clockSubscribe, getClockSnapshot, getServerClockSnapshot);
}

function parseStored(raw: string | null): StoredRsvp | null {
  if (!raw) return null;

  try {
    const value = JSON.parse(raw) as Partial<StoredRsvp>;
    if (
      (value.status === "confirmed" || value.status === "declined") &&
      typeof value.passes === "number"
    ) {
      return {
        status: value.status,
        passes: value.passes,
        savedAt: typeof value.savedAt === "string" ? value.savedAt : "",
      };
    }
  } catch {
    return null;
  }

  return null;
}

function guestFallback(guest: InvitationGuest): StoredRsvp | null {
  if (guest.rsvpStatus === "pending") return null;
  return { status: guest.rsvpStatus, passes: guest.passesConfirmed, savedAt: "" };
}

export function Rsvp({
  token,
  guest,
  deadline,
  timezone,
  note,
  contact,
  demo = false,
  preview = false,
  tone = "soft",
  variant = "classic",
}: RsvpProps) {
  const modern = variant === "modern";
  const storageKey = `invitation:rsvp:${token}`;
  const maxPasses = Math.max(guest.passesGranted, 0);

  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);
  const rawStored = useStoredRsvp(storageKey);
  const now = useClock();
  const persisted = preview ? null : parseStored(rawStored);

  const [previewRsvp, setPreviewRsvp] = useState<StoredRsvp | null>(null);
  const stored = previewRsvp ?? persisted ?? guestFallback(guest);

  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [passes, setPasses] = useState(() =>
    Math.min(Math.max(guest.passesConfirmed || 1, 1), Math.max(maxPasses, 1)),
  );

  function persist(status: StoredRsvp["status"], count: number) {
    const value: StoredRsvp = {
      status,
      passes: count,
      savedAt: new Date().toISOString(),
    };

    if (preview) {
      setPreviewRsvp(value);
    } else if (demo) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(value));
        emitStorageChange();
      } catch {
        // Ignorar fallos de almacenamiento en la demo.
      }
    }

    setEditing(false);
    setSaved(true);
  }

  function startEditing() {
    setPasses(stored?.status === "confirmed" && stored.passes > 0 ? stored.passes : 1);
    setEditing(true);
    setSaved(false);
  }

  const deadlinePassed = now !== null && now * 1000 > Date.parse(deadline);
  const showSummary = mounted && stored !== null && !editing;
  const showForm = mounted && !deadlinePassed && maxPasses > 0 && (!stored || editing);
  const remaining =
    stored?.status === "confirmed" ? Math.max(maxPasses - stored.passes, 0) : maxPasses;

  return (
    <section
      id="confirmar"
      className={cn(
        modern ? "px-6 py-20 sm:py-28" : "px-6 py-24 sm:py-28",
        modern ? "bg-sage-dark" : sectionToneClass(tone),
      )}
    >
      <div className="mx-auto max-w-2xl">
        {modern ? (
          <ModernHeading
            eyebrow="RSVP"
            title="Confirma tu asistencia"
            description={note}
            tone="light"
          />
        ) : (
          <SectionHeading eyebrow="RSVP" title="Confirma tu asistencia" description={note} />
        )}

        <div
          className={cn(
            "mt-10 border bg-cream p-7 sm:p-10",
            modern
              ? "rounded-2xl border-cream/15"
              : "mt-12 rounded-[2rem] border-gold/30 shadow-[0_30px_80px_-60px_rgba(46,42,37,0.8)]",
          )}
        >
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold">
              <Heart className="h-5 w-5" />
            </span>
            <p className="mt-5 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-sage">
              Invitación para
            </p>
            <h3 className="mt-2 font-display text-3xl font-light text-ink">{guest.fullName}</h3>
            <p className="mt-3 text-sm text-taupe">
              Te otorgamos{" "}
              <span className="font-medium text-ink">
                {maxPasses} {maxPasses === 1 ? "pase" : "pases"}
              </span>
            </p>
          </div>

          <div className="mt-8">
            {!mounted ? (
              <div className="h-44 animate-pulse rounded-2xl bg-sand/60" aria-hidden />
            ) : null}

            {mounted && deadlinePassed ? (
              <div className="rounded-2xl border border-gold/20 bg-ivory p-6 text-center">
                <p className="text-[0.65rem] font-medium uppercase tracking-[0.3em] text-sage">
                  Fecha límite concluida
                </p>
                <p className="mt-3 text-sm leading-relaxed text-taupe">
                  {stored?.status === "confirmed"
                    ? `Gracias por confirmar. Asistirás con ${stored.passes} ${
                        stored.passes === 1 ? "pase" : "pases"
                      }.`
                    : stored?.status === "declined"
                      ? "Registramos que no podrás acompañarnos. ¡Te vamos a extrañar!"
                      : "El periodo para confirmar asistencia ya terminó. Si tienes dudas, contacta a los anfitriones."}
                </p>
              </div>
            ) : null}

            {showSummary ? (
              <div aria-live="polite">
                <div className="rounded-2xl border border-gold/20 bg-ivory p-6 text-center">
                  {stored.status === "confirmed" ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/15 px-3 py-1 text-[0.6rem] font-medium uppercase tracking-[0.25em] text-sage-dark">
                        <Check className="h-3 w-3" />
                        Asistencia confirmada
                      </span>
                      <p className="mt-4 font-display text-5xl font-light text-ink">{stored.passes}</p>
                      <p className="text-sm text-taupe">
                        {stored.passes === 1 ? "pase confirmado" : "pases confirmados"}
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-taupe">
                        Te {remaining === 1 ? "queda" : "quedan"}{" "}
                        <span className="font-medium text-ink">
                          {remaining} {remaining === 1 ? "pase disponible" : "pases disponibles"}
                        </span>{" "}
                        de {maxPasses}.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm leading-relaxed text-taupe">
                      Has indicado que no podrás acompañarnos. ¡Gracias por avisarnos!
                    </p>
                  )}

                  {saved ? (
                    <p className="mt-4 text-xs uppercase tracking-[0.25em] text-sage">
                      Respuesta registrada
                    </p>
                  ) : null}
                </div>

                {!deadlinePassed ? (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="mt-4 w-full rounded-full border border-gold/40 px-6 py-3 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-ink transition hover:bg-gold hover:text-cream"
                  >
                    Modificar respuesta
                  </button>
                ) : null}
              </div>
            ) : null}

            {showForm ? (
              <div>
                <p className="text-center text-sm text-taupe">¿Cuántos pases usarás?</p>

                <div className="mt-5 flex items-center justify-center gap-7">
                  <button
                    type="button"
                    onClick={() => setPasses((value) => Math.max(1, value - 1))}
                    disabled={passes <= 1}
                    aria-label="Quitar un pase"
                    className={cn(
                      "flex h-11 w-11 items-center justify-center border border-gold/40 text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40",
                      modern ? "rounded-xl" : "rounded-full",
                    )}
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  <span className="min-w-16 text-center font-display text-6xl font-light tabular-nums text-ink">
                    {passes}
                  </span>

                  <button
                    type="button"
                    onClick={() => setPasses((value) => Math.min(maxPasses, value + 1))}
                    disabled={passes >= maxPasses}
                    aria-label="Agregar un pase"
                    className={cn(
                      "flex h-11 w-11 items-center justify-center border border-gold/40 text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40",
                      modern ? "rounded-xl" : "rounded-full",
                    )}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-4 text-center text-xs text-taupe">
                  Máximo {maxPasses} {maxPasses === 1 ? "pase" : "pases"} · te quedarían{" "}
                  {maxPasses - passes} disponibles
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => persist("confirmed", passes)}
                    className={cn(
                      "w-full bg-sage-dark px-6 py-3.5 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-cream transition hover:bg-ink",
                      modern ? "rounded-xl" : "rounded-full",
                    )}
                  >
                    Confirmar {passes} {passes === 1 ? "pase" : "pases"}
                  </button>

                  <button
                    type="button"
                    onClick={() => persist("declined", 0)}
                    className="w-full rounded-full px-6 py-2 text-[0.65rem] font-medium uppercase tracking-[0.25em] text-taupe transition hover:text-ink"
                  >
                    No podré asistir
                  </button>

                  {stored ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setSaved(false);
                      }}
                      className="w-full rounded-full px-6 py-1 text-[0.6rem] uppercase tracking-[0.2em] text-sage transition hover:text-ink"
                    >
                      Cancelar
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {mounted && !deadlinePassed && maxPasses === 0 ? (
              <p className="rounded-2xl border border-gold/20 bg-ivory p-6 text-center text-sm text-taupe">
                No tienes pases asignados. Contacta a los anfitriones para más información.
              </p>
            ) : null}
          </div>

          <div className="mt-8 space-y-2 border-t border-gold/20 pt-5 text-center text-xs text-taupe">
            <p>
              Fecha límite para confirmar:{" "}
              <span className="font-medium text-ink">{formatShortDate(deadline, timezone)}</span>
            </p>

            {contact?.name || contact?.phone ? (
              <p>
                ¿Dudas?{" "}
                {contact?.name ? <span className="text-ink">{contact.name}</span> : null}
                {contact?.name && contact?.phone ? " · " : null}
                {contact?.phone ? (
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                    className="text-sage underline-offset-4 hover:underline"
                  >
                    {contact.phone}
                  </a>
                ) : null}
              </p>
            ) : null}

            {preview ? (
              <p className="pt-1 text-[0.6rem] uppercase tracking-[0.2em] text-sage/80">
                Vista previa: las respuestas no se guardan
              </p>
            ) : demo ? (
              <p className="pt-1 text-[0.6rem] uppercase tracking-[0.2em] text-sage/80">
                Modo demo: tu respuesta se guarda en este navegador
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
