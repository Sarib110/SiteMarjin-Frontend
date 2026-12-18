import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CalendarClock, CheckCircle2, CreditCard, Loader2, Lock, Receipt } from "lucide-react";
import {
  cancelSubscription,
  changePlan,
  fetchBillingConfig,
  fetchBillingPlans,
  keepSubscription,
  listInvoices,
  openBillingPortal,
  startCheckout,
  type BillingInterval,
  type CatalogPlan,
} from "../api/billing";
import type { PaidPlanId, PlanRequest } from "../api/subscription";
import { useAuth } from "../context/AuthContext";
import { SUBSCRIPTION_QUERY_KEY, useSubscription } from "../hooks/useSubscription";
import { DEMO_WORKSPACE, leaveDemoForSignup } from "../lib/demo";
import { openCheckout } from "../lib/paddle";
import { currentPrice, runningCardSubscription } from "../lib/plans";
import { formatDate } from "../lib/utils";
import { BillingHistory } from "../components/billing/BillingHistory";
import { BillingNotice } from "../components/billing/BillingNotice";
import { CancelSubscriptionModal } from "../components/billing/CancelSubscriptionModal";
import { ChangePlanModal } from "../components/billing/ChangePlanModal";
import { InvoiceOrderModal } from "../components/billing/InvoiceOrderModal";
import { PlanCatalog } from "../components/billing/PlanCatalog";
import { PlanSummary } from "../components/billing/PlanSummary";
import { UsageMeters } from "../components/billing/UsageMeters";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { PageSpinner } from "../components/ui/Spinner";

// After checkout, Paddle tells the API by webhook; the page re-reads the plan until it shows, for up to this long.
const ACTIVATION_POLL_MS = 2_500;
const ACTIVATION_TIMEOUT_MS = 90_000;

interface Activation {
  plan: PaidPlanId;
  planName: string;
  startedAt: number;
  timedOut: boolean;
}

interface Flash {
  tone: "success" | "danger";
  title: string;
  text?: string;
}

function scrollToPlans() {
  document.getElementById("plans")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function currentTheme(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function PlanPage() {
  const { user, workspaceSlug, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { subscription, trialDaysLeft } = useSubscription();
  const canManage = hasPermission("user.manage");

  const config = useQuery({ queryKey: ["billing-config"], queryFn: fetchBillingConfig, staleTime: 300_000 });
  const plans = useQuery({ queryKey: ["billing-plans"], queryFn: fetchBillingPlans, staleTime: 300_000 });
  const hasCardHistory = Boolean(subscription?.card_billing);
  const invoices = useQuery({
    queryKey: ["billing-invoices", workspaceSlug],
    queryFn: listInvoices,
    enabled: hasCardHistory,
  });

  const [intervalChoice, setIntervalChoice] = useState<BillingInterval | null>(null);
  const [busyPlan, setBusyPlan] = useState<PaidPlanId | null>(null);
  const [changeTarget, setChangeTarget] = useState<{ plan: CatalogPlan; interval: BillingInterval } | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [invoicePlan, setInvoicePlan] = useState<PaidPlanId | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [activation, setActivation] = useState<Activation | null>(null);
  const [flash, setFlash] = useState<Flash | null>(null);

  const running = subscription ? runningCardSubscription(subscription) : null;
  const activated = Boolean(
    activation && subscription?.plan === activation.plan && running && subscription.access === "open",
  );

  // After a payment, bring the "Activating your plan" notice at the top into view: the plan buttons are further down.
  const noticesRef = useRef<HTMLDivElement>(null);
  const activationStartedAt = activation?.startedAt;
  useEffect(() => {
    if (activationStartedAt) noticesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [activationStartedAt]);

  // Re-read the plan while a new card subscription is being switched on, then stop.
  useEffect(() => {
    if (!activation || activated || activation.timedOut) return;
    const timer = window.setInterval(() => {
      if (Date.now() - activation.startedAt > ACTIVATION_TIMEOUT_MS) {
        setActivation((current) => (current ? { ...current, timedOut: true } : current));
        return;
      }
      void queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["billing-invoices"] });
    }, ACTIVATION_POLL_MS);
    return () => window.clearInterval(timer);
  }, [activation, activated, queryClient]);

  /** A new action replaces whatever the page was last reporting. */
  function startAction() {
    setFlash(null);
    setActivation(null);
  }

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: ["billing-invoices"] });
  }

  const change = useMutation({
    mutationFn: changePlan,
    onSuccess: (_, choice) => {
      const name = plans.data?.find((p) => p.id === choice.plan)?.name ?? "new";
      setChangeTarget(null);
      setFlash({ tone: "success", title: `You're now on the ${name} plan`, text: "The new limits apply right away." });
      refresh();
    },
  });

  const cancel = useMutation({
    mutationFn: cancelSubscription,
    // The "ends on" notice that follows says what happens next and offers to keep the subscription.
    onSuccess: () => {
      setCancelOpen(false);
      refresh();
    },
  });

  const keep = useMutation({
    mutationFn: keepSubscription,
    onSuccess: () => {
      setFlash({ tone: "success", title: "Your subscription will renew as usual" });
      refresh();
    },
    onError: (err: Error) => setFlash({ tone: "danger", title: "We couldn't update your subscription", text: err.message }),
  });

  if (!subscription || plans.isLoading || config.isLoading) return <PageSpinner />;

  const catalog = plans.data ?? [];
  const cardEnabled = Boolean(config.data?.enabled && config.data.client_token);
  const interval: BillingInterval = intervalChoice ?? running?.interval ?? "month";
  const price = running ? currentPrice(catalog, running.price_id) : null;
  const limited = subscription.plan !== null;
  // The shared demo has no plan of its own, but shows every plan, the free trial first, so visitors can pick one.
  const demo = workspaceSlug === DEMO_WORKSPACE;
  const planName = subscription.plan_name;

  async function choose(plan: CatalogPlan, chosenInterval: BillingInterval) {
    startAction();
    change.reset();
    if (running) {
      setChangeTarget({ plan, interval: chosenInterval });
      return;
    }
    const token = config.data?.client_token;
    if (!cardEnabled || !token || !config.data) {
      setInvoicePlan(plan.id);
      return;
    }
    setBusyPlan(plan.id);
    try {
      const transactionId = await startCheckout({ plan: plan.id, interval: chosenInterval });
      await openCheckout(token, config.data.environment, transactionId, {
        email: user?.email,
        theme: currentTheme(),
        onCompleted: () =>
          setActivation({ plan: plan.id, planName: plan.name, startedAt: Date.now(), timedOut: false }),
      });
    } catch (err) {
      setFlash({
        tone: "danger",
        title: "The checkout could not be opened",
        text: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setBusyPlan(null);
    }
  }

  async function manageBilling(target: "overview" | "payment_method") {
    startAction();
    setPortalLoading(true);
    // Opened before the request so the browser treats it as the user's click rather than a pop-up.
    const tab = window.open("", "_blank");
    try {
      const portal = await openBillingPortal();
      const url = target === "payment_method" ? (portal.payment_method_url ?? portal.overview_url) : portal.overview_url;
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else {
        window.location.assign(url);
      }
    } catch (err) {
      tab?.close();
      setFlash({
        tone: "danger",
        title: "The billing portal could not be opened",
        text: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setPortalLoading(false);
    }
  }

  function ordered(request: PlanRequest) {
    setInvoicePlan(null);
    setFlash({
      tone: "success",
      title: "Thanks, we have your request",
      text: `We'll email the invoice for the ${request.plan_name} plan to ${request.billing_email}.`,
    });
  }

  const updateCard = canManage ? (
    <Button variant="secondary" loading={portalLoading} onClick={() => void manageBilling("payment_method")}>
      Update payment method
    </Button>
  ) : undefined;

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader title="Plan & billing" subtitle="Your subscription, usage, payment method and invoices." />

      <div ref={noticesRef} className="mb-6 flex scroll-mt-6 flex-col gap-3 empty:hidden">
        {activation &&
          (activated ? (
            <BillingNotice tone="success" icon={CheckCircle2} title={`Welcome to the ${activation.planName} plan`}>
              Your payment went through and the new limits apply now. Paddle has emailed your receipt.
            </BillingNotice>
          ) : activation.timedOut ? (
            <BillingNotice
              tone="info"
              icon={CheckCircle2}
              title="Your payment went through"
              action={
                <Button variant="secondary" onClick={refresh}>
                  Refresh
                </Button>
              }
            >
              Your plan is still being switched on. It usually takes under a minute.
            </BillingNotice>
          ) : (
            <BillingNotice tone="info" icon={Loader2} spin title={`Activating your ${activation.planName} plan…`}>
              Payment received. This takes a few seconds.
            </BillingNotice>
          ))}

        {flash && (
          <BillingNotice tone={flash.tone} icon={flash.tone === "success" ? CheckCircle2 : AlertCircle} title={flash.title}>
            {flash.text}
          </BillingNotice>
        )}

        {running?.status === "past_due" && subscription.access === "open" && (
          <BillingNotice tone="danger" icon={CreditCard} title="Your last payment didn't go through" action={updateCard}>
            Paddle will retry it automatically. Update your card to keep the {planName} plan without interruption.
          </BillingNotice>
        )}

        {running?.cancel_at && subscription.access === "open" && (
          <BillingNotice
            tone="warning"
            icon={CalendarClock}
            title={`Your subscription ends on ${formatDate(running.cancel_at)}`}
            action={
              canManage && (
                <Button
                  variant="secondary"
                  loading={keep.isPending}
                  onClick={() => {
                    startAction();
                    keep.mutate();
                  }}
                >
                  Keep subscription
                </Button>
              )
            }
          >
            The {planName} plan stays active until then. After that the workspace becomes read-only.
          </BillingNotice>
        )}

        {subscription.access !== "open" && !activation && (
          <BillingNotice
            tone="danger"
            icon={Lock}
            title="Your workspace is read-only"
            action={
              canManage &&
              subscription.access !== "paused" && <Button onClick={scrollToPlans}>Choose a plan</Button>
            }
          >
            {subscription.message}
          </BillingNotice>
        )}

        {subscription.open_request && !flash && (
          <BillingNotice
            tone="info"
            icon={Receipt}
            title={`Your invoice request for the ${subscription.open_request.plan_name} plan is with us`}
          >
            We'll email the invoice to {subscription.open_request.billing_email}. The plan switches on once it is paid.
          </BillingNotice>
        )}
      </div>

      <PlanSummary
        subscription={subscription}
        trialDaysLeft={trialDaysLeft}
        price={price}
        canManage={canManage}
        portalLoading={portalLoading}
        onChangePlan={scrollToPlans}
        onManageBilling={(target) => void manageBilling(target)}
        onCancel={() => {
          startAction();
          cancel.reset();
          setCancelOpen(true);
        }}
        demo={demo}
        onStartTrial={leaveDemoForSignup}
      />

      <UsageMeters subscription={subscription} />

      {(limited || demo) && (
        <PlanCatalog
          trial={config.data?.trial ?? null}
          demo={demo}
          onStartTrial={leaveDemoForSignup}
          plans={catalog}
          subscription={subscription}
          interval={interval}
          onIntervalChange={setIntervalChoice}
          cardEnabled={cardEnabled}
          canManage={canManage}
          busyPlan={busyPlan}
          onChoose={(plan, chosen) => void choose(plan, chosen)}
          onRequestInvoice={(plan) => {
            startAction();
            setInvoicePlan(plan);
          }}
        />
      )}

      {hasCardHistory && (
        <BillingHistory
          invoices={invoices.data ?? []}
          loading={invoices.isLoading}
          error={invoices.error ? invoices.error.message : ""}
        />
      )}

      <ChangePlanModal
        target={changeTarget}
        billing={running}
        currentPlanName={planName}
        saving={change.isPending}
        error={change.error ? change.error.message : ""}
        onConfirm={() => changeTarget && change.mutate({ plan: changeTarget.plan.id, interval: changeTarget.interval })}
        onClose={() => setChangeTarget(null)}
      />

      <CancelSubscriptionModal
        open={cancelOpen}
        planName={planName}
        periodEndsAt={running?.current_period_ends_at ?? null}
        saving={cancel.isPending}
        error={cancel.error ? cancel.error.message : ""}
        onConfirm={() => cancel.mutate()}
        onClose={() => setCancelOpen(false)}
      />

      <InvoiceOrderModal
        plan={invoicePlan}
        plans={catalog}
        defaultEmail={user?.email ?? ""}
        onClose={() => setInvoicePlan(null)}
        onOrdered={ordered}
      />
    </div>
  );
}
