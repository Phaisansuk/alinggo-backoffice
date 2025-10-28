'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';

import { PageHeader } from '@/components/shared/page-header';
import { FileUploader, UploadedFile } from '@/components/shared/file-uploader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  getOwnerVillas,
  getVerificationDocumentsForVilla,
  submitOwnerVerificationDocument,
} from '@/services/owner.service';
import { DataTable } from '@/components/shared/data-table';
import type { OwnerVerificationDocument, Villa } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const verificationSchema = z.object({
  villaId: z.string().min(1, 'Please select a villa.'),
  documentType: z.string().min(1, 'Please select a document type.'),
});

export const verificationColumns: ColumnDef<OwnerVerificationDocument>[] = [
  { accessorKey: 'documentType', header: 'Document Type' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <Badge>{row.original.status}</Badge>,
  },
  {
    accessorKey: 'submittedAt',
    header: 'Submitted At',
    cell: ({ row }) => new Date(row.original.submittedAt).toLocaleDateString(),
  },
  { accessorKey: 'adminNotes', header: 'Admin Notes' },
];

export default function OwnerVerificationPage() {
  const queryClient = useQueryClient();
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [selectedVillaId, setSelectedVillaId] = useState<string | null>(null);

  const { data: villas, isLoading: isLoadingVillas } = useQuery({
    queryKey: ['ownerVillas'],
    queryFn: getOwnerVillas,
  });

  const { data: documents, isLoading: isLoadingDocuments } = useQuery({
    queryKey: ['verificationDocuments', selectedVillaId],
    queryFn: () => getVerificationDocumentsForVilla(selectedVillaId!),
    enabled: !!selectedVillaId,
  });

  const form = useForm<z.infer<typeof verificationSchema>>({
    resolver: zodResolver(verificationSchema),
  });

  const mutation = useMutation({
    mutationFn: submitOwnerVerificationDocument,
    onSuccess: () => {
      toast.success('Document submitted for verification!');
      queryClient.invalidateQueries({
        queryKey: ['verificationDocuments', form.getValues('villaId')],
      });
      form.reset();
      setUploadedFile(null);
    },
    onError: (error: Error) =>
      toast.error('Submission failed', { description: error.message }),
  });

  function onSubmit(values: z.infer<typeof verificationSchema>) {
    if (!uploadedFile) {
      toast.error('Please upload a document file.');
      return;
    }
    mutation.mutate({
      ...values,
      fileUrl: uploadedFile.url,
    });
  }

  return (
    <div>
      <PageHeader
        title="Property Ownership Verification"
        description="Submit documents to prove ownership of your properties."
      />

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Submit New Document</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="villaId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Property to Verify</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      // CHANGED: Disable the dropdown while the villa list is loading
                      disabled={isLoadingVillas}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={
                              isLoadingVillas
                                ? 'Loading villas...'
                                : 'Select a villa...'
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {villas?.map((villa: Villa) => (
                          <SelectItem key={villa.id} value={villa.id}>
                            {villa.name.en || villa.name.th}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="documentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a document type..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PROPERTY_DEED">
                          Property Deed (โฉนดที่ดิน)
                        </SelectItem>
                        <SelectItem value="UTILITY_BILL">
                          Utility Bill (บิลค่าสาธารณูปโภค)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <FormLabel>Document File</FormLabel>
                <FileUploader
                  onUploadComplete={(files) =>
                    setUploadedFile(files.length > 0 ? files[0] : null)
                  }
                />
              </div>

              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? 'Submitting...'
                  : 'Submit for Verification'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Submission History</CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            onValueChange={setSelectedVillaId}
            // CHANGED: Disable the dropdown while the villa list is loading
            disabled={isLoadingVillas}
          >
            <SelectTrigger className="mb-4 w-full md:w-[300px]">
              <SelectValue
                placeholder={
                  isLoadingVillas
                    ? 'Loading villas...'
                    : 'Select a villa to view history...'
                }
              />
            </SelectTrigger>
            <SelectContent>
              {villas?.map((villa: Villa) => (
                <SelectItem key={villa.id} value={villa.id}>
                  {villa.name.en || villa.name.th}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isLoadingDocuments ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <DataTable columns={verificationColumns} data={documents || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
