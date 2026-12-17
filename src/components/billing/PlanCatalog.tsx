import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import type { BillingInterval, CatalogPlan, TrialTerms } from "../../api/billing";
import type { PaidPlanId, Subscription } from "../../api/subscription";
import {
  PLAN_RANK,
  PLAN_TAGLINES,
  POPULAR_PLAN,
  anyYearlyPrices,
  intervalNoun,
  monthlyEquivalent,
  planFeatures,
  priceAmount,
  priceFor,
  runningCardSubscription,
} from "../../lib/plans";
import { CONTACT_EMAIL } from "../../lib/company";
import { cn } from "../../lib/utils";
import { Button } from "../ui/Button";
import { IntervalToggle } from "./IntervalToggle";

interface Action {
  label: string;
  variant: "primary" | "secondary";
  disabled?: boolean;
  onClick?: () => void;
}

const CARD_CLASS = "relative flex flex-col rounded-xl border bg-surface shadow-sm";

/** The free trial as one of the plans: what it includes, and the way into it from the demo. */
function TrialPlanCard({
  trial,
  subscription,
  demo,
  compact,
  onStartTrial,
}: {
  trial: TrialTerms;
  subscription: Subscription;
  demo: boolean;
  compact: boolean;
  onStartTrial: () => void;
}) {
  const current = !demo && subscription.plan === "trial";
  const ended = current && subscription.access !== "open";
  return (
    <div className={cn(CARD_CLASS, compact ? "p-5" : "p-6", demo ? "border-primary/60 ring-1 ring-primary/30" : "border-border")}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[15px] font-semibold text-heading">Free trial</h3>
        {current ? (
          <span className="rounded-full border border-border bg-page px-2.5 py-0.5 text-[11px] font-medium text-body">
            Your plan
          </span>
        ) : (
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary">Start here</span>
        )}
      </div>
      <p className="mt-1.5 min-h-[2.5rem] text-[12.5px] leading-snug text-muted">
        Try SiteMargin on your own projects, no card needed.
      </p>

      <div className="mt-4 min-h-[3.75rem]">
        <p className="flex items-baseline gap-1">
          <span className="text-[30px] font-semibold tracking-tight text-heading">Free</span>
          <span className="text-[13px] text-muted">/ {trial.days} days</span>
        </p>
        <p className="mt-0.5 text-[12px] text-muted">Then choose any plan</p>
      </div>

      {demo ? (
        <Button onClick={onStartTrial} className="mt-4 w-full">
          Start free trial
        </Button>
      ) : (
        <Button variant="secondary" disabled className="mt-4 w-full">
          {ended ? "Trial ended" : "Current plan"}
        </Button>
      )}

      <ul className="mt-6 flex flex-col gap-2.5 border-t border-border pt-5 text-[13px] text-body">
        {[
          `${trial.seats.toLocaleString("en-US")} seats`,
          `${trial.open_projects.toLocaleString("en-US")} open projects`,
          `${trial.ai_messages.toLocaleString("en-US")} SiteMargin AI messages`,
          "Budgets, commitments, change orders and forecasts",
        ].map((line) => (
          <li key={line} className="flex gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.25} />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The plans side by side, with what choosing each one would do for this workspace. The free trial is one of them in
 * the demo, where every plan leads to sign-up, and while the workspace is on its trial.
 */
export function PlanCatalog({
  plans,
  subscription,
  interval,
  onIntervalChange,
  cardEnabled,
  canManage,
  busyPlan,
  onChoose,
  onRequestInvoice,
  trial = null,
  demo = false,
  onStartTrial = () => undefined,
}: {
  trial?: TrialTerms | null;
  demo?: boolean;
  onStartTrial?: () => void;
  plans: CatalogPlan[];
  subscription: Subscription;
  interval: BillingInterval;
  onIntervalChange: (interval: BillingInterval) => void;
  cardEnabled: boolean;
  canManage: boolean;
  busyPlan: PaidPlanId | null;
  onChoose: (plan: CatalogPlan, interval: BillingInterval) => void;
  onRequestInvoice: (plan: PaidPlanId) => void;
}) {
  const running = runningCardSubscription(subscription);
  const yearly = cardEnabled && anyYearlyPrices(plans);
  const saving = Math.max(0, ...plans.map((plan) => plan.yearly_saving_percent ?? 0)) || null;
  const currentPlanId = demo ? null : subscription.access === "open" ? subscription.plan : null;
  const showTrial = trial !== null && (demo || subscription.plan === "trial");

  function action(plan: CatalogPlan): Action | null {
    if (demo) {
      // The demo is shared by every visitor, so nothing is bought or ordered from it: plans start with a trial.
      if (plan.id === "custom") {
        return {
          label: "Contact sales",
          variant: "secondary",
          onClick: () => window.location.assign(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("SiteMargin Custom plan")}`),
        };
      }
      return { label: "Start free trial", variant: "secondary", onClick: onStartTrial };
    }
    if (!canManage) return null;
    if (plan.id === "custom") return { label: "Contact sales", variant: "secondary", onClick: () => onRequestInvoice("custom") };
    const price = priceFor(plan, interval);
    if (!cardEnabled) {
      if (plan.id === currentPlanId) return { label: "Renew or add seats", variant: "secondary", onClick: () => onRequestInvoice(plan.id) };
      return {
        label: `Choose ${plan.name}`,
        variant: plan.id === POPULAR_PLAN ? "primary" : "secondary",
        onClick: () => onRequestInvoice(plan.id),
      };
    }
    if (!price) return { label: `Not offered ${interval === "year" ? "yearly" : "monthly"}`, variant: "secondary", disabled: true };
    if (running) {
      const samePlan = subscription.plan === plan.id;
      if (samePlan && running.interval === interval) return { label: "Current plan", variant: "secondary", disabled: true };
      const choose = () => onChoose(plan, interval);
      if (samePlan) return { label: `Switch to ${interval === "year" ? "yearly" : "monthly"}`, variant: "primary", onClick: choose };
      const upgrade = PLAN_RANK[plan.id] > PLAN_RANK[subscription.plan as PaidPlanId];
      return { label: upgrade ? `Upgrade to ${plan.name}` : `Downgrade to ${plan.name}`, variant: upgrade ? "primary" : "secondary", onClick: choose };
    }
    if (plan.id === currentPlanId && subscription.plan !== "trial") {
      return { label: "Pay by card", variant: "secondary", onClick: () => onChoose(plan, interval) };
    }
    return {
      label: `Choose ${plan.name}`,
      variant: plan.id === POPULAR_PLAN ? "primary" : "secondary",
      onClick: () => onChoose(plan, interval),
    };
  }

  return (
    <section aria-labelledby="plans-heading" className="mb-10 scroll-mt-6" id="plans">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="plans-heading" className="text-[17px] font-semibold tracking-tight text-heading">
            Plans
          </h2>
          <p className="mt-0.5 text-[13px] text-muted">
            {demo
              ? "Start with a free trial, then pick the plan that fits how you work. Change or cancel any time."
              : cardEnabled
                ? "Change or cancel any time. Upgrades take effect at once and are prorated."
                : "Billed by invoice. Your data stays as it is when you change plans."}
          </p>
        </div>
        {yearly && <IntervalToggle value={interval} onChange={onIntervalChange} savingPercent={saving} />}
      </div>

      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          showTrial ? "lg:grid-cols-3 min-[87.5rem]:grid-cols-5" : "xl:grid-cols-4",
        )}
      >
        {showTrial && trial && (
          <TrialPlanCard
            trial={trial}
            subscription={subscription}
            demo={demo}
            compact={showTrial}
            onStartTrial={onStartTrial}
          />
        )}
        {plans.map((plan) => {
          const price = cardEnabled ? priceFor(plan, interval) : null;
          const popular = plan.id === POPULAR_PLAN;
          const isCurrent = plan.id === currentPlanId && (!running || running.interval === interval || !yearly);
          const cta = action(plan);
          return (
            <div
              key={plan.id}
              className={cn(
                CARD_CLASS,
                showTrial ? "p-5" : "p-6",
                popular && !demo ? "border-primary/60 ring-1 ring-primary/30" : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-heading">{plan.name}</h3>
                {isCurrent ? (
                  <span className="rounded-full border border-border bg-page px-2.5 py-0.5 text-[11px] font-medium text-body">
                    Your plan
                  </span>
                ) : (
                  popular && (
                    <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary">
                      Most popular
                    </span>
                  )
                )}
              </div>
              <p className="mt-1.5 min-h-[2.5rem] text-[12.5px] leading-snug text-muted">{PLAN_TAGLINES[plan.id]}</p>

              <div className="mt-4 min-h-[3.75rem]">
                {plan.id === "custom" ? (
                  <p className="text-[26px] font-semibold tracking-tight text-heading">Let&apos;s talk</p>
                ) : price ? (
                  <>
                    <p className="flex items-baseline gap-1">
                      <span className="text-[30px] font-semibold tabular-nums tracking-tight text-heading">
                        {priceAmount(price)}
                      </span>
                      <span className="text-[13px] text-muted">/ {intervalNoun(interval)}</span>
                    </p>
                    {interval === "year" && <p className="mt-0.5 text-[12px] text-muted">{monthlyEquivalent(price)}</p>}
                  </>
                ) : (
                  <p className="text-[17px] font-semibold text-heading">{plan.price_label ?? "Price on request"}</p>
                )}
              </div>

              {cta ? (
                <Button
                  variant={cta.variant}
                  disabled={cta.disabled || (busyPlan !== null && busyPlan !== plan.id)}
                  loading={busyPlan === plan.id}
                  onClick={cta.onClick}
                  className="mt-4 w-full"
                >
                  {cta.label}
                </Button>
              ) : (
                <div className="mt-4 h-10" />
              )}

              <ul className="mt-6 flex flex-col gap-2.5 border-t border-border pt-5 text-[13px] text-body">
                {planFeatures(plan).map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.25} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-2 text-[12px] leading-relaxed text-muted">
        <p className="max-w-3xl">
          {cardEnabled ? (
            <>
              Prices exclude sales tax or VAT, which is added at checkout where it applies. Our order process is conducted by
              our online reseller Paddle.com, the Merchant of Record for all our orders. See the{" "}
              <Link to="/terms" className="underline underline-offset-2 hover:text-heading">
                terms
              </Link>{" "}
              and{" "}
              <Link to="/refunds" className="underline underline-offset-2 hover:text-heading">
                refund policy
              </Link>
              .
            </>
          ) : (
            "We send an invoice to your billing contact and switch the plan on once it is paid."
          )}
        </p>
        {cardEnabled && canManage && !demo && (
          <p>
            Prefer to pay by invoice or bank transfer?{" "}
            <button
              type="button"
              onClick={() => onRequestInvoice(running ? (subscription.plan as PaidPlanId) : "team")}
              className="cursor-pointer font-medium text-heading underline underline-offset-2 hover:no-underline"
            >
              Request an invoice
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
