import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  search?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, search, actions }: PageHeaderProps) {
  return (
    <div className="mb-6">
      <h1 className="truncate text-xl font-semibold text-heading">{title}</h1>
      {(search || actions) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {search}
          {actions && (
            <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div>
          )}
        </div>
      )}
    </div>
  );
}
