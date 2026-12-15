import Link from "next/link";
import { cn } from "@/lib/utils";

type KpiCardProps = {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  href?: string;
  className?: string;
};

export function KpiCard({ label, value, hint, icon, href, className }: KpiCardProps) {
  const content = (
    <div
      className={cn(
        "group flex h-full min-w-0 flex-col rounded-2xl border border-admin-border/80 bg-white p-4 shadow-[0_1px_2px_rgba(23,32,26,0.035)] transition duration-200 sm:p-5",
        href && "hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_14px_34px_-26px_rgba(23,32,26,0.45)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-[0.7rem] font-medium text-admin-muted">{label}</p>
        {icon ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-admin-bg text-admin-muted/80 transition group-hover:bg-sage-dark/10 group-hover:text-sage-dark">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-2xl font-semibold leading-none tracking-[-0.03em] text-admin-ink tabular-nums sm:text-3xl">
        {value}
      </p>
      {hint ? <p className="mt-2.5 text-xs leading-5 text-admin-muted">{hint}</p> : null}
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="block h-full rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-primary/15">
      {content}
    </Link>
  );
}
