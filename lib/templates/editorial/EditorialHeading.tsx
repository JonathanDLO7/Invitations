import { cn } from "@/lib/utils";

type EditorialHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
};

export function EditorialHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  className,
}: EditorialHeadingProps) {
  const light = tone === "light";
  const centered = align === "center";

  return (
    <div className={cn(centered && "text-center", className)}>
      {eyebrow ? (
        <div className={cn("flex items-center gap-3", centered && "justify-center")}>
          <span className={cn("h-px w-8", light ? "bg-gold/80" : "bg-gold")} aria-hidden />
          <p
            className={cn(
              "text-[0.65rem] font-semibold uppercase tracking-[0.32em]",
              light ? "text-gold" : "text-sage-dark",
            )}
          >
            {eyebrow}
          </p>
          {centered ? (
            <span className={cn("h-px w-8", light ? "bg-gold/80" : "bg-gold")} aria-hidden />
          ) : null}
        </div>
      ) : null}
      <h2
        className={cn(
          "mt-4 text-balance font-display text-[clamp(2.35rem,6.5vw,3.85rem)] font-light leading-[1.02] tracking-tight",
          light ? "text-ivory" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-5 max-w-xl text-sm leading-7 sm:text-[0.95rem]",
            centered && "mx-auto",
            light ? "text-ivory/70" : "text-[var(--color-muted)]",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
