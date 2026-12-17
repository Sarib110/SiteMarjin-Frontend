import { useState } from "react";
import { Download } from "lucide-react";
import { invoiceLink, type Invoice } from "../../api/billing";
import { formatMoney } from "../../lib/money";
import { intervalAdverb } from "../../lib/plans";
import { formatDate } from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Table, Td, Th, Tr } from "../ui/Table";

const STATUS: Record<string, { label: string; tone: "success" | "danger" | "neutral" }> = {
  completed: { label: "Paid", tone: "success" },
  paid: { label: "Paid", tone: "success" },
  past_due: { label: "Past due", tone: "danger" },
};

/** Every card payment with its invoice; invoice links are short-lived, so each is fetched when clicked. */
export function BillingHistory({ invoices, loading, error }: { invoices: Invoice[]; loading: boolean; error: string }) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState("");

  async function download(invoice: Invoice) {
    setDownloadError("");
    setDownloading(invoice.id);
    // Opened before the request so the browser treats it as the user's click, not a pop-up.
    const tab = window.open("", "_blank");
    try {
      const url = await invoiceLink(invoice.id);
      if (tab) tab.location.href = url;
      else window.location.assign(url);
    } catch (err) {
      tab?.close();
      setDownloadError(err instanceof Error ? err.message : "The invoice could not be opened");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <section aria-labelledby="history-heading">
      <div className="mb-3">
        <h2 id="history-heading" className="text-[17px] font-semibold tracking-tight text-heading">
          Billing history
        </h2>
        <p className="mt-0.5 text-[13px] text-muted">Card payments and their invoices, newest first.</p>
      </div>
      {(error || downloadError) && <p className="mb-3 text-[13px] text-danger">{error || downloadError}</p>}
      <Table>
        <thead>
          <tr>
            <Th>Date</Th>
            <Th>Description</Th>
            <Th className="text-right">Amount</Th>
            <Th>Status</Th>
            <Th className="text-right">Invoice</Th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-[13px] text-muted">
                Loading payments…
              </td>
            </tr>
          ) : invoices.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-[13px] text-muted">
                No payments yet. Your invoices appear here after each charge.
              </td>
            </tr>
          ) : (
            invoices.map((invoice) => {
              const status = STATUS[invoice.status] ?? { label: invoice.status, tone: "neutral" as const };
              const description = invoice.plan_name
                ? `${invoice.plan_name} plan${invoice.interval ? ` · ${intervalAdverb(invoice.interval)}` : ""}`
                : "SiteMargin subscription";
              return (
                <Tr key={invoice.id}>
                  <Td className="whitespace-nowrap">{formatDate(invoice.billed_at)}</Td>
                  <Td>
                    <span className="text-heading">{description}</span>
                    {invoice.invoice_number && (
                      <span className="ml-2 font-mono text-[11.5px] text-muted">#{invoice.invoice_number}</span>
                    )}
                  </Td>
                  <Td className="text-right tabular-nums text-heading">{formatMoney(invoice.amount, invoice.currency)}</Td>
                  <Td truncate={false}>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </Td>
                  <Td truncate={false} className="text-right">
                    <Button
                      variant="ghost"
                      icon={Download}
                      loading={downloading === invoice.id}
                      onClick={() => void download(invoice)}
                      className="h-8 px-2.5"
                    >
                      PDF
                    </Button>
                  </Td>
                </Tr>
              );
            })
          )}
        </tbody>
      </Table>
    </section>
  );
}
