import { ArrowUpRight, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { EditorialHeading } from "../EditorialHeading";

type GiftLink = {
  label: string;
  url: string;
  description?: string;
};

export function EditorialGifts({
  gifts,
  tone = "cream",
}: {
  gifts: GiftLink[];
  tone?: SectionTone;
}) {
  const validGifts = gifts.filter((gift) => gift.url.startsWith("https://"));
  if (validGifts.length === 0) return null;
  const single = validGifts.length === 1;

  return (
    <section id="regalos" className={cn("px-5 py-20 sm:px-8 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-4xl">
        <EditorialHeading
          eyebrow="Con gratitud"
          title="Mesas de regalos"
          description="Tu presencia es lo más importante. Si deseas acompañarnos con un detalle, aquí encontrarás nuestras mesas."
        />

        <div className={cn("mt-10 grid gap-4", single ? "mx-auto max-w-xl" : "sm:grid-cols-2")}>
          {validGifts.map((gift) => (
            <a
              key={gift.url}
              href={gift.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex min-h-44 flex-col overflow-hidden rounded-3xl border border-ink/10 bg-ivory p-6 transition duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_24px_54px_-36px_rgba(46,42,37,0.55)] sm:p-7"
            >
              <span
                className="pointer-events-none absolute -right-7 -top-7 h-28 w-28 rounded-full bg-gold/10 transition group-hover:bg-gold/15"
                aria-hidden
              />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-gold">
                <Gift className="h-5 w-5" />
              </span>
              <span className="relative mt-5 font-display text-[1.65rem] font-light leading-tight text-ink">
                {gift.label}
              </span>
              {gift.description ? (
                <span className="relative mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                  {gift.description}
                </span>
              ) : null}
              <span className="relative mt-auto inline-flex items-center gap-2 pt-5 text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-sage-dark">
                Ver mesa
                <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
