import { cn } from "@/lib/utils";
import { Ornament } from "./Ornament";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  tone?: "dark" | "light";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "dark",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("text-center", className)}>
      {eyebrow ? (
        <p
          className={cn(
            "text-[0.7rem] font-medium uppercase tracking-[0.42em]",
            tone === "light" ? "text-gold" : "text-sage",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={cn(
          "mt-4 font-display text-4xl font-light tracking-tight sm:text-5xl",
          tone === "light" ? "text-ivory" : "text-ink",
        )}
      >
        {title}
      </h2>
      <Ornament className="mt-5" />
      {description ? (
        <p
          className={cn(
            "mx-auto mt-6 max-w-xl text-sm leading-relaxed sm:text-base",
            tone === "light" ? "text-ivory/70" : "text-taupe",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
