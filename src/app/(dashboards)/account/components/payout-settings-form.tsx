/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import axios, { AxiosError } from 'axios';

// 1. Import Hooks ที่ Orval สร้างขึ้นอัตโนมัติ
import {
  useAccountControllerGetPayoutSettings,
  useAccountControllerUpdatePayoutSettings,
} from '@/services/api.generated';

// 2. Import Types ที่ Orval สร้างขึ้น
import type { PayoutSettingsDto, PayoutSettingsResponseDto } from '@/services/api.generated';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Banknote, Pencil } from 'lucide-react';

// Enum นี้ต้องตรงกับที่ Backend กำหนด
export enum PayoutMethod {
    BANK_TRANSFER = 'BANK_TRANSFER',
    PROMPT_PAY = 'PROMPT_PAY',
}

// Zod Schema สำหรับการตรวจสอบความถูกต้องฝั่ง Client
const settingsSchema = z.object({
  payoutMethod: z.enum(PayoutMethod, {
    error: "Please select a payout method.",
  }),
  payoutDetails: z.object({
    bank: z.string().min(1, "Bank name is required"),
    accountNumber: z.string().min(10, "Account number is required"),
  }),
});

type PayoutSettingsValues = z.infer<typeof settingsSchema>;

const payoutSettingsQueryKey = ['/account/payout-settings'];

export function PayoutSettingsForm() {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = React.useState(false);

	const { data, isLoading } = useAccountControllerGetPayoutSettings({
		query: {
			queryKey: payoutSettingsQueryKey,
			select: (res: any) => res?.data as PayoutSettingsResponseDto
		}
	}
);
  
  const form = useForm<PayoutSettingsValues>({
      resolver: zodResolver(settingsSchema),
  });

  React.useEffect(() => {
    if (data) {
        form.reset(data as PayoutSettingsValues);
    }
  }, [data, form]);

  const mutation = useAccountControllerUpdatePayoutSettings({
    mutation: {
      onSuccess: () => {
        toast.success("Payout settings updated!");
        queryClient.invalidateQueries({ queryKey: payoutSettingsQueryKey });
        setIsEditing(false); // ปิดโหมดแก้ไขเมื่อสำเร็จ
      },
      onError: (err: Error) => {
        let errorMessage = "An unknown error occurred";
        if (axios.isAxiosError<AxiosError>(err) && err.response) {
            errorMessage = err.response.data.message || "An error occurred";
        } else {
            errorMessage = err.message;
        }
        toast.error("Update failed", { description: errorMessage });
      },
    }
  });

  const onSubmit = (data: PayoutSettingsValues) => {
    mutation.mutate({ data: data as PayoutSettingsDto });
  };

  const handleCancel = () => {
    form.reset(data as unknown as PayoutSettingsValues);
    setIsEditing(false);
  };

  if (isLoading) {
    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
            </CardHeader>
            <CardContent className="space-y-6">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-1/4" />
            </CardContent>
        </Card>
    );
  }

  // --- ถ้ากำลังแก้ไข (Edit Mode) หรือยังไม่มีข้อมูล (Add Mode) ---
  if (isEditing) {
    return (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>{!data ? 'Add Payout Account' : 'Edit Payout Account'}</CardTitle>
            <CardDescription>Enter the details for your bank account or PromptPay.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField control={form.control} name="payoutMethod" render={({ field }) => (
                    <FormItem><FormLabel>Payout Method</FormLabel><Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a method..." /></SelectTrigger></FormControl><SelectContent>
                      <SelectItem value={PayoutMethod.BANK_TRANSFER}>Bank Transfer</SelectItem>
                      <SelectItem value={PayoutMethod.PROMPT_PAY}>PromptPay</SelectItem>
                    </SelectContent></Select><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="payoutDetails.bank" render={({ field }) => (
                    <FormItem><FormLabel>Bank Name</FormLabel><FormControl><Input placeholder="Kasikorn Bank" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="payoutDetails.accountNumber" render={({ field }) => (
                    <FormItem><FormLabel>Account Number</FormLabel><FormControl><Input placeholder="123-4-56789-0" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <div className="flex gap-2">
                    <Button type="submit" disabled={mutation.isPending}>
                      {mutation.isPending ? "Saving..." : "Save Settings"}
                    </Button>
                    {data?.payoutMethod && (
                      <Button type="button" variant="ghost" onClick={handleCancel}>Cancel</Button>
                    )}
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
    );
  }

  // --- ถ้ามีข้อมูลแล้ว และไม่ได้กำลังแก้ไข (Display Mode) ---
  return (
    <Card className="max-w-2xl">
        <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <div>Current Payout Account</div>
                <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                    <Pencil className="h-4 w-4" />
                </Button>
            </CardTitle>
            <CardDescription>This is the account your earnings will be sent to.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center">
                <Banknote className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="font-medium">{data?.payoutMethod === 'BANK_TRANSFER' ? 'Bank Transfer' : 'PromptPay'}</span>
            </div>
            <div className="pl-6 space-y-2 text-sm">
                <p><span className="font-medium text-muted-foreground">Bank:</span> {data?.payoutDetails?.bank}</p>
                <p><span className="font-medium text-muted-foreground">Account No:</span> {data?.payoutDetails?.accountNumber}</p>
            </div>
        </CardContent>
    </Card>
  );
}