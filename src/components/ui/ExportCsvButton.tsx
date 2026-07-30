import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "./Button";
import { downloadCsv, type CsvCell } from "../../lib/csvExport";

interface ExportCsvButtonProps {
  fileName: string;
  disabled?: boolean;
  getData: () => Promise<{ headers: string[]; rows: CsvCell[][] }> | { headers: string[]; rows: CsvCell[][] };
}

export function ExportCsvButton({ fileName, disabled = false, getData }: ExportCsvButtonProps) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    try {
      const { headers, rows } = await getData();
      downloadCsv(fileName, headers, rows);
    } catch (err) {
      console.error("CSV export failed", err);
      alert(err instanceof Error ? err.message : "Failed to export CSV.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button type="button" variant="ghost" icon={Download} disabled={disabled || busy} onClick={handleClick}>
      {busy ? "..." : "Export"}
    </Button>
  );
}
