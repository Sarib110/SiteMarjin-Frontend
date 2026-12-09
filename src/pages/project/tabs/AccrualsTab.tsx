import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, RotateCcw } from "lucide-react";
import { createAccrual, listAccruals, reverseAccrual } from "../../../api/costControl";
import { listCostCodes } from "../../../api/costCodes";
import { listWbsNodes } from "../../../api/wbsNodes";
import { useAuth } from "../../../context/AuthContext";
import { CostTypeSelect } from "../../../components/CostTypeSelect";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { PageSpinner } from "../../../components/ui/Spinner";
import { SummaryTile } from "../../../components/ui/SummaryTile";
import { Table, Td, Th, Tr } from "../../../components/ui/Table";
import { formatCompactCurrency, formatCurrency, formatDate } from "../../../lib/utils";

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function AccrualsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canRecord = hasPermission("actual_cost.record");

  const [open, setOpen] = useState(false);
  const [wbsId, setWbsId] = useState("");
  const [costCodeId, setCostCodeId] = useState("");
  const [costType, setCostType] = useState("subcontract");
  const [periodMonth, setPeriodMonth] = useState(new Date().toISOString().slice(0, 7));
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["project-accruals", projectId],
    queryFn: () => listAccruals(projectId),
  });
  const wbsQuery = useQuery({
    queryKey: ["wbs-nodes", projectId, "options"],
    queryFn: () => listWbsNodes(projectId, 200, 0),
  });
  const ccQuery = useQuery({
    queryKey: ["cost-codes", "options"],
    queryFn: () => listCostCodes(200, 0),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["project-accruals", projectId] });
    queryClient.invalidateQueries({ queryKey: ["project-contract", projectId] });
    queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
  };

  const addMutation = useMutation({
    mutationFn: () =>
      createAccrual(projectId, {
        wbs_node_id: wbsId,
        cost_code_id: costCodeId,
        cost_type: costType,
        period_month: periodMonth,
        amount,
        description,
      }),
    onSuccess: () => {
      invalidate();
      setOpen(false);
      setAmount("");
      setDescription("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const reverseMutation = useMutation({
    mutationFn: (id: string) => reverseAccrual(id),
    onSuccess: invalidate,
  });

  if (query.isLoading) return <PageSpinner />;
  const items = query.data ?? [];
  const activeTotal = items
    .filter((i) => i.status === "active")
    .reduce((acc, i) => acc + Number(i.amount), 0);
  const reversedTotal = items
    .filter((i) => i.status === "reversed")
    .reduce((acc, i) => acc + Number(i.amount), 0);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    addMutation.mutate();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-heading">Monthly Cost Accruals (CVR)</h2>
          <p className="mt-0.5 text-xs text-muted">
            Capture unbilled work completed on site so monthly cost reports reflect true incurred cost, then reverse once the vendor invoice is posted.
          </p>
        </div>
        {canRecord && (
          <Button
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Record accrual
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SummaryTile
          label="Active Unbilled Accruals"
          value={formatCompactCurrency(String(activeTotal))}
          title={formatCurrency(String(activeTotal))}
          hint="Included in Total Incurred (CVR)"
          tone={activeTotal > 0 ? "text-warning" : undefined}
        />
        <SummaryTile
          label="Reversed Accruals"
          value={formatCompactCurrency(String(reversedTotal))}
          title={formatCurrency(String(reversedTotal))}
          hint="Cleared upon invoice posting"
        />
        <SummaryTile
          label="Total Entries"
          value={String(items.length)}
          hint={`${items.filter((i) => i.status === "active").length} active · ${items.filter((i) => i.status === "reversed").length} reversed`}
        />
      </div>

      {items.length === 0 ? (
        <EmptyState message="No monthly accruals recorded for this project yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Period</Th>
              <Th>WBS</Th>
              <Th>Cost Code</Th>
              <Th>Description</Th>
              <Th className="text-right">Amount</Th>
              <Th>Status</Th>
              {canRecord && <Th className="text-right">Action</Th>}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <Tr key={item.id}>
                <Td className="font-mono font-medium text-heading">{item.period_month}</Td>
                <Td className="font-mono text-xs">{item.wbs_code}</Td>
                <Td>
                  <span className="font-mono font-medium text-heading">{item.cost_code_code}</span>{" "}
                  <span className="text-xs text-muted">{item.cost_code_name}</span>
                </Td>
                <Td truncate={false} className="max-w-[20rem] text-xs">
                  {item.description}
                </Td>
                <Td className="whitespace-nowrap text-right font-mono font-medium tabular-nums text-heading">
                  {formatCurrency(item.amount)}
                </Td>
                <Td>
                  <Badge tone={item.status === "active" ? "warning" : "neutral"}>{item.status}</Badge>
                </Td>
                {canRecord && (
                  <Td className="text-right">
                    {item.status === "active" ? (
                      <button
                        type="button"
                        onClick={() => reverseMutation.mutate(item.id)}
                        disabled={reverseMutation.isPending}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-heading transition-colors hover:bg-page"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Reverse
                      </button>
                    ) : (
                      <span className="text-xs text-muted">
                        {item.reversed_on ? `Reversed ${formatDate(item.reversed_on)}` : "Reversed"}
                      </span>
                    )}
                  </Td>
                )}
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Record Monthly Accrual (Unbilled WIP)">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Reporting Period (YYYY-MM)"
              type="month"
              value={periodMonth}
              onChange={(e) => setPeriodMonth(e.target.value)}
              required
            />
            <Input
              label="Accrual Amount ($)"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="150000"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">WBS Package</label>
            <select value={wbsId} onChange={(e) => setWbsId(e.target.value)} className={selectClass} required>
              <option value="">Select WBS node...</option>
              {(wbsQuery.data?.items ?? []).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.code} — {w.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Cost Code</label>
              <select
                value={costCodeId}
                onChange={(e) => setCostCodeId(e.target.value)}
                className={selectClass}
                required
              >
                <option value="">Select cost code...</option>
                {(ccQuery.data?.items ?? []).map((cc) => (
                  <option key={cc.id} value={cc.id}>
                    {cc.code} — {cc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Cost Type</label>
              <CostTypeSelect value={costType} onChange={setCostType} />
            </div>
          </div>
          <Input
            label="Work Certified / Basis"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Site work certified by QS, awaiting vendor IPC"
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addMutation.isPending}>
              {addMutation.isPending ? "Recording..." : "Save accrual"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
