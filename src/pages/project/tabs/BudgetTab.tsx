import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, History, ClipboardList, Pencil } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import {
  createBudgetLine,
  listBudgetLines,
  listBudgetRevisions,
  listQuantityProgress,
  recordQuantityProgress,
  reviseBudgetLine,
  bulkUploadBudgetLines,
} from "../../../api/budgetLines";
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
import { BudgetTransfersSection } from "./BudgetTransfersSection";

export function BudgetTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [createOpen, setCreateOpen] = useState(false);
  const [reviseId, setReviseId] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [progressId, setProgressId] = useState<string | null>(null);
  const [wbsNodeId, setWbsNodeId] = useState("");
  const [costCodeId, setCostCodeId] = useState("");
  const [costType, setCostType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [progressQty, setProgressQty] = useState("");
  const [recordedOn, setRecordedOn] = useState("");
  const [progressNote, setProgressNote] = useState("");
  const [error, setError] = useState("");

  const budgetLines = useQuery({
    queryKey: ["budget-lines", projectId, limit, offset, q],
    queryFn: () => listBudgetLines(projectId, limit, offset, q),
    placeholderData: keepPreviousData,
  });
  const costCodes = useQuery({ queryKey: ["cost-codes", "options"], queryFn: () => listCostCodes(200, 0) });
  const wbsNodes = useQuery({
    queryKey: ["wbs-nodes", projectId, "options"],
    queryFn: () => listWbsNodes(projectId, 200, 0),
  });
  const revisions = useQuery({
    queryKey: ["budget-revisions", historyId],
    queryFn: () => listBudgetRevisions(historyId as string),
    enabled: Boolean(historyId),
  });
  const progressEntries = useQuery({
    queryKey: ["budget-progress", progressId],
    queryFn: () => listQuantityProgress(progressId as string),
    enabled: Boolean(progressId),
  });

  const activeWbs = (wbsNodes.data?.items ?? []).filter((node) => node.is_active);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["budget-lines", projectId] });
    queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
  };

  const createMutation = useMutation({
    mutationFn: () => createBudgetLine(projectId, wbsNodeId, costCodeId, costType, quantity, unit, amount),
    onSuccess: () => {
      reset();
      invalidate();
      setCreateOpen(false);
      setWbsNodeId("");
      setCostCodeId("");
      setCostType("");
      setQuantity("");
      setUnit("");
      setAmount("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const reviseMutation = useMutation({
    mutationFn: () => reviseBudgetLine(reviseId as string, amount, reason || undefined, quantity || undefined),
    onSuccess: () => {
      invalidate();
      setReviseId(null);
      setAmount("");
      setQuantity("");
      setReason("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const progressMutation = useMutation({
    mutationFn: () =>
      recordQuantityProgress(progressId as string, progressQty, recordedOn, progressNote || undefined),
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["budget-progress", progressId] });
      setProgressId(null);
      setProgressQty("");
      setRecordedOn("");
      setProgressNote("");
      setError("");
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

  function formatPercent(value: string | null) {
    return value == null ? "—" : `${value}%`;
  }

  const items = budgetLines.data?.items ?? [];
  const total = budgetLines.data?.total ?? 0;

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search budget…" />
        <div className="ml-auto flex flex-wrap items-center gap-2">
        <ExportCsvButton
          fileName="budget_lines.csv"
          disabled={total === 0}
          getData={async () => {
            const [lines, wbsPage, costCodePage] = await Promise.all([
              fetchAllPages((pageLimit, pageOffset) => listBudgetLines(projectId, pageLimit, pageOffset, q)),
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
                "quantity_complete",
                "percent_complete",
                "original_amount",
                "current_amount",
              ],
              rows: lines.map((line) => [
                wbsById.get(line.wbs_node_id)?.code ?? line.wbs_node_id,
                codeById.get(line.cost_code_id)?.code ?? line.cost_code_id,
                line.cost_type,
                line.quantity,
                line.unit,
                line.quantity_complete,
                line.percent_complete,
                line.original_amount,
                line.current_amount,
              ]),
            };
          }}
        />
        {hasPermission("budget.manage") && (
          <>
            <BulkUploadControls
              templateUrl={`/projects/${projectId}/budget-lines/template`}
              templateFileName="budget_template.csv"
              uploadMutationFn={(file) => bulkUploadBudgetLines(projectId, file)}
              onSuccess={() => {
                reset();
                invalidate();
              }}
              entityName="Budget"
            />
            <Button onClick={() => setCreateOpen(true)} icon={Plus}>
              New
            </Button>
          </>
        )}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState message={q ? "No budget lines match your search." : "No budget lines yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[12%]">WBS</Th>
                <Th className="w-[12%]">Cost code</Th>
                <Th className="w-[8%]">Type</Th>
                <Th className="w-[7%]">Qty</Th>
                <Th className="w-[7%]">Done</Th>
                <Th className="w-[6%]">%</Th>
                <Th className="w-[6%]">Unit</Th>
                <Th className="w-[10%]">Original</Th>
                <Th className="w-[10%]">Current</Th>
                <Th className="w-[10%]">Status</Th>
                <Th className="w-[12%]">Action</Th>
              </tr>
            </thead>
          <tbody>
            {items.map((line) => {
              const isComplete = Number(line.percent_complete ?? 0) >= 100;
              return (
              <Tr key={line.id}>
                <Td className="font-medium text-heading">{wbsLabel(line.wbs_node_id)}</Td>
                <Td>{costCodeLabel(line.cost_code_id)}</Td>
                <Td className="capitalize">{line.cost_type}</Td>
                <Td>{line.quantity}</Td>
                <Td>{line.quantity_complete}</Td>
                <Td>{formatPercent(line.percent_complete)}</Td>
                <Td>{line.unit}</Td>
                <Td>{formatCurrency(line.original_amount)}</Td>
                <Td>{formatCurrency(line.current_amount)}</Td>
                <Td truncate={false}>
                  <Badge tone={isComplete ? "success" : "neutral"}>
                    {isComplete ? "Complete" : "Open"}
                  </Badge>
                </Td>
                <Td truncate={false}>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Revision history"
                      aria-label="Revision history"
                      onClick={() => setHistoryId(line.id)}
                      className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-page hover:text-heading"
                    >
                      <History className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Record progress"
                      aria-label="Record progress"
                      onClick={() => {
                        setProgressId(line.id);
                        setError("");
                      }}
                      className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-page hover:text-heading"
                    >
                      <ClipboardList className="h-4 w-4" />
                    </button>
                    {hasPermission("budget.manage") && (
                      <button
                        type="button"
                        title="Revise budget"
                        aria-label="Revise budget"
                        onClick={() => {
                          setReviseId(line.id);
                          setAmount(line.current_amount);
                          setQuantity(line.quantity);
                        }}
                        className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-page hover:text-heading"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </Td>
              </Tr>
              );
            })}
          </tbody>
        </Table>
          <Pagination total={total} limit={limit} offset={offset} onPageChange={setPage} />
        </>
      )}

      <Modal open={createOpen} title="Add budget line" onClose={() => setCreateOpen(false)} size="lg">
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          {activeWbs.length === 0 ? (
            <p className="rounded-lg border border-warning/30 bg-warning-subtle px-3 py-2 text-sm text-heading">
              No WBS nodes yet. Create them under the WBS tab first.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium text-heading">WBS</span>
                <select
                  value={wbsNodeId}
                  onChange={(e) => setWbsNodeId(e.target.value)}
                  required
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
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
              <Input
                label="Original amount"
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
            </div>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button
            type="submit"
            disabled={createMutation.isPending || activeWbs.length === 0}
            className="justify-center"
          >
            Create
          </Button>
        </form>
      </Modal>

      <Modal open={Boolean(reviseId)} title="Revise budget line" onClose={() => setReviseId(null)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            reviseMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input
            label="New amount"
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
          />
          <Input label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={reviseMutation.isPending} className="justify-center">
            Save revision
          </Button>
        </form>
      </Modal>

      <Modal open={Boolean(historyId)} title="Revision history" onClose={() => setHistoryId(null)}>
        {revisions.data?.length ? (
          <ul className="flex flex-col gap-3 text-sm">
            {revisions.data.map((revision) => (
              <li key={revision.id} className="border-b border-border pb-2 last:border-0">
                <p className="text-heading">
                  {formatCurrency(revision.previous_amount)} → {formatCurrency(revision.new_amount)}
                </p>
                <p className="text-xs text-muted">
                  {revision.reason ?? "No reason given"} · {formatDate(revision.created_at)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No revisions yet.</p>
        )}
      </Modal>

      <Modal
        open={Boolean(progressId)}
        title="Quantity progress"
        onClose={() => {
          setProgressId(null);
          setProgressQty("");
          setRecordedOn("");
          setProgressNote("");
          setError("");
        }}
      >
        <div className="flex flex-col gap-4">
          {hasPermission("budget.manage") && (
            <form
              onSubmit={(event: FormEvent) => {
                event.preventDefault();
                setError("");
                progressMutation.mutate();
              }}
              className="flex flex-col gap-3 border-b border-border pb-4"
            >
              <Input
                label="Completed quantity"
                type="number"
                step="0.0001"
                min="0"
                value={progressQty}
                onChange={(e) => setProgressQty(e.target.value)}
                required
              />
              <Input
                label="Recorded on"
                type="date"
                value={recordedOn}
                onChange={(e) => setRecordedOn(e.target.value)}
                required
              />
              <Input label="Note" value={progressNote} onChange={(e) => setProgressNote(e.target.value)} />
              {error && <p className="text-sm text-danger">{error}</p>}
              <Button type="submit" disabled={progressMutation.isPending} className="justify-center">
                Record progress
              </Button>
            </form>
          )}
          {progressEntries.data?.items.length ? (
            <ul className="flex flex-col gap-3 text-sm">
              {progressEntries.data.items.map((entry) => (
                <li key={entry.id} className="border-b border-border pb-2 last:border-0">
                  <p className="text-heading">
                    {entry.quantity}
                    {entry.note ? ` · ${entry.note}` : ""}
                  </p>
                  <p className="text-xs text-muted">{formatDate(entry.recorded_on)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No progress recorded yet.</p>
          )}
        </div>
      </Modal>

      <BudgetTransfersSection projectId={projectId} />
    </div>
  );
}
