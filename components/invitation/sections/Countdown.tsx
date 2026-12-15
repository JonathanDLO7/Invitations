"use client";

import { useSyncExternalStore } from "react";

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

export function Countdown({
  targetDate,
  variant = "classic",
}: {
  targetDate: string;
  variant?: "classic" | "modern";
}) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const targetSeconds = Math.floor(Date.parse(targetDate) / 1000);
  const remaining = now === null ? null : toRemaining(targetSeconds - now);

  if (remaining?.finished) {
    return (
      <p
        className={
          variant === "modern"
            ? "font-display text-3xl font-light text-cream"
            : "mt-10 font-display text-2xl text-ivory"
        }
      >
        ¡Hoy es el gran día!
      </p>
    );
  }

  if (variant === "modern") {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {units.map((unit) => (
          <div
            key={unit.key}
            className="rounded-xl border border-cream/15 bg-cream/5 px-3 py-5 text-center"
          >
            <span className="font-display text-4xl font-light tabular-nums text-cream sm:text-5xl">
              {remaining ? String(remaining[unit.key]).padStart(2, "0") : "--"}
            </span>
            <span className="mt-1 block text-[0.55rem] uppercase tracking-[0.25em] text-cream/60">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-10 grid grid-cols-4 gap-2 sm:gap-4">
      {units.map((unit) => (
        <div
          key={unit.key}
          className="rounded-2xl border border-ivory/20 bg-ivory/5 px-2 py-4 text-center backdrop-blur-sm sm:px-6 sm:py-6"
        >
          <span className="font-display text-3xl font-light tabular-nums text-ivory sm:text-5xl">
            {remaining ? String(remaining[unit.key]).padStart(2, "0") : "--"}
          </span>
          <span className="mt-1 block text-[0.55rem] uppercase tracking-[0.3em] text-ivory/60 sm:text-[0.65rem]">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
