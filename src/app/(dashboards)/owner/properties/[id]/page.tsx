/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getVillaById,
  updateVilla,
  deleteVillaAsset,
  addVillaAsset,
} from '@/services/owner.service';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import type { Villa, CreateVillaAssetDto } from '@/types';

import { PageHeader } from '@/components/shared/page-header';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUploader, UploadedFile } from '@/components/shared/file-uploader';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

const formSchema = z.object({
  nameEn: z.string().min(5),
  nameTh: z.string().min(5),
  address: z.string().min(10),
  isSiteSurveyEnabled: z.boolean().default(false),
});

type FormInput = z.input<typeof formSchema>;
type FormData = z.output<typeof formSchema>;

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const villaId = params.id as string;
  const queryClient = useQueryClient();

  const [existingAssets, setExistingAssets] = useState<Villa['assets']>([]);
  const [pendingUploads, setPendingUploads] = useState<UploadedFile[]>([]);
  const [pendingDeletions, setPendingDeletions] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    data: villa,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['villa', villaId],
    queryFn: () => getVillaById(villaId),
    enabled: !!villaId,
  });

  const form = useForm<FormInput, any, FormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (villa) {
      form.reset({
        nameEn: villa.name.en,
        nameTh: villa.name.th,
        address: villa.address,
        isSiteSurveyEnabled: villa.isSiteSurveyEnabled,
      });
      setExistingAssets(villa.assets);
    }
  }, [villa, form]);

  const handleMarkForDeletion = (assetId: string) => {
    setPendingDeletions((prev) => [...prev, assetId]);
    setExistingAssets((prev) => prev.filter((asset) => asset.id !== assetId));
  };

  const handleUploadComplete = (newFiles: UploadedFile[]) => {
    setPendingUploads((prev) => [...prev, ...newFiles]);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const toastId = toast.loading('Saving changes...');

    try {
      const updatePromises = [];

      const villaDetailsPayload = {
        name: { en: values.nameEn, th: values.nameTh },
        address: values.address,
        // Provide default or existing values for required fields
        cleaningFee: villa?.cleaningFee ?? 0,
        isCommissionEnabled: villa?.isCommissionEnabled ?? false,
        isSiteSurveyEnabled: values.isSiteSurveyEnabled,
      };
      updatePromises.push(
        updateVilla({ id: villaId, villaData: villaDetailsPayload })
      );

      for (const file of pendingUploads) {
        const assetData: CreateVillaAssetDto = {
          url: file.url,
          type: file.file.type.startsWith('video') ? 'VIDEO' : 'IMAGE',
        };
        updatePromises.push(addVillaAsset({ villaId, assetData }));
      }

      for (const assetId of pendingDeletions) {
        updatePromises.push(deleteVillaAsset(assetId));
      }

      await Promise.all(updatePromises);

      // --- CORRECTED LOGIC ---
      // 1. Invalidate the query for the destination page so it's fresh when we arrive.
      queryClient.invalidateQueries({ queryKey: ['ownerVillas'] });

      // 2. Show the success toast.
      toast.success('Villa updated successfully!', { id: toastId });

      // 3. Navigate away immediately.
      router.push('/owner/properties');

      // REMOVED: We no longer invalidate the query for the current page, which prevents the flicker.
      // queryClient.invalidateQueries({ queryKey: ['villa', villaId] });
      // ------------------------
    } catch (error: any) {
      toast.error('An error occurred.', {
        id: toastId,
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <Skeleton className="h-screen w-full" />;
  if (isError) return <div>Failed to load villa. Please try again.</div>;

  return (
    <div>
      <PageHeader
        title="Edit Property"
        description={`You are now editing: ${villa?.name.en}`}
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Villa Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="nameEn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Villa Name (English)</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
              <CardTitle>Manage Photos & Videos</CardTitle>
            </CardHeader>
            <CardContent>
              <h3 className="mb-4 text-lg font-medium">Current Media</h3>
              {existingAssets.length > 0 ? (
                <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                  {existingAssets.map((asset) => (
                    <div key={asset.id} className="group relative">
                      <Image
                        src={asset.thumbnailUrl || asset.url}
                        alt="Villa Asset"
                        width={200}
                        height={150}
                        className="aspect-[4/3] rounded-md object-cover"
                      />
                      <div className="absolute top-1 right-1">
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleMarkForDeletion(asset.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground mb-6 text-sm">
                  No media currently assigned.
                </p>
              )}
              <Separator />
              <div className="mt-6">
                <h3 className="mb-2 text-lg font-medium">Upload New Media</h3>
                <FileUploader onUploadComplete={handleUploadComplete} />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save All Changes'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
