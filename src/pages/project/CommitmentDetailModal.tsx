import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { approveCommitment, cancelCommitment, closeCommitment, getCommitment } from "../../api/commitments";
import { getApprovalThresholds } from "../../api/approvals";
import {
  approveChangeOrder,
  createChangeOrder,
  listChangeOrders,
  rejectChangeOrder,
  type ChangeOrderLineInput,
} from "../../api/changeOrders";
import { listWbsNodes } from "../../api/wbsNodes";
import { useAuth } from "../../context/AuthContext";
import type { CostCode } from "../../api/costCodes";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { CostTypeSelect } from "../../components/CostTypeSelect";
import { UnitSelect } from "../../components/UnitSelect";
import { formatCurrency } from "../../lib/utils";

interface Props {
  commitmentId: string;
  projectId: string;
  costCodes: CostCode[];
  onClose: () => void;
}

const emptyLine = (): ChangeOrderLineInput => ({
  wbs_node_id: "",
  cost_code_id: "",
  cost_type: "",
  quantity: "",
  unit: "",
  amount: "",
  description: "",
});

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function CommitmentDetailModal({ commitmentId, projectId, costCodes, onClose }: Props) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [coOpen, setCoOpen] = useState(false);
  const [coNumber, setCoNumber] = useState("");
  const [coLines, setCoLines] = useState<ChangeOrderLineInput[]>([emptyLine()]);
  const [error, setError] = useState("");

  const commitment = useQuery({ queryKey: ["commitments", commitmentId], queryFn: () => getCommitment(commitmentId) });
  const thresholds = useQuery({ queryKey: ["approval-thresholds"], queryFn: getApprovalThresholds });
  const changeOrders = useQuery({
    queryKey: ["change-orders", commitmentId],
    queryFn: () => listChangeOrders(commitmentId),
  });
  const wbsNodes = useQuery({
    queryKey: ["wbs-nodes", projectId, "options"],
    queryFn: () => listWbsNodes(projectId, 200, 0),
  });
  const activeWbs = (wbsNodes.data?.items ?? []).filter((node) => node.is_active);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["commitments", commitmentId] });
    queryClient.invalidateQueries({ queryKey: ["commitments", projectId] });
    queryClient.invalidateQueries({ queryKey: ["change-orders", commitmentId] });
    queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
  };

  const approveMutation = useMutation({
    mutationFn: () => approveCommitment(commitmentId),
    onSuccess: () => {
      invalidate();
      onClose();
    },
  });
  const cancelMutation = useMutation({
    mutationFn: () => cancelCommitment(commitmentId),
    onSuccess: () => {
      invalidate();
      onClose();
    },
  });
  const closeMutation = useMutation({
    mutationFn: () => closeCommitment(commitmentId),
    onSuccess: () => {
      invalidate();
      onClose();
    },
  });

  const createCoMutation = useMutation({
    mutationFn: () => createChangeOrder(commitmentId, { change_order_number: coNumber, lines: coLines }),
    onSuccess: () => {
      invalidate();
      setCoOpen(false);
      setCoNumber("");
      setCoLines([emptyLine()]);
      setError("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const approveCoMutation = useMutation({ mutationFn: (id: string) => approveChangeOrder(id), onSuccess: invalidate });
  const rejectCoMutation = useMutation({ mutationFn: (id: string) => rejectChangeOrder(id), onSuccess: invalidate });

  if (!commitment.data) return null;
  const data = commitment.data;
  const needsHighValueForCommitment =
    thresholds.data != null && Number(data.total_amount) >= Number(thresholds.data.commitment);
  const canApproveCommitment =
    hasPermission("commitment.manage") &&
    (!needsHighValueForCommitment || hasPermission("high_value.approve"));

  function costCodeLabel(id: string): string {
    const match = costCodes.find((c) => c.id === id);
    return match ? `${match.code} · ${match.name}` : id;
  }

  function wbsLabel(id: string): string {
    const match = wbsNodes.data?.items.find((node) => node.id === id);
    return match ? `${match.code} · ${match.name}` : id;
  }

  function updateCoLine(index: number, patch: Partial<ChangeOrderLineInput>) {
    setCoLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  return (
    <Modal open title={`${data.commitment_number} · ${data.vendor_name}`} onClose={onClose} size="lg">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Badge tone={data.status === "approved" ? "success" : data.status === "cancelled" ? "danger" : "neutral"}>
            {data.status}
          </Badge>
          <div className="text-right text-sm">
            <p className="font-semibold text-heading">{formatCurrency(data.total_amount)} gross</p>
            {Number(data.retention_percent) > 0 && (
              <p className="text-xs text-muted">
                {data.retention_percent}% retained · {formatCurrency(data.retention_amount)} · net{" "}
                {formatCurrency(data.net_amount)}
              </p>
            )}
          </div>
        </div>

        <ul className="flex flex-col gap-1.5 text-sm">
          {data.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span className="text-body">
                {wbsLabel(line.wbs_node_id)} · {costCodeLabel(line.cost_code_id)} ·{" "}
                <span className="capitalize">{line.cost_type}</span> · {line.quantity} {line.unit}
              </span>
              <span className="shrink-0 text-heading">{formatCurrency(line.amount)}</span>
            </li>
          ))}
        </ul>

        {hasPermission("commitment.manage") && (
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              {data.status === "draft" && (
                <Button
                  onClick={() => approveMutation.mutate()}
                  disabled={approveMutation.isPending || !canApproveCommitment}
                >
                  Approve
                </Button>
              )}
              {data.status === "approved" && (
                <Button onClick={() => closeMutation.mutate()} disabled={closeMutation.isPending}>
                  Close
                </Button>
              )}
              {data.status !== "closed" && data.status !== "cancelled" && (
                <Button variant="danger" onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending}>
                  Cancel
                </Button>
              )}
            </div>
            {data.status === "draft" && needsHighValueForCommitment && !hasPermission("high_value.approve") && (
              <p className="text-xs text-danger">This amount requires the high_value.approve permission.</p>
            )}
          </div>
        )}

        <div className="border-t border-border pt-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-heading">Change orders</h3>
            {hasPermission("change_order.manage") && data.status !== "cancelled" && (
              <button
                type="button"
                onClick={() => setCoOpen(true)}
                className="cursor-pointer text-xs font-medium text-primary hover:underline"
              >
                <Plus className="mr-1 inline h-3 w-3" /> New
              </button>
            )}
          </div>

          {changeOrders.data?.items.length ? (
            <ul className="flex flex-col gap-2">
              {changeOrders.data.items.map((co) => (
                <li
                  key={co.id}
                  className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-heading">{co.change_order_number}</p>
                    <p className="text-xs text-muted">{formatCurrency(co.total_amount)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={co.status === "approved" ? "success" : co.status === "rejected" ? "danger" : "warning"}
                    >
                      {co.status}
                    </Badge>
                    {hasPermission("change_order.approve") && co.status === "pending" && (
                      <>
                        {thresholds.data != null &&
                          Math.abs(Number(co.total_amount)) >= Number(thresholds.data.change_order) &&
                          !hasPermission("high_value.approve") && (
                            <span className="text-xs text-danger">Needs high-value approval</span>
                          )}
                        <button
                          type="button"
                          onClick={() => approveCoMutation.mutate(co.id)}
                          disabled={
                            thresholds.data != null &&
                            Math.abs(Number(co.total_amount)) >= Number(thresholds.data.change_order) &&
                            !hasPermission("high_value.approve")
                          }
                          className="cursor-pointer text-xs font-medium text-success hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectCoMutation.mutate(co.id)}
                          className="cursor-pointer text-xs font-medium text-danger hover:underline"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No change orders yet.</p>
          )}
        </div>
      </div>

      <Modal
        open={coOpen}
        title="New change order"
        size="xl"
        onClose={() => {
          setCoOpen(false);
          setError("");
        }}
      >
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createCoMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input
            label="Change order number"
            placeholder="CO-1"
            value={coNumber}
            onChange={(e) => setCoNumber(e.target.value)}
            required
          />
          {activeWbs.length === 0 && (
            <p className="text-sm text-danger">Add an active WBS node before creating a change order.</p>
          )}
          {coLines.map((line, index) => (
            <div key={index} className="rounded-lg border border-border p-3">
              <div className="grid gap-2 sm:grid-cols-6">
                <select
                  value={line.wbs_node_id}
                  onChange={(e) => updateCoLine(index, { wbs_node_id: e.target.value })}
                  required
                  className={`sm:col-span-2 ${selectClass}`}
                >
                  <option value="" disabled>
                    WBS
                  </option>
                  {activeWbs.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.code} · {node.name}
                    </option>
                  ))}
                </select>
                <select
                  value={line.cost_code_id}
                  onChange={(e) => updateCoLine(index, { cost_code_id: e.target.value })}
                  required
                  className={`sm:col-span-2 ${selectClass}`}
                >
                  <option value="" disabled>
                    Cost code
                  </option>
                  {costCodes.map((code) => (
                    <option key={code.id} value={code.id}>
                      {code.code}
                    </option>
                  ))}
                </select>
                <CostTypeSelect
                  value={line.cost_type}
                  onChange={(value) => updateCoLine(index, { cost_type: value })}
                  className={`sm:col-span-2 ${selectClass}`}
                />
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  placeholder="Qty"
                  value={line.quantity}
                  onChange={(e) => updateCoLine(index, { quantity: e.target.value })}
                  required
                  className={`sm:col-span-2 ${selectClass}`}
                />
                <UnitSelect
                  value={line.unit}
                  onChange={(value) => updateCoLine(index, { unit: value })}
                  className={`sm:col-span-2 ${selectClass}`}
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Amount"
                  value={line.amount}
                  onChange={(e) => updateCoLine(index, { amount: e.target.value })}
                  required
                  className={`sm:col-span-2 ${selectClass}`}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setCoLines((prev) => [...prev, emptyLine()])}
            className="cursor-pointer self-start text-xs font-medium text-primary hover:underline"
          >
            + Add line
          </button>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button
            type="submit"
            disabled={createCoMutation.isPending || activeWbs.length === 0}
            className="justify-center"
          >
            Create
          </Button>
        </form>
      </Modal>
    </Modal>
  );
}
