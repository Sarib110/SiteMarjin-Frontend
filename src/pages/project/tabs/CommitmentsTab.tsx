import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import {
  createCommitment,
  listCommitments,
  type CommitmentLineInput,
  type CommitmentStatus,
  type CommitmentType,
} from "../../../api/commitments";
import { listCostCodes } from "../../../api/costCodes";
import { useAuth } from "../../../context/AuthContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Badge } from "../../../components/ui/Badge";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { CostTypeSelect } from "../../../components/CostTypeSelect";
import { formatCurrency } from "../../../lib/utils";
import { CommitmentDetailModal } from "../CommitmentDetailModal";

const statusTone: Record<CommitmentStatus, "neutral" | "success" | "warning" | "danger" | "primary"> = {
  draft: "neutral",
  approved: "success",
  closed: "primary",
  cancelled: "danger",
};

const emptyLine = (): CommitmentLineInput => ({ cost_code_id: "", cost_type: "", amount: "", description: "" });

export function CommitmentsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [number, setNumber] = useState("");
  const [type, setType] = useState<CommitmentType>("purchase_order");
  const [vendor, setVendor] = useState("");
  const [lines, setLines] = useState<CommitmentLineInput[]>([emptyLine()]);
  const [error, setError] = useState("");

  const commitments = useQuery({ queryKey: ["commitments", projectId], queryFn: () => listCommitments(projectId) });
  const costCodes = useQuery({ queryKey: ["cost-codes"], queryFn: () => listCostCodes() });

  const createMutation = useMutation({
    mutationFn: () =>
      createCommitment(projectId, { commitment_number: number, commitment_type: type, vendor_name: vendor, lines }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commitments", projectId] });
      setCreateOpen(false);
      setNumber("");
      setVendor("");
      setLines([emptyLine()]);
    },
    onError: (err: Error) => setError(err.message),
  });

  function updateLine(index: number, patch: Partial<CommitmentLineInput>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  const items = commitments.data?.items ?? [];

  return (
    <div>
      <div className="mb-4 flex justify-end">
        {hasPermission("commitment.manage") && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New commitment
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState message="No commitments yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Number</Th>
              <Th>Vendor</Th>
              <Th>Type</Th>
              <Th>Total</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((commitment) => (
              <Tr key={commitment.id} className="cursor-pointer" onClick={() => setSelectedId(commitment.id)}>
                <Td className="font-medium text-heading">{commitment.commitment_number}</Td>
                <Td>{commitment.vendor_name}</Td>
                <Td className="capitalize">{commitment.commitment_type.replace("_", " ")}</Td>
                <Td>{formatCurrency(commitment.total_amount)}</Td>
                <Td>
                  <Badge tone={statusTone[commitment.status]}>{commitment.status}</Badge>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal open={createOpen} title="New commitment" onClose={() => setCreateOpen(false)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input label="Commitment number" placeholder="PO-1" value={number} onChange={(e) => setNumber(e.target.value)} required />
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-heading">Type</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CommitmentType)}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
            >
              <option value="purchase_order">Purchase order</option>
              <option value="subcontract">Subcontract</option>
            </select>
          </label>
          <Input label="Vendor name" value={vendor} onChange={(e) => setVendor(e.target.value)} required />

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-heading">Lines</span>
            {lines.map((line, index) => (
              <div key={index} className="flex items-end gap-2">
                <select
                  value={line.cost_code_id}
                  onChange={(e) => updateLine(index, { cost_code_id: e.target.value })}
                  required
                  className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
                >
                  <option value="" disabled>
                    Cost code
                  </option>
                  {costCodes.data?.items.map((code) => (
                    <option key={code.id} value={code.id}>
                      {code.code}
                    </option>
                  ))}
                </select>
                <CostTypeSelect
                  value={line.cost_type}
                  onChange={(value) => updateLine(index, { cost_type: value })}
                  className="w-36 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Amount"
                  value={line.amount}
                  onChange={(e) => updateLine(index, { amount: e.target.value })}
                  required
                  className="w-28 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setLines((prev) => prev.filter((_, i) => i !== index))}
                  disabled={lines.length === 1}
                  className="cursor-pointer p-2 text-muted hover:text-danger disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setLines((prev) => [...prev, emptyLine()])}
              className="cursor-pointer self-start text-xs font-medium text-primary hover:underline"
            >
              + Add line
            </button>
          </div>

          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createMutation.isPending} className="justify-center">
            Create
          </Button>
        </form>
      </Modal>

      {selectedId && costCodes.data && (
        <CommitmentDetailModal
          commitmentId={selectedId}
          projectId={projectId}
          costCodes={costCodes.data.items}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
