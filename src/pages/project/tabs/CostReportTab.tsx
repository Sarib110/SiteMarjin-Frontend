import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  clearForecastOverride,
  getCostReport,
  setForecastOverride,
  type CostReportLine,
  type ForecastMethod,
} from "../../../api/reporting";
import { useAuth } from "../../../context/AuthContext";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageSpinner } from "../../../components/ui/Spinner";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { cn, formatCurrency } from "../../../lib/utils";

const methodLabel: Record<ForecastMethod, string> = {
  performance: "Performance",
  budget_remaining: "Budget remaining",
  actual_only: "Actual only",
  manual: "Manual",
};

const methodLegend: { method: ForecastMethod; text: string }[] = [
  {
    method: "performance",
    text: "Remaining qty × (actual ÷ qty complete) — spend rate from work done so far.",
  },
  {
    method: "budget_remaining",
    text: "Assume the rest of the current budget will be spent (no usable progress yet).",
  },
  {
    method: "actual_only",
    text: "No budget on this row — forecast from actual and committed only.",
  },
  {
    method: "manual",
    text: "PM override of estimate to complete (ETC).",
  },
];

function formatPercent(value: string | null) {
  return value == null ? "—" : `${value}%`;
}

function moneyTone(value: string | null, dangerWhenNegative = true) {
  if (value == null) return undefined;
  return dangerWhenNegative && Number(value) < 0 ? "text-danger" : undefined;
}

function SummaryTile({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className={cn("mt-1 text-lg font-semibold text-heading", tone)}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function CostReportTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [overrideLine, setOverrideLine] = useState<CostReportLine | null>(null);
  const [etcAmount, setEtcAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({ queryKey: ["cost-report", projectId], queryFn: () => getCostReport(projectId) });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["cost-report", projectId] });

  const setOverrideMutation = useMutation({
    mutationFn: () => setForecastOverride(overrideLine!.budget_line_id as string, etcAmount, note || undefined),
    onSuccess: () => {
      invalidate();
      setOverrideLine(null);
      setEtcAmount("");
      setNote("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const clearOverrideMutation = useMutation({
    mutationFn: () => clearForecastOverride(overrideLine!.budget_line_id as string),
    onSuccess: () => {
      invalidate();
      setOverrideLine(null);
      setEtcAmount("");
      setNote("");
    },
    onError: (err: Error) => setError(err.message),
  });

  if (query.isLoading) return <PageSpinner />;

  const report = query.data;
  if (!report || report.lines.length === 0) {
    return <EmptyState message="No cost activity recorded for this project yet." />;
  }

  const { summary, lines } = report;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-sm font-semibold text-heading">Project forecast</h2>
        <p className="mt-1 text-sm text-muted">
          Will this project finish on budget? EAC is expected final cost; VAC is budget minus EAC.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-8">
        <SummaryTile label="Current budget" value={formatCurrency(summary.current_budget)} />
        <SummaryTile label="Committed" value={formatCurrency(summary.committed)} />
        <SummaryTile label="Actual" value={formatCurrency(summary.actual)} />
        <SummaryTile label="ETC" value={formatCurrency(summary.etc)} hint="Still to spend" />
        <SummaryTile label="EAC" value={formatCurrency(summary.eac)} hint="Expected at finish" />
        <SummaryTile
          label="VAC"
          value={formatCurrency(summary.vac)}
          hint={Number(summary.vac) < 0 ? "Projected overrun" : "Under / on budget"}
          tone={moneyTone(summary.vac)}
        />
        <SummaryTile label="% complete" value={formatPercent(summary.percent_complete)} hint="Budget-weighted" />
        <SummaryTile
          label="Lines at risk"
          value={String(summary.lines_at_risk)}
          hint="VAC below zero"
          tone={summary.lines_at_risk > 0 ? "text-danger" : undefined}
        />
      </div>

      <div className="overflow-x-auto">
        <Table>
          <thead>
            <tr>
              <Th>WBS</Th>
              <Th>Cost code</Th>
              <Th>Type</Th>
              <Th>Qty</Th>
              <Th>Complete</Th>
              <Th>%</Th>
              <Th>Remain</Th>
              <Th>Budget</Th>
              <Th>Committed</Th>
              <Th>Actual</Th>
              <Th>ETC</Th>
              <Th>EAC</Th>
              <Th>VAC</Th>
              <Th>Method</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => {
              const atRisk = line.vac != null && Number(line.vac) < 0;
              return (
                <Tr
                  key={`${line.wbs_node_id}-${line.cost_code_id}-${line.cost_type}`}
                  className={cn(atRisk && "bg-danger/5")}
                >
                  <Td className="font-medium text-heading whitespace-nowrap">
                    {line.wbs_code} · {line.wbs_name}
                  </Td>
                  <Td className="whitespace-nowrap">
                    {line.cost_code_code} · {line.cost_code_name}
                  </Td>
                  <Td className="capitalize">{line.cost_type}</Td>
                  <Td>{line.budget_quantity}</Td>
                  <Td>{line.quantity_complete}</Td>
                  <Td>{formatPercent(line.percent_complete)}</Td>
                  <Td>
                    {line.remaining_quantity}
                    {line.unit ? ` ${line.unit}` : ""}
                  </Td>
                  <Td>{formatCurrency(line.current_budget)}</Td>
                  <Td>{formatCurrency(line.committed)}</Td>
                  <Td>{formatCurrency(line.actual)}</Td>
                  <Td>{formatCurrency(line.etc)}</Td>
                  <Td className="font-medium text-heading">{formatCurrency(line.eac)}</Td>
                  <Td className={cn(moneyTone(line.vac))}>
                    {line.vac == null ? "—" : formatCurrency(line.vac)}
                  </Td>
                  <Td className="whitespace-nowrap text-xs text-muted">{methodLabel[line.forecast_method]}</Td>
                  <Td>
                    {hasPermission("budget.manage") && line.budget_line_id && (
                      <button
                        type="button"
                        onClick={() => {
                          setOverrideLine(line);
                          setEtcAmount(line.forecast_method === "manual" ? line.etc : "");
                          setNote("");
                          setError("");
                        }}
                        className="cursor-pointer whitespace-nowrap text-xs font-medium text-primary hover:underline"
                      >
                        Override
                      </button>
                    )}
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      </div>

      <div className="rounded-xl border border-border bg-surface px-4 py-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">How forecast is calculated</p>
        <ul className="flex flex-col gap-1.5 text-sm text-body">
          {methodLegend.map((item) => (
            <li key={item.method}>
              <span className="font-medium text-heading">{methodLabel[item.method]}:</span> {item.text}
            </li>
          ))}
          <li>
            <span className="font-medium text-heading">Committed floor:</span> EAC is never below money already
            committed.
          </li>
        </ul>
      </div>

      <Modal
        open={Boolean(overrideLine)}
        title="Override forecast (ETC)"
        onClose={() => {
          setOverrideLine(null);
          setError("");
        }}
      >
        {overrideLine && (
          <form
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              setError("");
              setOverrideMutation.mutate();
            }}
            className="flex flex-col gap-4"
          >
            <p className="text-sm text-muted">
              {overrideLine.wbs_code} · {overrideLine.cost_code_code} ·{" "}
              <span className="capitalize">{overrideLine.cost_type}</span>
            </p>
            <p className="text-xs text-muted">
              Auto EAC {formatCurrency(overrideLine.eac)} via {methodLabel[overrideLine.forecast_method]}. Enter the
              remaining cost you expect to spend (ETC).
            </p>
            <Input
              label="Estimate to complete (ETC)"
              type="number"
              step="0.01"
              min="0"
              value={etcAmount}
              onChange={(e) => setEtcAmount(e.target.value)}
              required
            />
            <Input label="Note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why this forecast?" />
            {error && <p className="text-sm text-danger">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={setOverrideMutation.isPending} className="justify-center">
                Save override
              </Button>
              {overrideLine.forecast_method === "manual" && (
                <Button
                  type="button"
                  variant="danger"
                  disabled={clearOverrideMutation.isPending}
                  onClick={() => {
                    setError("");
                    clearOverrideMutation.mutate();
                  }}
                >
                  Clear override
                </Button>
              )}
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
