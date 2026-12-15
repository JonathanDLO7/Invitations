import { cn } from "@/lib/utils";

export function SectionCard({
  eyebrow,
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "min-w-0 overflow-hidden rounded-2xl border border-admin-border/80 bg-white shadow-[0_1px_2px_rgba(23,32,26,0.035)]",
        className,
      )}
    >
      {eyebrow || title || action ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-admin-border/70 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-sage-dark">
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h2 className="mt-0.5 text-[0.95rem] font-semibold tracking-tight text-admin-ink">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-1 text-xs leading-5 text-admin-muted">{description}</p>
            ) : null}
          </div>
          {action ? <div className="max-w-full">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn("min-w-0 p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
