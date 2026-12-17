import { CreditCard, FileText, Sparkles } from "lucide-react";
import type { Price } from "../../api/billing";
import type { CardBilling, Subscription } from "../../api/subscription";
import { intervalNoun, runningCardSubscription } from "../../lib/plans";
import { formatMoney } from "../../lib/money";
import { formatDate } from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

const CARD_BRANDS: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  american_express: "American Express",
  discover: "Discover",
  jcb: "JCB",
  diners_club: "Diners Club",
  union_pay: "UnionPay",
  maestro: "Maestro",
};

type Tone = "neutral" | "success" | "warning" | "danger" | "primary";

function status(subscription: Subscription): { label: string; tone: Tone } {
  const billing = subscription.card_billing;
  if (subscription.access === "paused") return { label: "Paused", tone: "warning" };
  if (subscription.access === "trial_ended") return { label: "Trial ended", tone: "danger" };
  if (billing?.status === "canceled" || subscription.access === "plan_expired") return { label: "Ended", tone: "danger" };
  if (billing?.status === "past_due") return { label: "Payment failed", tone: "danger" };
  if (billing?.cancel_at) return { label: `Cancels ${formatDate(billing.cancel_at)}`, tone: "warning" };
  if (subscription.plan === "trial") return { label: "Free trial", tone: "primary" };
  return { label: "Active", tone: "success" };
}

function renewalLine(subscription: Subscription, trialDaysLeft: number | null): string {
  const billing = subscription.card_billing;
  if (subscription.plan === null) return "Your workspace has no plan limits.";
  if (subscription.access === "paused") return subscription.message;
  if (billing?.status === "canceled") return "Your subscription has ended. Choose a plan to start again; your data is safe.";
  if (billing) {
    if (billing.cancel_at) return `You keep full access until ${formatDate(billing.cancel_at)}. It will not renew.`;
    if (billing.status === "past_due") return "Paddle is retrying the payment. Update your card to avoid interruption.";
    return billing.current_period_ends_at
      ? `Renews automatically on ${formatDate(billing.current_period_ends_at)}.`
      : "Renews automatically.";
  }
  if (subscription.plan === "trial") {
    if (subscription.access !== "open") return `Your trial ended on ${formatDate(subscription.trial_ends_at)}.`;
    const left = trialDaysLeft === 0 ? "ends today" : trialDaysLeft === 1 ? "1 day left" : `${trialDaysLeft} days left`;
    return `Ends on ${formatDate(subscription.trial_ends_at)} · ${left}.`;
  }
  return subscription.paid_until ? `Paid until ${formatDate(subscription.paid_until)}.` : "Runs until you change it.";
}

function priceLine(subscription: Subscription, price: Price | null): string {
  const billing = subscription.card_billing;
  if (billing?.status === "canceled") return "No active subscription";
  if (billing && price) return `${formatMoney(price.amount, price.currency)} / ${intervalNoun(billing.interval)}`;
  if (billing) return billing.interval === "year" ? "Billed yearly" : "Billed monthly";
  if (subscription.plan === "trial") return "Free";
  if (subscription.plan === null) return "Unlimited";
  return "Billed by invoice";
}

function CardOnFile({ billing }: { billing: CardBilling }) {
  const card = billing.card;
  if (!card) {
    return <p className="text-[13.5px] font-medium text-heading">Card on file with Paddle</p>;
  }
  const brand = CARD_BRANDS[card.brand] ?? "Card";
  const expiry =
    card.expiry_month && card.expiry_year
      ? `Expires ${String(card.expiry_month).padStart(2, "0")}/${card.expiry_year}`
      : null;
  return (
    <div>
      <p className="text-[13.5px] font-medium text-heading">
        {brand} <span className="tracking-[0.12em] text-muted">••••</span> {card.last4}
      </p>
      {expiry && <p className="mt-0.5 text-[12.5px] text-muted">{expiry}</p>}
    </div>
  );
}

/** The shared demo's stand-in for a plan: what the demo is, and the way to a workspace of one's own. */
function DemoSummary({ onStartTrial, onComparePlans }: { onStartTrial?: () => void; onComparePlans: () => void }) {
  return (
    <Card className="mb-10 grid overflow-hidden lg:grid-cols-[1fr_20rem]">
      <div className="p-6">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Current plan</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h2 className="text-[26px] font-semibold leading-none tracking-tight text-heading">Demo workspace</h2>
          <Badge tone="primary">Demo</Badge>
        </div>
        <p className="mt-3 text-[15px] font-medium text-heading">Sample projects, shared with other visitors</p>
        <p className="mt-1 text-[13.5px] text-muted">
          Explore everything here. When you want your own projects, start a free trial and pick a plan later.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button onClick={onStartTrial}>Start free trial</Button>
          <Button variant="secondary" onClick={onComparePlans}>
            Compare plans
          </Button>
        </div>
      </div>

      <div className="border-t border-border bg-page/50 p-6 lg:border-l lg:border-t-0">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Payment method</p>
        <div className="mt-3 flex items-start gap-3">
          <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border bg-surface">
            <Sparkles className="h-4 w-4 text-primary" />
          </span>
          <p className="text-[13px] text-body">Nothing to pay in the demo, and the free trial needs no card either.</p>
        </div>
        <p className="mt-4 text-[12px] leading-relaxed text-muted">
          Payments are processed securely by Paddle. We never see or store your full card number.
        </p>
      </div>
    </Card>
  );
}

/** The workspace's plan at a glance: what it is, what it costs, when it renews, and how it is paid. */
export function PlanSummary({
  subscription,
  trialDaysLeft,
  price,
  canManage,
  portalLoading,
  onChangePlan,
  onManageBilling,
  onCancel,
  demo = false,
  onStartTrial,
}: {
  demo?: boolean;
  onStartTrial?: () => void;
  subscription: Subscription;
  trialDaysLeft: number | null;
  price: Price | null;
  canManage: boolean;
  portalLoading: boolean;
  onChangePlan: () => void;
  onManageBilling: (target: "overview" | "payment_method") => void;
  onCancel: () => void;
}) {
  const badge = status(subscription);
  const billing = subscription.card_billing;
  const running = runningCardSubscription(subscription);
  const limited = subscription.plan !== null;
  if (demo) return <DemoSummary onStartTrial={onStartTrial} onComparePlans={onChangePlan} />;
  return (
    <Card className="mb-10 grid overflow-hidden lg:grid-cols-[1fr_20rem]">
      <div className="p-6">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Current plan</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h2 className="text-[26px] font-semibold leading-none tracking-tight text-heading">
            {subscription.plan === "trial" ? "Free trial" : subscription.plan_name}
          </h2>
          <Badge tone={badge.tone}>{badge.label}</Badge>
        </div>
        <p className="mt-3 text-[15px] font-medium tabular-nums text-heading">{priceLine(subscription, price)}</p>
        <p className="mt-1 text-[13.5px] text-muted">{renewalLine(subscription, trialDaysLeft)}</p>
        {canManage && limited && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Button onClick={onChangePlan}>{running ? "Change plan" : "Choose a plan"}</Button>
            {billing && (
              <Button variant="secondary" loading={portalLoading} onClick={() => onManageBilling("overview")}>
                Manage billing
              </Button>
            )}
            {running && !running.cancel_at && (
              <Button variant="ghost" className="text-muted" onClick={onCancel}>
                Cancel subscription
              </Button>
            )}
          </div>
        )}
        {!canManage && limited && (
          <p className="mt-6 text-[13px] text-muted">Only workspace administrators can change the plan or billing.</p>
        )}
      </div>

      <div className="border-t border-border bg-page/50 p-6 lg:border-l lg:border-t-0">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Payment method</p>
        <div className="mt-3 flex items-start gap-3">
          <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border bg-surface">
            {billing ? (
              <CreditCard className="h-4 w-4 text-heading" />
            ) : subscription.plan === "trial" ? (
              <Sparkles className="h-4 w-4 text-primary" />
            ) : (
              <FileText className="h-4 w-4 text-heading" />
            )}
          </span>
          {billing ? (
            <CardOnFile billing={billing} />
          ) : subscription.plan === "trial" ? (
            <p className="text-[13px] text-body">No card needed during the trial. You add one when you choose a plan.</p>
          ) : limited ? (
            <p className="text-[13px] text-body">Billed by invoice. Invoices go to your billing contact by email.</p>
          ) : (
            <p className="text-[13px] text-body">Nothing to pay.</p>
          )}
        </div>
        {running && canManage && (
          <Button
            variant="secondary"
            className="mt-4 w-full"
            loading={portalLoading}
            onClick={() => onManageBilling("payment_method")}
          >
            Update payment method
          </Button>
        )}
        <p className="mt-4 text-[12px] leading-relaxed text-muted">
          Payments are processed securely by Paddle. We never see or store your full card number.
        </p>
      </div>
    </Card>
  );
}
