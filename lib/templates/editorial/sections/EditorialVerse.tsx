import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { EditorialHeading } from "../EditorialHeading";

export function EditorialVerse({
  text,
  reference,
  tone = "dark",
}: {
  text: string;
  reference: string;
  tone?: SectionTone;
}) {
  const dark = tone === "dark";

  return (
    <section
      id="versiculo"
      className={cn("relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28", sectionToneClass(tone))}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-10 -top-14 font-display text-[14rem] leading-none sm:text-[20rem]",
          dark ? "text-ivory/[0.06]" : "text-sage/10",
        )}
        aria-hidden
      >
        &ldquo;
      </div>
      <div className="relative mx-auto max-w-3xl">
        <EditorialHeading
          eyebrow="Palabras que nos inspiran"
          title="Un versículo para compartir"
          align="center"
          tone={dark ? "light" : "dark"}
        />
        <blockquote
          className={cn(
            "mt-9 text-balance text-center font-display text-[clamp(1.55rem,4.2vw,2.3rem)] font-light italic leading-[1.35]",
            dark ? "text-ivory" : "text-ink",
          )}
        >
          “{text}”
        </blockquote>
        <div className="mt-7 flex items-center justify-center gap-3">
          <span className={cn("h-px w-8", dark ? "bg-gold/70" : "bg-gold")} aria-hidden />
          <cite
            className={cn(
              "not-italic text-[0.68rem] font-semibold uppercase tracking-[0.3em]",
              dark ? "text-gold" : "text-sage-dark",
            )}
          >
            {reference}
          </cite>
          <span className={cn("h-px w-8", dark ? "bg-gold/70" : "bg-gold")} aria-hidden />
        </div>
      </div>
    </section>
  );
}
