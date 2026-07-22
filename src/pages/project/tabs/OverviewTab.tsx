import { useMutation, useQueryClient } from "@tanstack/react-query";
import { closeProject, type Project } from "../../../api/projects";
import { useAuth } from "../../../context/AuthContext";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { formatDate } from "../../../lib/utils";

export function OverviewTab({ project }: { project: Project }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const closeMutation = useMutation({
    mutationFn: () => closeProject(project.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects", project.id] }),
  });

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold text-heading">Details</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Description</dt>
            <dd className="text-heading">{project.description ?? "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Start date</dt>
            <dd className="text-heading">{formatDate(project.start_date)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">End date</dt>
            <dd className="text-heading">{formatDate(project.end_date)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Created</dt>
            <dd className="text-heading">{formatDate(project.created_at)}</dd>
          </div>
        </dl>
      </Card>

      {project.status !== "closed" && hasPermission("project.close") && (
        <Card className="p-5">
          <h2 className="mb-2 text-sm font-semibold text-heading">Close project</h2>
          <p className="mb-4 text-sm text-muted">
            Closing a project marks it as finished. This cannot be undone.
          </p>
          <Button variant="danger" onClick={() => closeMutation.mutate()} disabled={closeMutation.isPending}>
            Close project
          </Button>
        </Card>
      )}
    </div>
  );
}
