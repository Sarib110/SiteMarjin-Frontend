import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "primary";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-page border-border text-body",
  success: "bg-success-subtle border-success/30 text-success",
  warning: "bg-warning-subtle border-warning/30 text-warning",
  danger: "bg-danger-subtle border-danger/30 text-danger",
  primary: "bg-primary-subtle border-primary/40 text-heading",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  const classes = cn(
    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-normal uppercase tracking-wider border",
    toneClasses[tone]
  );
  return <span className={classes}>{children}</span>;
}
