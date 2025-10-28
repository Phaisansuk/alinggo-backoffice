'use client';
import { useQuery } from '@tanstack/react-query';
import { getPayoutHistory, exportPayoutHistory } from '@/services/account.service';
import { DataTable } from '@/components/shared/data-table';
import { ColumnDef } from '@tanstack/react-table';
import type { Payout } from '@/types';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

export const columns: ColumnDef<Payout>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'amount', header: 'Amount', cell: ({ row }) => `฿${row.original.amount.toLocaleString()}` },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'periodEndDate', header: 'Period End', cell: ({ row }) => new Date(row.original.periodEndDate).toLocaleDateString() },
];

export function PayoutHistoryTable() {
  const { data, isLoading } = useQuery({ queryKey: ['payoutHistory'], queryFn: getPayoutHistory });
  
  const handleExport = async () => {
    toast.loading("Exporting...");
    try {
        const blob = await exportPayoutHistory();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `payout-history.csv`;
        a.click();
        a.remove();
        toast.success("Export successful!");
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
        toast.error("Export failed.");
    }
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
      </div>
      <DataTable columns={columns} data={data || []} isLoading={isLoading} />
    </div>
  );
}