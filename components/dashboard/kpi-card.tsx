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
        "group flex h-full flex-col rounded-xl border border-admin-border bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.62rem] font-medium uppercase tracking-[0.22em] text-admin-muted">
          {label}
        </p>
        {icon ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-sage-dark transition group-hover:bg-slate-100">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-admin-ink tabular-nums">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs leading-relaxed text-admin-muted">{hint}</p> : null}
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="block h-full">
      {content}
    </Link>
  );
}
