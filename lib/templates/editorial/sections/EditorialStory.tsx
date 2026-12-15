import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { EditorialHeading } from "../EditorialHeading";

export function EditorialStory({
  title,
  body,
  tone = "base",
}: {
  title: string;
  body: string;
  tone?: SectionTone;
}) {
  return (
    <section id="historia" className={cn("px-5 py-20 sm:px-8 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto grid max-w-5xl gap-9 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
        <EditorialHeading
          eyebrow="Nuestra historia"
          title={title}
          className="lg:sticky lg:top-24 lg:self-start"
        />
        <div className="relative rounded-3xl border border-ink/10 bg-cream/75 p-6 shadow-[0_28px_70px_-56px_rgba(46,42,37,0.6)] sm:p-9">
          <span
            className="absolute left-6 top-0 h-10 w-px -translate-y-1/2 bg-gold sm:left-9"
            aria-hidden
          />
          <p className="whitespace-pre-line text-[1.05rem] leading-8 text-ink/90 first-letter:float-left first-letter:mr-2.5 first-letter:font-display first-letter:text-[3.6rem] first-letter:font-light first-letter:leading-[0.78] first-letter:text-sage-dark sm:text-lg">
            {body}
          </p>
        </div>
      </div>
    </section>
  );
}
