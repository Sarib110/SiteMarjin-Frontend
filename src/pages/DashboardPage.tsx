import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Building2, Tags, CircleCheck, Clock } from "lucide-react";
import { listProjects } from "../api/projects";
import { listCostCodes } from "../api/costCodes";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { PageSpinner } from "../components/ui/Spinner";
import { formatDate } from "../lib/utils";

const statusTone = { planning: "neutral", active: "success", on_hold: "warning", closed: "danger" } as const;

function StatCard({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: number }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-semibold text-heading">{value}</p>
        <p className="text-sm text-muted">{label}</p>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const projects = useQuery({ queryKey: ["projects"], queryFn: () => listProjects() });
  const costCodes = useQuery({ queryKey: ["cost-codes"], queryFn: () => listCostCodes() });

  if (projects.isLoading || costCodes.isLoading) return <PageSpinner />;

  const items = projects.data?.items ?? [];
  const active = items.filter((p) => p.status === "active").length;
  const closed = items.filter((p) => p.status === "closed").length;

  return (
    <div>
      <PageHeader title="Dashboard" description="An overview of your projects and cost control activity." />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Building2} label="Total projects" value={items.length} />
        <StatCard icon={Clock} label="Active projects" value={active} />
        <StatCard icon={CircleCheck} label="Closed projects" value={closed} />
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-heading">Recent projects</h2>
          <Link to="/projects" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted">No projects yet. Create your first one from the Projects page.</p>
        ) : (
          <ul className="divide-y divide-border">
            {items.slice(0, 6).map((project) => (
              <li key={project.id}>
                <Link to={`/projects/${project.id}`} className="flex items-center justify-between py-3 hover:text-primary">
                  <div>
                    <p className="text-sm font-medium text-heading">{project.name}</p>
                    <p className="text-xs text-muted">
                      {project.code} · created {formatDate(project.created_at)}
                    </p>
                  </div>
                  <Badge tone={statusTone[project.status]}>{project.status.replace("_", " ")}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="mt-3 text-xs text-muted">
        <Tags className="mr-1 inline h-3 w-3" />
        {costCodes.data?.total ?? 0} cost codes in your catalog
      </p>
    </div>
  );
}
