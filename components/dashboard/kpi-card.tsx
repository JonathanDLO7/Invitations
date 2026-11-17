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
        "group flex h-full flex-col rounded-2xl border border-admin-border/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.035)] transition hover:border-slate-300/80 hover:shadow-[0_8px_30px_-24px_rgba(15,23,42,0.35)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-admin-muted">{label}</p>
        {icon ? <span className="text-admin-muted/60">{icon}</span> : null}
      </div>
      <p className="mt-2 text-3xl font-semibold leading-none tracking-tight text-admin-ink tabular-nums">
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs leading-5 text-admin-muted">{hint}</p> : null}
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="block h-full">
      {content}
    </Link>
  );
}
