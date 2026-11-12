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
        "rounded-xl border border-admin-border bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        className,
      )}
    >
      {eyebrow || title || action ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-admin-border px-5 py-4">
          <div>
            {eyebrow ? (
              <p className="text-[0.6rem] font-medium uppercase tracking-[0.24em] text-sage-dark">
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h2 className="mt-1 text-base font-semibold tracking-tight text-admin-ink">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-1 text-xs leading-relaxed text-admin-muted">{description}</p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
