import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { ModernHeading } from "./ModernHeading";

type StoryModernProps = {
  title: string;
  body: string;
  tone?: SectionTone;
};

export function StoryModern({ title, body, tone = "cream" }: StoryModernProps) {
  return (
    <section id="historia" className={cn("px-6 py-20 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <ModernHeading
          eyebrow="Nuestra historia"
          title={title}
          className="lg:sticky lg:top-24 lg:self-start"
        />

        <div className="relative border-l-2 border-sage/40 pl-6 sm:pl-10">
          <span
            className="absolute -left-[0.6rem] top-0 h-4 w-4 rounded-full bg-sage"
            aria-hidden
          />
          <p className="whitespace-pre-line text-lg leading-relaxed text-ink/90 sm:text-xl">
            {body}
          </p>
        </div>
      </div>
    </section>
  );
}
