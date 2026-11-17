"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MonogramStyle } from "@/lib/templates/wedding-classic/monogram";
import { Monogram } from "./Monogram";

type EnvelopeIntroProps = {
  prompt: string;
  sealText: string;
  eyebrow: string;
  names: string;
  dateLabel: string;
  monogramStyle?: MonogramStyle;
  children: React.ReactNode;
};

const particles = Array.from({ length: 56 }, (_, index) => {
  const bokeh = index % 7 === 0;
  return {
    id: index,
    left: (index * 37 + 13) % 100,
    size: bokeh ? 12 + (index % 4) * 4 : 3 + (index % 5) * 2,
    delay: (index % 17) * 0.38,
    duration: 6 + (index % 8),
    drift: (index % 2 === 0 ? 1 : -1) * (8 + (index % 6) * 7),
    tone: index % 3,
    bokeh,
    opacity: bokeh ? 0.2 : 0.32 + (index % 4) * 0.12,
  };
});

export function EnvelopeIntro({
  prompt,
  sealText,
  eyebrow,
  names,
  dateLabel,
  monogramStyle,
  children,
}: EnvelopeIntroProps) {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const startY = useRef<number | null>(null);

  useEffect(() => {
    if (opened) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [opened]);

  function open() {
    if (opening || opened) return;
    window.dispatchEvent(new Event("invitation:opened"));
    setOpening(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => setOpened(true), reduced ? 220 : 1650);
  }

  return (
    <>
      <div
        className={opened ? undefined : "inv-envelope-content-locked"}
        aria-hidden={!opened}
        inert={!opened}
      >
        {children}
      </div>

      {!opened ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Abrir invitación"
          className={cn(
            "inv-envelope-overlay",
            opening && "inv-envelope-overlay-opening",
          )}
          onClick={open}
          onPointerDown={(event) => {
            startY.current = event.clientY;
          }}
          onPointerUp={(event) => {
            if (startY.current !== null && startY.current - event.clientY > 40) {
              open();
            }
            startY.current = null;
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") open();
          }}
        >
          <div className="inv-envelope-particles" aria-hidden>
            {particles.map((particle) => (
              <span
                key={particle.id}
                className={cn(
                  "inv-envelope-particle",
                  particle.bokeh
                    ? "inv-envelope-particle-bokeh"
                    : "inv-envelope-particle-dot",
                  particle.tone === 0 && "inv-envelope-particle-gold",
                  particle.tone === 1 && "inv-envelope-particle-cream",
                  particle.tone === 2 && "inv-envelope-particle-accent",
                )}
                style={
                  {
                    left: `${particle.left}%`,
                    width: `${particle.size}px`,
                    height: `${particle.size}px`,
                    animationDelay: `${particle.delay}s`,
                    animationDuration: `${particle.duration}s`,
                    "--inv-drift": `${particle.drift}px`,
                    "--inv-opacity": particle.opacity,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div className={cn("inv-envelope-scene", opening && "inv-envelope-opening")}>
            <div className="inv-envelope">
              <div className="inv-envelope-back" />
              <div className="inv-envelope-letter">
                <p className="inv-envelope-letter-eyebrow">{eyebrow}</p>
                <p className="inv-envelope-letter-names">{names}</p>
                <p className="inv-envelope-letter-date">{dateLabel}</p>
              </div>
              <div className="inv-envelope-front-left" />
              <div className="inv-envelope-front-right" />
              <div className="inv-envelope-front-bottom" />
              <div className="inv-envelope-front-label">{eyebrow}</div>
              <div className="inv-envelope-flap" />
              <div className="inv-envelope-seal">
                <Monogram
                  text={sealText}
                  monogramStyle={monogramStyle}
                  variant="seal"
                />
              </div>
            </div>
          </div>

          <button type="button" onClick={open} className="inv-envelope-prompt" autoFocus>
            <span>{prompt}</span>
            <ChevronUp className="inv-envelope-chevron" />
          </button>
        </div>
      ) : null}
    </>
  );
}
