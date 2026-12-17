import type { Subscription } from "../../api/subscription";
import { nextPeriodStart } from "../../lib/plans";
import { cn, formatDate } from "../../lib/utils";

function Meter({ label, used, limit, hint }: { label: string; used: number; limit: number | null; hint: string }) {
  const share = limit ? Math.min(1, used / limit) : 0;
  const full = limit !== null && used >= limit;
  const near = !full && limit !== null && share >= 0.8;
  return (
    <div className="flex flex-col p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12.5px] font-medium text-body">{label}</p>
        {full && <span className="text-[11.5px] font-semibold text-danger">Limit reached</span>}
        {near && <span className="text-[11.5px] font-semibold text-warning">{Math.round(share * 100)}% used</span>}
      </div>
      <p className="mt-2 text-[22px] font-semibold tabular-nums tracking-tight text-heading">
        {used.toLocaleString("en-US")}
        <span className="ml-1 text-[13.5px] font-medium text-muted">
          {limit === null ? "· no limit" : `of ${limit.toLocaleString("en-US")}`}
        </span>
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-page"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit ?? undefined}
        aria-valuenow={used}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500",
            full ? "bg-danger" : near ? "bg-warning" : "bg-primary",
          )}
          style={{ width: `${limit === null ? 0 : Math.max(share * 100, used > 0 ? 2 : 0)}%` }}
        />
      </div>
      <p className="mt-2.5 text-[12px] text-muted">{hint}</p>
    </div>
  );
}

/** How much of the plan the workspace uses, with when the monthly AI allowance starts again. */
export function UsageMeters({ subscription }: { subscription: Subscription }) {
  const onTrial = subscription.plan === "trial";
  const resets = onTrial
    ? "AI messages count across the whole trial."
    : `AI messages reset on ${formatDate(nextPeriodStart(subscription.period_start).toISOString())}.`;
  return (
    <section aria-labelledby="usage-heading" className="mb-10">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="usage-heading" className="text-[17px] font-semibold tracking-tight text-heading">
            Usage
          </h2>
          <p className="mt-0.5 text-[13px] text-muted">{subscription.plan === null ? "This workspace has no limits." : resets}</p>
        </div>
      </div>
      <div className="grid divide-y divide-border rounded-xl border border-border bg-surface shadow-sm md:grid-cols-3 md:divide-x md:divide-y-0">
        <Meter label="Seats" used={subscription.seats_used} limit={subscription.seat_limit} hint="Active accounts that can sign in" />
        <Meter
          label="Open projects"
          used={subscription.open_projects}
          limit={subscription.project_limit}
          hint="Projects that are not closed"
        />
        <Meter
          label="SiteMargin AI messages"
          used={subscription.ai_messages_used}
          limit={subscription.ai_message_limit}
          hint={onTrial ? "Used in this trial" : "Used this month"}
        />
      </div>
    </section>
  );
}
