import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Clock3 } from "lucide-react";
import type { CatalogPlan } from "../../api/billing";
import { requestPlan, type PaidPlanId, type PlanRequest } from "../../api/subscription";
import { priceAmount } from "../../lib/plans";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

interface OrderForm {
  plan: PaidPlanId;
  seats: string;
  billingCompany: string;
  billingEmail: string;
  billingAddress: string;
  taxNumber: string;
  notes: string;
}

/** Orders a plan billed by invoice: the operator sends the invoice and switches the plan on once it is paid. */
export function InvoiceOrderModal({
  plan,
  plans,
  defaultEmail,
  onClose,
  onOrdered,
}: {
  plan: PaidPlanId | null;
  plans: CatalogPlan[];
  defaultEmail: string;
  onClose: () => void;
  onOrdered: (request: PlanRequest) => void;
}) {
  return (
    <Modal open={plan !== null} title="Request an invoice" onClose={onClose} size="lg">
      {plan && (
        <OrderFormBody key={plan} plan={plan} plans={plans} defaultEmail={defaultEmail} onOrdered={onOrdered} />
      )}
    </Modal>
  );
}

function OrderFormBody({
  plan,
  plans,
  defaultEmail,
  onOrdered,
}: {
  plan: PaidPlanId;
  plans: CatalogPlan[];
  defaultEmail: string;
  onOrdered: (request: PlanRequest) => void;
}) {
  const [form, setForm] = useState<OrderForm>({
    plan,
    seats: "",
    billingCompany: "",
    billingEmail: defaultEmail,
    billingAddress: "",
    taxNumber: "",
    notes: "",
  });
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
    onSuccess: onOrdered,
  });
  const selected = plans.find((p) => p.id === form.plan);

  function update(field: keyof OrderForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    order.mutate(form);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="flex items-start gap-2 text-[13px] text-muted">
        <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
        We email an invoice to your billing contact, payable by bank transfer, and switch the plan on once it is paid.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="order-plan" className="text-[10px] font-semibold uppercase tracking-wider text-heading">
            Plan
          </label>
          <select id="order-plan" value={form.plan} onChange={(e) => update("plan", e.target.value)} className={selectClass}>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.month ? ` · ${priceAmount(p.month)} a month` : p.price_label ? ` · ${p.price_label}` : ""}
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
          placeholder={selected?.seats ? `${selected.seats} included` : "How many people?"}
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
      {order.error && <p className="text-sm text-danger">{order.error.message}</p>}
      <Button type="submit" loading={order.isPending} className="justify-center">
        Send request
      </Button>
    </form>
  );
}
