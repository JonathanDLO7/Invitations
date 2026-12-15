"use client";

import { useActionState, useState } from "react";
import { Check, Heart, Minus, Plus } from "lucide-react";
import { formatShortDate } from "@/lib/format";
import type { InvitationGuest } from "@/lib/templates/types";
import type { LiveRsvpState } from "@/lib/guests/rsvp-state";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../SectionHeading";
import { ModernHeading } from "@/lib/templates/event-generic/sections/ModernHeading";

type LiveRsvpProps = {
  guest: InvitationGuest;
  deadline: string;
  timezone: string;
  note?: string;
  contact?: {
    name?: string;
    phone?: string;
  };
  deadlinePassed: boolean;
  action: (state: LiveRsvpState, formData: FormData) => Promise<LiveRsvpState>;
  tone?: SectionTone;
  variant?: "classic" | "modern";
};

export function LiveRsvp({
  guest,
  deadline,
  timezone,
  note,
  contact,
  deadlinePassed,
  action,
  tone = "soft",
  variant = "classic",
}: LiveRsvpProps) {
  const modern = variant === "modern";
  const [passes, setPasses] = useState(() =>
    Math.min(Math.max(guest.passesConfirmed || 1, 1), Math.max(guest.passesGranted, 1)),
  );
  const [editing, setEditing] = useState(guest.rsvpStatus === "pending");
  const [saved, setSaved] = useState(false);

  const [state, formAction, pending] = useActionState<LiveRsvpState, FormData>(
    async (previous, formData) => {
      const result = await action(previous, formData);
      if (result.ok) {
        setEditing(false);
        setSaved(true);
      }
      return result;
    },
    { ok: true, guest },
  );

  const current = state.guest ?? guest;
  const maxPasses = Math.max(current.passesGranted, 0);
  const remaining = Math.max(maxPasses - current.passesConfirmed, 0);
  const showSummary = current.rsvpStatus !== "pending" && !editing;

  function startEditing() {
    setPasses(Math.min(Math.max(current.passesConfirmed || 1, 1), Math.max(maxPasses, 1)));
    setEditing(true);
    setSaved(false);
  }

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
            <h3 className="mt-2 font-display text-3xl font-light text-ink">{current.fullName}</h3>
            <p className="mt-3 text-sm text-taupe">
              Te otorgamos{" "}
              <span className="font-medium text-ink">
                {maxPasses} {maxPasses === 1 ? "pase" : "pases"}
              </span>
            </p>
          </div>

          <div className="mt-8">
            {state.message && !state.ok ? (
              <p
                aria-live="polite"
                className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                {state.message}
              </p>
            ) : null}

            {deadlinePassed ? (
              <div className="rounded-2xl border border-gold/20 bg-ivory p-6 text-center">
                <p className="text-[0.65rem] font-medium uppercase tracking-[0.3em] text-sage">
                  Fecha límite concluida
                </p>
                <p className="mt-3 text-sm leading-relaxed text-taupe">
                  {current.rsvpStatus === "confirmed"
                    ? `Gracias por confirmar. Asistirás con ${current.passesConfirmed} ${
                        current.passesConfirmed === 1 ? "pase" : "pases"
                      }.`
                    : current.rsvpStatus === "declined"
                      ? "Registramos que no podrás acompañarnos. ¡Te vamos a extrañar!"
                      : "El periodo para confirmar asistencia ya terminó."}
                </p>
              </div>
            ) : null}

            {!deadlinePassed && showSummary ? (
              <div aria-live="polite">
                <div className="rounded-2xl border border-gold/20 bg-ivory p-6 text-center">
                  {current.rsvpStatus === "confirmed" ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/15 px-3 py-1 text-[0.6rem] font-medium uppercase tracking-[0.25em] text-sage-dark">
                        <Check className="h-3 w-3" />
                        Asistencia confirmada
                      </span>
                      <p className="mt-4 font-display text-5xl font-light text-ink">
                        {current.passesConfirmed}
                      </p>
                      <p className="text-sm text-taupe">
                        {current.passesConfirmed === 1 ? "pase confirmado" : "pases confirmados"}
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

                <button
                  type="button"
                  onClick={startEditing}
                  className="mt-4 w-full rounded-full border border-gold/40 px-6 py-3 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-ink transition hover:bg-gold hover:text-cream"
                >
                  Modificar respuesta
                </button>
              </div>
            ) : null}

            {!deadlinePassed && !showSummary && maxPasses === 0 ? (
              <p className="rounded-2xl border border-gold/20 bg-ivory p-6 text-center text-sm text-taupe">
                No tienes pases asignados. Contacta a los anfitriones para más información.
              </p>
            ) : null}

            {!deadlinePassed && !showSummary && maxPasses > 0 ? (
              <form action={formAction}>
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
                  {Math.max(maxPasses - passes, 0)} disponibles
                </p>

                <input type="hidden" name="passes" value={passes} />

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="submit"
                    name="intent"
                    value="confirmed"
                    disabled={pending}
                    className={cn(
                      "w-full bg-sage-dark px-6 py-3.5 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-cream transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60",
                      modern ? "rounded-xl" : "rounded-full",
                    )}
                  >
                    {pending ? "Guardando..." : `Confirmar ${passes} ${passes === 1 ? "pase" : "pases"}`}
                  </button>

                  <button
                    type="submit"
                    name="intent"
                    value="declined"
                    disabled={pending}
                    className="w-full rounded-full px-6 py-2 text-[0.65rem] font-medium uppercase tracking-[0.25em] text-taupe transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    No podré asistir
                  </button>

                  {current.rsvpStatus !== "pending" ? (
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
              </form>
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
          </div>
        </div>
      </div>
    </section>
  );
}
