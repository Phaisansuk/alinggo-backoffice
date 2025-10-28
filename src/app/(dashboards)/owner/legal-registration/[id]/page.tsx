'use client';

import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getLegalProcessDetails,
  getLegalRegistrationUpdates,
  uploadLegalDocument,
  submitLegalProcessForReview,
} from '@/services/owner.service';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

import { PageHeader } from '@/components/shared/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FileUploader, UploadedFile } from '@/components/shared/file-uploader';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  FileText,
  AlertCircle,
  Banknote,
  FileCheck,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { Stepper } from '@/components/shared/stepper';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import type {
  LegalRegistrationProcess,
  LegalRegistrationUpdate,
} from '@/types';
import { LegalRegistrationStatus } from '@/common/enums/legal-registration-status.enum';

// This should be fetched from a config endpoint in a real app
const requiredDocs = [
  { id: 'id_card', label: 'สำเนาบัตรประชาชน' },
  { id: 'house_registration', label: 'สำเนาทะเบียนบ้าน' },
  { id: 'property_deed', label: 'สำเนาโฉนดที่ดิน (ทุกหน้า)' },
  { id: 'building_permit', label: 'ใบอนุญาตก่อสร้างอาคาร (อ.1)' },
  { id: 'building_certificate', label: 'ใบรับรองการก่อสร้างอาคาร (อ.6)' },
];

// A self-contained component for the update history
function UpdateHistory({ processId }: { processId: string }) {
  const queryClient = useQueryClient();
  const { data: updates, isLoading } = useQuery<LegalRegistrationUpdate[]>({
    queryKey: ['legalProcessUpdates', processId],
    queryFn: () => getLegalRegistrationUpdates(processId),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center">
            <MessageSquare className="mr-2 h-5 w-5" /> Update History
          </CardTitle>
          <CardDescription>
            Updates from the admin will appear here.
          </CardDescription>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() =>
            queryClient.invalidateQueries({
              queryKey: ['legalProcessUpdates', processId],
            })
          }
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading && <Skeleton className="h-24 w-full" />}
        {updates && updates.length > 0
          ? updates.map((update) => (
              <div key={update.id} className="flex items-start gap-4">
                <Avatar>
                  <AvatarFallback>A</AvatarFallback>
                </Avatar>
                <div className="w-full">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {update.admin.firstName || 'Admin'}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {new Date(update.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-muted mt-1 rounded-md p-3 text-sm">
                    {update.message}
                  </div>
                </div>
              </div>
            ))
          : !isLoading && (
              <p className="text-muted-foreground text-sm">
                No updates from the admin yet.
              </p>
            )}
      </CardContent>
    </Card>
  );
}

export default function LegalRegistrationDetailsPage() {
  const params = useParams();
  const processId = params.id as string;
  const queryClient = useQueryClient();

  const {
    data: process,
    isLoading,
    isError,
  } = useQuery<LegalRegistrationProcess>({
    queryKey: ['legalProcess', processId],
    queryFn: () => getLegalProcessDetails(processId),
    enabled: !!processId,
  });

  const uploadMutation = useMutation({
    mutationFn: uploadLegalDocument,
    onSuccess: (data) => {
      toast.success(`Document "${data.documentType}" uploaded successfully!`);
      queryClient.invalidateQueries({ queryKey: ['legalProcess', processId] });
    },
    onError: (error: Error) =>
      toast.error('Upload Failed', { description: error.message }),
  });

  const submitMutation = useMutation({
    mutationFn: () => submitLegalProcessForReview(processId),
    onSuccess: () => {
      toast.success('Application submitted for review!');
      queryClient.invalidateQueries({ queryKey: ['legalProcess', processId] });
    },
    onError: (error: Error) =>
      toast.error('Submission Failed', { description: error.message }),
  });

  const handleUploadComplete = (
    files: UploadedFile[],
    documentType: string
  ) => {
    if (files.length === 0) return;
    const file = files[0];
    uploadMutation.mutate({
      processId,
      dto: { fileUrl: file.url, documentType },
    });
  };

  const getSteps = (status?: LegalRegistrationStatus) => {
    const stepDefinitions = [
      { id: 'step1', name: 'Upload Documents' },
      { id: 'step2', name: 'Admin Review' },
      { id: 'step3', name: 'Payment' },
      { id: 'step4', name: 'Processing' },
      { id: 'step5', name: 'Completed' },
    ];

    const statusMap: Record<string, number> = {
      DOCUMENTS_PENDING: 0,
      REJECTED: 0,
      DOCUMENTS_SUBMITTED: 1,
      PENDING_PAYMENT: 2,
      PROCESSING: 3,
      COMPLETED: 4,
    };

    const currentStepIndex = status ? statusMap[status] : -1;

    return stepDefinitions.map((step, index) => {
      let stepStatus: 'complete' | 'current' | 'upcoming' = 'upcoming';
      if (index < currentStepIndex) {
        stepStatus = 'complete';
      } else if (index === currentStepIndex) {
        stepStatus = 'current';
      }
      return { ...step, status: stepStatus };
    });
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Loading Application..." />
        <Skeleton className="mb-8 h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError || !process) {
    return <div>Error loading application data. Please try again.</div>;
  }

  const uploadedDocTypes = process.documents.map((d) => d.documentType);
  const canSubmit = requiredDocs.every((reqDoc) =>
    uploadedDocTypes.includes(reqDoc.label)
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Registration for ${process.villa.name.en || ''}`}
        description={`Application ID: ${process.id.substring(0, 8).toUpperCase()}`}
      />

      <Card className="p-4 md:p-6">
        <Stepper steps={getSteps(process.status as LegalRegistrationStatus)} />
      </Card>

      {process.status === 'REJECTED' && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Action Required</AlertTitle>
          <AlertDescription>
            Your application was rejected. Reason:{' '}
            {process.adminNotes || 'No reason provided.'}. Please correct the
            documents and re-submit.
          </AlertDescription>
        </Alert>
      )}

      {(process.status === 'DOCUMENTS_PENDING' ||
        process.status === 'REJECTED') && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Upload Required Documents</CardTitle>
            <CardDescription>
              Please upload all of the following documents.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {requiredDocs.map((doc) => {
                const isUploaded = uploadedDocTypes.includes(doc.label);
                return (
                  <div
                    key={doc.id}
                    className="bg-muted/20 rounded-md border p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={cn(
                          'flex items-center gap-2 font-medium',
                          isUploaded && 'text-green-600'
                        )}
                      >
                        {isUploaded ? (
                          <FileCheck className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                        <p>{doc.label}</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <FileUploader
                        onUploadComplete={(files) =>
                          handleUploadComplete(files, doc.label)
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <Separator />
            <div className="flex justify-end">
              <Button
                onClick={() => submitMutation.mutate()}
                disabled={submitMutation.isPending || !canSubmit}
                size="lg"
              >
                {submitMutation.isPending
                  ? 'Submitting...'
                  : 'Submit All Documents for Review'}
              </Button>
            </div>
            {!canSubmit && (
              <p className="text-muted-foreground mt-2 text-right text-sm">
                Please upload all required documents before submitting.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {process.status === 'DOCUMENTS_SUBMITTED' && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Awaiting Admin Review</CardTitle>
            <CardDescription>
              Your documents have been submitted and are pending review by our
              team. This may take 3-5 business days.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {process.status === 'PENDING_PAYMENT' && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Payment Required</CardTitle>
            <CardDescription>
              Your documents have been approved! Please complete the payment to
              proceed.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <Banknote className="text-primary h-8 w-8" />
            <div>
              <p className="text-muted-foreground">Service Fee</p>
              <p className="text-xl font-bold">
                {new Intl.NumberFormat('th-TH', {
                  style: 'currency',
                  currency: 'THB',
                }).format(process.serviceFee)}
              </p>
              <Button className="mt-2">Pay Now</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {process.status === 'PROCESSING' && (
        <UpdateHistory processId={processId} />
      )}

      {process.status === 'COMPLETED' && (
        <>
          <Card className="mb-8 border-green-500 bg-green-50 dark:bg-green-950">
            <CardHeader>
              <CardTitle className="text-green-600">
                Application Complete!
              </CardTitle>
              <CardDescription>
                Congratulations! Your property is now officially registered.
              </CardDescription>
            </CardHeader>
          </Card>
          <UpdateHistory processId={processId} />
        </>
      )}
    </div>
  );
}
