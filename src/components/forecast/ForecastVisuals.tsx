import { useMemo } from "react";
import {
  Bar,
  BarChart,
  Cell,
  ComposedChart,
  Legend,
  Line,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CostReportLine, CostReportSummary } from "../../api/reporting";
import { cn, formatCurrency } from "../../lib/utils";

const COLORS = {
  budget: "#64748b",
  committed: "#2952ea",
  actual: "#0f766e",
  etc: "#d97706",
  eac: "#0f172a",
  positive: "#16a34a",
  negative: "#dc2626",
  track: "#e2e8f0",
  muted: "#94a3b8",
};

function ChartPanel({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "forecast-chart-panel flex flex-col rounded-xl border border-border bg-surface p-4",
        className,
      )}
    >
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-heading">{title}</h3>
        <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

function MoneyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-sm">
      {label && <p className="mb-1 font-medium text-heading">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} className="text-body">
          <span style={{ color: entry.color }}>{entry.name}</span>: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
}

function VacTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: { name: string; vac: number; budget: number; eac: number } }[];
}) {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-sm">
      <p className="mb-1 font-medium text-heading">{row.name}</p>
      <p>Budget: {formatCurrency(row.budget)}</p>
      <p>EAC: {formatCurrency(row.eac)}</p>
      <p className={row.vac < 0 ? "text-danger" : "text-success"}>
        VAC: {formatCurrency(row.vac)} {row.vac < 0 ? "(overrun)" : "(under)"}
      </p>
    </div>
  );
}

export function ForecastVisuals({ summary, lines }: { summary: CostReportSummary; lines: CostReportLine[] }) {
  const positionData = useMemo(
    () => [
      { name: "Budget", value: Number(summary.current_budget), fill: COLORS.budget },
      { name: "Committed", value: Number(summary.committed), fill: COLORS.committed },
      { name: "Actual", value: Number(summary.actual), fill: COLORS.actual },
      { name: "ETC", value: Number(summary.etc), fill: COLORS.etc },
      { name: "EAC", value: Number(summary.eac), fill: COLORS.eac },
    ],
    [summary],
  );

  const compositionData = useMemo(
    () => [
      {
        name: "Forecast",
        actual: Number(summary.actual),
        etc: Number(summary.etc),
        budget: Number(summary.current_budget),
      },
    ],
    [summary],
  );

  const vacByWbs = useMemo(() => {
    const map = new Map<string, { name: string; vac: number; budget: number; eac: number }>();
    for (const line of lines) {
      const key = line.wbs_code || "—";
      const label = `${line.wbs_code} · ${line.wbs_name}`;
      const existing = map.get(key) ?? { name: label, vac: 0, budget: 0, eac: 0 };
      existing.vac += Number(line.vac ?? 0);
      existing.budget += Number(line.current_budget);
      existing.eac += Number(line.eac);
      map.set(key, existing);
    }
    return [...map.values()].sort((a, b) => a.vac - b.vac).slice(0, 8);
  }, [lines]);

  const progressValue = Number(summary.percent_complete ?? 0);
  const progressData = useMemo(
    () => [{ name: "Complete", value: Math.min(Math.max(progressValue, 0), 100), fill: COLORS.committed }],
    [progressValue],
  );

  const vacPositive = Number(summary.vac) >= 0;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <ChartPanel
        className="xl:col-span-5"
        title="Cost position"
        subtitle="Budget vs committed vs actual vs remaining (ETC) vs expected finish (EAC)"
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={positionData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: COLORS.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fill: COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) =>
                new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v)
              }
            />
            <Tooltip content={<MoneyTooltip />} cursor={{ fill: "rgba(15, 23, 42, 0.04)" }} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
              {positionData.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel
        className="xl:col-span-4"
        title="How EAC is built"
        subtitle="Actual spent so far + ETC still to go. Dashed line is current budget."
      >
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart layout="vertical" data={compositionData} margin={{ top: 16, right: 24, left: 8, bottom: 16 }}>
            <XAxis
              type="number"
              tick={{ fill: COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) =>
                new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v)
              }
            />
            <YAxis type="category" dataKey="name" hide />
            <Tooltip content={<MoneyTooltip />} cursor={{ fill: "rgba(15, 23, 42, 0.04)" }} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: COLORS.muted }}
              formatter={(value) => <span className="text-body">{value}</span>}
            />
            <Bar dataKey="actual" name="Actual" stackId="a" fill={COLORS.actual} radius={[6, 0, 0, 6]} barSize={36} />
            <Bar dataKey="etc" name="ETC" stackId="a" fill={COLORS.etc} radius={[0, 6, 6, 0]} barSize={36} />
            <Line
              dataKey="budget"
              name="Budget"
              stroke={COLORS.budget}
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
              legendType="plainline"
            />
          </ComposedChart>
        </ResponsiveContainer>
        <p className={cn("mt-1 text-center text-xs font-medium", vacPositive ? "text-success" : "text-danger")}>
          VAC {formatCurrency(summary.vac)}
          {vacPositive ? " — on / under budget at finish" : " — projected overrun"}
        </p>
      </ChartPanel>

      <ChartPanel
        className="xl:col-span-3"
        title="Progress"
        subtitle="Budget-weighted quantity complete across the project"
      >
        <div className="relative flex h-[260px] items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              innerRadius="72%"
              outerRadius="100%"
              data={progressData}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar
                background={{ fill: COLORS.track }}
                dataKey="value"
                cornerRadius={10}
                fill={COLORS.committed}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-3xl font-semibold tracking-tight text-heading">
              {summary.percent_complete == null ? "—" : `${summary.percent_complete}%`}
            </p>
            <p className="text-xs text-muted">complete</p>
          </div>
        </div>
      </ChartPanel>

      <ChartPanel
        className="xl:col-span-12"
        title="Variance at completion by WBS"
        subtitle="Negative VAC (left / red) means that scope is forecast to overrun. Up to 8 WBS nodes shown."
      >
        {vacByWbs.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">No WBS variance to chart yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(220, vacByWbs.length * 44)}>
            <BarChart
              layout="vertical"
              data={vacByWbs}
              margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
            >
              <XAxis
                type="number"
                tick={{ fill: COLORS.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v)
                }
              />
              <YAxis
                type="category"
                dataKey="name"
                width={160}
                tick={{ fill: COLORS.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<VacTooltip />} cursor={{ fill: "rgba(15, 23, 42, 0.04)" }} />
              <Bar dataKey="vac" name="VAC" radius={[0, 6, 6, 0]} maxBarSize={22}>
                {vacByWbs.map((entry) => (
                  <Cell key={entry.name} fill={entry.vac < 0 ? COLORS.negative : COLORS.positive} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartPanel>
    </div>
  );
}
