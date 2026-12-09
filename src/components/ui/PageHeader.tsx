import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  search?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, search, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight text-heading">{title}</h1>
          {subtitle && <p className="mt-1 text-[13.5px] text-muted">{subtitle}</p>}
        </div>
        {actions && !search && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div>
        )}
      </div>

      {search && (
        <div className="flex flex-wrap items-center gap-2.5">
          {search}
          {actions && (
            <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div>
          )}
        </div>
      )}
    </div>
  );
}
