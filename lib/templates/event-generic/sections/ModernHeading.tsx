import { cn } from "@/lib/utils";

type ModernHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  tone?: "dark" | "light";
  className?: string;
};

export function ModernHeading({
  eyebrow,
  title,
  description,
  tone = "dark",
  className,
}: ModernHeadingProps) {
  const light = tone === "light";

  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow ? (
        <p
          className={cn(
            "inline-flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.35em]",
            light ? "text-gold" : "text-sage",
          )}
        >
          <span
            className={cn("h-1.5 w-6", light ? "bg-gold" : "bg-sage")}
            aria-hidden
          />
          {eyebrow}
        </p>
      ) : null}

      <h2
        className={cn(
          "mt-4 text-4xl font-semibold tracking-tight sm:text-5xl",
          light ? "text-cream" : "text-ink",
        )}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={cn(
            "mt-4 max-w-xl text-sm leading-relaxed sm:text-base",
            light ? "text-cream/70" : "text-taupe",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
