import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { EditorialHeading } from "../EditorialHeading";

export function EditorialDressCode({
  title,
  description,
  tone = "soft",
}: {
  title: string;
  description: string;
  tone?: SectionTone;
}) {
  return (
    <section id="vestimenta" className={cn("px-5 py-20 sm:px-8 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-3xl">
        <EditorialHeading
          eyebrow="Código de vestimenta"
          title={title}
          align="center"
        />
        <div className="mx-auto mt-9 flex max-w-xl flex-col items-center rounded-3xl border border-gold/25 bg-cream/80 px-6 py-9 text-center shadow-[0_28px_70px_-56px_rgba(46,42,37,0.6)] sm:px-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/35 bg-ivory text-gold">
            <Sparkles className="h-5 w-5" />
          </span>
          <p className="mt-5 text-balance font-display text-2xl font-light leading-snug text-ink sm:text-[1.75rem]">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
