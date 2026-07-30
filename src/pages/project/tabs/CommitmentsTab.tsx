import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import {
  createCommitment,
  listCommitments,
  bulkUploadCommitments,
  type CommitmentLineInput,
  type CommitmentStatus,
  type CommitmentType,
} from "../../../api/commitments";
import { BulkUploadControls } from "../../../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../../../components/ui/ExportCsvButton";
import { SearchInput } from "../../../components/ui/SearchInput";
import { listCostCodes } from "../../../api/costCodes";
import { listVendors } from "../../../api/vendors";
import { listWbsNodes } from "../../../api/wbsNodes";
import { useAuth } from "../../../context/AuthContext";
import { useServerPagination } from "../../../hooks/useServerPagination";
import { fetchAllPages } from "../../../lib/csvExport";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Badge } from "../../../components/ui/Badge";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Pagination } from "../../../components/ui/Pagination";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { CostTypeSelect } from "../../../components/CostTypeSelect";
import { UnitSelect } from "../../../components/UnitSelect";
import { formatCurrency } from "../../../lib/utils";
import { CommitmentDetailModal } from "../CommitmentDetailModal";

const statusTone: Record<CommitmentStatus, "neutral" | "success" | "warning" | "danger" | "primary"> = {
  draft: "neutral",
  approved: "success",
  closed: "primary",
  cancelled: "danger",
};

const emptyLine = (): CommitmentLineInput => ({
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

export function CommitmentsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { page, setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [number, setNumber] = useState("");
  const [type, setType] = useState<CommitmentType>("purchase_order");
  const [vendorId, setVendorId] = useState("");
  const [retentionPercent, setRetentionPercent] = useState("0");
  const [lines, setLines] = useState<CommitmentLineInput[]>([emptyLine()]);
  const [error, setError] = useState("");

  const commitments = useQuery({
    queryKey: ["commitments", projectId, limit, offset, q],
    queryFn: () => listCommitments(projectId, limit, offset, q),
    placeholderData: keepPreviousData,
  });
  const costCodes = useQuery({ queryKey: ["cost-codes", "options"], queryFn: () => listCostCodes(200, 0) });
  const vendors = useQuery({ queryKey: ["vendors", "active"], queryFn: () => listVendors(200, 0, true) });
  const wbsNodes = useQuery({
    queryKey: ["wbs-nodes", projectId, "options"],
    queryFn: () => listWbsNodes(projectId, 200, 0),
  });
  const activeWbs = (wbsNodes.data?.items ?? []).filter((node) => node.is_active);
  const activeVendors = vendors.data?.items ?? [];

  const createMutation = useMutation({
    mutationFn: () =>
      createCommitment(projectId, {
        commitment_number: number,
        commitment_type: type,
        vendor_id: vendorId,
        retention_percent: retentionPercent || "0",
        lines,
      }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["commitments", projectId] });
      setCreateOpen(false);
      setNumber("");
      setType("purchase_order");
      setVendorId("");
      setRetentionPercent("0");
      setLines([emptyLine()]);
      setError("");
    },
    onError: (err: Error) => setError(err.message),
  });

  function updateLine(index: number, patch: Partial<CommitmentLineInput>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  const items = commitments.data?.items ?? [];
  const total = commitments.data?.total ?? 0;

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search commitments…" />
        <div className="ml-auto flex flex-wrap items-center gap-2">
        <ExportCsvButton
          fileName="commitments.csv"
          disabled={total === 0}
          getData={async () => {
            const commitments = await fetchAllPages((pageLimit, pageOffset) =>
              listCommitments(projectId, pageLimit, pageOffset, q),
            );
            return {
              headers: [
                "commitment_number",
                "commitment_type",
                "vendor_code",
                "vendor_name",
                "description",
                "status",
                "retention_percent",
                "total_amount",
                "retention_amount",
                "net_amount",
              ],
              rows: commitments.map((commitment) => [
                commitment.commitment_number,
                commitment.commitment_type,
                commitment.vendor_code,
                commitment.vendor_name,
                commitment.description,
                commitment.status,
                commitment.retention_percent,
                commitment.total_amount,
                commitment.retention_amount,
                commitment.net_amount,
              ]),
            };
          }}
        />
        {hasPermission("commitment.manage") && (
          <>
            <BulkUploadControls
              templateUrl={`/projects/${projectId}/commitments/template`}
              templateFileName="commitments_template.csv"
              uploadMutationFn={(file) => bulkUploadCommitments(projectId, file)}
              onSuccess={() => {
                reset();
                queryClient.invalidateQueries({ queryKey: ["commitments", projectId] });
              }}
              entityName="Commitment"
            />
            <Button onClick={() => setCreateOpen(true)} icon={Plus}>
              New
            </Button>
          </>
        )}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState message={q ? "No commitments match your search." : "No commitments yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[12%]">Number</Th>
                <Th className="w-[22%]">Vendor</Th>
                <Th className="w-[14%]">Type</Th>
                <Th className="w-[12%]">Gross</Th>
                <Th className="w-[16%]">Retention</Th>
                <Th className="w-[12%]">Net</Th>
                <Th className="w-[12%]">Status</Th>
              </tr>
            </thead>
          <tbody>
            {items.map((commitment) => (
              <Tr key={commitment.id} className="cursor-pointer" onClick={() => setSelectedId(commitment.id)}>
                <Td className="font-medium text-heading">{commitment.commitment_number}</Td>
                <Td>
                  {commitment.vendor_code} · {commitment.vendor_name}
                </Td>
                <Td className="capitalize">{commitment.commitment_type.replace("_", " ")}</Td>
                <Td>{formatCurrency(commitment.total_amount)}</Td>
                <Td>
                  {Number(commitment.retention_percent) > 0
                    ? `${commitment.retention_percent}% · ${formatCurrency(commitment.retention_amount)}`
                    : "—"}
                </Td>
                <Td>{formatCurrency(commitment.net_amount)}</Td>
                <Td truncate={false}>
                  <Badge tone={statusTone[commitment.status]}>{commitment.status}</Badge>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
          <Pagination total={total} limit={limit} offset={offset} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={createOpen}
        title="New commitment"
        size="xl"
        onClose={() => {
          setCreateOpen(false);
          setError("");
        }}
      >
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Commitment number"
              placeholder="PO-1"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              required
            />
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-heading">Type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CommitmentType)}
                className={selectClass}
              >
                <option value="purchase_order">Purchase order</option>
                <option value="subcontract">Subcontract</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-heading">Vendor</span>
              <select
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                required
                className={selectClass}
              >
                <option value="" disabled>
                  Select vendor
                </option>
                {activeVendors.map((vendor) => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.code} · {vendor.name}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="Retention %"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={retentionPercent}
              onChange={(e) => setRetentionPercent(e.target.value)}
            />
          </div>
          {activeVendors.length === 0 && (
            <p className="text-sm text-danger">Add an active vendor before creating a commitment.</p>
          )}

          <div className="flex flex-col gap-3">
            <span className="text-sm font-medium text-heading">Lines</span>
            {activeWbs.length === 0 && (
              <p className="text-sm text-danger">Add an active WBS node before creating a commitment.</p>
            )}
            {lines.map((line, index) => (
              <div key={index} className="rounded-lg border border-border p-3">
                <div className="grid gap-2 sm:grid-cols-6">
                  <select
                    value={line.wbs_node_id}
                    onChange={(e) => updateLine(index, { wbs_node_id: e.target.value })}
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
                    onChange={(e) => updateLine(index, { cost_code_id: e.target.value })}
                    required
                    className={`sm:col-span-2 ${selectClass}`}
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
                    className={`sm:col-span-2 ${selectClass}`}
                  />
                  <input
                    type="number"
                    step="0.0001"
                    min="0"
                    placeholder="Qty"
                    value={line.quantity}
                    onChange={(e) => updateLine(index, { quantity: e.target.value })}
                    required
                    className={`sm:col-span-2 ${selectClass}`}
                  />
                  <UnitSelect
                    value={line.unit}
                    onChange={(value) => updateLine(index, { unit: value })}
                    className={`sm:col-span-2 ${selectClass}`}
                  />
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Amount"
                      value={line.amount}
                      onChange={(e) => updateLine(index, { amount: e.target.value })}
                      required
                      className={`min-w-0 flex-1 ${selectClass}`}
                    />
                    <button
                      type="button"
                      title="Remove line"
                      aria-label="Remove line"
                      onClick={() => setLines((prev) => prev.filter((_, i) => i !== index))}
                      disabled={lines.length === 1}
                      className="shrink-0 cursor-pointer rounded-md p-2 text-muted hover:bg-page hover:text-danger disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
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
          <Button
            type="submit"
            disabled={createMutation.isPending || activeWbs.length === 0 || activeVendors.length === 0}
            className="justify-center"
          >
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
