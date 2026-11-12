import Image from "next/image";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../SectionHeading";

type GalleryProps = {
  images: { src: string; alt: string }[];
};

export function Gallery({ images }: GalleryProps) {
  if (images.length === 0) return null;

  return (
    <section id="galeria" className="bg-cream px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="Momentos" title="Nuestra galería" />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {images.map((image, index) => (
            <figure
              key={`${image.src}-${index}`}
              className={cn(
                "group relative overflow-hidden rounded-t-[999px] bg-sand",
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
