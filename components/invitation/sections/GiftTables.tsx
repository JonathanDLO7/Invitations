import { ExternalLink, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { SectionHeading } from "../SectionHeading";

type GiftLink = {
  label: string;
  url: string;
  description?: string;
};

type GiftTablesProps = {
  gifts: GiftLink[];
  tone?: SectionTone;
};

export function GiftTables({ gifts, tone = "base" }: GiftTablesProps) {
  const validGifts = gifts.filter((gift) => gift.url.startsWith("https://"));
  if (validGifts.length === 0) return null;

  const isSingle = validGifts.length === 1;

  return (
    <section id="regalos" className={cn("px-6 py-24 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="Con gratitud"
          title="Mesas de regalos"
          description="Tu presencia es lo más importante. Si deseas acompañarnos con un detalle, aquí encontrarás nuestras mesas."
        />
        <div
          className={cn(
            "mt-12 grid gap-4",
            isSingle ? "grid-cols-1 justify-items-center" : "sm:grid-cols-2",
          )}
        >
          {validGifts.map((gift) => (
            <a
              key={gift.url}
              href={gift.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group flex flex-col gap-4 rounded-[1.75rem] border border-gold/25 bg-cream/70 p-7 transition hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_18px_50px_-30px_rgba(46,42,37,0.5)]",
                isSingle && "w-full max-w-md",
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-gold">
                <Gift className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-light text-ink">{gift.label}</span>
              {gift.description ? (
                <span className="text-sm leading-relaxed text-taupe">{gift.description}</span>
              ) : null}
              <span className="mt-auto inline-flex items-center gap-2 pt-2 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-sage">
                Ver mesa
                <ExternalLink className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
