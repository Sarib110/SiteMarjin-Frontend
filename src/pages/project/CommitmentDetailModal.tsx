import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { approveCommitment, cancelCommitment, closeCommitment, getCommitment } from "../../api/commitments";
import {
  approveChangeOrder,
  createChangeOrder,
  listChangeOrders,
  rejectChangeOrder,
  type ChangeOrderLineInput,
} from "../../api/changeOrders";
import { useAuth } from "../../context/AuthContext";
import type { CostCode } from "../../api/costCodes";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { CostTypeSelect } from "../../components/CostTypeSelect";
import { formatCurrency } from "../../lib/utils";

interface Props {
  commitmentId: string;
  projectId: string;
  costCodes: CostCode[];
  onClose: () => void;
}

const emptyLine = (): ChangeOrderLineInput => ({ cost_code_id: "", cost_type: "", amount: "", description: "" });

export function CommitmentDetailModal({ commitmentId, projectId, costCodes, onClose }: Props) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [coOpen, setCoOpen] = useState(false);
  const [coNumber, setCoNumber] = useState("");
  const [coLines, setCoLines] = useState<ChangeOrderLineInput[]>([emptyLine()]);
  const [error, setError] = useState("");

  const commitment = useQuery({ queryKey: ["commitments", commitmentId], queryFn: () => getCommitment(commitmentId) });
  const changeOrders = useQuery({
    queryKey: ["change-orders", commitmentId],
    queryFn: () => listChangeOrders(commitmentId),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["commitments", commitmentId] });
    queryClient.invalidateQueries({ queryKey: ["commitments", projectId] });
    queryClient.invalidateQueries({ queryKey: ["change-orders", commitmentId] });
  };

  const approveMutation = useMutation({ mutationFn: () => approveCommitment(commitmentId), onSuccess: invalidate });
  const cancelMutation = useMutation({ mutationFn: () => cancelCommitment(commitmentId), onSuccess: invalidate });
  const closeMutation = useMutation({ mutationFn: () => closeCommitment(commitmentId), onSuccess: invalidate });

  const createCoMutation = useMutation({
    mutationFn: () => createChangeOrder(commitmentId, { change_order_number: coNumber, lines: coLines }),
    onSuccess: () => {
      invalidate();
      setCoOpen(false);
      setCoNumber("");
      setCoLines([emptyLine()]);
    },
    onError: (err: Error) => setError(err.message),
  });

  const approveCoMutation = useMutation({ mutationFn: (id: string) => approveChangeOrder(id), onSuccess: invalidate });
  const rejectCoMutation = useMutation({ mutationFn: (id: string) => rejectChangeOrder(id), onSuccess: invalidate });

  if (!commitment.data) return null;
  const data = commitment.data;

  function costCodeLabel(id: string): string {
    const match = costCodes.find((c) => c.id === id);
    return match ? `${match.code} · ${match.name}` : id;
  }

  return (
    <Modal open title={`${data.commitment_number} · ${data.vendor_name}`} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Badge tone={data.status === "approved" ? "success" : data.status === "cancelled" ? "danger" : "neutral"}>
            {data.status}
          </Badge>
          <span className="text-sm font-semibold text-heading">{formatCurrency(data.total_amount)}</span>
        </div>

        <ul className="flex flex-col gap-1.5 text-sm">
          {data.lines.map((line) => (
            <li key={line.id} className="flex justify-between">
              <span className="text-body">
                {costCodeLabel(line.cost_code_id)} · <span className="capitalize">{line.cost_type}</span>
              </span>
              <span className="text-heading">{formatCurrency(line.amount)}</span>
            </li>
          ))}
        </ul>

        {hasPermission("commitment.manage") && (
          <div className="flex gap-2">
            {data.status === "draft" && (
              <Button onClick={() => approveMutation.mutate()} disabled={approveMutation.isPending}>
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
        )}

        <div className="border-t border-border pt-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-heading">Change orders</h3>
            {hasPermission("change_order.manage") && data.status !== "cancelled" && (
              <button onClick={() => setCoOpen(true)} className="cursor-pointer text-xs font-medium text-primary hover:underline">
                <Plus className="mr-1 inline h-3 w-3" /> New
              </button>
            )}
          </div>

          {changeOrders.data?.items.length ? (
            <ul className="flex flex-col gap-2">
              {changeOrders.data.items.map((co) => (
                <li key={co.id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
                  <div>
                    <p className="font-medium text-heading">{co.change_order_number}</p>
                    <p className="text-xs text-muted">{formatCurrency(co.total_amount)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={co.status === "approved" ? "success" : co.status === "rejected" ? "danger" : "warning"}>
                      {co.status}
                    </Badge>
                    {hasPermission("change_order.approve") && co.status === "pending" && (
                      <>
                        <button
                          onClick={() => approveCoMutation.mutate(co.id)}
                          className="cursor-pointer text-xs font-medium text-success hover:underline"
                        >
                          Approve
                        </button>
                        <button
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

      <Modal open={coOpen} title="New change order" onClose={() => setCoOpen(false)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createCoMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input label="Change order number" placeholder="CO-1" value={coNumber} onChange={(e) => setCoNumber(e.target.value)} required />
          {coLines.map((line, index) => (
            <div key={index} className="flex gap-2">
              <select
                value={line.cost_code_id}
                onChange={(e) =>
                  setCoLines((prev) => prev.map((l, i) => (i === index ? { ...l, cost_code_id: e.target.value } : l)))
                }
                required
                className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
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
                onChange={(value) =>
                  setCoLines((prev) => prev.map((l, i) => (i === index ? { ...l, cost_type: value } : l)))
                }
                className="w-36 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Amount"
                value={line.amount}
                onChange={(e) => setCoLines((prev) => prev.map((l, i) => (i === index ? { ...l, amount: e.target.value } : l)))}
                required
                className="w-28 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
              />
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
          <Button type="submit" disabled={createCoMutation.isPending} className="justify-center">
            Create
          </Button>
        </form>
      </Modal>
    </Modal>
  );
}
