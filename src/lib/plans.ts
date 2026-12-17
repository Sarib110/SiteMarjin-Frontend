import type { BillingInterval, CatalogPlan, Price } from "../api/billing";
import type { PaidPlanId, Subscription } from "../api/subscription";
import { formatMoney } from "./money";

/** Plans in order of size, to tell an upgrade from a downgrade. */
export const PLAN_RANK: Record<PaidPlanId, number> = { starter: 1, team: 2, business: 3, custom: 4 };

export const PLAN_TAGLINES: Record<PaidPlanId, string> = {
  starter: "For a small team running its first projects.",
  team: "For growing contractors with several live projects.",
  business: "For established firms running a full portfolio.",
  custom: "For groups that need their own limits and terms.",
};

/** The plan most teams choose, highlighted on the plan cards. */
export const POPULAR_PLAN: PaidPlanId = "team";

function count(value: number | null, noun: string): string {
  return value === null ? `Unlimited ${noun}` : `${value.toLocaleString("en-US")} ${noun}`;
}

/** What a plan includes, as short lines for a plan card. */
export function planFeatures(plan: CatalogPlan): string[] {
  if (plan.id === "custom") {
    return ["Seats, projects and AI agreed with you", "Invoice billing and purchase orders", "Priority onboarding and support"];
  }
  return [
    count(plan.seats, "seats"),
    count(plan.open_projects, "open projects"),
    `${count(plan.ai_messages_per_month, "SiteMargin AI messages")} a month`,
    "Budgets, commitments, change orders and forecasts",
  ];
}

export function priceFor(plan: CatalogPlan, interval: BillingInterval): Price | null {
  return interval === "year" ? plan.year : plan.month;
}

/** "$49" for the price itself; the interval is shown next to it. */
export function priceAmount(price: Price): string {
  return formatMoney(price.amount, price.currency);
}

/** For a yearly price, what it comes to per month, e.g. "$40.83 a month, billed yearly". */
export function monthlyEquivalent(price: Price): string {
  return `${formatMoney(Math.round(price.amount / 12), price.currency)} a month, billed yearly`;
}

export function intervalNoun(interval: BillingInterval): string {
  return interval === "year" ? "year" : "month";
}

export function intervalAdverb(interval: BillingInterval): string {
  return interval === "year" ? "Yearly" : "Monthly";
}

export function anyYearlyPrices(plans: CatalogPlan[]): boolean {
  return plans.some((plan) => plan.year !== null);
}

/** A card subscription that still runs and renews (or runs to its cancellation date). */
export function runningCardSubscription(subscription: Subscription) {
  const billing = subscription.card_billing;
  return billing && billing.status !== "canceled" ? billing : null;
}

/** The catalog price a card subscription pays, found by its Paddle price id. */
export function currentPrice(plans: CatalogPlan[], priceId: string): Price | null {
  for (const plan of plans) {
    if (plan.month?.price_id === priceId) return plan.month;
    if (plan.year?.price_id === priceId) return plan.year;
  }
  return null;
}

/** The first day of the next usage period (calendar month, UTC) after the period that started on this date. */
export function nextPeriodStart(periodStart: string): Date {
  const start = new Date(periodStart);
  return new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
}
