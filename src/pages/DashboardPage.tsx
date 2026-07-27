import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { getPortfolioCostReport } from "../api/portfolio";
import { PortfolioVisuals } from "../components/portfolio/PortfolioVisuals";
import { PageHeader } from "../components/ui/PageHeader";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Spinner";
import { Table, Th, Td, Tr } from "../components/ui/Table";
import { cn, formatCurrency } from "../lib/utils";

const statusTone = { planning: "neutral", active: "success", on_hold: "warning", closed: "danger" } as const;

function formatPercent(value: string | null) {
  return value == null ? "—" : `${value}%`;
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

export function DashboardPage() {
  const navigate = useNavigate();
  const query = useQuery({ queryKey: ["portfolio-cost-report"], queryFn: () => getPortfolioCostReport(false) });

  if (query.isLoading) return <PageSpinner />;

  const report = query.data;
  if (!report || report.projects.length === 0) {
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

  const { summary, projects } = report;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Portfolio"
        description="All open projects — see which jobs are healthy and which are projected to overrun."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-8">
        <SummaryTile label="Projects" value={String(summary.project_count)} />
        <SummaryTile
          label="At risk"
          value={String(summary.projects_at_risk)}
          hint="VAC below zero"
          tone={summary.projects_at_risk > 0 ? "text-danger" : undefined}
        />
        <SummaryTile label="Total budget" value={formatCurrency(summary.current_budget)} />
        <SummaryTile label="Committed" value={formatCurrency(summary.committed)} />
        <SummaryTile label="Actual" value={formatCurrency(summary.actual)} />
        <SummaryTile label="ETC" value={formatCurrency(summary.etc)} hint="Still to spend" />
        <SummaryTile label="Total EAC" value={formatCurrency(summary.eac)} hint="Expected at finish" />
        <SummaryTile
          label="Portfolio VAC"
          value={formatCurrency(summary.vac)}
          hint={Number(summary.vac) < 0 ? "Projected overrun" : "Under / on budget"}
          tone={Number(summary.vac) < 0 ? "text-danger" : undefined}
        />
      </div>

      <PortfolioVisuals summary={summary} projects={projects} />

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-heading">Projects by forecast</h2>
          <Link to="/projects" className="text-sm text-primary hover:underline">
            Manage projects
          </Link>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <thead>
              <tr>
                <Th>Project</Th>
                <Th>Status</Th>
                <Th>Budget</Th>
                <Th>Committed</Th>
                <Th>Actual</Th>
                <Th>ETC</Th>
                <Th>EAC</Th>
                <Th>VAC</Th>
                <Th>%</Th>
                <Th>Risk</Th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <Tr
                  key={project.project_id}
                  className={cn("cursor-pointer", project.at_risk && "bg-danger/5")}
                  onClick={() => navigate(`/projects/${project.project_id}?tab=report`)}
                >
                  <Td>
                    <p className="font-medium text-heading">{project.code}</p>
                    <p className="text-xs text-muted">{project.name}</p>
                  </Td>
                  <Td>
                    <Badge tone={statusTone[project.status]}>{project.status.replace("_", " ")}</Badge>
                  </Td>
                  <Td>{formatCurrency(project.current_budget)}</Td>
                  <Td>{formatCurrency(project.committed)}</Td>
                  <Td>{formatCurrency(project.actual)}</Td>
                  <Td>{formatCurrency(project.etc)}</Td>
                  <Td className="font-medium text-heading">{formatCurrency(project.eac)}</Td>
                  <Td className={cn(Number(project.vac) < 0 && "text-danger")}>{formatCurrency(project.vac)}</Td>
                  <Td>{formatPercent(project.percent_complete)}</Td>
                  <Td>
                    <Badge tone={project.at_risk ? "danger" : "success"}>
                      {project.at_risk ? "At risk" : "Healthy"}
                    </Badge>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
}
