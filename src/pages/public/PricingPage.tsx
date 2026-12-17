import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";
import { fetchBillingConfig, fetchBillingPlans, type BillingInterval } from "../../api/billing";
import { IntervalToggle } from "../../components/billing/IntervalToggle";
import { PageSpinner } from "../../components/ui/Spinner";
import { DEMO_LINK } from "../../lib/demo";
import {
  PLAN_TAGLINES,
  POPULAR_PLAN,
  anyYearlyPrices,
  intervalNoun,
  monthlyEquivalent,
  planFeatures,
  priceAmount,
  priceFor,
} from "../../lib/plans";
import { cn } from "../../lib/utils";
import { CONTACT_EMAIL } from "../../lib/company";
import { PublicLayout } from "./PublicLayout";

const INCLUDED = [
  "Budgets, commitments, change orders and actual costs",
  "Forecasts and margin at completion for every project",
  "Portfolio reporting with CSV exports",
  "SiteMargin AI, grounded in your own project data",
  "Roles, permissions and approval rules",
  "A separate, isolated database for every workspace",
];

const FAQ = [
  {
    q: "How does the free trial work?",
    a: "Create a workspace and use SiteMargin with your own projects. No card is needed. When the trial ends, choose a plan to keep working; until then nothing is charged and your data stays.",
  },
  {
    q: "Can I change or cancel my plan later?",
    a: "Yes. Upgrades and downgrades apply straight away and are prorated, so you only pay the difference. If you cancel, your plan runs to the end of the period you paid for and won't renew.",
  },
  {
    q: "Who processes the payment?",
    a: "Paddle.com, our reseller and Merchant of Record. Paddle handles the checkout, sales tax and VAT, receipts and invoices. We never see or store your full card number.",
  },
  {
    q: "Can we pay by invoice or bank transfer?",
    a: `Yes. Choose "Request an invoice" on the Plan & billing page, or email ${CONTACT_EMAIL}. Custom plans are always invoiced.`,
  },
  {
    q: "What happens to our data if we stop paying?",
    a: "Your workspace becomes read-only: everyone can still sign in, view and export. Nothing is deleted when a plan ends, and choosing a plan again opens it straight back up.",
  },
];

/** Public pricing: the free trial to start with, then every plan with its price, monthly or yearly. */
export function PricingPage() {
  const plans = useQuery({ queryKey: ["billing-plans"], queryFn: fetchBillingPlans, staleTime: 300_000 });
  const config = useQuery({ queryKey: ["billing-config"], queryFn: fetchBillingConfig, staleTime: 300_000 });
  const [interval, setBillingInterval] = useState<BillingInterval>("month");
  const [openQuestion, setOpenQuestion] = useState<number | null>(0);

  const catalog = plans.data ?? [];
  const paidPlans = catalog.filter((plan) => plan.id !== "custom");
  const customPlan = catalog.find((plan) => plan.id === "custom");
  const trial = config.data?.trial;
  const yearly = anyYearlyPrices(catalog);
  const saving = Math.max(0, ...catalog.map((plan) => plan.yearly_saving_percent ?? 0)) || null;

  return (
    <PublicLayout>
      <section className="mx-auto max-w-[1160px] px-6 pb-10 pt-16 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A4E638]">Pricing</p>
        <h1 className="mx-auto mt-3 max-w-2xl text-[34px] font-semibold leading-tight tracking-tight text-white sm:text-[42px]">
          Protect every project&apos;s margin, at a price that fits your firm
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#9aa3b2]">
          Start with a free trial, no card needed. Pick monthly or yearly billing when you&apos;re ready, and change plans
          whenever your portfolio does.
        </p>
        {yearly && (
          <div className="mt-8 flex justify-center">
            <IntervalToggle value={interval} onChange={setBillingInterval} savingPercent={saving} dark />
          </div>
        )}
      </section>

      <section className="mx-auto max-w-[1160px] px-6">
        {plans.isLoading || config.isLoading ? (
          <PageSpinner />
        ) : plans.isError ? (
          <p className="py-10 text-center text-[14px] text-[#9aa3b2]">
            Prices could not be loaded right now. Please refresh the page, or email {CONTACT_EMAIL}.
          </p>
        ) : (
          <>
            <div className={cn("grid gap-4 md:grid-cols-2", trial ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
              {trial && (
                <div className="relative flex flex-col rounded-2xl border border-white/[0.08] bg-[#11151b] p-6">
                  <h2 className="text-[16px] font-semibold text-white">Free trial</h2>
                  <p className="mt-1.5 min-h-[2.5rem] text-[13px] leading-snug text-[#8a94a6]">
                    Try SiteMargin on your own projects before you pay anything.
                  </p>
                  <div className="mt-5 min-h-[4rem]">
                    <p className="flex items-baseline gap-1">
                      <span className="text-[34px] font-semibold tracking-tight text-white">$0</span>
                      <span className="text-[13px] text-[#8a94a6]">for {trial.days} days</span>
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#8a94a6]">No card needed</p>
                  </div>
                  <Link
                    to="/signup"
                    className="mt-5 flex h-10 items-center justify-center rounded-xl bg-[#A4E638] text-[13.5px] font-semibold text-[#0B0F12] transition-colors hover:bg-[#b5f052]"
                  >
                    Start free trial
                  </Link>
                  <FeatureList
                    lines={[
                      `${trial.seats.toLocaleString("en-US")} seats`,
                      `${trial.open_projects.toLocaleString("en-US")} open projects`,
                      `${trial.ai_messages.toLocaleString("en-US")} SiteMargin AI messages`,
                      "Every feature, on your own data",
                    ]}
                  />
                </div>
              )}
              {paidPlans.map((plan) => {
                const price = priceFor(plan, interval);
                const popular = plan.id === POPULAR_PLAN;
                return (
                  <div
                    key={plan.id}
                    className={cn(
                      "relative flex flex-col rounded-2xl border p-6",
                      popular
                        ? "border-[#A4E638]/50 bg-[#141921] shadow-[0_0_0_1px_rgba(164,230,56,0.25),0_24px_64px_rgba(0,0,0,0.45)]"
                        : "border-white/[0.08] bg-[#11151b]",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-[16px] font-semibold text-white">{plan.name}</h2>
                      {popular && (
                        <span className="rounded-full bg-[#A4E638] px-2.5 py-0.5 text-[11px] font-semibold text-[#0B0F12]">
                          Most popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 min-h-[2.5rem] text-[13px] leading-snug text-[#8a94a6]">{PLAN_TAGLINES[plan.id]}</p>
                    <div className="mt-5 min-h-[4rem]">
                      {price ? (
                        <>
                          <p className="flex items-baseline gap-1">
                            <span className="text-[34px] font-semibold tabular-nums tracking-tight text-white">
                              {priceAmount(price)}
                            </span>
                            <span className="text-[13px] text-[#8a94a6]">/ {intervalNoun(interval)}</span>
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#8a94a6]">
                            {interval === "year" ? monthlyEquivalent(price) : "Billed monthly, cancel any time"}
                          </p>
                        </>
                      ) : (
                        <p className="text-[20px] font-semibold text-white">{plan.price_label ?? "Price on request"}</p>
                      )}
                    </div>
                    <Link
                      to="/signup"
                      className="mt-5 flex h-10 items-center justify-center rounded-xl border border-white/[0.12] text-[13.5px] font-semibold text-white transition-colors hover:bg-white/[0.06]"
                    >
                      Get started
                    </Link>
                    <FeatureList lines={planFeatures(plan)} />
                  </div>
                );
              })}
            </div>
            {customPlan && (
              <div className="mt-4 flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-[#11151b] p-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-[16px] font-semibold text-white">
                    {customPlan.name} <span className="font-normal text-[#8a94a6]">· {PLAN_TAGLINES.custom}</span>
                  </h2>
                  <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#b5bcc8]">
                    {planFeatures(customPlan).map((line) => (
                      <li key={line} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A4E638]" strokeWidth={2.25} />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("SiteMargin Custom plan")}`}
                  className="flex h-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] px-6 text-[13.5px] font-medium text-white transition-colors hover:bg-white/[0.06]"
                >
                  Contact sales
                </a>
              </div>
            )}
          </>
        )}
        <p className="mx-auto mt-6 max-w-3xl text-center text-[12px] leading-relaxed text-[#7c8596]">
          Prices are in US dollars and exclude sales tax or VAT, which is added at checkout where it applies. Our order
          process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders.
          Paddle provides all customer service inquiries and handles returns.
        </p>
      </section>

      <section className="mx-auto mt-20 max-w-[1160px] px-6">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11151b] p-8 sm:p-10">
          <h2 className="text-[22px] font-semibold tracking-tight text-white">Every plan includes</h2>
          <ul className="mt-6 grid gap-x-8 gap-y-3 text-[14px] text-[#b5bcc8] sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map((line) => (
              <li key={line} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A4E638]" strokeWidth={2.25} />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-[760px] px-6 pb-20">
        <h2 className="text-center text-[22px] font-semibold tracking-tight text-white">Questions, answered</h2>
        <div className="mt-8 divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {FAQ.map((item, index) => {
            const open = openQuestion === index;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenQuestion(open ? null : index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[14.5px] font-medium text-white"
                >
                  {item.q}
                  <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#7c8596] transition-transform", open && "rotate-180")} />
                </button>
                {open && <p className="pb-5 text-[14px] leading-relaxed text-[#9aa3b2]">{item.a}</p>}
              </div>
            );
          })}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/signup"
            className="flex h-11 items-center rounded-xl bg-[#A4E638] px-5 text-[14px] font-semibold text-[#0B0F12] transition-colors hover:bg-[#b5f052]"
          >
            Start your free trial
          </Link>
          <Link
            to={DEMO_LINK}
            className="flex h-11 items-center rounded-xl border border-white/[0.12] px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/[0.06]"
          >
            Explore the demo
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}

function FeatureList({ lines }: { lines: string[] }) {
  return (
    <ul className="mt-6 flex flex-col gap-2.5 border-t border-white/[0.07] pt-5 text-[13px] text-[#b5bcc8]">
      {lines.map((line) => (
        <li key={line} className="flex gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A4E638]" strokeWidth={2.25} />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}
