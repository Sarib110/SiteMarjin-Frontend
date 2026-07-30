import { cn } from "../../lib/utils";

interface SummaryTileProps {
  label: string;
  value: string;
  hint?: string;
  tone?: string;
  title?: string;
}

export function SummaryTile({ label, value, hint, tone, title }: SummaryTileProps) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface px-3 py-3 sm:px-4">
      <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-muted sm:text-xs">{label}</p>
      <p
        className={cn(
          "mt-1 truncate text-base font-semibold tabular-nums leading-tight tracking-tight text-heading sm:text-lg",
          tone,
        )}
        title={title ?? value}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 truncate text-[11px] text-muted sm:text-xs">{hint}</p>}
    </div>
  );
}
