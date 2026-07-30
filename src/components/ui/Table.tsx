import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className={cn("w-full border-collapse text-left text-sm", className)} {...props} />
    </div>
  );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b border-border bg-page px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted sm:px-4",
        className,
      )}
      {...props}
    />
  );
}

interface TdProps extends TdHTMLAttributes<HTMLTableCellElement> {
  truncate?: boolean;
}

export function Td({ className, truncate = true, children, title, ...props }: TdProps) {
  const textTitle = title ?? (typeof children === "string" || typeof children === "number" ? String(children) : undefined);

  return (
    <td
      className={cn(
        "border-b border-border px-3 py-3 align-middle text-body last:border-0 sm:px-4",
        truncate && "max-w-[14rem]",
        className,
      )}
      title={textTitle}
      {...props}
    >
      {truncate ? <div className="truncate">{children as ReactNode}</div> : children}
    </td>
  );
}

export function Tr({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cn("last:[&>td]:border-0 transition-colors duration-200 hover:bg-page", className)} {...props} />
  );
}
