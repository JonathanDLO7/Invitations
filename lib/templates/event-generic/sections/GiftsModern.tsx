import { ExternalLink, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { ModernHeading } from "./ModernHeading";

type GiftLink = {
  label: string;
  url: string;
  description?: string;
};

type GiftsModernProps = {
  gifts: GiftLink[];
  tone?: SectionTone;
};

export function GiftsModern({ gifts, tone = "cream" }: GiftsModernProps) {
  const validGifts = gifts.filter((gift) => gift.url.startsWith("https://"));
  if (validGifts.length === 0) return null;

  return (
    <section id="regalos" className={cn("px-6 py-20 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-4xl">
        <ModernHeading
          eyebrow="Con gratitud"
          title="Mesas de regalos"
          description="Tu presencia es lo más importante. Si deseas acompañarnos con un detalle, aquí encontrarás nuestras mesas."
        />

        <ul className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
          {validGifts.map((gift) => (
            <li key={gift.url}>
              <a
                href={gift.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 py-5"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sage-dark text-cream">
                  <Gift className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl text-ink">{gift.label}</span>
                  {gift.description ? (
                    <span className="block text-sm leading-relaxed text-taupe">
                      {gift.description}
                    </span>
                  ) : null}
                </span>
                <ExternalLink className="h-5 w-5 shrink-0 text-sage transition group-hover:translate-x-1" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
