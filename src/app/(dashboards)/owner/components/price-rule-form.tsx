/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { CalendarIcon, PlusCircle } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createVillaPriceRule } from '@/services/owner.service';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useState } from 'react';
import { cn } from '@/lib/utils';

// --- Schema ---
const priceRuleSchema = z
  .object({
    name: z.string().min(3, 'Rule name is required.'),
    startDate: z
      .date()
      .refine((val) => val instanceof Date && !isNaN(val.getTime()), {
        message: 'A start date is required.',
      }),
    endDate: z
      .date()
      .refine((val) => val instanceof Date && !isNaN(val.getTime()), {
        message: 'An end date is required.',
      }),
    priceWeekday: z.coerce.number().positive(),
    priceWeekend: z.coerce.number().positive(),
    minimumStay: z.coerce.number().min(1),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: 'End date cannot be earlier than start date.',
    path: ['endDate'],
  });

type PriceRuleFormInput = z.input<typeof priceRuleSchema>; // raw input
type PriceRuleFormOutput = z.output<typeof priceRuleSchema>; // parsed output

interface CreatePriceRuleProps {
  villaId: string;
}

export function CreatePriceRuleForm({ villaId }: CreatePriceRuleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm<PriceRuleFormInput, any, PriceRuleFormOutput>({
    resolver: zodResolver(priceRuleSchema),
  });

  const mutation = useMutation({
    mutationFn: createVillaPriceRule,
    onSuccess: () => {
      toast.success('Price rule created!');
      queryClient.invalidateQueries({ queryKey: ['priceRules', villaId] });
      setIsOpen(false);
      form.reset();
    },
    onError: (error: any) =>
      toast.error('Creation failed.', { description: error.message }),
  });

  function onSubmit(data: PriceRuleFormOutput) {
    const payload = {
      ...data,
      // Convert Date objects to ISO strings for backend
      startDate: data.startDate.toISOString(),
      endDate: data.endDate.toISOString(),
    };
    mutation.mutate({ villaId, dto: payload });
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Rule
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Price Rule</DialogTitle>
          <DialogDescription>
            Set a special price for a specific period.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Rule Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rule Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., New Year's Eve" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Prices */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="priceWeekday"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weekday Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        value={
                          field.value === undefined || field.value === null
                            ? ''
                            : Number(field.value)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priceWeekend"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weekend Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        value={
                          field.value === undefined || field.value === null
                            ? ''
                            : Number(field.value)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Start Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>End Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Minimum Stay */}
            <FormField
              control={form.control}
              name="minimumStay"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Minimum Stay (nights)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={
                        field.value === undefined || field.value === null
                          ? ''
                          : Number(field.value)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              className="w-full"
              type="submit"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? 'Creating...' : 'Create Rule'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
