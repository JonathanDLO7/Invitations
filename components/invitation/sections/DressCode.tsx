import { Shirt } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { SectionHeading } from "../SectionHeading";

type DressCodeProps = {
  title: string;
  description: string;
  tone?: SectionTone;
};

export function DressCode({ title, description, tone = "soft" }: DressCodeProps) {
  return (
    <section id="vestimenta" className={cn("px-6 py-24 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-2xl text-center">
        <SectionHeading eyebrow="Detalles" title={title} />
        <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-5 rounded-[2rem] border border-gold/25 bg-cream/70 px-8 py-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-gold">
            <Shirt className="h-5 w-5" />
          </span>
          <p className="text-base leading-relaxed text-taupe">{description}</p>
        </div>
      </div>
    </section>
  );
}
