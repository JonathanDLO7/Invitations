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
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : items.length === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2";

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-2.5 rounded-2xl border border-admin-border/80 bg-white p-3 shadow-[0_1px_2px_rgba(23,32,26,0.03)] sm:gap-3",
        columns,
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0 rounded-xl bg-admin-bg/75 px-3.5 py-3 sm:px-4">
          <p className="truncate text-[0.7rem] font-medium text-admin-muted">{item.label}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-admin-ink tabular-nums">
            {item.value}
          </p>
          {item.hint ? <p className="mt-0.5 text-xs text-admin-muted">{item.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}
