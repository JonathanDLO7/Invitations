import type { TemplateCatalogEntry } from "@/lib/templates/catalog";
import { cn } from "@/lib/utils";

export function TemplateThumbnail({
  entry,
  className,
}: {
  entry: TemplateCatalogEntry;
  className?: string;
}) {
  const [background, accent, gold, ink] = entry.swatches;
  const safeBackground = background ?? "#f9f5ec";
  const safeAccent = accent ?? "#7d8768";
  const safeGold = gold ?? "#b08d57";
  const safeInk = ink ?? "#2e2a25";

  if (entry.preview === "classic") {
    return (
      <div
        aria-hidden
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden",
          className,
        )}
        style={{ background: safeBackground, color: safeInk }}
      >
        <div
          className="absolute inset-x-6 bottom-0 top-5 rounded-t-full border border-b-0"
          style={{ borderColor: `${safeGold}66` }}
        />
        <div
          className="absolute -left-5 -top-5 h-24 w-24 rounded-full opacity-20 blur-2xl"
          style={{ background: safeAccent }}
        />
        <div className="relative -mt-1 text-center">
          <span
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border text-[0.7rem]"
            style={{ borderColor: `${safeGold}80`, color: safeGold }}
          >
            J&amp;X
          </span>
          <p
            className="mt-2 text-[0.55rem] font-semibold uppercase tracking-[0.32em]"
            style={{ color: safeAccent }}
          >
            Nuestra boda
          </p>
          <p className="mt-1 font-display text-[2rem] font-light leading-none">
            J <span style={{ color: safeGold }}>&amp;</span> X
          </p>
          <span
            className="mx-auto mt-2 block h-px w-12"
            style={{ background: safeGold }}
          />
        </div>
      </div>
    );
  }

  if (entry.preview === "modern") {
    return (
      <div
        aria-hidden
        className={cn("grid aspect-[4/3] w-full grid-cols-[1.08fr_0.92fr] overflow-hidden", className)}
        style={{ background: "#fffdf8", color: safeInk }}
      >
        <div className="flex min-w-0 flex-col justify-center px-4 py-4 sm:px-5">
          <span
            className="w-fit rounded-full px-2.5 py-1 text-[0.5rem] font-semibold uppercase tracking-[0.22em]"
            style={{ background: `${safeAccent}1f`, color: safeAccent }}
          >
            XV años
          </span>
          <p className="mt-2 font-display text-[1.75rem] font-light leading-[0.95]">Valeria</p>
          <span
            className="mt-2.5 block h-1 w-9 rounded-full"
            style={{ background: safeAccent }}
          />
          <p className="mt-2 text-[0.6rem] opacity-70">Celebremos juntos</p>
        </div>
        <div className="p-2.5 pl-0">
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl"
            style={{
              background: `linear-gradient(145deg, ${safeAccent} 0%, ${safeInk} 100%)`,
            }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 font-display text-lg text-white">
              V
            </span>
            <span className="absolute bottom-2 right-2.5 text-[0.5rem] font-semibold uppercase tracking-[0.2em] text-white/70">
              2027
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={cn("relative aspect-[4/3] w-full overflow-hidden", className)}
      style={{ background: safeBackground, color: safeInk }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 85% 15%, ${safeGold}38, transparent 52%)`,
        }}
      />
      <div className="relative grid h-full grid-cols-[1.08fr_0.92fr] items-center gap-3 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <span
            className="inline-flex rounded-full border px-2.5 py-1 text-[0.48rem] font-semibold uppercase tracking-[0.24em]"
            style={{ borderColor: `${safeGold}80`, color: safeAccent }}
          >
            Boda editorial
          </span>
          <p className="mt-2 font-display text-[1.9rem] font-light leading-[0.86]">
            J <span style={{ color: safeGold }}>&amp;</span>
            <br />X
          </p>
          <p className="mt-2 text-[0.5rem] font-semibold uppercase tracking-[0.24em] opacity-65">
            12 · 06 · 2027
          </p>
        </div>
        <div className="relative h-[86%]">
          <div
            className="absolute -right-1.5 -top-1.5 h-full w-full rounded-2xl border"
            style={{ borderColor: `${safeGold}70` }}
          />
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl"
            style={{
              background: `linear-gradient(150deg, ${safeAccent} 0%, ${safeInk} 100%)`,
            }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-black/10 font-display text-base text-white backdrop-blur">
              J&amp;X
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
