import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { createWbsNode, listWbsNodes, updateWbsNode, bulkUploadWbsNodes } from "../../../api/wbsNodes";
import { BulkUploadControls } from "../../../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../../../components/ui/ExportCsvButton";
import { SearchInput } from "../../../components/ui/SearchInput";
import { useAuth } from "../../../context/AuthContext";
import { useServerPagination } from "../../../hooks/useServerPagination";
import { fetchAllPages } from "../../../lib/csvExport";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Badge } from "../../../components/ui/Badge";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageSpinner } from "../../../components/ui/Spinner";
import { Pagination } from "../../../components/ui/Pagination";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";

export function WbsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { page, setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["wbs-nodes", projectId, limit, offset, q],
    queryFn: () => listWbsNodes(projectId, limit, offset, q),
    placeholderData: keepPreviousData,
  });
  const parentOptions = useQuery({
    queryKey: ["wbs-nodes", projectId, "options"],
    queryFn: () => listWbsNodes(projectId, 200, 0),
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createWbsNode(projectId, {
        code,
        name,
        description: description || undefined,
        parent_id: parentId || undefined,
      }),
    onSuccess: () => {
      reset();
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

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const allForParents = parentOptions.data?.items ?? items;

  function parentLabel(id: string | null): string {
    if (!id) return "—";
    const match = allForParents.find((node) => node.id === id) ?? items.find((node) => node.id === id);
    return match ? `${match.code} · ${match.name}` : "—";
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search WBS…" />
        <div className="ml-auto flex flex-wrap items-center gap-2">
        <ExportCsvButton
          fileName="wbs_nodes.csv"
          disabled={total === 0}
          getData={async () => {
            const nodes = await fetchAllPages((pageLimit, pageOffset) =>
              listWbsNodes(projectId, pageLimit, pageOffset, q),
            );
            const byId = new Map(nodes.map((node) => [node.id, node]));
            return {
              headers: ["code", "name", "description", "parent_code", "sort_order", "is_active"],
              rows: nodes.map((node) => [
                node.code,
                node.name,
                node.description,
                node.parent_id ? byId.get(node.parent_id)?.code ?? "" : "",
                node.sort_order,
                node.is_active,
              ]),
            };
          }}
        />
        {hasPermission("project.update") && (
          <>
            <BulkUploadControls
              templateUrl={`/projects/${projectId}/wbs-nodes/template`}
              templateFileName="wbs_template.csv"
              uploadMutationFn={(file) => bulkUploadWbsNodes(projectId, file)}
              onSuccess={() => {
                reset();
                queryClient.invalidateQueries({ queryKey: ["wbs-nodes", projectId] });
              }}
              entityName="WBS"
            />
            <Button onClick={() => setOpen(true)} icon={Plus}>
              New
            </Button>
          </>
        )}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          message={
            q
              ? "No WBS nodes match your search."
              : "No WBS nodes yet. Break this project into scope areas (e.g. 1.0 Civil → 1.1 Foundations)."
          }
        />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[18%]">Code</Th>
                <Th className="w-[32%]">Name</Th>
                <Th className="w-[30%]">Parent</Th>
                <Th className="w-[20%]">Status</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((node) => (
                <Tr key={node.id}>
                  <Td className="font-medium text-heading">{node.code}</Td>
                  <Td>{node.name}</Td>
                  <Td className="text-muted">{parentLabel(node.parent_id)}</Td>
                  <Td truncate={false}>
                    {hasPermission("project.update") ? (
                      <button
                        type="button"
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
          <Pagination total={total} limit={limit} offset={offset} onPageChange={setPage} />
        </>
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
              className="h-10 w-full rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Root node</option>
              {(parentOptions.data?.items ?? [])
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
          <Button type="submit" disabled={createMutation.isPending} fullWidth className="justify-center">
            Create
          </Button>
        </form>
      </Modal>
    </div>
  );
}
