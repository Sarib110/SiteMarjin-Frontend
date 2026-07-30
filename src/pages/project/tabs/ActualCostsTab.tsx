import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { listActualCosts, recordActualCost, bulkUploadActualCosts } from "../../../api/actualCosts";
import { BulkUploadControls } from "../../../components/ui/BulkUploadControls";
import { listCostCodes } from "../../../api/costCodes";
import { listWbsNodes } from "../../../api/wbsNodes";
import { useAuth } from "../../../context/AuthContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { CostTypeSelect } from "../../../components/CostTypeSelect";
import { UnitSelect } from "../../../components/UnitSelect";
import { formatCurrency, formatDate } from "../../../lib/utils";

const selectClass = "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
  "rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary";

export function ActualCostsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [wbsNodeId, setWbsNodeId] = useState("");
  const [costCodeId, setCostCodeId] = useState("");
  const [costType, setCostType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [amount, setAmount] = useState("");
  const [incurredOn, setIncurredOn] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const actualCosts = useQuery({ queryKey: ["actual-costs", projectId], queryFn: () => listActualCosts(projectId) });
  const costCodes = useQuery({ queryKey: ["cost-codes"], queryFn: () => listCostCodes() });
  const wbsNodes = useQuery({ queryKey: ["wbs-nodes", projectId], queryFn: () => listWbsNodes(projectId) });
  const activeWbs = (wbsNodes.data?.items ?? []).filter((node) => node.is_active);

  const createMutation = useMutation({
    mutationFn: () =>
      recordActualCost(projectId, {
        wbs_node_id: wbsNodeId,
        cost_code_id: costCodeId,
        cost_type: costType,
        quantity,
        unit,
        amount,
        incurred_on: incurredOn,
        description: description || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actual-costs", projectId] });
      setOpen(false);
      setWbsNodeId("");
      setCostCodeId("");
      setCostType("");
      setQuantity("");
      setUnit("");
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

  function wbsLabel(id: string) {
    const match = wbsNodes.data?.items.find((node) => node.id === id);
    return match ? `${match.code} · ${match.name}` : id;
  }

  const items = actualCosts.data?.items ?? [];

  return (
    <div>
      <div className="mb-4 flex items-center justify-end gap-2">
        {hasPermission("actual_cost.record") && (
          <BulkUploadControls
            templateUrl={`/projects/${projectId}/actual-costs/template`}
            templateFileName="actual_costs_template.csv"
            uploadMutationFn={(file) => bulkUploadActualCosts(projectId, file)}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ["actual-costs", projectId] });
              queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
            }}
            entityName="Actual Cost"
          />
        )}
        {hasPermission("actual_cost.record") && (
          <Button onClick={() => setOpen(true)} icon={Plus}>
            New
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState message="No actual costs recorded yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>WBS</Th>
              <Th>Cost code</Th>
              <Th>Cost type</Th>
              <Th>Qty</Th>
              <Th>Unit</Th>
              <Th>Amount</Th>
              <Th>Incurred on</Th>
              <Th>Description</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((entry) => (
              <Tr key={entry.id}>
                <Td className="font-medium text-heading">{wbsLabel(entry.wbs_node_id)}</Td>
                <Td>{costCodeLabel(entry.cost_code_id)}</Td>
                <Td className="capitalize">{entry.cost_type}</Td>
                <Td>{entry.quantity}</Td>
                <Td>{entry.unit}</Td>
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
          {activeWbs.length === 0 ? (
            <p className="text-sm text-danger">Add an active WBS node before recording an actual cost.</p>
          ) : (
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-heading">WBS</span>
              <select
                value={wbsNodeId}
                onChange={(e) => setWbsNodeId(e.target.value)}
                required
                className={selectClass}
              >
                <option value="" disabled>
                  Select a WBS node
                </option>
                {activeWbs.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.code} · {node.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-heading">Cost code</span>
            <select
              value={costCodeId}
              onChange={(e) => setCostCodeId(e.target.value)}
              required
              className={selectClass}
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
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Quantity"
              type="number"
              step="0.0001"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-heading">Unit</span>
              <UnitSelect value={unit} onChange={setUnit} />
            </label>
          </div>
          <Input label="Amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <Input label="Incurred on" type="date" value={incurredOn} onChange={(e) => setIncurredOn(e.target.value)} required />
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button
            type="submit"
            disabled={createMutation.isPending || activeWbs.length === 0}
            className="justify-center"
          >
            Record
          </Button>
        </form>
      </Modal>
    </div>
  );
}
