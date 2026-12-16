import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Clock3, Receipt } from "lucide-react";
import { listPlans, requestPlan, type PaidPlanId, type Plan, type Subscription } from "../api/subscription";
import { useAuth } from "../context/AuthContext";
import { SUBSCRIPTION_QUERY_KEY, useSubscription } from "../hooks/useSubscription";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { PageSpinner } from "../components/ui/Spinner";
import { cn, formatDate } from "../lib/utils";

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

function amount(value: number | null, noun: string): string {
  return value === null ? `Unlimited ${noun}` : `${value.toLocaleString("en-US")} ${noun}`;
}

function planSubtitle(subscription: Subscription, trialDaysLeft: number | null): string {
  if (subscription.plan === null) return "Your workspace has no plan limits.";
  if (subscription.access !== "open") return subscription.message;
  if (subscription.plan === "trial") {
    const days = trialDaysLeft === 1 ? "1 day" : `${trialDaysLeft} days`;
    return `Free trial · ${days} left, until ${formatDate(subscription.trial_ends_at)}`;
  }
  const until = subscription.paid_until ? ` · paid until ${formatDate(subscription.paid_until)}` : "";
  return `${subscription.plan_name} plan${until}`;
}

function UsageMeter({ label, used, limit, hint }: { label: string; used: number; limit: number | null; hint: string }) {
  const share = limit ? Math.min(1, used / limit) : 0;
  const barTone = limit === null ? "bg-primary" : share >= 1 ? "bg-danger" : share >= 0.8 ? "bg-warning" : "bg-primary";
  return (
    <Card className="p-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-heading">
        {used.toLocaleString("en-US")}
        <span className="text-base font-medium text-muted">
          {limit === null ? " · no limit" : ` of ${limit.toLocaleString("en-US")}`}
        </span>
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-page">
        <div className={cn("h-full rounded-full transition-all", barTone)} style={{ width: `${share * 100}%` }} />
      </div>
      <p className="mt-2 text-[11.5px] text-muted">{hint}</p>
    </Card>
  );
}

interface OrderForm {
  plan: PaidPlanId;
  seats: string;
  billingCompany: string;
  billingEmail: string;
  billingAddress: string;
  taxNumber: string;
  notes: string;
}

export function PlanPage() {
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { subscription, trialDaysLeft } = useSubscription();
  const plans = useQuery({ queryKey: ["plans"], queryFn: listPlans });
  const canOrder = hasPermission("user.manage");

  const [form, setForm] = useState<OrderForm | null>(null);
  const [error, setError] = useState("");
  const [ordered, setOrdered] = useState("");

  const order = useMutation({
    mutationFn: (values: OrderForm) =>
      requestPlan({
        plan: values.plan,
        seats: values.seats ? Number(values.seats) : null,
        billing_company: values.billingCompany,
        billing_email: values.billingEmail,
        billing_address: values.billingAddress,
        tax_number: values.taxNumber,
        notes: values.notes,
      }),
    onSuccess: (request) => {
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
      setForm(null);
      setOrdered(`Thanks, we have your order for the ${request.plan_name} plan. The invoice goes to ${request.billing_email}.`);
    },
    onError: (err: Error) => setError(err.message),
  });

  if (!subscription || plans.isLoading) return <PageSpinner />;

  const limited = subscription.plan !== null;
  const aiHint = subscription.plan === "trial" ? "SiteMargin AI messages in this trial" : "SiteMargin AI messages this month";

  function openOrder(plan: Plan) {
    setError("");
    setOrdered("");
    setForm({
      plan: plan.id,
      seats: "",
      billingCompany: "",
      billingEmail: user?.email ?? "",
      billingAddress: "",
      taxNumber: "",
      notes: "",
    });
  }

  function update(field: keyof OrderForm, value: string) {
    setForm((current) => (current ? { ...current, [field]: value } : current));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    setError("");
    order.mutate(form);
  }

  const selectedPlan = plans.data?.find((plan) => plan.id === form?.plan);

  return (
    <div>
      <PageHeader title="Plan & usage" subtitle={planSubtitle(subscription, trialDaysLeft)} />

      {(ordered || subscription.open_request) && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/30 bg-primary-subtle px-4 py-3 text-[13px] text-heading">
          <Receipt className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            {ordered ||
              `Your order for the ${subscription.open_request?.plan_name} plan is with us. We'll email the invoice to ${subscription.open_request?.billing_email}; the plan switches on once it's paid.`}
          </span>
        </div>
      )}

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <UsageMeter label="Seats" used={subscription.seats_used} limit={subscription.seat_limit} hint="Accounts that can sign in" />
        <UsageMeter
          label="Open projects"
          used={subscription.open_projects}
          limit={subscription.project_limit}
          hint="Projects that are not closed"
        />
        <UsageMeter
          label="SiteMargin AI"
          used={subscription.ai_messages_used}
          limit={subscription.ai_message_limit}
          hint={aiHint}
        />
      </div>

      {limited && (
        <>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-heading">Plans</h2>
              <p className="mt-0.5 text-[13px] text-muted">
                Billed by invoice. Your data stays as it is when you change plans.
              </p>
            </div>
            {!canOrder && <p className="text-[13px] text-muted">Ask an administrator to order a plan.</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {(plans.data ?? []).map((plan) => {
              const current = plan.id === subscription.plan && subscription.access === "open";
              return (
                <Card key={plan.id} className={cn("flex flex-col p-5", current && "border-primary/50")}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-heading">{plan.name}</h3>
                    {current && <Badge tone="primary">Current</Badge>}
                  </div>
                  <p className="mt-1 text-[15px] font-medium text-heading">{plan.price ?? "Price on request"}</p>
                  <ul className="mt-4 flex flex-1 flex-col gap-2 text-[13px] text-body">
                    {plan.id === "custom" ? (
                      <li className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        Seats, projects and AI agreed with you
                      </li>
                    ) : (
                      [
                        amount(plan.seats, "seats"),
                        amount(plan.open_projects, "open projects"),
                        `${amount(plan.ai_messages_per_month, "SiteMargin AI messages")} a month`,
                      ].map((line) => (
                        <li key={line} className="flex gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          {line}
                        </li>
                      ))
                    )}
                  </ul>
                  {canOrder && (
                    <Button
                      variant={current ? "secondary" : "primary"}
                      className="mt-5 justify-center"
                      onClick={() => openOrder(plan)}
                    >
                      {current ? "Renew or add seats" : plan.id === "custom" ? "Talk to us" : `Choose ${plan.name}`}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      <Modal open={form !== null} title={`Order the ${selectedPlan?.name ?? ""} plan`} onClose={() => setForm(null)} size="lg">
        {form && (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <p className="flex items-start gap-2 text-[13px] text-muted">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
              We send an invoice to the billing email and switch the plan on once it is paid.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="order-plan" className="text-[10px] font-semibold uppercase tracking-wider text-heading">
                  Plan
                </label>
                <select
                  id="order-plan"
                  value={form.plan}
                  onChange={(e) => update("plan", e.target.value)}
                  className={selectClass}
                >
                  {(plans.data ?? []).map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                      {plan.price ? ` · ${plan.price}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                id="order-seats"
                label="Seats (optional)"
                type="number"
                min={1}
                max={10000}
                placeholder={selectedPlan?.seats ? `${selectedPlan.seats} included` : "How many people?"}
                value={form.seats}
                onChange={(e) => update("seats", e.target.value)}
              />
            </div>
            <Input
              id="order-company"
              label="Company on the invoice"
              value={form.billingCompany}
              onChange={(e) => update("billingCompany", e.target.value)}
              maxLength={500}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="order-email"
                label="Billing email"
                type="email"
                value={form.billingEmail}
                onChange={(e) => update("billingEmail", e.target.value)}
                maxLength={255}
                required
              />
              <Input
                id="order-tax"
                label="Tax / VAT number (optional)"
                value={form.taxNumber}
                onChange={(e) => update("taxNumber", e.target.value)}
                maxLength={500}
              />
            </div>
            <Input
              id="order-address"
              label="Billing address (optional)"
              value={form.billingAddress}
              onChange={(e) => update("billingAddress", e.target.value)}
              maxLength={500}
            />
            <Input
              id="order-notes"
              label="Notes (optional)"
              placeholder="Purchase order number, billing period, anything we should know"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              maxLength={500}
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" loading={order.isPending} className="justify-center">
              Send order
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
