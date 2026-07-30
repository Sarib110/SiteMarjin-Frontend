import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { listActualCosts, recordActualCost, bulkUploadActualCosts } from "../../../api/actualCosts";
import { BulkUploadControls } from "../../../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../../../components/ui/ExportCsvButton";
import { SearchInput } from "../../../components/ui/SearchInput";
import { listCostCodes } from "../../../api/costCodes";
import { listWbsNodes } from "../../../api/wbsNodes";
import { useAuth } from "../../../context/AuthContext";
import { useServerPagination } from "../../../hooks/useServerPagination";
import { fetchAllPages } from "../../../lib/csvExport";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Pagination } from "../../../components/ui/Pagination";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { CostTypeSelect } from "../../../components/CostTypeSelect";
import { UnitSelect } from "../../../components/UnitSelect";
import { formatCurrency, formatDate } from "../../../lib/utils";

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function ActualCostsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { page, setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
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

  const actualCosts = useQuery({
    queryKey: ["actual-costs", projectId, limit, offset, q],
    queryFn: () => listActualCosts(projectId, limit, offset, q),
    placeholderData: keepPreviousData,
  });
  const costCodes = useQuery({ queryKey: ["cost-codes", "options"], queryFn: () => listCostCodes(200, 0) });
  const wbsNodes = useQuery({
    queryKey: ["wbs-nodes", projectId, "options"],
    queryFn: () => listWbsNodes(projectId, 200, 0),
  });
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
      reset();
      queryClient.invalidateQueries({ queryKey: ["actual-costs", projectId] });
      queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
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
  const total = actualCosts.data?.total ?? 0;

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search actuals…" />
        <div className="ml-auto flex flex-wrap items-center gap-2">
        <ExportCsvButton
          fileName="actual_costs.csv"
          disabled={total === 0}
          getData={async () => {
            const [entries, wbsPage, costCodePage] = await Promise.all([
              fetchAllPages((pageLimit, pageOffset) => listActualCosts(projectId, pageLimit, pageOffset, q)),
              listWbsNodes(projectId, 200, 0),
              listCostCodes(200, 0),
            ]);
            const wbsById = new Map(wbsPage.items.map((node) => [node.id, node]));
            const codeById = new Map(costCodePage.items.map((code) => [code.id, code]));
            return {
              headers: [
                "wbs_code",
                "cost_code",
                "cost_type",
                "quantity",
                "unit",
                "amount",
                "incurred_on",
                "description",
              ],
              rows: entries.map((entry) => [
                wbsById.get(entry.wbs_node_id)?.code ?? entry.wbs_node_id,
                codeById.get(entry.cost_code_id)?.code ?? entry.cost_code_id,
                entry.cost_type,
                entry.quantity,
                entry.unit,
                entry.amount,
                entry.incurred_on,
                entry.description,
              ]),
            };
          }}
        />
        {hasPermission("actual_cost.record") && (
          <>
            <BulkUploadControls
              templateUrl={`/projects/${projectId}/actual-costs/template`}
              templateFileName="actual_costs_template.csv"
              uploadMutationFn={(file) => bulkUploadActualCosts(projectId, file)}
              onSuccess={() => {
                reset();
                queryClient.invalidateQueries({ queryKey: ["actual-costs", projectId] });
                queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
              }}
              entityName="Actual Cost"
            />
            <Button onClick={() => setOpen(true)} icon={Plus}>
              New
            </Button>
          </>
        )}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState message={q ? "No actual costs match your search." : "No actual costs recorded yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[14%]">WBS</Th>
                <Th className="w-[16%]">Cost code</Th>
                <Th className="w-[12%]">Type</Th>
                <Th className="w-[10%]">Qty</Th>
                <Th className="w-[8%]">Unit</Th>
                <Th className="w-[14%]">Amount</Th>
                <Th className="w-[14%]">Incurred on</Th>
                <Th className="w-[12%]">Note</Th>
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
          <Pagination total={total} limit={limit} offset={offset} onPageChange={setPage} />
        </>
      )}

      <Modal open={open} title="Record actual cost" onClose={() => setOpen(false)} size="lg">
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
            <div className="grid gap-3 sm:grid-cols-2">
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
              <Input
                label="Amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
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
              <Input
                label="Incurred on"
                type="date"
                value={incurredOn}
                onChange={(e) => setIncurredOn(e.target.value)}
                required
              />
              <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          )}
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
