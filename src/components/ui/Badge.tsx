import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "primary";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-page text-body",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
  primary: "bg-primary-subtle text-primary",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  const classes = cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", toneClasses[tone]);
  return <span className={classes}>{children}</span>;
}
