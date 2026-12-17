import { useMemo, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Pause, Play, Receipt } from "lucide-react";
import {
  extendTrial,
  listOperatorWorkspaces,
  setWorkspacePaused,
  setWorkspacePlan,
  type OperatorWorkspace,
} from "../api/operator";
import { fetchBillingPlans } from "../api/billing";
import type { Access, PaidPlanId } from "../api/subscription";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/ui/PageHeader";
import { SummaryTile } from "../components/ui/SummaryTile";
import { SearchInput } from "../components/ui/SearchInput";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Spinner";
import { Table, Td, Th, Tr } from "../components/ui/Table";
import { formatDate } from "../lib/utils";

const OPERATOR_QUERY_KEY = ["operator", "workspaces"] as const;

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

const ACCESS_LABELS: Record<Access, { label: string; tone: "success" | "warning" | "danger" }> = {
  open: { label: "Active", tone: "success" },
  trial_ended: { label: "Trial ended", tone: "warning" },
  plan_expired: { label: "Plan expired", tone: "warning" },
  paused: { label: "Paused", tone: "danger" },
};

function usage(used: number | null, limit: number | null | undefined): string {
  return `${used ?? "—"} / ${limit === null || limit === undefined ? "∞" : limit}`;
}

/** A card subscription that still runs: Paddle owns its plan, so the console does not change it. */
function paidByCard(workspace: OperatorWorkspace): boolean {
  const status = workspace.subscription?.card_status;
  return Boolean(status && status !== "canceled");
}

function billingLabel(workspace: OperatorWorkspace): string {
  const subscription = workspace.subscription;
  if (!subscription) return "No limits";
  if (paidByCard(workspace)) return `Card · ${subscription.card_interval === "year" ? "yearly" : "monthly"}`;
  return subscription.plan === "trial" ? "Free trial" : "Invoice";
}

function endsOn(workspace: OperatorWorkspace): string {
  const subscription = workspace.subscription;
  if (!subscription) return "—";
  if (paidByCard(workspace)) {
    return subscription.card_cancel_at ? `Cancels ${formatDate(subscription.card_cancel_at)}` : "Renews by card";
  }
  const end = subscription.plan === "trial" ? subscription.trial_ends_at : subscription.paid_until;
  return end ? formatDate(end) : "Open-ended";
}

/** A date input's day, as the last second of that day in the operator's time zone. */
function endOfDay(day: string): string {
  return new Date(`${day}T23:59:59`).toISOString();
}

function optionalNumber(value: string): number | null {
  return value.trim() ? Number(value) : null;
}

interface PlanForm {
  workspace: OperatorWorkspace;
  plan: PaidPlanId;
  paidUntil: string;
  seats: string;
  projects: string;
  aiMessages: string;
}

type Dialog =
  | { kind: "plan"; form: PlanForm }
  | { kind: "trial"; workspace: OperatorWorkspace; days: string }
  | { kind: "pause"; workspace: OperatorWorkspace };

export function OperatorPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [error, setError] = useState("");

  const workspaces = useQuery({ queryKey: OPERATOR_QUERY_KEY, queryFn: listOperatorWorkspaces, enabled: !!user?.is_operator });
  const plans = useQuery({ queryKey: ["billing-plans"], queryFn: fetchBillingPlans, enabled: !!user?.is_operator });

  const change = useMutation({
    mutationFn: async (current: Dialog) => {
      if (current.kind === "plan") {
        const { form } = current;
        return setWorkspacePlan(form.workspace.id, {
          plan: form.plan,
          paid_until: form.paidUntil ? endOfDay(form.paidUntil) : null,
          seat_limit: optionalNumber(form.seats),
          project_limit: optionalNumber(form.projects),
          ai_message_limit: optionalNumber(form.aiMessages),
        });
      }
      if (current.kind === "trial") return extendTrial(current.workspace.id, Number(current.days));
      return setWorkspacePaused(current.workspace.id, !current.workspace.subscription?.paused);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OPERATOR_QUERY_KEY });
      setDialog(null);
    },
    onError: (err: Error) => setError(err.message),
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const items = workspaces.data ?? [];
    return term ? items.filter((w) => w.name.toLowerCase().includes(term) || w.slug.includes(term)) : items;
  }, [workspaces.data, search]);

  if (!user?.is_operator) return <Navigate to="/" replace />;
  if (workspaces.isLoading) return <PageSpinner />;

  const all = workspaces.data ?? [];
  const orders = all.filter((w) => w.open_request);
  const onTrial = all.filter((w) => w.subscription?.plan === "trial" && w.access === "open").length;
  const onPlan = all.filter((w) => w.subscription && w.subscription.plan !== "trial" && w.access === "open").length;
  const readOnly = all.filter((w) => w.access !== "open").length;

  function open(next: Dialog) {
    setError("");
    setDialog(next);
  }

  function openPlan(workspace: OperatorWorkspace) {
    const order = workspace.open_request;
    const current = workspace.subscription;
    const plan: PaidPlanId = order?.plan ?? (current && current.plan !== "trial" ? current.plan : "starter");
    open({
      kind: "plan",
      form: {
        workspace,
        plan,
        paidUntil: "",
        seats: order?.seats ? String(order.seats) : "",
        projects: "",
        aiMessages: "",
      },
    });
  }

  function updatePlanForm(field: keyof Omit<PlanForm, "workspace">, value: string) {
    setDialog((current) => (current?.kind === "plan" ? { ...current, form: { ...current.form, [field]: value } } : current));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!dialog) return;
    setError("");
    change.mutate(dialog);
  }

  const planDefaults = dialog?.kind === "plan" ? plans.data?.find((p) => p.id === dialog.form.plan) : undefined;
  const defaultHint = (value: number | null | undefined) =>
    value === null ? "Plan: no limit" : value === undefined ? "" : `Plan: ${value.toLocaleString("en-US")}`;

  return (
    <div>
      <PageHeader
        title="Operator console"
        subtitle="Every workspace with its trial or plan and usage. Switch a plan on once its invoice is paid."
        search={<SearchInput value={search} onChange={setSearch} placeholder="Search workspaces…" />}
      />

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <SummaryTile label="Workspaces" value={String(all.length)} />
        <SummaryTile label="On trial" value={String(onTrial)} />
        <SummaryTile label="On a plan" value={String(onPlan)} />
        <SummaryTile label="Read-only" value={String(readOnly)} tone={readOnly ? "text-warning" : undefined} />
        <SummaryTile label="Orders to invoice" value={String(orders.length)} tone={orders.length ? "text-primary" : undefined} />
      </div>

      {orders.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold tracking-tight text-heading">
            <Receipt className="h-4 w-4 text-primary" /> Orders to invoice
          </h2>
          <Table>
            <thead>
              <tr>
                <Th>Workspace</Th>
                <Th>Plan</Th>
                <Th>Invoice to</Th>
                <Th>Tax number</Th>
                <Th>Ordered by</Th>
                <Th>Date</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {orders.map((workspace) => {
                const order = workspace.open_request!;
                return (
                  <Tr key={order.id}>
                    <Td className="font-medium text-heading" title={`${workspace.name} (${workspace.slug})`}>
                      {workspace.name}
                    </Td>
                    <Td>
                      {order.plan_name}
                      {order.seats ? ` · ${order.seats} seats` : ""}
                    </Td>
                    <Td
                      truncate={false}
                      title={[order.billing_company, order.billing_email, order.billing_address, order.notes]
                        .filter(Boolean)
                        .join("\n")}
                    >
                      <div className="font-medium text-heading">{order.billing_company}</div>
                      <div className="text-[12px] text-muted">{order.billing_email}</div>
                    </Td>
                    <Td>{order.tax_number || "—"}</Td>
                    <Td className="max-w-[14rem]">{order.requested_by}</Td>
                    <Td>{formatDate(order.created_at)}</Td>
                    <Td className="text-right" truncate={false}>
                      <Button onClick={() => openPlan(workspace)}>Switch on</Button>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </section>
      )}

      <h2 className="mb-3 text-lg font-semibold tracking-tight text-heading">Workspaces</h2>
      {filtered.length === 0 ? (
        <EmptyState message={search ? "No workspaces match your search." : "No workspaces yet."} />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Workspace</Th>
              <Th>Plan</Th>
              <Th>Status</Th>
              <Th>Ends</Th>
              <Th>Seats</Th>
              <Th>Open projects</Th>
              <Th>AI messages</Th>
              <Th>Created</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((workspace) => {
              const subscription = workspace.subscription;
              const access = ACCESS_LABELS[workspace.access];
              const unreadable = workspace.seats_used === null ? "Could not read this workspace's database" : undefined;
              return (
                <Tr key={workspace.id}>
                  <Td truncate={false}>
                    <div className="font-medium text-heading">{workspace.name}</div>
                    <div className="font-mono text-[11.5px] text-muted">{workspace.slug}</div>
                  </Td>
                  <Td truncate={false} className="whitespace-nowrap">
                    <Badge tone={subscription ? "primary" : "neutral"}>{subscription?.plan_name ?? "No limits"}</Badge>
                    <div className="mt-1 text-[11.5px] text-muted">{billingLabel(workspace)}</div>
                  </Td>
                  <Td truncate={false} className="whitespace-nowrap">
                    {subscription?.card_status === "past_due" && workspace.access === "open" ? (
                      <Badge tone="warning">Payment failed</Badge>
                    ) : (
                      <Badge tone={access.tone}>{access.label}</Badge>
                    )}
                  </Td>
                  <Td>{endsOn(workspace)}</Td>
                  <Td title={unreadable}>{usage(workspace.seats_used, subscription?.seat_limit)}</Td>
                  <Td title={unreadable}>{usage(workspace.open_projects, subscription?.project_limit)}</Td>
                  <Td>{usage(workspace.ai_messages_used, subscription?.ai_message_limit)}</Td>
                  <Td>{formatDate(workspace.created_at)}</Td>
                  <Td truncate={false}>
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="secondary"
                        disabled={paidByCard(workspace)}
                        title={paidByCard(workspace) ? "Paid by card: the plan follows its Paddle subscription" : undefined}
                        onClick={() => openPlan(workspace)}
                      >
                        Plan
                      </Button>
                      {subscription?.plan === "trial" && (
                        <Button
                          variant="ghost"
                          icon={CalendarPlus}
                          title="Extend the trial"
                          aria-label={`Extend the trial of ${workspace.name}`}
                          onClick={() => open({ kind: "trial", workspace, days: "7" })}
                        />
                      )}
                      <Button
                        variant="ghost"
                        icon={subscription?.paused ? Play : Pause}
                        title={subscription?.paused ? "Resume" : "Pause"}
                        aria-label={`${subscription?.paused ? "Resume" : "Pause"} ${workspace.name}`}
                        onClick={() => open({ kind: "pause", workspace })}
                      />
                    </div>
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      )}

      <Modal
        open={dialog?.kind === "plan"}
        title={dialog?.kind === "plan" ? `Switch a plan on for ${dialog.form.workspace.name}` : ""}
        onClose={() => setDialog(null)}
        size="lg"
      >
        {dialog?.kind === "plan" && (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="op-plan" className="text-[10px] font-semibold uppercase tracking-wider text-heading">
                  Plan
                </label>
                <select
                  id="op-plan"
                  value={dialog.form.plan}
                  onChange={(e) => updatePlanForm("plan", e.target.value)}
                  className={selectClass}
                >
                  {(plans.data ?? []).map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                id="op-paid-until"
                label="Paid until (empty: open-ended)"
                type="date"
                value={dialog.form.paidUntil}
                onChange={(e) => updatePlanForm("paidUntil", e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="op-seats"
                label="Seats"
                type="number"
                min={1}
                placeholder={defaultHint(planDefaults?.seats)}
                value={dialog.form.seats}
                onChange={(e) => updatePlanForm("seats", e.target.value)}
              />
              <Input
                id="op-projects"
                label="Open projects"
                type="number"
                min={1}
                placeholder={defaultHint(planDefaults?.open_projects)}
                value={dialog.form.projects}
                onChange={(e) => updatePlanForm("projects", e.target.value)}
              />
              <Input
                id="op-ai"
                label="AI messages a month"
                type="number"
                min={1}
                placeholder={defaultHint(planDefaults?.ai_messages_per_month)}
                value={dialog.form.aiMessages}
                onChange={(e) => updatePlanForm("aiMessages", e.target.value)}
              />
            </div>
            <p className="text-[12.5px] text-muted">
              Leave a limit empty to use the plan&apos;s. Switching a plan on ends the trial, resumes a paused workspace
              and closes its open orders.
            </p>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" loading={change.isPending} className="justify-center">
              Switch plan on
            </Button>
          </form>
        )}
      </Modal>

      <Modal
        open={dialog?.kind === "trial"}
        title={dialog?.kind === "trial" ? `Extend the trial of ${dialog.workspace.name}` : ""}
        onClose={() => setDialog(null)}
      >
        {dialog?.kind === "trial" && (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Input
              id="op-trial-days"
              label="Extra days (1 to 90)"
              type="number"
              min={1}
              max={90}
              value={dialog.days}
              onChange={(e) => setDialog({ ...dialog, days: e.target.value })}
              required
            />
            <p className="text-[12.5px] text-muted">
              Days are added to the trial&apos;s end, or to today if it already ended
              {dialog.workspace.subscription?.trial_ends_at
                ? ` (now ${formatDate(dialog.workspace.subscription.trial_ends_at)})`
                : ""}
              .
            </p>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" loading={change.isPending} className="justify-center">
              Extend trial
            </Button>
          </form>
        )}
      </Modal>

      <Modal
        open={dialog?.kind === "pause"}
        title={
          dialog?.kind === "pause"
            ? `${dialog.workspace.subscription?.paused ? "Resume" : "Pause"} ${dialog.workspace.name}?`
            : ""
        }
        onClose={() => setDialog(null)}
      >
        {dialog?.kind === "pause" && (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <p className="text-[13.5px] text-body">
              {dialog.workspace.subscription?.paused
                ? "Its people can change data again, within their plan."
                : "Its people can still sign in, read and export, but nothing can change until you resume it."}
            </p>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button
              type="submit"
              variant={dialog.workspace.subscription?.paused ? "primary" : "danger"}
              loading={change.isPending}
              className="justify-center"
            >
              {dialog.workspace.subscription?.paused ? "Resume workspace" : "Pause workspace"}
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
