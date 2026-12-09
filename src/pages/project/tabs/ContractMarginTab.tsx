import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, Plus, X } from "lucide-react";
import {
  approveClientVariation,
  createClientVariation,
  getProjectContract,
  rejectClientVariation,
  upsertProjectContract,
} from "../../../api/costControl";
import { useAuth } from "../../../context/AuthContext";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { PageSpinner } from "../../../components/ui/Spinner";
import { SummaryTile } from "../../../components/ui/SummaryTile";
import { Table, Td, Th, Tr } from "../../../components/ui/Table";
import { cn, formatCompactCurrency, formatCurrency, formatDate } from "../../../lib/utils";

const variationTone = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
} as const;

export function ContractMarginTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canManage = hasPermission("budget.manage");
  const canApprove = hasPermission("change_order.approve");

  const [contractOpen, setContractOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [contractNumber, setContractNumber] = useState("");
  const [contractValue, setContractValue] = useState("");
  const [contractNotes, setContractNotes] = useState("");
  const [contractError, setContractError] = useState("");

  const [varOpen, setVarOpen] = useState(false);
  const [varNum, setVarNum] = useState("");
  const [varTitle, setVarTitle] = useState("");
  const [varAmount, setVarAmount] = useState("");
  const [varDate, setVarDate] = useState(new Date().toISOString().slice(0, 10));
  const [varDesc, setVarDesc] = useState("");
  const [varError, setVarError] = useState("");

  const query = useQuery({
    queryKey: ["project-contract", projectId],
    queryFn: () => getProjectContract(projectId),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["project-contract", projectId] });
    queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });
  };

  const saveContract = useMutation({
    mutationFn: () =>
      upsertProjectContract(projectId, {
        client_name: clientName,
        contract_number: contractNumber,
        original_contract_value: contractValue,
        notes: contractNotes || undefined,
      }),
    onSuccess: () => {
      invalidate();
      setContractOpen(false);
    },
    onError: (err: Error) => setContractError(err.message),
  });

  const addVariation = useMutation({
    mutationFn: () =>
      createClientVariation(projectId, {
        variation_number: varNum,
        title: varTitle,
        amount: varAmount,
        submitted_on: varDate,
        description: varDesc || undefined,
      }),
    onSuccess: () => {
      invalidate();
      setVarOpen(false);
      setVarNum("");
      setVarTitle("");
      setVarAmount("");
      setVarDesc("");
    },
    onError: (err: Error) => setVarError(err.message),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveClientVariation(id),
    onSuccess: invalidate,
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => rejectClientVariation(id),
    onSuccess: invalidate,
  });

  if (query.isLoading) return <PageSpinner />;
  const data = query.data;
  if (!data) return <EmptyState message="Unable to load contract summary." />;

  const openContractModal = () => {
    setClientName(data.client_name ?? "");
    setContractNumber(data.contract_number ?? "");
    setContractValue(data.configured ? String(Number(data.original_contract_value)) : "");
    setContractNotes(data.notes ?? "");
    setContractError("");
    setContractOpen(true);
  };

  function handleContractSubmit(e: FormEvent) {
    e.preventDefault();
    setContractError("");
    saveContract.mutate();
  }

  function handleVariationSubmit(e: FormEvent) {
    e.preventDefault();
    setVarError("");
    addVariation.mutate();
  }

  const marginNegative = Number(data.gross_margin_amount) < 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-heading">Main Contract &amp; Gross Margin</h2>
          <p className="mt-0.5 text-xs text-muted">
            {data.configured
              ? `${data.client_name} · Contract ${data.contract_number}`
              : "Set the main client contract value to track live projected gross margin against EAC."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canManage && (
            <Button variant="secondary" onClick={openContractModal}>
              <Pencil className="h-3.5 w-3.5" />
              {data.configured ? "Edit contract" : "Set main contract"}
            </Button>
          )}
          {canManage && data.configured && (
            <Button
              onClick={() => {
                setVarError("");
                setVarOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              New client variation
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <SummaryTile
          label="Revised Contract"
          value={data.configured ? formatCompactCurrency(data.revised_contract_value) : "—"}
          title={data.configured ? formatCurrency(data.revised_contract_value) : undefined}
          hint={
            data.configured
              ? `Orig ${formatCompactCurrency(data.original_contract_value)} + ${formatCompactCurrency(data.approved_variations)} VO`
              : "Not configured"
          }
        />
        <SummaryTile
          label="Projected Cost (EAC)"
          value={formatCompactCurrency(data.eac)}
          title={formatCurrency(data.eac)}
          hint={`Budget ${formatCompactCurrency(data.current_budget)}`}
        />
        <SummaryTile
          label="Projected Gross Margin"
          value={data.configured ? formatCompactCurrency(data.gross_margin_amount) : "—"}
          title={data.configured ? formatCurrency(data.gross_margin_amount) : undefined}
          hint={
            data.gross_margin_percent != null
              ? `${Number(data.gross_margin_percent).toFixed(2)}% margin at completion`
              : "Set contract value"
          }
          tone={data.configured ? (marginNegative ? "text-danger" : "text-success") : undefined}
        />
        <SummaryTile
          label="Pending Client VOs"
          value={formatCompactCurrency(data.pending_variations)}
          title={formatCurrency(data.pending_variations)}
          hint="Unapproved revenue upside"
        />
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-heading">Client Variations Register (CVO)</h3>
          <span className="text-xs text-muted">{data.variations.length} variation(s)</span>
        </div>

        {data.variations.length === 0 ? (
          <EmptyState message="No client variations recorded yet." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Variation #</Th>
                <Th>Title</Th>
                <Th>Submitted</Th>
                <Th className="text-right">Amount</Th>
                <Th>Status</Th>
                {canApprove && <Th className="text-right">Action</Th>}
              </tr>
            </thead>
            <tbody>
              {data.variations.map((v) => (
                <Tr key={v.id}>
                  <Td className="font-mono font-medium text-heading">{v.variation_number}</Td>
                  <Td truncate={false} className="max-w-[22rem]">
                    <p className="font-medium text-heading">{v.title}</p>
                    {v.description && <p className="mt-0.5 text-xs text-muted">{v.description}</p>}
                  </Td>
                  <Td className="whitespace-nowrap">{formatDate(v.submitted_on)}</Td>
                  <Td
                    className={cn(
                      "whitespace-nowrap text-right font-mono font-medium tabular-nums",
                      Number(v.amount) < 0 ? "text-danger" : "text-heading",
                    )}
                  >
                    {formatCurrency(v.amount)}
                  </Td>
                  <Td>
                    <Badge tone={variationTone[v.status]}>{v.status}</Badge>
                  </Td>
                  {canApprove && (
                    <Td className="text-right">
                      {v.status === "pending" ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => approveMutation.mutate(v.id)}
                            disabled={approveMutation.isPending}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-success-subtle px-2.5 py-1 text-xs font-semibold text-success transition-opacity hover:opacity-80"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectMutation.mutate(v.id)}
                            disabled={rejectMutation.isPending}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-danger-subtle px-2.5 py-1 text-xs font-semibold text-danger transition-opacity hover:opacity-80"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted">
                          {v.approved_on ? formatDate(v.approved_on) : "—"}
                        </span>
                      )}
                    </Td>
                  )}
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>

      <Modal open={contractOpen} onClose={() => setContractOpen(false)} title="Main Client Contract">
        <form onSubmit={handleContractSubmit} className="flex flex-col gap-4">
          {contractError && <p className="text-xs text-danger">{contractError}</p>}
          <Input
            label="Client / Owner Name"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Meridian Commercial Properties"
            required
          />
          <Input
            label="Contract Number"
            value={contractNumber}
            onChange={(e) => setContractNumber(e.target.value)}
            placeholder="MC-2026-101"
            required
          />
          <Input
            label="Original Contract Value ($)"
            type="number"
            step="0.01"
            value={contractValue}
            onChange={(e) => setContractValue(e.target.value)}
            placeholder="10600000"
            required
          />
          <Input
            label="Notes (optional)"
            value={contractNotes}
            onChange={(e) => setContractNotes(e.target.value)}
            placeholder="Lump sum design-build contract"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setContractOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveContract.isPending}>
              {saveContract.isPending ? "Saving..." : "Save contract"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={varOpen} onClose={() => setVarOpen(false)} title="New Client Variation Order (CVO)">
        <form onSubmit={handleVariationSubmit} className="flex flex-col gap-4">
          {varError && <p className="text-xs text-danger">{varError}</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Variation #"
              value={varNum}
              onChange={(e) => setVarNum(e.target.value)}
              placeholder="CVO-101-03"
              required
            />
            <Input
              label="Submitted On"
              type="date"
              value={varDate}
              onChange={(e) => setVarDate(e.target.value)}
              required
            />
          </div>
          <Input
            label="Title"
            value={varTitle}
            onChange={(e) => setVarTitle(e.target.value)}
            placeholder="Additional MEP scope for tenant fit-out"
            required
          />
          <Input
            label="Revenue Impact ($) — negative for deductive"
            type="number"
            step="0.01"
            value={varAmount}
            onChange={(e) => setVarAmount(e.target.value)}
            placeholder="175000"
            required
          />
          <Input
            label="Description (optional)"
            value={varDesc}
            onChange={(e) => setVarDesc(e.target.value)}
            placeholder="Scope details and commercial basis"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setVarOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addVariation.isPending}>
              {addVariation.isPending ? "Creating..." : "Create variation"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
