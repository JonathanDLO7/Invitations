import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";

type VerseModernProps = {
  text: string;
  reference: string;
  tone?: SectionTone;
};

export function VerseModern({ text, reference, tone = "tint" }: VerseModernProps) {
  return (
    <section id="versiculo" className={cn("px-6 py-16 sm:py-20", sectionToneClass(tone))}>
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl bg-sage-dark text-cream sm:grid-cols-[0.35fr_0.65fr]">
        <div className="flex items-center justify-center bg-gold/15 p-8 sm:p-12">
          <span
            className="font-display text-8xl leading-none text-gold sm:text-9xl"
            aria-hidden
          >
            &ldquo;
          </span>
        </div>

        <div className="p-8 sm:p-12">
          <blockquote className="whitespace-pre-line font-display text-2xl font-light leading-relaxed text-cream sm:text-3xl">
            {text}
          </blockquote>
          <p className="mt-6 inline-flex rounded-full border border-gold/40 px-4 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-gold">
            {reference}
          </p>
        </div>
      </div>
    </section>
  );
}
