import { useMemo, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PortfolioProject, PortfolioSummary } from "../../api/portfolio";
import { cn, formatCurrency } from "../../lib/utils";

const COLORS = {
  budget: "#64748b",
  committed: "#2952ea",
  actual: "#0f766e",
  etc: "#d97706",
  eac: "#0f172a",
  positive: "#16a34a",
  negative: "#dc2626",
  healthy: "#16a34a",
  risk: "#dc2626",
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
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("forecast-chart-panel flex flex-col rounded-xl border border-border bg-surface p-4", className)}>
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

export function PortfolioVisuals({
  summary,
  projects,
}: {
  summary: PortfolioSummary;
  projects: PortfolioProject[];
}) {
  const compact = (v: number) =>
    new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);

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

  const budgetVsEac = useMemo(
    () =>
      projects.map((project) => ({
        name: project.code,
        fullName: `${project.code} · ${project.name}`,
        budget: Number(project.current_budget),
        eac: Number(project.eac),
      })),
    [projects],
  );

  const vacByProject = useMemo(
    () =>
      [...projects]
        .map((project) => ({
          name: project.code,
          fullName: `${project.code} · ${project.name}`,
          vac: Number(project.vac),
          atRisk: project.at_risk,
        }))
        .sort((a, b) => a.vac - b.vac),
    [projects],
  );

  const riskMix = useMemo(() => {
    const atRisk = summary.projects_at_risk;
    const healthy = Math.max(summary.project_count - atRisk, 0);
    return [
      { name: "At risk", value: atRisk, fill: COLORS.risk },
      { name: "Healthy", value: healthy, fill: COLORS.healthy },
    ].filter((slice) => slice.value > 0);
  }, [summary]);

  const riskShare =
    summary.project_count > 0 ? Math.round((summary.projects_at_risk / summary.project_count) * 100) : 0;

  const riskRadial = useMemo(
    () => [{ name: "At risk", value: riskShare, fill: riskShare > 0 ? COLORS.risk : COLORS.healthy }],
    [riskShare],
  );

  if (projects.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <ChartPanel
        className="xl:col-span-5"
        title="Portfolio cost position"
        subtitle="All open projects rolled up — budget through expected finish (EAC)"
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={positionData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: COLORS.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: COLORS.muted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={compact} />
            <Tooltip content={<MoneyTooltip />} cursor={{ fill: "rgba(15, 23, 42, 0.04)" }} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48} animationDuration={700}>
              {positionData.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel
        className="xl:col-span-4"
        title="Budget vs forecast by project"
        subtitle="If EAC (dark) sits above budget (grey), that job is projected to overrun"
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={budgetVsEac} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: COLORS.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: COLORS.muted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={compact} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const row = payload[0].payload as { fullName: string; budget: number; eac: number };
                return (
                  <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-sm">
                    <p className="mb-1 font-medium text-heading">{row.fullName}</p>
                    <p>Budget: {formatCurrency(row.budget)}</p>
                    <p>EAC: {formatCurrency(row.eac)}</p>
                  </div>
                );
              }}
              cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="budget" name="Budget" fill={COLORS.budget} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="eac" name="EAC" fill={COLORS.eac} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel
        className="xl:col-span-3"
        title="Risk mix"
        subtitle="Share of projects with negative VAC (projected overrun)"
      >
        <div className="relative flex h-[200px] items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart innerRadius="72%" outerRadius="100%" data={riskRadial} startAngle={90} endAngle={-270}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar
                background={{ fill: COLORS.track }}
                dataKey="value"
                cornerRadius={10}
                fill={riskRadial[0]?.fill}
                animationDuration={800}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className={cn("text-3xl font-semibold tracking-tight", riskShare > 0 ? "text-danger" : "text-heading")}>
              {summary.projects_at_risk}
            </p>
            <p className="text-xs text-muted">at risk</p>
          </div>
        </div>
        {riskMix.length > 0 && (
          <ResponsiveContainer width="100%" height={56}>
            <PieChart>
              <Pie data={riskMix} dataKey="value" nameKey="name" innerRadius={18} outerRadius={26} paddingAngle={2}>
                {riskMix.map((slice) => (
                  <Cell key={slice.name} fill={slice.fill} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value} projects`, String(name)]}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--color-border)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartPanel>

      <ChartPanel
        className="xl:col-span-12"
        title="Variance at completion by project"
        subtitle="Red / left of zero = projected overrun. Sorted worst first."
      >
        <ResponsiveContainer width="100%" height={Math.max(220, vacByProject.length * 44)}>
          <BarChart layout="vertical" data={vacByProject} margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
            <XAxis
              type="number"
              tick={{ fill: COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={compact}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={72}
              tick={{ fill: COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const row = payload[0].payload as { fullName: string; vac: number; atRisk: boolean };
                return (
                  <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-sm">
                    <p className="mb-1 font-medium text-heading">{row.fullName}</p>
                    <p className={row.atRisk ? "text-danger" : "text-success"}>
                      VAC: {formatCurrency(row.vac)} {row.atRisk ? "(at risk)" : "(healthy)"}
                    </p>
                  </div>
                );
              }}
              cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
            />
            <ReferenceLine x={0} stroke={COLORS.track} />
            <Bar dataKey="vac" name="VAC" radius={[0, 6, 6, 0]} maxBarSize={22} animationDuration={700}>
              {vacByProject.map((entry) => (
                <Cell key={entry.name} fill={entry.vac < 0 ? COLORS.negative : COLORS.positive} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>
    </div>
  );
}
