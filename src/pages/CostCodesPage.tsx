import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { BulkUploadControls } from "../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../components/ui/ExportCsvButton";
import { SearchInput } from "../components/ui/SearchInput";
import { createCostCode, listCostCodes, updateCostCode, bulkUploadCostCodes } from "../api/costCodes";
import { useAuth } from "../context/AuthContext";
import { useServerPagination } from "../hooks/useServerPagination";
import { fetchAllPages } from "../lib/csvExport";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Spinner";
import { Pagination } from "../components/ui/Pagination";
import { Table, Th, Td, Tr } from "../components/ui/Table";

export function CostCodesPage() {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { page, setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["cost-codes", limit, offset, q],
    queryFn: () => listCostCodes(limit, offset, q),
    placeholderData: keepPreviousData,
  });

  const createMutation = useMutation({
    mutationFn: () => createCostCode(code, name, description || undefined),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["cost-codes"] });
      setOpen(false);
      setCode("");
      setName("");
      setDescription("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: (params: { id: string; is_active: boolean }) =>
      updateCostCode(params.id, { is_active: params.is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cost-codes"] }),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    createMutation.mutate();
  }

  if (query.isLoading) return <PageSpinner />;

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  return (
    <div className="min-w-0">
      <PageHeader
        title="Cost Codes"
        search={<SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search cost codes…" />}
        actions={
          <>
            <ExportCsvButton
              fileName="cost_codes.csv"
              disabled={total === 0}
              getData={async () => {
                const items = await fetchAllPages((pageLimit, pageOffset) =>
                  listCostCodes(pageLimit, pageOffset, q),
                );
                return {
                  headers: ["code", "name", "description", "is_active"],
                  rows: items.map((item) => [item.code, item.name, item.description, item.is_active]),
                };
              }}
            />
            {hasPermission("cost_code.manage") ? (
              <>
                <BulkUploadControls
                  templateUrl="/cost-codes/template"
                  templateFileName="cost_codes_template.csv"
                  uploadMutationFn={bulkUploadCostCodes}
                  onSuccess={() => {
                    reset();
                    queryClient.invalidateQueries({ queryKey: ["cost-codes"] });
                  }}
                  entityName="Cost Code"
                />
                <Button onClick={() => setOpen(true)} icon={Plus}>
                  New
                </Button>
              </>
            ) : null}
          </>
        }
      />

      {items.length === 0 ? (
        <EmptyState message={q ? "No cost codes match your search." : "No cost codes yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[18%]">Code</Th>
                <Th className="w-[28%]">Name</Th>
                <Th className="w-[34%]">Description</Th>
                <Th className="w-[20%]">Status</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <Tr key={item.id}>
                  <Td className="font-medium text-heading">{item.code}</Td>
                  <Td>{item.name}</Td>
                  <Td>{item.description ?? "—"}</Td>
                  <Td truncate={false}>
                    {hasPermission("cost_code.manage") ? (
                      <button
                        type="button"
                        onClick={() => toggleMutation.mutate({ id: item.id, is_active: !item.is_active })}
                        className="cursor-pointer"
                      >
                        <Badge tone={item.is_active ? "success" : "neutral"}>
                          {item.is_active ? "active" : "inactive"}
                        </Badge>
                      </button>
                    ) : (
                      <Badge tone={item.is_active ? "success" : "neutral"}>
                        {item.is_active ? "active" : "inactive"}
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

      <Modal open={open} title="New cost code" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Code" placeholder="03-300" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Input label="Name" placeholder="Concrete" value={name} onChange={(e) => setName(e.target.value)} required />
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
