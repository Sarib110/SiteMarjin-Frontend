import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { BulkUploadControls } from "../components/ui/BulkUploadControls";
import { createVendor, listVendors, updateVendor, bulkUploadVendors } from "../api/vendors";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Spinner";
import { Table, Th, Td, Tr } from "../components/ui/Table";

export function VendorsPage() {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({ queryKey: ["vendors"], queryFn: () => listVendors() });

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

  return (
    <div>
      <PageHeader
        title="Vendors"
        description="Suppliers and subcontractors used on purchase orders and subcontracts."
        actions={
          <div className="flex items-center gap-2">
            {hasPermission("vendor.manage") && (
              <BulkUploadControls 
                templateUrl="/vendors/template" 
                templateFileName="vendors_template.csv"
                uploadMutationFn={bulkUploadVendors}
                onSuccess={() => queryClient.invalidateQueries({ queryKey: ["vendors"] })}
                entityName="Vendor"
              />
            )}
            {hasPermission("vendor.manage") && (
              <Button onClick={() => setOpen(true)} icon={Plus}>
                New
              </Button>
            )}
          </div>
        }
      />

      {items.length === 0 ? (
        <EmptyState message="No vendors yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Code</Th>
              <Th>Name</Th>
              <Th>Contact</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <Tr key={item.id}>
                <Td className="font-medium text-heading">{item.code}</Td>
                <Td>{item.name}</Td>
                <Td>{item.contact_name ?? item.email ?? "—"}</Td>
                <Td>
                  {hasPermission("vendor.manage") ? (
                    <button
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
      )}

      <Modal open={open} title="New vendor" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Code" placeholder="V-100" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Input label="Name" placeholder="Acme Supply" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Contact name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createMutation.isPending} className="justify-center">
            Create
          </Button>
        </form>
      </Modal>
    </div>
  );
}
