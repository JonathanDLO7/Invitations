import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { SectionHeading } from "../SectionHeading";

type GalleryProps = {
  images: { src: string; alt: string }[];
  tone?: SectionTone;
};

export function Gallery({ images, tone = "cream" }: GalleryProps) {
  if (images.length === 0) return null;

  const isSingle = images.length === 1;

  return (
    <section id="galeria" className={cn("px-6 py-24 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="Momentos" title="Nuestra galería" />
        <div
          className={cn(
            "mt-14 grid gap-4",
            isSingle
              ? "grid-cols-1 justify-items-center"
              : "sm:grid-cols-2 md:grid-cols-3",
          )}
        >
          {images.map((image, index) => (
            <figure
              key={`${image.src}-${index}`}
              className={cn(
                "group relative overflow-hidden rounded-t-[999px] bg-sand",
                isSingle && "w-full max-w-sm sm:max-w-md",
                index === 1 && "md:mt-14",
                index === 2 && "md:mt-6",
              )}
            >
              <div className="relative aspect-[3/4]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
