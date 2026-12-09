import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  clearForecastOverride,
  getCostReport,
  setForecastOverride,
  type CostReportLine,
  type ForecastMethod,
} from "../../../api/reporting";
import { useAuth } from "../../../context/AuthContext";
import { useServerPagination } from "../../../hooks/useServerPagination";
import { EmptyState } from "../../../components/ui/EmptyState";
import { ExportCsvButton } from "../../../components/ui/ExportCsvButton";
import { SearchInput } from "../../../components/ui/SearchInput";
import { PageSpinner } from "../../../components/ui/Spinner";
import { Pagination } from "../../../components/ui/Pagination";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { ForecastVisuals } from "../../../components/forecast/ForecastVisuals";
import { cn, formatCompactCurrency, formatCurrency } from "../../../lib/utils";
import { SummaryTile } from "../../../components/ui/SummaryTile";
import { McrSnapshotsSection } from "./McrSnapshotsSection";

const methodLabel: Record<ForecastMethod, string> = {
  performance: "Performance",
  budget_remaining: "Budget remaining",
  actual_only: "Actual only",
  manual: "Manual",
};

function formatPercent(value: string | null) {
  return value == null ? "—" : `${value}%`;
}

function moneyTone(value: string | null, dangerWhenNegative = true) {
  if (value == null) return undefined;
  return dangerWhenNegative && Number(value) < 0 ? "text-danger" : undefined;
}

export function CostReportTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { setPage, limit, offset, searchInput, setSearchInput, q } = useServerPagination();
  const [overrideLine, setOverrideLine] = useState<CostReportLine | null>(null);
  const [etcAmount, setEtcAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["cost-report", projectId, limit, offset, q],
    queryFn: () => getCostReport(projectId, limit, offset, q),
    placeholderData: keepPreviousData,
  });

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
  if (!report) {
    return <EmptyState message="No cost activity recorded for this project yet." />;
  }

  const { summary, lines, chart_lines: chartLines = [] } = report;
  const lineItems = lines?.items ?? [];
  if (chartLines.length === 0 && lines.total === 0 && !q) {
    return <EmptyState message="No cost activity recorded for this project yet." />;
  }

  const tableBusy = query.isFetching && !query.isLoading;

  return (
    <div className="flex flex-col gap-6">
      <McrSnapshotsSection projectId={projectId} />

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-heading">Project forecast</h2>
            <p className="mt-1 text-sm text-muted">
              Will this project finish on budget? EAC is expected final cost; VAC is budget minus EAC.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search lines…" />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <ExportCsvButton
              fileName="cost_report.csv"
              getData={() => ({
                headers: [
                  "wbs_code",
                  "wbs_name",
                  "cost_code",
                  "cost_code_name",
                  "cost_type",
                  "budget_quantity",
                  "quantity_complete",
                  "percent_complete",
                  "remaining_quantity",
                  "unit",
                  "current_budget",
                  "committed",
                  "actual",
                  "etc",
                  "eac",
                  "vac",
                  "forecast_method",
                ],
                rows: chartLines.map((line) => [
                  line.wbs_code,
                  line.wbs_name,
                  line.cost_code_code,
                  line.cost_code_name,
                  line.cost_type,
                  line.budget_quantity,
                  line.quantity_complete,
                  line.percent_complete,
                  line.remaining_quantity,
                  line.unit,
                  line.current_budget,
                  line.committed,
                  line.actual,
                  line.etc,
                  line.eac,
                  line.vac,
                  line.forecast_method,
                ]),
              })}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryTile
          label="Current budget"
          value={formatCompactCurrency(summary.current_budget)}
          title={formatCurrency(summary.current_budget)}
        />
        <SummaryTile
          label="Committed"
          value={formatCompactCurrency(summary.committed)}
          title={formatCurrency(summary.committed)}
        />
        <SummaryTile
          label="Actual"
          value={formatCompactCurrency(summary.actual)}
          title={formatCurrency(summary.actual)}
        />
        <SummaryTile
          label="ETC"
          value={formatCompactCurrency(summary.etc)}
          title={formatCurrency(summary.etc)}
          hint="Still to spend"
        />
        <SummaryTile
          label="EAC"
          value={formatCompactCurrency(summary.eac)}
          title={formatCurrency(summary.eac)}
          hint="Expected at finish"
        />
        <SummaryTile
          label="VAC"
          value={formatCompactCurrency(summary.vac)}
          title={formatCurrency(summary.vac)}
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

      <ForecastVisuals summary={summary} lines={chartLines} />

      <div className={cn("min-w-0 transition-opacity", tableBusy && "opacity-60")}>
        <Table className="min-w-[72rem]">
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
            {lineItems.length === 0 ? (
              <tr>
                <td colSpan={15} className="px-4 py-8 text-center text-sm text-muted">
                  {q ? "No cost report lines match your search." : "No detail lines to show."}
                </td>
              </tr>
            ) : (
              lineItems.map((line) => {
              const atRisk = line.vac != null && Number(line.vac) < 0;
              return (
                <Tr
                  key={`${line.wbs_node_id}-${line.cost_code_id}-${line.cost_type}`}
                  className={cn(atRisk && "bg-danger/5")}
                >
                  <Td truncate={false} className="font-medium text-heading whitespace-nowrap">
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
            })
            )}
          </tbody>
        </Table>
        <Pagination total={lines.total} limit={limit} offset={offset} onPageChange={setPage} />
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
