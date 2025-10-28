/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { createVilla } from '@/services/owner.service';
import { PageHeader } from '@/components/shared/page-header';
import { FileUploader, UploadedFile } from '@/components/shared/file-uploader';

// shadcn/ui components
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

// Predefined list of common amenities for the checkbox group
const amenitiesList = [
  { id: 'pool', label: 'Private Pool' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'bbq', label: 'BBQ Grill' },
  { id: 'karaoke', label: 'Karaoke' },
  { id: 'parking', label: 'Free Parking' },
  { id: 'kitchen', label: 'Full Kitchen' },
  { id: 'ac', label: 'Air Conditioning' },
  { id: 'tv', label: 'Television' },
] as const;

// Zod schema defines the form's validation rules.
// const formSchema = z.object({
//   // Basic Info
//   nameEn: z.string().min(5, 'English name must be at least 5 characters.'),
//   nameTh: z.string().min(5, 'Thai name must be at least 5 characters.'),
//   descriptionEn: z
//     .string()
//     .min(20, 'English description must be at least 20 characters.'),
//   descriptionTh: z
//     .string()
//     .min(20, 'Thai description must be at least 20 characters.'),
//   address: z.string().min(10, 'Address is required.'),
//   maxGuests: z.coerce.number().positive('Must be a positive number.').min(1),

//   // Pricing
//   basePriceWeekday: z.coerce.number().positive('Price must be positive.'),
//   basePriceWeekend: z.coerce.number().positive('Price must be positive.'),
//   cleaningFee: z.coerce.number().min(0).default(0),

//   // Amenities
//   amenities: z.array(z.string()).optional(),

//   // Commission
//   isCommissionEnabled: z.boolean().default(false),
//   commissionRate: z.coerce.number().min(0).max(100).optional(),
// });

const formSchema = z.object({
  // Basic Info
  nameEn: z.string().min(5, 'English name must be at least 5 characters.'),
  nameTh: z.string().min(5, 'Thai name must be at least 5 characters.'),
  descriptionEn: z
    .string()
    .min(20, 'English description must be at least 20 characters.'),
  descriptionTh: z
    .string()
    .min(20, 'Thai description must be at least 20 characters.'),
  address: z.string().min(10, 'Address is required.'),
  maxGuests: z.coerce.number().positive('Must be a positive number.').min(1),

  // ADDED: Pricing fields are now included in the form validation
  basePriceWeekday: z.coerce.number().positive('Price must be positive.'),
  basePriceWeekend: z.coerce.number().positive('Price must be positive.'),
  cleaningFee: z.coerce.number().min(0).default(0),

  // Amenities
  amenities: z.array(z.string()).optional(),

  // Commission
  isCommissionEnabled: z.boolean().default(false),
  commissionRate: z.coerce.number().min(0).max(100).optional(),

  isSiteSurveyEnabled: z.boolean().default(false),
});

type FormInput = z.input<typeof formSchema>;
type FormData = z.output<typeof formSchema>;

export default function NewPropertyPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [uploadedAssets, setUploadedAssets] = useState<UploadedFile[]>([]);

  const form = useForm<FormInput, any, FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nameEn: '',
      nameTh: '',
      descriptionEn: '',
      descriptionTh: '',
      address: '',
      maxGuests: 2,
      basePriceWeekday: 3000,
      basePriceWeekend: 5000,
      cleaningFee: 0,
      amenities: [],
      isCommissionEnabled: false,
      isSiteSurveyEnabled: false,
    },
  });

  const mutation = useMutation({
    mutationFn: createVilla,
    onSuccess: () => {
      toast.success('Villa created successfully!');
      queryClient.invalidateQueries({ queryKey: ['ownerVillas'] });
      router.push('/owner/properties');
    },
    onError: (error) => {
      toast.error('Failed to create villa.', { description: error.message });
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (uploadedAssets.length === 0) {
      toast.error('Please upload at least one photo or video.');
      return;
    }

    // Transform form data to match the backend DTO structure
    const payload = {
      name: { en: values.nameEn, th: values.nameTh },
      description: { en: values.descriptionEn, th: values.descriptionTh },
      address: values.address,
      maxGuests: values.maxGuests,
      amenities:
        values.amenities?.map((id) => ({
          name: amenitiesList.find((a) => a.id === id)?.label || '',
        })) || [],
      basePriceWeekday: values.basePriceWeekday,
      basePriceWeekend: values.basePriceWeekend,
      cleaningFee: values.cleaningFee,
      isCommissionEnabled: values.isCommissionEnabled,
      commissionRate: values.commissionRate,
      isSiteSurveyEnabled: values.isSiteSurveyEnabled,
      assets: uploadedAssets.map((asset, index) => ({
        url: asset.url,
        type: asset.file.type.startsWith('video')
          ? ('VIDEO' as const)
          : ('IMAGE' as const),
        isCover: index === 0, // Simple logic: first asset is the cover
      })),
    };

    mutation.mutate(payload);
  }

  return (
    <div>
      <PageHeader
        title="Create New Property"
        description="Fill in the details to list your new villa."
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-12">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Core details about your property.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="nameEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Villa Name (English)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., The Grand Seaside Villa"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nameTh"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Villa Name (Thai)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="เช่น เดอะ แกรนด์ ซีไซด์ วิลล่า"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="descriptionEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (English)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the villa's key features..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="descriptionTh"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Thai)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="อธิบายจุดเด่นของวิลล่า..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Full address of the property"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="maxGuests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Maximum Guests</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          {...field}
                          value={
                            typeof field.value === 'number' ||
                            typeof field.value === 'string'
                              ? field.value
                              : ''
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
              <CardDescription>Set your default nightly rates.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="basePriceWeekday"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weekday Price (per night)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          {...field}
                          value={
                            typeof field.value === 'number' ||
                            typeof field.value === 'string'
                              ? field.value
                              : ''
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="basePriceWeekend"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weekend Price (per night)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          {...field}
                          value={
                            typeof field.value === 'number' ||
                            typeof field.value === 'string'
                              ? field.value
                              : ''
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cleaningFee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cleaning Fee</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          {...field}
                          value={
                            typeof field.value === 'number' ||
                            typeof field.value === 'string'
                              ? field.value
                              : ''
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Amenities</CardTitle>
              <CardDescription>
                Select all amenities available at your villa.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="amenities"
                render={() => (
                  <FormItem className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {amenitiesList.map((item) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="amenities"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center space-y-0 space-x-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([
                                        ...(field.value || []),
                                        item.id,
                                      ])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== item.id
                                        )
                                      );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {item.label}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Commission for Marketers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="isCommissionEnabled"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel>Enable Commission</FormLabel>
                      <FormDescription>
                        Allow marketers to promote this villa for a commission.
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
              {form.watch('isCommissionEnabled') && (
                <FormField
                  control={form.control}
                  name="commissionRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commission Rate (%)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="5"
                          max="30"
                          placeholder="e.g., 15"
                          {...field}
                          value={
                            typeof field.value === 'number' ||
                            typeof field.value === 'string'
                              ? field.value
                              : ''
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Additional Services</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="isSiteSurveyEnabled"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel>Enable Site Survey Service</FormLabel>
                      <FormDescription>
                        Allow guests to request a paid site survey for this
                        property.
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Photos & Videos</CardTitle>
              <CardDescription>
                Upload high-quality media. The first item will be the cover.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FileUploader onUploadComplete={setUploadedAssets} />
            </CardContent>
          </Card>

          <Separator />

          <div className="flex justify-end">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Create Property'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
