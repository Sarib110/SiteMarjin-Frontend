import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
      <table className={cn("w-full border-collapse text-left text-[13.5px]", className)} {...props} />
    </div>
  );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b border-border bg-page/70 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.07em] text-muted",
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
  const textTitle =
    title ?? (typeof children === "string" || typeof children === "number" ? String(children) : undefined);

  return (
    <td
      className={cn(
        "border-b border-border px-4 py-3.5 align-middle text-body last:border-0",
        truncate && "max-w-[15rem]",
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
    <tr
      className={cn("transition-colors duration-150 hover:bg-page/60 last:[&>td]:border-0", className)}
      {...props}
    />
  );
}
