import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { listActualCosts, recordActualCost } from "../../../api/actualCosts";
import { listCostCodes } from "../../../api/costCodes";
import { useAuth } from "../../../context/AuthContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { CostTypeSelect } from "../../../components/CostTypeSelect";
import { formatCurrency, formatDate } from "../../../lib/utils";

export function ActualCostsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [costCodeId, setCostCodeId] = useState("");
  const [costType, setCostType] = useState("");
  const [amount, setAmount] = useState("");
  const [incurredOn, setIncurredOn] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const actualCosts = useQuery({ queryKey: ["actual-costs", projectId], queryFn: () => listActualCosts(projectId) });
  const costCodes = useQuery({ queryKey: ["cost-codes"], queryFn: () => listCostCodes() });

  const createMutation = useMutation({
    mutationFn: () =>
      recordActualCost(projectId, {
        cost_code_id: costCodeId,
        cost_type: costType,
        amount,
        incurred_on: incurredOn,
        description: description || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actual-costs", projectId] });
      setOpen(false);
      setCostCodeId("");
      setCostType("");
      setAmount("");
      setIncurredOn("");
      setDescription("");
    },
    onError: (err: Error) => setError(err.message),
  });

  function costCodeLabel(id: string) {
    const match = costCodes.data?.items.find((c) => c.id === id);
    return match ? `${match.code} · ${match.name}` : id;
  }

  const items = actualCosts.data?.items ?? [];

  return (
    <div>
      <div className="mb-4 flex justify-end">
        {hasPermission("actual_cost.record") && (
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Record actual cost
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState message="No actual costs recorded yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Cost code</Th>
              <Th>Cost type</Th>
              <Th>Amount</Th>
              <Th>Incurred on</Th>
              <Th>Description</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((entry) => (
              <Tr key={entry.id}>
                <Td className="font-medium text-heading">{costCodeLabel(entry.cost_code_id)}</Td>
                <Td className="capitalize">{entry.cost_type}</Td>
                <Td>{formatCurrency(entry.amount)}</Td>
                <Td>{formatDate(entry.incurred_on)}</Td>
                <Td>{entry.description ?? "—"}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal open={open} title="Record actual cost" onClose={() => setOpen(false)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-heading">Cost code</span>
            <select
              value={costCodeId}
              onChange={(e) => setCostCodeId(e.target.value)}
              required
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
            >
              <option value="" disabled>
                Select a cost code
              </option>
              {costCodes.data?.items.map((code) => (
                <option key={code.id} value={code.id}>
                  {code.code} · {code.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-heading">Cost type</span>
            <CostTypeSelect value={costType} onChange={setCostType} />
          </label>
          <Input label="Amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <Input label="Incurred on" type="date" value={incurredOn} onChange={(e) => setIncurredOn(e.target.value)} required />
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createMutation.isPending} className="justify-center">
            Record
          </Button>
        </form>
      </Modal>
    </div>
  );
}
