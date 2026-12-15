"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { GalleryLayout } from "@/lib/templates/wedding-classic/schema";
import { cn } from "@/lib/utils";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { SectionHeading } from "../SectionHeading";
import { ModernHeading } from "@/lib/templates/event-generic/sections/ModernHeading";

type GalleryImage = { src: string; alt: string };

type GalleryProps = {
  images: GalleryImage[];
  tone?: SectionTone;
  layout?: GalleryLayout;
  variant?: "classic" | "modern";
};

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

const AUTOPLAY_MS = 6000;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (callback: () => void) => {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const getReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;
const getServerReducedMotion = () => false;

export function Gallery({
  images,
  tone = "cream",
  layout = "carousel",
  variant = "classic",
}: GalleryProps) {
  const modern = variant === "modern";
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const swipeStart = useRef<number | null>(null);
  const didSwipe = useRef(false);

  useEffect(() => {
    if (images.length <= 1 || paused || reducedMotion) return;

    const interval = window.setInterval(() => {
      setIndex((current) => wrapIndex(current + 1, images.length));
    }, AUTOPLAY_MS);

    return () => window.clearInterval(interval);
  }, [images.length, paused, reducedMotion]);

  useEffect(() => {
    if (active === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setActive((current) =>
          current === null ? current : wrapIndex(current - 1, images.length),
        );
      }
      if (event.key === "ArrowRight") {
        setActive((current) =>
          current === null ? current : wrapIndex(current + 1, images.length),
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [active, images.length]);

  if (images.length === 0) return null;

  const isSingle = images.length === 1;
  const slotCount = Math.min(3, images.length);
  const activeImage = active !== null ? images[active] : null;

  const gridClass =
    images.length >= 3
      ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3"
      : images.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 justify-items-center";

  function go(delta: number) {
    setIndex((current) => wrapIndex(current + delta, images.length));
  }

  function goModal(delta: number) {
    setActive((current) =>
      current === null ? current : wrapIndex(current + delta, images.length),
    );
  }

  function openModal(imageIndex: number) {
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    setActive(imageIndex);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    swipeStart.current = event.clientX;
    didSwipe.current = false;
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (swipeStart.current === null) return;

    const delta = swipeStart.current - event.clientX;
    swipeStart.current = null;

    if (Math.abs(delta) > 40) {
      didSwipe.current = true;
      go(delta > 0 ? 1 : -1);
      window.setTimeout(() => {
        didSwipe.current = false;
      }, 350);
    }
  }

  return (
    <section
      id="galeria"
      className={cn(modern ? "px-6 py-20 sm:py-28" : "px-6 py-24 sm:py-28", sectionToneClass(tone))}
    >
      <div className={cn("mx-auto", modern ? "max-w-6xl" : "max-w-5xl")}>
        {modern ? (
          <ModernHeading eyebrow="Momentos" title="Nuestra galería" />
        ) : (
          <SectionHeading eyebrow="Momentos" title="Nuestra galería" />
        )}

        {layout === "carousel" ? (
          <div
            className="mt-14"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
          >
            <div className="relative">
              <div className={cn("grid gap-4", gridClass)}>
                {Array.from({ length: slotCount }).map((_, slot) => {
                  const imageIndex = wrapIndex(index + slot, images.length);
                  const image = images[imageIndex];

                  return (
                    <button
                      key={`slot-${slot}`}
                      type="button"
                      onClick={() => openModal(imageIndex)}
                      aria-label={`Ampliar ${image.alt}`}
                      className={cn(
                        "group relative overflow-hidden bg-sand",
                        modern ? "aspect-[4/5] rounded-xl" : "aspect-[3/4] rounded-t-[999px]",
                        images.length === 1 && "w-full max-w-sm sm:max-w-md",
                        slot === 1 && "hidden sm:block",
                        slot === 2 && "hidden md:block",
                      )}
                    >
                      <div
                        key={`${slot}-${image.src}`}
                        className="absolute inset-0 animate-gallery-card"
                      >
                        <Image
                          src={image.src}
                          alt={image.alt}
                          fill
                          priority={slot === 0}
                          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                          className="object-cover transition duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                      <span className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-ink opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>

              {!isSingle ? (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Fotos anteriores"
                    className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold/30 bg-cream/90 text-ink shadow-sm backdrop-blur transition hover:bg-gold hover:text-cream sm:left-3"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Fotos siguientes"
                    className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold/30 bg-cream/90 text-ink shadow-sm backdrop-blur transition hover:bg-gold hover:text-cream sm:right-3"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>

            {!isSingle ? (
              <div className="mt-4 flex justify-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {images.map((image, imageIndex) => (
                  <button
                    key={`${image.src}-thumb-${imageIndex}`}
                    type="button"
                    onClick={() => setIndex(imageIndex)}
                    aria-label={`Ver foto ${imageIndex + 1}`}
                    aria-pressed={imageIndex === index}
                    className={cn(
                      "relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition",
                      imageIndex === index
                        ? "border-gold opacity-100"
                        : "border-transparent opacity-55 hover:opacity-90",
                    )}
                  >
                    <Image
                      src={image.src}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div
            className={cn(
              modern ? "mt-10 grid gap-4" : "mt-14 grid gap-4",
              isSingle
                ? "grid-cols-1 justify-items-center"
                : "sm:grid-cols-2 md:grid-cols-3",
            )}
          >
            {images.map((image, imageIndex) => (
              <button
                key={`${image.src}-${imageIndex}`}
                type="button"
                onClick={() => openModal(imageIndex)}
                aria-label={`Ampliar ${image.alt}`}
                className={
                  modern
                    ? cn(
                        "group relative overflow-hidden rounded-xl bg-sand",
                        isSingle ? "aspect-[4/3] w-full max-w-xl" : "aspect-square",
                        imageIndex === 0 && !isSingle && "md:col-span-2 md:aspect-[16/10]",
                      )
                    : cn(
                        "group relative aspect-[3/4] overflow-hidden rounded-t-[999px] bg-sand",
                        isSingle && "w-full max-w-sm sm:max-w-md",
                        imageIndex === 1 && "md:mt-14",
                        imageIndex === 2 && "md:mt-6",
                      )
                }
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-ink opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <Dialog
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-ink/85 backdrop-blur-md"
          className="w-[min(96vw,1100px)] max-w-none border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-none"
        >
          <DialogTitle className="sr-only">
            {activeImage?.alt ?? "Foto de la galería"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Foto {active !== null ? active + 1 : 1} de {images.length}
          </DialogDescription>

          <div className="relative overflow-hidden rounded-2xl bg-black/20">
            <div className="relative h-[68svh] w-full">
              {images.map((image, imageIndex) => (
                <div
                  key={`${image.src}-modal-${imageIndex}`}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-300",
                    imageIndex === active ? "opacity-100" : "pointer-events-none opacity-0",
                  )}
                >
                  {failed[image.src] ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-cream/80">
                      <p className="text-sm">No se pudo cargar esta foto.</p>
                      <p className="text-xs text-cream/55">{image.alt}</p>
                    </div>
                  ) : (
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="100vw"
                      className="object-contain"
                      onLoad={() =>
                        setLoaded((current) => ({ ...current, [image.src]: true }))
                      }
                      onError={() =>
                        setFailed((current) => ({ ...current, [image.src]: true }))
                      }
                    />
                  )}
                  {imageIndex === active && !loaded[image.src] && !failed[image.src] ? (
                    <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cream/30 bg-ink/40 px-4 py-2 text-xs tracking-[0.2em] text-cream/80 backdrop-blur">
                      Cargando…
                    </span>
                  ) : null}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Cerrar foto"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm transition hover:bg-gold hover:text-cream"
            >
              <X className="h-5 w-5" />
            </button>

            {!isSingle ? (
              <>
                <button
                  type="button"
                  onClick={() => goModal(-1)}
                  aria-label="Foto anterior"
                  className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm transition hover:bg-gold hover:text-cream"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goModal(1)}
                  aria-label="Foto siguiente"
                  className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm transition hover:bg-gold hover:text-cream"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-ink/60 px-3 py-1 text-[0.65rem] font-medium tracking-[0.2em] text-cream backdrop-blur">
                  {active !== null ? active + 1 : 1} / {images.length}
                </span>
              </>
            ) : null}
          </div>

          {!isSingle ? (
            <div className="mt-3 flex gap-2 overflow-x-auto rounded-2xl bg-ink/30 p-2 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {images.map((image, imageIndex) => (
                <button
                  key={`${image.src}-modal-thumb-${imageIndex}`}
                  type="button"
                  onClick={() => setActive(imageIndex)}
                  aria-label={`Ver foto ${imageIndex + 1} en grande`}
                  aria-pressed={imageIndex === active}
                  className={cn(
                    "relative h-14 w-10 shrink-0 overflow-hidden rounded-md border-2 transition",
                    imageIndex === active
                      ? "border-gold opacity-100"
                      : "border-transparent opacity-55 hover:opacity-90",
                  )}
                >
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
