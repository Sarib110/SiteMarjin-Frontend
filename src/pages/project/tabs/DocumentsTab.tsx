import { useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileText, Trash2, Upload } from "lucide-react";
import {
  deleteAttachment,
  downloadAttachmentFile,
  listAttachments,
  uploadAttachment,
} from "../../../api/costControl";
import { useAuth } from "../../../context/AuthContext";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { PageSpinner } from "../../../components/ui/Spinner";
import { Table, Td, Th, Tr } from "../../../components/ui/Table";
import { formatDate } from "../../../lib/utils";

const categoryLabel: Record<string, string> = {
  ipc: "Payment Cert (IPC)",
  variation_order: "Signed Variation",
  quote: "Vendor Quote",
  invoice: "Invoice",
  contract: "Contract",
  other: "Document",
};

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocumentsTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const canDelete = hasPermission("budget.manage");

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("ipc");
  const [refCode, setRefCode] = useState("");
  const [notes, setNotes] = useState("");
  const [fileName, setFileName] = useState("");
  const [contentType, setContentType] = useState("");
  const [fileB64, setFileB64] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["project-attachments", projectId],
    queryFn: () => listAttachments(projectId),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["project-attachments", projectId] });

  const uploadMutation = useMutation({
    mutationFn: () =>
      uploadAttachment(projectId, {
        document_category: category,
        reference_code: refCode || undefined,
        file_name: fileName,
        content_type: contentType || "application/octet-stream",
        file_data_b64: fileB64,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      invalidate();
      setOpen(false);
      setRefCode("");
      setNotes("");
      setFileName("");
      setFileB64("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAttachment(id),
    onSuccess: invalidate,
  });

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError("File exceeds 3 MB maximum size.");
      return;
    }
    setError("");
    setFileName(file.name);
    setContentType(file.type || "application/octet-stream");
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setFileB64(base64);
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fileB64 || !fileName) {
      setError("Please select a file to upload.");
      return;
    }
    uploadMutation.mutate();
  }

  if (query.isLoading) return <PageSpinner />;
  const docs = query.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-heading">Commercial &amp; Supporting Documents</h2>
          <p className="mt-0.5 text-xs text-muted">
            Store signed Variation Orders, vendor quotes, Interim Payment Certificates (IPCs), and invoices directly with the project audit record.
          </p>
        </div>
        <Button
          onClick={() => {
            setError("");
            setOpen(true);
          }}
        >
          <Upload className="h-4 w-4" />
          Upload document
        </Button>
      </div>

      {docs.length === 0 ? (
        <EmptyState message="No supporting commercial documents uploaded yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Document</Th>
              <Th>Category</Th>
              <Th>Ref #</Th>
              <Th>Size</Th>
              <Th>Uploaded</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {docs.map((doc) => (
              <Tr key={doc.id}>
                <Td truncate={false} className="max-w-[22rem]">
                  <div className="flex items-start gap-2.5">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-heading">{doc.file_name}</p>
                      {doc.notes && <p className="mt-0.5 text-xs text-muted">{doc.notes}</p>}
                    </div>
                  </div>
                </Td>
                <Td>
                  <Badge tone="neutral">{categoryLabel[doc.document_category] ?? doc.document_category}</Badge>
                </Td>
                <Td className="font-mono text-xs text-heading">{doc.reference_code ?? "—"}</Td>
                <Td className="whitespace-nowrap font-mono text-xs">{formatBytes(doc.file_size)}</Td>
                <Td className="whitespace-nowrap text-xs">{formatDate(doc.created_at)}</Td>
                <Td className="text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => downloadAttachmentFile(doc.id, doc.file_name)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-heading transition-colors hover:bg-page"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(doc.id)}
                        disabled={deleteMutation.isPending}
                        title="Delete document"
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-border p-1.5 text-muted transition-colors hover:border-danger/40 hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Upload Supporting Document">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
                <option value="ipc">Interim Payment Cert (IPC)</option>
                <option value="variation_order">Signed Variation Order (VO)</option>
                <option value="quote">Vendor Quote</option>
                <option value="invoice">Invoice</option>
                <option value="contract">Main / Sub Contract</option>
                <option value="other">Other</option>
              </select>
            </div>
            <Input
              label="Reference # (PO / CO / IPC)"
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              placeholder="IPC-07 or CO-101-02"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">File (PDF, DOCX, XLSX, PNG, JPG — max 3 MB)</label>
            <input
              type="file"
              onChange={handleFileChange}
              className="block w-full cursor-pointer rounded-xl border border-border bg-page px-3 py-2 text-xs text-heading file:mr-3 file:rounded-lg file:border-0 file:bg-primary-subtle file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary"
              required
            />
          </div>
          <Input
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="QS certified payment claim for steel package"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploadMutation.isPending}>
              {uploadMutation.isPending ? "Uploading..." : "Upload"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
