import { cn } from "@/lib/utils";

export function BotanicalCorner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" fill="none" aria-hidden className={cn(className)}>
      <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        <path d="M8 212C46 168 72 138 112 112c26-17 52-40 68-72" />
        <path d="M110 114c-16-14-24-34-22-56 18 8 30 26 32 48" />
        <path d="M104 120c-20-4-36-16-46-34 18-2 36 6 48 22" />
        <path d="M118 108c14-16 32-24 52-24-6 18-22 32-42 36" />
        <path d="M126 100c2-22 12-40 30-52 4 20-4 40-20 54" />
        <path d="M96 128c-18 2-34-2-48-14 16-8 34-6 50 4" />
        <path d="M74 150c-16-2-30-10-40-24 16-2 32 4 44 16" />
        <path d="M88 136c-10 12-24 20-40 22 4-16 16-28 32-32" />
      </g>
      <circle cx="180" cy="40" r="2.2" fill="currentColor" />
      <circle cx="40" cy="176" r="1.6" fill="currentColor" />
    </svg>
  );
}
