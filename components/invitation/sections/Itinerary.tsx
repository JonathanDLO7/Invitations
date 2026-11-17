import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { SectionHeading } from "../SectionHeading";

type ItineraryItem = {
  time: string;
  title: string;
  description?: string;
};

type ItineraryProps = {
  items: ItineraryItem[];
  tone?: SectionTone;
};

export function Itinerary({ items, tone = "base" }: ItineraryProps) {
  if (items.length === 0) return null;

  return (
    <section id="itinerario" className={cn("px-6 py-24 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-2xl">
        <SectionHeading eyebrow="El día" title="Itinerario" />
        <ol className="mt-14 space-y-0">
          {items.map((item, index) => (
            <li key={`${item.time}-${item.title}`} className="relative flex gap-6 pb-10 last:pb-0">
              {index < items.length - 1 ? (
                <span
                  className="absolute left-[4.1rem] top-8 h-full w-px bg-gold/25 sm:left-[5.1rem]"
                  aria-hidden
                />
              ) : null}
              <span className="w-12 shrink-0 pt-1 text-right font-display text-lg text-gold sm:w-16 sm:text-xl">
                {item.time}
              </span>
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full border border-gold bg-cream" aria-hidden />
              <div className="pb-1">
                <h3 className="font-display text-2xl font-light text-ink">{item.title}</h3>
                {item.description ? (
                  <p className="mt-1 text-sm leading-relaxed text-taupe">{item.description}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
