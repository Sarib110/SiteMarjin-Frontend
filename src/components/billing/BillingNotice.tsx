import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

type Tone = "info" | "success" | "warning" | "danger";

const toneClasses: Record<Tone, { box: string; icon: string }> = {
  info: { box: "border-primary/30 bg-primary-subtle", icon: "text-primary" },
  success: { box: "border-success/30 bg-success-subtle", icon: "text-success" },
  warning: { box: "border-warning/30 bg-warning-subtle", icon: "text-warning" },
  danger: { box: "border-danger/30 bg-danger-subtle", icon: "text-danger" },
};

/** A one-line notice at the top of Plan & billing: what happened, and the one thing to do about it. */
export function BillingNotice({
  tone,
  icon: Icon,
  title,
  children,
  action,
  spin = false,
}: {
  tone: Tone;
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Turn the icon while something is still happening. */
  spin?: boolean;
}) {
  const classes = toneClasses[tone];
  return (
    <div
      role="status"
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border px-4 py-3.5", classes.box)}
    >
      <Icon className={cn("h-[18px] w-[18px] shrink-0", classes.icon, spin && "animate-spin")} strokeWidth={2} />
      <div className="min-w-[14rem] flex-1">
        <p className="text-[13.5px] font-semibold text-heading">{title}</p>
        {children && <p className="mt-0.5 text-[13px] text-body">{children}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
