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
    <div className="group relative min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:border-border-hover sm:p-5">
      <p className="truncate text-[11px] font-medium uppercase tracking-[0.07em] text-muted">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 truncate text-xl font-semibold tabular-nums leading-none tracking-tight text-heading sm:text-2xl",
          tone,
        )}
        title={title ?? value}
      >
        {value}
      </p>
      {hint && (
        <p className="mt-2 truncate text-[11.5px] text-muted">{hint}</p>
      )}
    </div>
  );
}
