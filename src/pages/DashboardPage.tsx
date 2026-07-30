import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { getPortfolioCostReport } from "../api/portfolio";
import { PortfolioVisuals } from "../components/portfolio/PortfolioVisuals";
import { PageHeader } from "../components/ui/PageHeader";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { ExportCsvButton } from "../components/ui/ExportCsvButton";
import { PageSpinner } from "../components/ui/Spinner";
import { Pagination } from "../components/ui/Pagination";
import { SummaryTile } from "../components/ui/SummaryTile";
import { Table, Th, Td, Tr } from "../components/ui/Table";
import { useServerPagination } from "../hooks/useServerPagination";
import { cn, formatCompactCurrency, formatCurrency } from "../lib/utils";

const statusTone = { planning: "neutral", active: "success", on_hold: "warning", closed: "danger" } as const;

function formatPercent(value: string | null) {
  if (value == null) return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return `${value}%`;
  return `${n.toFixed(n % 1 === 0 ? 0 : 1)}%`;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { page, setPage, limit, offset } = useServerPagination();
  const query = useQuery({
    queryKey: ["portfolio-cost-report", limit, offset],
    queryFn: () => getPortfolioCostReport(false, limit, offset),
    placeholderData: keepPreviousData,
  });

  if (query.isLoading) return <PageSpinner />;
  const tableBusy = query.isFetching && !query.isLoading;

  const report = query.data;
  if (!report || report.projects.total === 0) {
    return (
      <div>
        <PageHeader
          title="Portfolio"
          description="Which projects will finish on budget? Create a project to start."
        />
        <EmptyState message="No open projects yet. Create one from Projects." />
        <p className="mt-3 text-sm">
          <Link to="/projects" className="text-primary hover:underline">
            Go to Projects
          </Link>
        </p>
      </div>
    );
  }

  const { summary, projects, chart_projects: chartProjects } = report;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <PageHeader
        title="Portfolio"
        description="All open projects — see which jobs are healthy and which are projected to overrun."
        actions={
          <ExportCsvButton
            fileName="portfolio_cost_report.csv"
            getData={() => ({
              headers: [
                "code",
                "name",
                "status",
                "current_budget",
                "committed",
                "actual",
                "etc",
                "eac",
                "vac",
                "percent_complete",
                "lines_at_risk",
                "at_risk",
              ],
              rows: chartProjects.map((project) => [
                project.code,
                project.name,
                project.status,
                project.current_budget,
                project.committed,
                project.actual,
                project.etc,
                project.eac,
                project.vac,
                project.percent_complete,
                project.lines_at_risk,
                project.at_risk,
              ]),
            })}
          />
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryTile label="Projects" value={String(summary.project_count)} />
        <SummaryTile
          label="At risk"
          value={String(summary.projects_at_risk)}
          hint="VAC below zero"
          tone={summary.projects_at_risk > 0 ? "text-danger" : undefined}
        />
        <SummaryTile
          label="Total budget"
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
          label="Total EAC"
          value={formatCompactCurrency(summary.eac)}
          title={formatCurrency(summary.eac)}
          hint="Expected at finish"
        />
        <SummaryTile
          label="Portfolio VAC"
          value={formatCompactCurrency(summary.vac)}
          title={formatCurrency(summary.vac)}
          hint={Number(summary.vac) < 0 ? "Projected overrun" : "Under / on budget"}
          tone={Number(summary.vac) < 0 ? "text-danger" : undefined}
        />
      </div>

      <PortfolioVisuals summary={summary} projects={chartProjects} />

      <div className={cn("min-w-0 transition-opacity", tableBusy && "opacity-60")}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-heading">Projects by forecast</h2>
          <Link to="/projects" className="text-sm text-primary hover:underline">
            Manage projects
          </Link>
        </div>
        <Table className="min-w-[68rem]">
          <thead>
            <tr>
              <Th className="min-w-[12rem]">Project</Th>
              <Th>Status</Th>
              <Th className="text-right">Budget</Th>
              <Th className="text-right">Committed</Th>
              <Th className="text-right">Actual</Th>
              <Th className="text-right">ETC</Th>
              <Th className="text-right">EAC</Th>
              <Th className="text-right">VAC</Th>
              <Th className="text-right">%</Th>
              <Th>Risk</Th>
            </tr>
          </thead>
          <tbody>
            {projects.items.map((project) => (
              <Tr
                key={project.project_id}
                className={cn("cursor-pointer", project.at_risk && "bg-danger/5")}
                onClick={() => navigate(`/projects/${project.project_id}?tab=report`)}
              >
                <Td truncate={false} className="max-w-[16rem]">
                  <p className="truncate font-medium text-heading">{project.code}</p>
                  <p className="truncate text-xs text-muted">{project.name}</p>
                </Td>
                <Td truncate={false} className="whitespace-nowrap">
                  <Badge tone={statusTone[project.status]}>{project.status.replace("_", " ")}</Badge>
                </Td>
                <Td
                  truncate={false}
                  className="whitespace-nowrap text-right tabular-nums"
                  title={formatCurrency(project.current_budget)}
                >
                  {formatCompactCurrency(project.current_budget)}
                </Td>
                <Td
                  truncate={false}
                  className="whitespace-nowrap text-right tabular-nums"
                  title={formatCurrency(project.committed)}
                >
                  {formatCompactCurrency(project.committed)}
                </Td>
                <Td
                  truncate={false}
                  className="whitespace-nowrap text-right tabular-nums"
                  title={formatCurrency(project.actual)}
                >
                  {formatCompactCurrency(project.actual)}
                </Td>
                <Td
                  truncate={false}
                  className="whitespace-nowrap text-right tabular-nums"
                  title={formatCurrency(project.etc)}
                >
                  {formatCompactCurrency(project.etc)}
                </Td>
                <Td
                  truncate={false}
                  className="whitespace-nowrap text-right font-medium tabular-nums text-heading"
                  title={formatCurrency(project.eac)}
                >
                  {formatCompactCurrency(project.eac)}
                </Td>
                <Td
                  truncate={false}
                  className={cn(
                    "whitespace-nowrap text-right tabular-nums",
                    Number(project.vac) < 0 && "text-danger",
                  )}
                  title={formatCurrency(project.vac)}
                >
                  {formatCompactCurrency(project.vac)}
                </Td>
                <Td truncate={false} className="whitespace-nowrap text-right tabular-nums">
                  {formatPercent(project.percent_complete)}
                </Td>
                <Td truncate={false} className="whitespace-nowrap">
                  <Badge tone={project.at_risk ? "danger" : "success"}>
                    {project.at_risk ? "At risk" : "Healthy"}
                  </Badge>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
        <Pagination
          total={projects.total}
          limit={limit}
          offset={offset}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
