import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { Ornament } from "../Ornament";

type VerseProps = {
  text: string;
  reference: string;
  tone?: SectionTone;
};

export function Verse({ text, reference, tone = "soft" }: VerseProps) {
  return (
    <section id="versiculo" className={cn("px-6 py-24 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.42em] text-sage">
          Palabra
        </p>

        <div className="relative mt-12">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 font-display text-7xl leading-none text-gold/30"
          >
            “
          </span>
          <blockquote className="relative whitespace-pre-line font-display text-2xl font-light leading-relaxed text-ink/90 sm:text-3xl">
            {text}
          </blockquote>
        </div>

        <Ornament className="mt-8" />
        <p className="mt-5 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-gold">
          {reference}
        </p>
      </div>
    </section>
  );
}
