'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { EventClickArg } from '@fullcalendar/core';

import { getOwnerBookings } from '@/services/owner.service';
import type { Booking } from '@/types';
import { PageHeader } from '@/components/shared/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { User, Clock, Users, DollarSign } from 'lucide-react';

export default function CalendarPage() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['ownerBookings'],
    queryFn: async () => getOwnerBookings(),
  });

  // Principal Dev Note: We map booking status to a specific CSS class.
  // This decouples the color logic from the component and moves it to our CSS file,
  // making it theme-aware and easier to manage.
  const events =
    bookings?.map((booking: Booking) => {
      let className = 'fc-event-muted'; // default color
      switch (booking.status) {
        case 'CONFIRMED':
          className = 'fc-event-primary';
          break;
        case 'CHECKED_IN':
          className = 'fc-event-accent';
          break;
        case 'AWAITING_PAYMENT':
          className = 'fc-event-destructive';
          break; // Use destructive for urgency
      }

      return {
        id: booking.id,
        title: `${booking.villa?.name.en || booking.villa?.name.th}`,
        start: new Date(booking.checkInDate),
        end: new Date(booking.checkOutDate),
        className,
      };
    }) || [];

  const handleEventClick = (clickInfo: EventClickArg) => {
    const bookingId = clickInfo.event.id;
    const booking = bookings?.find((b) => b.id === bookingId);
    if (booking) {
      setSelectedBooking(booking);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
    }).format(amount);
  };
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div>
      <PageHeader
        title="Booking Calendar"
        description="View and manage all your bookings in one place."
      />
      <Card>
        <CardContent className="p-4">
          {isLoading ? (
            <Skeleton className="h-[700px] w-full" />
          ) : (
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek',
              }}
              events={events}
              eventClick={handleEventClick} // <-- Add click handler
              height="auto"
              editable={false}
              selectable={true}
            />
          )}
        </CardContent>
      </Card>

      {/* --- Booking Details Dialog --- */}
      <Dialog
        open={!!selectedBooking}
        onOpenChange={() => setSelectedBooking(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedBooking?.villa?.name.en}</DialogTitle>
            <DialogDescription>
              Booking ID: {selectedBooking?.id.substring(0, 8)}
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4 py-4">
              <div className="flex items-center">
                <Badge>{selectedBooking.status}</Badge>
              </div>
              <div className="flex items-center">
                <User className="mr-2 h-4 w-4" />
                <span>
                  Guest: {selectedBooking.user?.firstName}{' '}
                  {selectedBooking.user?.lastName}
                </span>
              </div>
              <div className="flex items-center">
                <Users className="mr-2 h-4 w-4" />
                <span>{selectedBooking.numberOfGuests} Guests</span>
              </div>
              <div className="flex items-center">
                <Clock className="mr-2 h-4 w-4" />
                <span>
                  {formatDate(selectedBooking.checkInDate)} to{' '}
                  {formatDate(selectedBooking.checkOutDate)}
                </span>
              </div>
              <div className="flex items-center">
                <DollarSign className="mr-2 h-4 w-4" />
                <span>
                  Total Price:{' '}
                  {formatCurrency(
                    Number(selectedBooking.priceQuote.grandTotal)
                  )}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
