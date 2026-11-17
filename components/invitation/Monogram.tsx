import { cn } from "@/lib/utils";
import {
  parseMonogram,
  type MonogramStyle,
  type ParsedMonogram,
} from "@/lib/templates/wedding-classic/monogram";

type MonogramProps = {
  text: string;
  monogramStyle?: MonogramStyle;
  variant?: "seal" | "footer";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const footerSizes = {
  sm: {
    frame: "h-16 w-16",
    classic: "text-2xl",
    botanical: "text-lg",
    stacked: "text-lg",
  },
  md: {
    frame: "h-28 w-28",
    classic: "text-5xl",
    botanical: "text-2xl",
    stacked: "text-2xl",
  },
  lg: {
    frame: "h-36 w-36",
    classic: "text-6xl",
    botanical: "text-3xl",
    stacked: "text-3xl",
  },
} as const;

function sealFontScale(text: string, monogramStyle: MonogramStyle) {
  const length = text.trim().length;
  const scale =
    length <= 3 ? 1 : length <= 5 ? 0.8 : length <= 8 ? 0.64 : length <= 10 ? 0.54 : 0.44;

  return monogramStyle === "stacked" ? scale * 0.78 : scale;
}

function MonogramGlyph({
  parsed,
  monogramStyle,
}: {
  parsed: ParsedMonogram;
  monogramStyle: MonogramStyle;
}) {
  if (parsed.kind === "single") {
    return (
      <span
        className={cn(
          "leading-none",
          monogramStyle === "classic"
            ? "font-seal"
            : "font-display uppercase tracking-[0.12em]",
        )}
      >
        {parsed.text}
      </span>
    );
  }

  if (monogramStyle === "classic") {
    return (
      <span className="inline-flex items-center justify-center gap-[0.06em] leading-none">
        <span>{parsed.left}</span>
        <span className="font-script text-[0.62em] leading-none">&amp;</span>
        <span>{parsed.right}</span>
      </span>
    );
  }

  if (monogramStyle === "botanical") {
    return (
      <span className="inline-flex items-center justify-center gap-[0.08em] font-display uppercase leading-none tracking-[0.12em]">
        <span>{parsed.left}</span>
        <span className="font-script text-[0.58em] normal-case tracking-normal">
          &amp;
        </span>
        <span>{parsed.right}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex flex-col items-center justify-center font-display leading-[0.9]">
      <span>{parsed.left}</span>
      <span className="font-script text-[0.5em] leading-none">&amp;</span>
      <span>{parsed.right}</span>
    </span>
  );
}

function BotanicalWreath({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden className={className}>
      <g
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M60 8C38 15 20 34 20 60s18 45 40 52" />
        <path d="M60 8c22 7 40 26 40 52s-18 45-40 52" />
      </g>
      <g fill="currentColor" opacity="0.5">
        <ellipse cx="34" cy="29" rx="4" ry="1.6" transform="rotate(-52 34 29)" />
        <ellipse cx="28" cy="43" rx="4.2" ry="1.7" transform="rotate(-24 28 43)" />
        <ellipse cx="24" cy="58" rx="4.2" ry="1.7" transform="rotate(-4 24 58)" />
        <ellipse cx="27" cy="74" rx="4.2" ry="1.7" transform="rotate(22 27 74)" />
        <ellipse cx="35" cy="89" rx="4" ry="1.6" transform="rotate(48 35 89)" />
        <ellipse cx="46" cy="100" rx="3.8" ry="1.5" transform="rotate(68 46 100)" />
        <ellipse cx="86" cy="29" rx="4" ry="1.6" transform="rotate(52 86 29)" />
        <ellipse cx="92" cy="43" rx="4.2" ry="1.7" transform="rotate(24 92 43)" />
        <ellipse cx="96" cy="58" rx="4.2" ry="1.7" transform="rotate(4 96 58)" />
        <ellipse cx="93" cy="74" rx="4.2" ry="1.7" transform="rotate(-22 93 74)" />
        <ellipse cx="85" cy="89" rx="4" ry="1.6" transform="rotate(-48 85 89)" />
        <ellipse cx="74" cy="100" rx="3.8" ry="1.5" transform="rotate(-68 74 100)" />
      </g>
      <g fill="currentColor">
        <circle cx="60" cy="8" r="1.4" />
        <circle cx="60" cy="112" r="1.4" />
      </g>
    </svg>
  );
}

export function Monogram({
  text,
  monogramStyle = "classic",
  variant = "footer",
  size = "md",
  className,
}: MonogramProps) {
  const parsed = parseMonogram(text);
  const sizes = footerSizes[size];

  if (variant === "seal") {
    return (
      <span
        className={cn(
          "inv-monogram-seal",
          monogramStyle === "classic" ? "font-seal" : "font-display",
          className,
        )}
        style={{ fontSize: `${sealFontScale(text, monogramStyle)}em` }}
        aria-hidden
      >
        <MonogramGlyph parsed={parsed} monogramStyle={monogramStyle} />
      </span>
    );
  }

  if (monogramStyle === "classic") {
    return (
      <span
        className={cn("inline-flex items-center justify-center gap-3 text-gold", className)}
        aria-hidden
      >
        {size !== "sm" ? (
          <span className="h-px w-6 bg-current opacity-40 sm:w-10" />
        ) : null}
        <span className={cn("font-seal leading-none", sizes.classic)}>
          <MonogramGlyph parsed={parsed} monogramStyle={monogramStyle} />
        </span>
        {size !== "sm" ? (
          <span className="h-px w-6 bg-current opacity-40 sm:w-10" />
        ) : null}
      </span>
    );
  }

  if (monogramStyle === "botanical") {
    return (
      <span
        className={cn(
          "relative inline-flex items-center justify-center text-gold",
          sizes.frame,
          className,
        )}
        aria-hidden
      >
        <BotanicalWreath className="absolute inset-0 h-full w-full text-gold/60" />
        <span className={cn("relative font-display leading-none", sizes.botanical)}>
          <MonogramGlyph parsed={parsed} monogramStyle={monogramStyle} />
        </span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center rounded-full border border-gold/50 text-gold",
        sizes.frame,
        className,
      )}
      aria-hidden
    >
      <span className="absolute inset-2 rounded-full border border-gold/25" />
      <span className={cn("relative font-display leading-none", sizes.stacked)}>
        <MonogramGlyph parsed={parsed} monogramStyle={monogramStyle} />
      </span>
    </span>
  );
}
