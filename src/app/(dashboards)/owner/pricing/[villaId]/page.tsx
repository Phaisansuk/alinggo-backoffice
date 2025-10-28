/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getVillaById,
  getVillaPriceRules,
  setVillaBasePricing,
  deleteVillaPriceRule,
} from '@/services/owner.service';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';

import { PageHeader } from '@/components/shared/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/shared/data-table';
import { getPriceRuleColumns } from '@/app/(dashboards)/owner/components/price-rule-columns';
import { CreatePriceRuleForm } from '@/app/(dashboards)/owner/components/price-rule-form';
import { Separator } from '@/components/ui/separator';

const pricingSchema = z.object({
  basePriceWeekday: z.coerce.number().positive(),
  basePriceWeekend: z.coerce.number().positive(),
  cleaningFee: z.coerce.number().min(0),
  defaultMinimumStay: z.coerce.number().min(1),
  isCommissionEnabled: z.boolean(),
  commissionRate: z.coerce.number().min(5).max(30).optional(),
});

type PricingInput = z.input<typeof pricingSchema>; // raw input
type PricingOutput = z.output<typeof pricingSchema>; // parsed output

export default function ManagePricingPage() {
  const params = useParams();
  const villaId = params.villaId as string;
  const queryClient = useQueryClient();

  const { data: villa, isLoading: isLoadingVilla } = useQuery({
    queryKey: ['villa', villaId],
    queryFn: () => getVillaById(villaId),
    enabled: !!villaId,
  });

  const { data: priceRules, isLoading: isLoadingRules } = useQuery({
    queryKey: ['priceRules', villaId],
    queryFn: () => getVillaPriceRules(villaId),
    enabled: !!villaId,
  });

  const basePriceForm = useForm<PricingInput, any, PricingOutput>({
    resolver: zodResolver(pricingSchema),
  });

  useEffect(() => {
    if (villa) {
      basePriceForm.reset({
        basePriceWeekday: villa.basePriceWeekday,
        basePriceWeekend: villa.basePriceWeekend,
        cleaningFee: villa.cleaningFee,
        defaultMinimumStay: villa.defaultMinimumStay,
        isCommissionEnabled: villa.isCommissionEnabled,
        commissionRate: villa.commissionRate,
      });
    }
  }, [villa, basePriceForm]);

  const updateBasePriceMutation = useMutation({
    mutationFn: (data: z.infer<typeof pricingSchema>) =>
      setVillaBasePricing({ villaId, dto: data }),
    onSuccess: () => {
      toast.success('Base pricing updated!');
      queryClient.invalidateQueries({ queryKey: ['villa', villaId] });
    },
    onError: (e) => toast.error('Update failed.', { description: e.message }),
  });

  const deleteRuleMutation = useMutation({
    mutationFn: deleteVillaPriceRule,
    onSuccess: () => {
      toast.success('Price rule deleted!');
      queryClient.invalidateQueries({ queryKey: ['priceRules', villaId] });
    },
    onError: (e) => toast.error('Deletion failed.', { description: e.message }),
  });

  const priceRuleColumns = getPriceRuleColumns((id) =>
    deleteRuleMutation.mutate(id)
  );

  if (isLoadingVilla) {
    return (
      <div>
        <PageHeader title="Pricing Management" description="Loading..." />
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Pricing Management"
        description={`Manage pricing for ${villa?.name.en}`}
      />
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Base Pricing & Commission</CardTitle>
            <CardDescription>
              Set the default rates for this villa.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...basePriceForm}>
              <form
                onSubmit={basePriceForm.handleSubmit((d) =>
                  updateBasePriceMutation.mutate(d)
                )}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <FormField
                    control={basePriceForm.control}
                    name="basePriceWeekday"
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
                    control={basePriceForm.control}
                    name="basePriceWeekend"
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
                  <FormField
                    control={basePriceForm.control}
                    name="cleaningFee"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cleaning Fee</FormLabel>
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
                    control={basePriceForm.control}
                    name="defaultMinimumStay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Min. Stay</FormLabel>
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
                <Separator />
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormField
                    control={basePriceForm.control}
                    name="isCommissionEnabled"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel>Enable Commission</FormLabel>
                          <FormDescription>
                            Allow marketers to promote this villa.
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  {basePriceForm.watch('isCommissionEnabled') && (
                    <FormField
                      control={basePriceForm.control}
                      name="commissionRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Commission Rate (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              value={
                                field.value === undefined ||
                                field.value === null
                                  ? ''
                                  : Number(field.value)
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
                <Button
                  type="submit"
                  disabled={updateBasePriceMutation.isPending}
                >
                  {updateBasePriceMutation.isPending
                    ? 'Saving...'
                    : 'Save Base Pricing'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Seasonal Price Rules</CardTitle>
              <CardDescription>
                Override base prices for specific dates.
              </CardDescription>
            </div>
            <CreatePriceRuleForm villaId={villaId} />
          </CardHeader>
          <CardContent>
            {isLoadingRules ? (
              <Skeleton className="h-64" />
            ) : (
              <DataTable columns={priceRuleColumns} data={priceRules || []} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
