import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { SectionHeading } from "../SectionHeading";

type StoryProps = {
  title: string;
  body: string;
  tone?: SectionTone;
};

export function Story({ title, body, tone = "base" }: StoryProps) {
  return (
    <section id="historia" className={cn("px-6 py-24 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow="Con cariño" title={title} />
        <p className="mt-10 whitespace-pre-line text-center font-display text-xl font-light leading-relaxed text-taupe sm:text-2xl">
          {body}
        </p>
      </div>
    </section>
  );
}
