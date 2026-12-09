import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { createSnapshot, getProjectContract, listSnapshots } from "../../../api/costControl";
import { useAuth } from "../../../context/AuthContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { SummaryTile } from "../../../components/ui/SummaryTile";
import { Table, Td, Th, Tr } from "../../../components/ui/Table";
import { cn, formatCompactCurrency, formatCurrency } from "../../../lib/utils";

export function McrSnapshotsSection({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canFreeze = hasPermission("budget.manage");

  const [open, setOpen] = useState(false);
  const [periodLabel, setPeriodLabel] = useState(new Date().toISOString().slice(0, 7));
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const contractQuery = useQuery({
    queryKey: ["project-contract", projectId],
    queryFn: () => getProjectContract(projectId),
  });

  const snapshotsQuery = useQuery({
    queryKey: ["project-snapshots", projectId],
    queryFn: () => listSnapshots(projectId),
  });

  const freezeMutation = useMutation({
    mutationFn: () => createSnapshot(projectId, { period_label: periodLabel, notes: notes || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-snapshots", projectId] });
      setOpen(false);
      setNotes("");
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    freezeMutation.mutate();
  }

  const contract = contractQuery.data;
  const snapshots = snapshotsQuery.data ?? [];
  const chartData = snapshots.map((s) => ({
    period: s.period_label,
    Contract: Number(s.contract_value),
    Budget: Number(s.current_budget),
    EAC: Number(s.eac),
    Incurred: Number(s.actual) + Number(s.accruals),
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* Commercial Margin & CVR Strip */}
      {contract && (
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <SummaryTile
            label="Revised Contract"
            value={contract.configured ? formatCompactCurrency(contract.revised_contract_value) : "Not set"}
            title={contract.configured ? formatCurrency(contract.revised_contract_value) : undefined}
            hint={contract.client_name ?? "Configure in Contract tab"}
          />
          <SummaryTile
            label="Projected Gross Margin"
            value={contract.configured ? formatCompactCurrency(contract.gross_margin_amount) : "—"}
            title={contract.configured ? formatCurrency(contract.gross_margin_amount) : undefined}
            hint={
              contract.gross_margin_percent != null
                ? `${Number(contract.gross_margin_percent).toFixed(2)}% at completion`
                : "Set contract value"
            }
            tone={
              contract.configured
                ? Number(contract.gross_margin_amount) < 0
                  ? "text-danger"
                  : "text-success"
                : undefined
            }
          />
          <SummaryTile
            label="Active Accruals (WIP)"
            value={formatCompactCurrency(contract.active_accruals)}
            title={formatCurrency(contract.active_accruals)}
            hint="Unbilled site work"
            tone={Number(contract.active_accruals) > 0 ? "text-warning" : undefined}
          />
          <SummaryTile
            label="Total Incurred (CVR)"
            value={formatCompactCurrency(contract.total_incurred)}
            title={formatCurrency(contract.total_incurred)}
            hint="Actuals + Active Accruals"
          />
        </div>
      )}

      {/* Monthly Cost Report Snapshots & Trend */}
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-heading">Monthly Cost Report (MCR) — EAC &amp; Margin Trend</h3>
            <p className="mt-0.5 text-xs text-muted">
              Freeze immutable monthly reporting periods to track forecast drift (EAC), incurred spend, and gross margin over time.
            </p>
          </div>
          {canFreeze && (
            <Button
              variant="secondary"
              onClick={() => {
                setError("");
                setOpen(true);
              }}
            >
              <Lock className="h-3.5 w-3.5" />
              Freeze monthly snapshot
            </Button>
          )}
        </div>

        {chartData.length > 0 ? (
          <>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#7c8596" }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#7c8596" }}
                    tickFormatter={(v) => formatCompactCurrency(String(v))}
                    width={72}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(String(value ?? 0))}
                    contentStyle={{
                      backgroundColor: "var(--bg-card)",
                      border: "1px solid var(--border-default)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Line type="monotone" dataKey="Contract" stroke="#34d399" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Budget" stroke="#60a5fa" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="EAC" stroke="#f87171" strokeWidth={2.5} dot={{ r: 3.5 }} />
                  <Line type="monotone" dataKey="Incurred" stroke="#a4e638" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-5">
              <Table>
                <thead>
                  <tr>
                    <Th>Period</Th>
                    <Th className="text-right">Contract</Th>
                    <Th className="text-right">Budget</Th>
                    <Th className="text-right">Actual + Accruals</Th>
                    <Th className="text-right">EAC</Th>
                    <Th className="text-right">VAC</Th>
                    <Th className="text-right">Margin %</Th>
                    <Th>Notes</Th>
                  </tr>
                </thead>
                <tbody>
                  {snapshots.map((s) => (
                    <Tr key={s.id}>
                      <Td className="font-mono font-semibold text-heading">{s.period_label}</Td>
                      <Td className="whitespace-nowrap text-right font-mono tabular-nums">
                        {Number(s.contract_value) > 0 ? formatCompactCurrency(s.contract_value) : "—"}
                      </Td>
                      <Td className="whitespace-nowrap text-right font-mono tabular-nums">
                        {formatCompactCurrency(s.current_budget)}
                      </Td>
                      <Td className="whitespace-nowrap text-right font-mono tabular-nums">
                        {formatCompactCurrency(String(Number(s.actual) + Number(s.accruals)))}
                      </Td>
                      <Td className="whitespace-nowrap text-right font-mono font-medium tabular-nums text-heading">
                        {formatCompactCurrency(s.eac)}
                      </Td>
                      <Td
                        className={cn(
                          "whitespace-nowrap text-right font-mono tabular-nums",
                          Number(s.vac) < 0 && "text-danger",
                        )}
                      >
                        {formatCompactCurrency(s.vac)}
                      </Td>
                      <Td className="whitespace-nowrap text-right font-mono tabular-nums text-success">
                        {s.gross_margin_percent != null ? `${Number(s.gross_margin_percent).toFixed(1)}%` : "—"}
                      </Td>
                      <Td truncate={false} className="max-w-[16rem] text-xs text-muted">
                        {s.notes ?? "—"}
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </>
        ) : (
          <p className="py-6 text-center text-xs text-muted">
            No frozen monthly snapshots yet. Click “Freeze monthly snapshot” to lock your first reporting period.
          </p>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Freeze Monthly Cost Report Snapshot">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <p className="text-xs text-danger">{error}</p>}
          <Input
            label="Reporting Period (YYYY-MM)"
            type="month"
            value={periodLabel}
            onChange={(e) => setPeriodLabel(e.target.value)}
            required
          />
          <Input
            label="Commercial Commentary / Executive Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Monthly review closed; steel variation reflected in EAC"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={freezeMutation.isPending}>
              {freezeMutation.isPending ? "Freezing..." : "Lock period snapshot"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
