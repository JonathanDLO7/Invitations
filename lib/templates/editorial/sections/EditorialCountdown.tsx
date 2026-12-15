"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { EditorialHeading } from "../EditorialHeading";

type Remaining = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  finished: boolean;
};

const subscribe = (callback: () => void) => {
  const interval = window.setInterval(callback, 1000);
  return () => window.clearInterval(interval);
};

const getSnapshot = () => Math.floor(Date.now() / 1000);
const getServerSnapshot = () => null;

function toRemaining(totalSeconds: number): Remaining {
  if (totalSeconds <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true };
  }
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds / 3_600) % 24),
    minutes: Math.floor((totalSeconds / 60) % 60),
    seconds: totalSeconds % 60,
    finished: false,
  };
}

const units = [
  { key: "days", label: "Días" },
  { key: "hours", label: "Horas" },
  { key: "minutes", label: "Min" },
  { key: "seconds", label: "Seg" },
] as const;

export function EditorialCountdown({
  targetDate,
  dateLabel,
  city,
  tone = "soft",
}: {
  targetDate: string;
  dateLabel: string;
  city: string;
  tone?: SectionTone;
}) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const targetSeconds = Math.floor(Date.parse(targetDate) / 1000);
  const remaining = now === null ? null : toRemaining(targetSeconds - now);

  return (
    <section id="cuenta-regresiva" className={cn("px-5 py-16 sm:px-8 sm:py-20", sectionToneClass(tone))}>
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <EditorialHeading eyebrow="Cuenta regresiva" title="Falta poco para celebrar" />
          <div className="shrink-0 text-left sm:text-right">
            <p className="font-display text-2xl font-light text-ink">{dateLabel}</p>
            <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-sage-dark">
              {city}
            </p>
          </div>
        </div>

        {remaining?.finished ? (
          <p className="mt-10 rounded-3xl border border-gold/30 bg-cream p-8 text-center font-display text-3xl font-light text-ink sm:text-4xl">
            ¡Hoy es el gran día!
          </p>
        ) : (
          <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-4">
            {units.map((unit) => (
              <div key={unit.key} className="bg-cream px-3 py-6 text-center sm:py-8">
                <span className="block font-display text-[clamp(2.8rem,9vw,4.7rem)] font-light leading-none tracking-tight text-ink tabular-nums">
                  {remaining ? String(remaining[unit.key]).padStart(2, "0") : "--"}
                </span>
                <span className="mt-2 block text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-sage-dark">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
