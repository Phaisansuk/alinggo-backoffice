'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createKeyLog, getKeyLogsForBooking } from '@/services/owner.service';
import type { Booking, CreateKeyLogDto } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { User, Clock, Users, DollarSign, KeyRound } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { KeyLogAction } from '@/common/enums/key-log-action.enum'; // Assuming you create this enum file

interface BookingDetailsDialogProps {
  booking: Booking | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const keyLogSchema = z.object({
  action: z.nativeEnum(KeyLogAction),
  notes: z.string().optional(),
});

export function BookingDetailsDialog({
  booking,
  isOpen,
  onOpenChange,
}: BookingDetailsDialogProps) {
  const queryClient = useQueryClient();

  const { data: keyLogs, isLoading: isLoadingLogs } = useQuery({
    queryKey: ['keyLogs', booking?.id],
    queryFn: () => getKeyLogsForBooking(booking!.id),
    enabled: !!booking, // Only fetch if a booking is selected
  });

  const mutation = useMutation({
    mutationFn: (dto: CreateKeyLogDto) =>
      createKeyLog({ bookingId: booking!.id, dto }),
    onSuccess: () => {
      toast.success('Key log created successfully.');
      queryClient.invalidateQueries({ queryKey: ['keyLogs', booking?.id] });
      form.reset();
    },
    onError: (error: Error) =>
      toast.error('Failed to create log.', { description: error.message }),
  });

  const form = useForm<z.infer<typeof keyLogSchema>>({
    resolver: zodResolver(keyLogSchema),
  });

  const onSubmit = (values: z.infer<typeof keyLogSchema>) => {
    mutation.mutate(values);
  };

  if (!booking) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{booking.villa?.name.en}</DialogTitle>
          <DialogDescription>
            Booking ID: {booking.id.substring(0, 8)}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center">
            <Badge>{booking.status}</Badge>
          </div>
          <div className="flex items-center text-sm">
            <User className="text-muted-foreground mr-2 h-4 w-4" />{' '}
            <span>
              Guest: {booking.user?.firstName} {booking.user?.lastName}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <Users className="text-muted-foreground mr-2 h-4 w-4" />{' '}
            <span>{booking.numberOfGuests} Guests</span>
          </div>
          <div className="flex items-center text-sm">
            <Clock className="text-muted-foreground mr-2 h-4 w-4" />{' '}
            <span>
              {new Date(booking.checkInDate).toLocaleString()} to{' '}
              {new Date(booking.checkOutDate).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <DollarSign className="text-muted-foreground mr-2 h-4 w-4" />{' '}
            <span>
              Total:{' '}
              {new Intl.NumberFormat('th-TH', {
                style: 'currency',
                currency: 'THB',
              }).format(Number(booking.priceQuote.grandTotal))}
            </span>
          </div>
        </div>
        <Separator />
        <div>
          <h3 className="mb-4 flex items-center text-lg font-semibold">
            <KeyRound className="mr-2 h-5 w-5" /> Key Management Log
          </h3>
          <div className="mb-6 max-h-40 space-y-4 overflow-y-auto">
            {isLoadingLogs ? (
              <p>Loading logs...</p>
            ) : (
              keyLogs?.map((log) => (
                <div key={log.id} className="text-sm">
                  <p>
                    <span className="font-semibold">
                      {log.action === KeyLogAction.HANDOVER_TO_GUEST
                        ? 'Handed over to guest'
                        : 'Returned by guest'}
                    </span>{' '}
                    by {log.staff.firstName}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                  {log.notes && (
                    <p className="pl-4 text-xs italic">{log.notes}</p>
                  )}
                </div>
              ))
            )}
            {keyLogs?.length === 0 && (
              <p className="text-muted-foreground text-sm">
                No key log entries yet.
              </p>
            )}
          </div>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 rounded-lg border p-4"
            >
              <h4 className="font-medium">Add New Log Entry</h4>
              <div className="flex items-start space-x-4">
                <FormField
                  control={form.control}
                  name="action"
                  render={({ field }) => (
                    <FormItem className="w-1/2">
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select action..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={KeyLogAction.HANDOVER_TO_GUEST}>
                            Handover to Guest
                          </SelectItem>
                          <SelectItem value={KeyLogAction.RETURNED_BY_GUEST}>
                            Returned by Guest
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Textarea placeholder="Optional notes..." {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" size="sm" disabled={mutation.isPending}>
                {mutation.isPending ? 'Logging...' : 'Add Log'}
              </Button>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
