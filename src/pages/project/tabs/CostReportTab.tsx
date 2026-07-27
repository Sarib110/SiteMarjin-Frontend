import { useQuery } from "@tanstack/react-query";
import { getCostReport } from "../../../api/reporting";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageSpinner } from "../../../components/ui/Spinner";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";
import { cn, formatCurrency } from "../../../lib/utils";

export function CostReportTab({ projectId }: { projectId: string }) {
  const query = useQuery({ queryKey: ["cost-report", projectId], queryFn: () => getCostReport(projectId) });

  if (query.isLoading) return <PageSpinner />;

  const lines = query.data ?? [];
  if (lines.length === 0) return <EmptyState message="No cost activity recorded for this project yet." />;

  return (
    <Table>
      <thead>
        <tr>
          <Th>WBS</Th>
          <Th>Cost code</Th>
          <Th>Cost type</Th>
          <Th>Qty</Th>
          <Th>Complete</Th>
          <Th>%</Th>
          <Th>Unit</Th>
          <Th>Original budget</Th>
          <Th>Current budget</Th>
          <Th>Committed</Th>
          <Th>Actual</Th>
          <Th>Committed variance</Th>
          <Th>Actual variance</Th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          <Tr key={`${line.wbs_node_id}-${line.cost_code_id}-${line.cost_type}`}>
            <Td className="font-medium text-heading">
              {line.wbs_code} · {line.wbs_name}
            </Td>
            <Td>
              {line.cost_code_code} · {line.cost_code_name}
            </Td>
            <Td className="capitalize">{line.cost_type}</Td>
            <Td>{line.budget_quantity}</Td>
            <Td>{line.quantity_complete}</Td>
            <Td>{line.percent_complete == null ? "—" : `${line.percent_complete}%`}</Td>
            <Td>{line.unit || "—"}</Td>
            <Td>{formatCurrency(line.original_budget)}</Td>
            <Td>{formatCurrency(line.current_budget)}</Td>
            <Td>{formatCurrency(line.committed)}</Td>
            <Td>{formatCurrency(line.actual)}</Td>
            <Td className={cn(Number(line.committed_variance) < 0 && "text-danger")}>
              {formatCurrency(line.committed_variance)}
            </Td>
            <Td className={cn(Number(line.actual_variance) < 0 && "text-danger")}>
              {formatCurrency(line.actual_variance)}
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}
