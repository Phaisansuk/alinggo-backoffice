/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getOwnerFinanceReport,
  exportOwnerFinanceReport,
} from '@/services/owner.service';
import type { OwnerFinanceReport } from '@/types';
import { ColumnDef } from '@tanstack/react-table';
import { DateRange } from 'react-day-picker';
import { subDays } from 'date-fns';
import { toast } from 'sonner';
import { Download, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { DatePickerWithRange } from '@/components/shared/date-range-picker';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function FinancePage() {
  // State for the UI date picker component
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });

  // State that triggers the actual data fetch
  const [submittedDateRange, setSubmittedDateRange] = useState<
    DateRange | undefined
  >();

  const { data: report, isFetching } = useQuery({
    // The query is now dependent on the SUBMITTED date range
    queryKey: ['ownerFinanceReport', submittedDateRange],
    queryFn: () =>
      getOwnerFinanceReport({
        startDate: submittedDateRange!.from!.toISOString(),
        endDate: submittedDateRange!.to!.toISOString(),
      }),
    // The query will only run if a date range has been submitted
    enabled: !!submittedDateRange?.from && !!submittedDateRange?.to,
  });

  const handleGenerateReport = () => {
    if (!date?.from || !date?.to) {
      toast.error('Please select a valid date range.');
      return;
    }
    // Clicking the button updates the submitted range, which triggers the query
    setSubmittedDateRange(date);
  };

  const handleExport = async () => {
    // Export should use the date range of the currently displayed report
    const rangeToExport = submittedDateRange;
    if (!rangeToExport?.from || !rangeToExport?.to) {
      toast.error('Please generate a report first before exporting.');
      return;
    }
    const toastId = toast.loading('Exporting report...');
    try {
      const blob = await exportOwnerFinanceReport({
        startDate: rangeToExport.from.toISOString(),
        endDate: rangeToExport.to.toISOString(),
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${rangeToExport.from.toISOString().split('T')[0]}-to-${rangeToExport.to.toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Report exported successfully!', { id: toastId });
    } catch (error: any) {
      toast.error('Export failed.', {
        id: toastId,
        description: error.message,
      });
    }
  };

  const reportBookingColumns: ColumnDef<OwnerFinanceReport['bookings'][0]>[] = [
    { accessorKey: 'id', header: 'Booking ID' },
    { accessorKey: 'villaName', header: 'Villa' },
    {
      accessorKey: 'checkOut',
      header: 'Checkout Date',
      cell: ({ row }) => new Date(row.original.checkOut).toLocaleDateString(),
    },
    {
      accessorKey: 'total',
      header: 'Total',
      cell: ({ row }) =>
        new Intl.NumberFormat('th-TH', {
          style: 'currency',
          currency: 'THB',
        }).format(row.original.total),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <Link href={`/owner/invoices/${row.original.id}`} passHref>
              <DropdownMenuItem>View Invoice</DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Finance & Reports"
        description="Generate financial reports for your properties."
      />
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <DatePickerWithRange date={date} setDate={setDate} />
        <Button onClick={handleGenerateReport} disabled={isFetching}>
          {isFetching ? 'Generating...' : 'Generate Report'}
        </Button>
        <Button
          variant="outline"
          onClick={handleExport}
          disabled={!report || report.bookings.length === 0 || isFetching}
        >
          <Download className="mr-2 h-4 w-4" /> Export to CSV
        </Button>
      </div>

      {isFetching && <Skeleton className="h-96 w-full" />}

      {!isFetching && report && (
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Gross Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {new Intl.NumberFormat('th-TH', {
                    style: 'currency',
                    currency: 'THB',
                  }).format(report.summary.grossRevenue)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Net Income</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {new Intl.NumberFormat('th-TH', {
                    style: 'currency',
                    currency: 'THB',
                  }).format(report.summary.netIncome)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Total Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {report.summary.totalBookings}
                </p>
              </CardContent>
            </Card>
          </div>
          <DataTable columns={reportBookingColumns} data={report.bookings} />
        </div>
      )}

      {!isFetching && !report && (
        <div className="flex h-40 items-center justify-center rounded-md border-2 border-dashed">
          <p className="text-muted-foreground">
            {`Select a date range and click "Generate Report" to view data.`}
          </p>
        </div>
      )}
    </div>
  );
}
