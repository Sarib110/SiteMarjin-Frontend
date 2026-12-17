import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { previewPlanChange, type BillingInterval, type CatalogPlan } from "../../api/billing";
import type { CardBilling } from "../../api/subscription";
import { formatMoney } from "../../lib/money";
import { intervalAdverb, intervalNoun, priceAmount, priceFor } from "../../lib/plans";
import { formatDate } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className={strong ? "text-[15px] font-semibold tabular-nums text-heading" : "text-[13.5px] tabular-nums text-heading"}>
        {value}
      </dd>
    </div>
  );
}

/** Confirms a change to a running card subscription, showing what Paddle will charge or credit right now. */
export function ChangePlanModal({
  target,
  billing,
  currentPlanName,
  saving,
  error,
  onConfirm,
  onClose,
}: {
  target: { plan: CatalogPlan; interval: BillingInterval } | null;
  billing: CardBilling | null;
  currentPlanName: string;
  saving: boolean;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const preview = useQuery({
    queryKey: ["billing-preview", target?.plan.id, target?.interval],
    queryFn: () => previewPlanChange({ plan: target!.plan.id, interval: target!.interval }),
    enabled: target !== null,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const price = target ? priceFor(target.plan, target.interval) : null;
  const data = preview.data;
  const card = billing?.card;
  const due = data ? formatMoney(Math.max(data.charge_now, 0), data.currency) : "";
  const confirmLabel = data && data.charge_now > 0 ? `Confirm and pay ${due}` : "Confirm change";

  return (
    <Modal open={target !== null} title="Confirm your plan change" onClose={onClose}>
      {target && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-page/60 px-4 py-3">
            <p className="text-[12px] text-muted">
              From {currentPlanName}
              {billing ? ` · ${intervalAdverb(billing.interval)}` : ""}
            </p>
            <p className="mt-0.5 text-[15px] font-semibold text-heading">
              To {target.plan.name} · {intervalAdverb(target.interval)}
              {price && (
                <span className="ml-2 font-medium text-muted">
                  {priceAmount(price)} / {intervalNoun(target.interval)}
                </span>
              )}
            </p>
          </div>

          {preview.isLoading && (
            <p className="flex items-center gap-2 py-4 text-[13px] text-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Calculating what this costs…
            </p>
          )}
          {preview.isError && (
            <p className="flex items-start gap-2 text-[13px] text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {(preview.error as Error).message}
            </p>
          )}
          {data && (
            <dl className="divide-y divide-border">
              <Row label="Due today (prorated)" value={due} strong />
              {data.credit > 0 && (
                <Row label="Credit for unused time" value={formatMoney(data.credit, data.currency)} />
              )}
              {data.next_amount !== null && (
                <Row
                  label={data.next_billed_at ? `Next bill on ${formatDate(data.next_billed_at)}` : "Next bill"}
                  value={formatMoney(data.next_amount, data.currency)}
                />
              )}
            </dl>
          )}

          <p className="text-[12px] leading-relaxed text-muted">
            {card ? `Charged to the card ending ${card.last4}. ` : "Charged to your card on file. "}
            Today&apos;s amount covers the new plan for the rest of this billing period, less the unused part of your current
            plan, and includes any tax that applies. The new limits apply as soon as you confirm.
          </p>
          {error && <p className="text-[13px] text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onConfirm} loading={saving} disabled={!data}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
