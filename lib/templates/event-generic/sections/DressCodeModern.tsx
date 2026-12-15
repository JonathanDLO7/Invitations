import { Shirt } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";

type DressCodeModernProps = {
  title: string;
  description: string;
  tone?: SectionTone;
};

export function DressCodeModern({ title, description, tone = "tint" }: DressCodeModernProps) {
  return (
    <section id="vestimenta" className={cn("px-6 py-16 sm:py-20", sectionToneClass(tone))}>
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl bg-sage-dark text-cream sm:grid-cols-[0.35fr_0.65fr]">
        <div className="flex items-center justify-center border-b border-cream/10 p-10 sm:border-b-0 sm:border-r">
          <Shirt className="h-12 w-12 text-gold sm:h-14 sm:w-14" />
        </div>
        <div className="p-8 sm:p-10">
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-gold">
            Detalles
          </p>
          <h2 className="mt-3 font-display text-3xl font-light text-cream sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-cream/75">{description}</p>
        </div>
      </div>
    </section>
  );
}
