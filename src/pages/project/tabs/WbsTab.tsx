import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { createWbsNode, listWbsNodes, updateWbsNode, bulkUploadWbsNodes } from "../../../api/wbsNodes";
import { BulkUploadControls } from "../../../components/ui/BulkUploadControls";
import { useAuth } from "../../../context/AuthContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Badge } from "../../../components/ui/Badge";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageSpinner } from "../../../components/ui/Spinner";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";

export function WbsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({ queryKey: ["wbs-nodes", projectId], queryFn: () => listWbsNodes(projectId) });

  const createMutation = useMutation({
    mutationFn: () =>
      createWbsNode(projectId, {
        code,
        name,
        description: description || undefined,
        parent_id: parentId || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wbs-nodes", projectId] });
      setOpen(false);
      setCode("");
      setName("");
      setDescription("");
      setParentId("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: (params: { id: string; is_active: boolean }) =>
      updateWbsNode(params.id, { is_active: params.is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wbs-nodes", projectId] }),
  });

  if (query.isLoading) return <PageSpinner />;
  if (query.isError) return <p className="text-sm text-danger">{(query.error as Error).message}</p>;

  const items = [...(query.data?.items ?? [])].sort((a, b) => a.code.localeCompare(b.code));

  function parentLabel(id: string | null): string {
    if (!id) return "—";
    const match = items.find((node) => node.id === id);
    return match ? `${match.code} · ${match.name}` : id;
  }

  function depthPrefix(nodeId: string): string {
    let depth = 0;
    let current = items.find((node) => node.id === nodeId);
    const seen = new Set<string>();
    while (current?.parent_id && !seen.has(current.id)) {
      seen.add(current.id);
      depth += 1;
      current = items.find((node) => node.id === current?.parent_id);
    }
    return depth > 0 ? `${"\u00A0".repeat(depth * 4)}` : "";
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end gap-2">
        {hasPermission("project.update") && (
          <BulkUploadControls
            templateUrl={`/projects/${projectId}/wbs-nodes/template`}
            templateFileName="wbs_template.csv"
            uploadMutationFn={(file) => bulkUploadWbsNodes(projectId, file)}
            onSuccess={() => queryClient.invalidateQueries({ queryKey: ["wbs-nodes", projectId] })}
            entityName="WBS"
          />
        )}
        {hasPermission("project.update") && (
          <Button onClick={() => setOpen(true)} icon={Plus}>
            New
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState message="No WBS nodes yet. Break this project into scope areas (e.g. 1.0 Civil → 1.1 Foundations)." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Code</Th>
              <Th>Name</Th>
              <Th>Parent</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((node) => (
              <Tr key={node.id}>
                <Td className="font-medium text-heading">
                  {depthPrefix(node.id)}
                  {node.code}
                </Td>
                <Td>{node.name}</Td>
                <Td className="text-muted">{parentLabel(node.parent_id)}</Td>
                <Td>
                  {hasPermission("project.update") ? (
                    <button
                      onClick={() => toggleMutation.mutate({ id: node.id, is_active: !node.is_active })}
                      className="cursor-pointer"
                    >
                      <Badge tone={node.is_active ? "success" : "neutral"}>
                        {node.is_active ? "active" : "inactive"}
                      </Badge>
                    </button>
                  ) : (
                    <Badge tone={node.is_active ? "success" : "neutral"}>
                      {node.is_active ? "active" : "inactive"}
                    </Badge>
                  )}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal open={open} title="Add WBS node" onClose={() => setOpen(false)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input label="Code" placeholder="1.1" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Input
            label="Name"
            placeholder="Foundations"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-heading">Parent (optional)</span>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
            >
              <option value="">Root node</option>
              {items
                .filter((node) => node.is_active)
                .map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.code} · {node.name}
                  </option>
                ))}
            </select>
          </label>
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createMutation.isPending} className="justify-center">
            Create
          </Button>
        </form>
      </Modal>
    </div>
  );
}
