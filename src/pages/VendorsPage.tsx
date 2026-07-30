import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { BulkUploadControls } from "../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../components/ui/ExportCsvButton";
import { SearchInput } from "../components/ui/SearchInput";
import { createVendor, listVendors, updateVendor, bulkUploadVendors } from "../api/vendors";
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

export function VendorsPage() {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { page, setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["vendors", limit, offset, q],
    queryFn: () => listVendors(limit, offset, false, q),
    placeholderData: keepPreviousData,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createVendor({
        code,
        name,
        contact_name: contactName || undefined,
        email: email || undefined,
        phone: phone || undefined,
      }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      setOpen(false);
      setCode("");
      setName("");
      setContactName("");
      setEmail("");
      setPhone("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: (params: { id: string; is_active: boolean }) =>
      updateVendor(params.id, { is_active: params.is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vendors"] }),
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
        title="Vendors"
        search={<SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search vendors…" />}
        actions={
          <>
            <ExportCsvButton
              fileName="vendors.csv"
              disabled={total === 0}
              getData={async () => {
                const items = await fetchAllPages((pageLimit, pageOffset) =>
                  listVendors(pageLimit, pageOffset, false, q),
                );
                return {
                  headers: ["code", "name", "contact_name", "email", "phone", "tax_id", "address", "notes", "is_active"],
                  rows: items.map((item) => [
                    item.code,
                    item.name,
                    item.contact_name,
                    item.email,
                    item.phone,
                    item.tax_id,
                    item.address,
                    item.notes,
                    item.is_active,
                  ]),
                };
              }}
            />
            {hasPermission("vendor.manage") ? (
              <>
                <BulkUploadControls
                  templateUrl="/vendors/template"
                  templateFileName="vendors_template.csv"
                  uploadMutationFn={bulkUploadVendors}
                  onSuccess={() => {
                    reset();
                    queryClient.invalidateQueries({ queryKey: ["vendors"] });
                  }}
                  entityName="Vendor"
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
        <EmptyState message={q ? "No vendors match your search." : "No vendors yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[18%]">Code</Th>
                <Th className="w-[32%]">Name</Th>
                <Th className="w-[30%]">Contact</Th>
                <Th className="w-[20%]">Status</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <Tr key={item.id}>
                  <Td className="font-medium text-heading">{item.code}</Td>
                  <Td>{item.name}</Td>
                  <Td>{item.contact_name ?? item.email ?? "—"}</Td>
                  <Td truncate={false}>
                    {hasPermission("vendor.manage") ? (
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

      <Modal open={open} title="New vendor" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Code" placeholder="V-100" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Input label="Name" placeholder="Acme Supply" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Contact name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createMutation.isPending} fullWidth className="justify-center">
            Create
          </Button>
        </form>
      </Modal>
    </div>
  );
}
