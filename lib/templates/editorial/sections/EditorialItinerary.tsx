import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { EditorialHeading } from "../EditorialHeading";

type ItineraryItem = {
  time: string;
  title: string;
  description?: string;
};

export function EditorialItinerary({
  items,
  tone = "base",
}: {
  items: ItineraryItem[];
  tone?: SectionTone;
}) {
  if (items.length === 0) return null;

  return (
    <section id="itinerario" className={cn("px-5 py-20 sm:px-8 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-4xl">
        <EditorialHeading
          eyebrow="El día"
          title="Itinerario"
          description="Los momentos que viviremos juntos."
        />

        <ol className="mt-10 border-t border-ink/10">
          {items.map((item, index) => (
            <li
              key={`${item.time}-${item.title}`}
              className="group grid grid-cols-[4.4rem_1fr] gap-4 border-b border-ink/10 py-5 sm:grid-cols-[8rem_1fr] sm:items-baseline sm:gap-8 sm:py-6"
            >
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-light tabular-nums text-sage-dark sm:text-3xl">
                  {item.time}
                </span>
                <span className="text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-gold">
                  hrs
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-[1.45rem] font-light leading-tight text-ink sm:text-[1.7rem]">
                    {item.title}
                  </h3>
                  {item.description ? (
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-muted)]">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                <span
                  className="shrink-0 font-display text-2xl font-light text-gold/45 sm:text-3xl"
                  aria-hidden
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
