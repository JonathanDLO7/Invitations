import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
};

export function PageHeader({ eyebrow, title, description, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-sage-dark">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1.5 text-balance text-[1.65rem] font-semibold leading-tight tracking-[-0.025em] text-admin-ink sm:text-[1.85rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-admin-muted">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end [&_[data-slot=button]]:flex-1 sm:[&_[data-slot=button]]:flex-none">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
