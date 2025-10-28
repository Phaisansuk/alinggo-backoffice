'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getOwnerBookings } from '@/services/owner.service';
import type { Booking } from '@/types';
import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';

import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { BookingDetailsDialog } from '@/app/(dashboards)/owner/components/booking-details-dialog';
import { Badge } from '@/components/ui/badge';

export default function ReservationsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const { data: bookings, isLoading } = useQuery<Booking[]>({
    queryKey: ['ownerBookings'],
    queryFn: () => getOwnerBookings(),
  });

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    if (statusFilter === 'all') return bookings;
    return bookings.filter((booking) => booking.status === statusFilter);
  }, [bookings, statusFilter]);

  const bookingColumns: ColumnDef<Booking>[] = [
    {
      accessorKey: 'id',
      header: 'Booking ID',
      cell: ({ row }) => (
        <div className="font-mono text-xs">
          {row.original.id.substring(0, 8)}
        </div>
      ),
    },
    {
      accessorKey: 'villa',
      header: 'Villa',
      cell: ({ row }) => (
        <div>
          {row.original.villa?.name.en || row.original.villa?.name.th || 'N/A'}
        </div>
      ),
    },
    {
      accessorKey: 'user',
      header: 'Guest',
      cell: ({ row }) => <div>{row.original.user?.firstName || 'N/A'}</div>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant="outline" className="capitalize">
          {row.original.status.toLowerCase().replace('_', ' ')}
        </Badge>
      ),
    },
    {
      accessorKey: 'checkInDate',
      header: 'Check-in',
      cell: ({ row }) =>
        new Date(row.original.checkInDate).toLocaleDateString(),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setSelectedBooking(row.original)}>
              View Details & Keys
            </DropdownMenuItem>
            {/* Other actions like a direct link to Check-in/Check-out can be added here */}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="All Reservations"
        description="View and manage all your bookings here."
      />
      <div className="mb-4">
        <Select value={statusFilter} onValue-change={setStatusFilter}>
          <SelectTrigger className="w-full md:w-[240px]">
            <SelectValue placeholder="Filter by status..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="AWAITING_PAYMENT">Awaiting Payment</SelectItem>
            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
            <SelectItem value="CHECKED_IN">Checked-In</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-[500px] w-full" />
      ) : (
        <DataTable columns={bookingColumns} data={filteredBookings} />
      )}

      <BookingDetailsDialog
        booking={selectedBooking}
        isOpen={!!selectedBooking}
        onOpenChange={(isOpen) => !isOpen && setSelectedBooking(null)}
      />
    </div>
  );
}
