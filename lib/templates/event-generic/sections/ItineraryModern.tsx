import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { ModernHeading } from "./ModernHeading";

type ItineraryItem = {
  time: string;
  title: string;
  description?: string;
};

type ItineraryModernProps = {
  items: ItineraryItem[];
  tone?: SectionTone;
};

export function ItineraryModern({ items, tone = "base" }: ItineraryModernProps) {
  if (items.length === 0) return null;

  return (
    <section id="itinerario" className={cn("px-6 py-20 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-5xl">
        <ModernHeading eyebrow="El día" title="Itinerario" />

        <ol className="mt-10 grid gap-4 sm:grid-cols-2">
          {items.map((item, index) => (
            <li
              key={`${item.time}-${item.title}`}
              className="relative overflow-hidden rounded-2xl border border-ink/10 bg-cream p-6 sm:p-7"
            >
              <span
                className="pointer-events-none absolute -right-2 -top-6 font-display text-7xl font-light text-sage/15"
                aria-hidden
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="inline-flex rounded-full bg-sage-dark px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-cream">
                {item.time}
              </span>
              <h3 className="mt-4 font-display text-2xl font-light text-ink">{item.title}</h3>
              {item.description ? (
                <p className="mt-1 text-sm leading-relaxed text-taupe">{item.description}</p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
