import { cn } from "@/lib/utils";

type SummaryItem = {
  label: string;
  value: React.ReactNode;
  hint?: string;
};

export function SummaryStrip({
  items,
  className,
}: {
  items: SummaryItem[];
  className?: string;
}) {
  const columns =
    items.length >= 4
      ? "lg:grid-cols-4"
      : items.length === 3
        ? "lg:grid-cols-3"
        : "lg:grid-cols-2";

  return (
    <div
      className={cn(
        "grid gap-3 rounded-2xl border border-admin-border/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:grid-cols-2",
        columns,
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl bg-admin-bg/70 px-4 py-3"
        >
          <p className="text-xs font-medium text-admin-muted">{item.label}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-admin-ink tabular-nums">
            {item.value}
          </p>
          {item.hint ? <p className="mt-0.5 text-xs text-admin-muted">{item.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}
