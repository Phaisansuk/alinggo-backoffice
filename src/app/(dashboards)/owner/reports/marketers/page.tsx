'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DateRange } from "react-day-picker";
import { subDays } from "date-fns";
import { ColumnDef } from '@tanstack/react-table';

import { PageHeader } from '@/components/shared/page-header';
import { DatePickerWithRange } from '@/components/shared/date-range-picker';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/shared/data-table';
import { Skeleton } from '@/components/ui/skeleton';
import { getMarketerPerformanceReport } from '@/services/owner.service';
import type { MarketerPerformanceReport } from '@/types';

export const columns: ColumnDef<MarketerPerformanceReport>[] = [
    { accessorKey: "marketerName", header: "Marketer Name" },
    { accessorKey: "campaign", header: "Campaign", cell: ({ row }) => row.original.campaign || '-' },
    { accessorKey: "bookingCount", header: "Bookings" },
    { 
        accessorKey: "totalCommission", 
        header: "Total Commission",
        cell: ({ row }) => new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(row.original.totalCommission)
    },
];

export default function MarketerReportPage() {
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });

  // State that holds the date range for the currently displayed report
  const [submittedDateRange, setSubmittedDateRange] = useState<DateRange | undefined>();

  const { data: reportData, isFetching } = useQuery({
    queryKey: ['marketerPerformanceReport', submittedDateRange],
    queryFn: () => getMarketerPerformanceReport({
        startDate: submittedDateRange!.from!.toISOString(),
        endDate: submittedDateRange!.to!.toISOString(),
    }),
    // The query will only run if a date range has been submitted
    enabled: !!submittedDateRange?.from && !!submittedDateRange?.to,
  });

  const handleGenerateReport = () => {
    if (!date?.from || !date?.to) return;
    // Clicking the button updates the submitted range, which triggers the query
    setSubmittedDateRange(date);
  };

  return (
    <div>
      <PageHeader
        title="Marketer Performance Report"
        description="Analyze booking performance from your marketing channels."
      />
      <div className="flex items-center space-x-2 mb-8">
        <DatePickerWithRange date={date} setDate={setDate} />
        <Button onClick={handleGenerateReport} disabled={isFetching}>
          {isFetching ? 'Generating...' : 'Generate Report'}
        </Button>
      </div>

      {isFetching && (
        <Skeleton className="h-96 w-full" />
      )}

      {!isFetching && reportData && (
        <DataTable columns={columns} data={reportData} />
      )}
      
      {!isFetching && !reportData && (
        <div className="flex items-center justify-center h-40 border-dashed border-2 rounded-md">
            <p className="text-muted-foreground">{`Select a date range and click "Generate Report" to view data.`}</p>
        </div>
      )}
    </div>
  );
}