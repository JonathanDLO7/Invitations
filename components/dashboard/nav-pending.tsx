"use client";

import { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";

export function NavPending({ className }: { className?: string }) {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden
      className={cn(
        "h-1.5 w-1.5 shrink-0 rounded-full bg-admin-accent transition-opacity",
        pending ? "animate-pulse opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
