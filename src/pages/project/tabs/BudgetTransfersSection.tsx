import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeftRight } from "lucide-react";
import { createBudgetTransfer, listBudgetTransfers } from "../../../api/costControl";
import { listBudgetLines } from "../../../api/budgetLines";
import { listCostCodes } from "../../../api/costCodes";
import { listWbsNodes } from "../../../api/wbsNodes";
import { useAuth } from "../../../context/AuthContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Table, Td, Th, Tr } from "../../../components/ui/Table";
import { formatCurrency, formatDate } from "../../../lib/utils";

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function BudgetTransfersSection({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canManage = hasPermission("budget.manage");

  const [open, setOpen] = useState(false);
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const transfers = useQuery({
    queryKey: ["budget-transfers", projectId],
    queryFn: () => listBudgetTransfers(projectId),
  });

  const allLines = useQuery({
    queryKey: ["budget-lines", projectId, "all-for-transfer"],
    queryFn: () => listBudgetLines(projectId, 200, 0),
  });
  const costCodesQuery = useQuery({
    queryKey: ["cost-codes", "options"],
    queryFn: () => listCostCodes(200, 0),
  });
  const wbsNodesQuery = useQuery({
    queryKey: ["wbs-nodes", projectId, "options"],
    queryFn: () => listWbsNodes(projectId, 200, 0),
  });

  const ccById = new Map((costCodesQuery.data?.items ?? []).map((cc) => [cc.id, cc]));
  const wbsById = new Map((wbsNodesQuery.data?.items ?? []).map((w) => [w.id, w]));

  const lineLabel = (line: { wbs_node_id: string; cost_code_id: string; cost_type: string }) => {
    const wbs = wbsById.get(line.wbs_node_id);
    const cc = ccById.get(line.cost_code_id);
    return `${wbs?.code ?? "WBS"} · ${cc ? `${cc.code} ${cc.name}` : "Cost Code"} (${line.cost_type})`;
  };

  const transferMutation = useMutation({
    mutationFn: () =>
      createBudgetTransfer(projectId, {
        from_budget_line_id: fromId,
        to_budget_line_id: toId,
        amount,
        reason,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget-transfers", projectId] });
      queryClient.invalidateQueries({ queryKey: ["budget-lines", projectId] });
      queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
      setOpen(false);
      setFromId("");
      setToId("");
      setAmount("");
      setReason("");
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    transferMutation.mutate();
  }

  const lines = allLines.data?.items ?? [];
  const rows = transfers.data ?? [];

  return (
    <div className="mt-8 border-t border-border pt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-heading">Zero-Sum Budget Transfers &amp; Contingency Drawdowns</h3>
          <p className="mt-0.5 text-xs text-muted">
            Reallocate approved budget between cost lines with net project budget impact of $0.00 and full revision audit trail.
          </p>
        </div>
        {canManage && lines.length >= 2 && (
          <Button
            variant="secondary"
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Transfer budget
          </Button>
        )}
      </div>

      {rows.length > 0 && (
        <Table>
          <thead>
            <tr>
              <Th>Transfer #</Th>
              <Th>From Line</Th>
              <Th>To Line</Th>
              <Th className="text-right">Amount</Th>
              <Th>Reason</Th>
              <Th>Date</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <Tr key={t.id}>
                <Td className="font-mono font-medium text-heading">{t.transfer_number}</Td>
                <Td className="text-xs">{t.from_label}</Td>
                <Td className="text-xs text-heading">{t.to_label}</Td>
                <Td className="whitespace-nowrap text-right font-mono font-medium tabular-nums text-heading">
                  {formatCurrency(t.amount)}
                </Td>
                <Td truncate={false} className="max-w-[18rem] text-xs">
                  {t.reason}
                </Td>
                <Td className="whitespace-nowrap text-xs">{formatDate(t.created_at)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Zero-Sum Budget Transfer">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <p className="text-xs text-danger">{error}</p>}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Source Budget Line (Deduct From)</label>
            <select value={fromId} onChange={(e) => setFromId(e.target.value)} className={selectClass} required>
              <option value="">Select source line...</option>
              {lines.map((line) => (
                <option key={line.id} value={line.id}>
                  {lineLabel(line)} — Avail: {formatCurrency(line.current_amount)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Destination Budget Line (Add To)</label>
            <select value={toId} onChange={(e) => setToId(e.target.value)} className={selectClass} required>
              <option value="">Select destination line...</option>
              {lines.map((line) => (
                <option key={line.id} value={line.id}>
                  {lineLabel(line)} ({formatCurrency(line.current_amount)})
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Transfer Amount ($)"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100000"
            required
          />
          <Input
            label="Commercial Justification"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Contingency drawdown to cover structural steel escalation"
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={transferMutation.isPending}>
              {transferMutation.isPending ? "Transferring..." : "Execute transfer"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
