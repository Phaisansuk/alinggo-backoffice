/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {  useQueryClient } from '@tanstack/react-query'; // 1. Import useQuery
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Check,  Home, MapPin, User } from 'lucide-react';
import axios, { AxiosError } from 'axios';

// 2. Import Hooks และ Types/Enums ที่ Orval สร้างขึ้น
import {
  useSiteSurveysControllerGetSurveyDetails,
  useSiteSurveysControllerSubmitReport,
} from '@/services/api.generated';
import type {
  SiteSurveyResponseDto as SiteSurvey,
  SubmitSurveyReportDto,
  EvidenceDto,
} from '@/services/api.generated';

// Import Shared Components
import { PageHeader } from '@/components/shared/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { FileUploader, UploadedFile } from '@/components/shared/file-uploader';
import { Separator } from '@/components/ui/separator';

// Zod Schema (เหมือนเดิม)
const reportSchema = z.object({
  notes: z.string().min(10, 'Please provide a detailed report.'),
});
type ReportFormValues = z.infer<typeof reportSchema>;

// Mock Checklist (เหมือนเดิม)
const mockChecklist = [
  { id: 'pool', label: 'Pool is clean and operational' },
  { id: 'amenities', label: 'All listed amenities are present' },
  { id: 'entry', label: 'Entry and access are clear' },
];

export default function AssignmentDetailsPage() {
  const params = useParams();
  const processId = params.id as string;
  const queryClient = useQueryClient();
  const router = useRouter();

  const [uploadedEvidence, setUploadedEvidence] = useState<UploadedFile[]>([]);

  // --- 3. [THE FIX] ---
  // 3a. กำหนด Query Key ขึ้นมาเองอย่างชัดเจน
  const surveyDetailsQueryKey = ['surveyDetails', processId];

  // 3b. เรียกใช้ Hook ที่ Orval สร้างให้
  const {
    data: survey,
    isLoading,
    isError,
  } = useSiteSurveysControllerGetSurveyDetails(processId, {
    query: {
      queryKey: surveyDetailsQueryKey, // 3c. ใช้ Key ที่เรากำหนดเอง
      enabled: !!processId,
      select: (res) => res.data as SiteSurvey,
    },
  });
  // ---------------------

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
  });

  const mutation = useSiteSurveysControllerSubmitReport({
    mutation: {
      onSuccess: () => {
        toast.success('Report submitted successfully!');
        // 3d. ใช้ Key เดียวกันในการสั่งล้างแคช
        queryClient.invalidateQueries({ queryKey: surveyDetailsQueryKey });
        queryClient.invalidateQueries({ queryKey: ['myAssignments'] }); // ล้างแคชหน้า list
        router.push('/surveyor/assignments');
      },
      onError: (err: Error | AxiosError) => {
        const message = axios.isAxiosError(err)
          ? (err.response?.data as any)?.message
          : err.message;
        toast.error('Submission Failed', { description: message });
      },
    },
  });

  const onSubmit = (values: ReportFormValues) => {
    if (uploadedEvidence.length === 0) {
      toast.error('At least one evidence file is required.');
      return;
    }

    const evidencePayload: EvidenceDto[] = uploadedEvidence.map((file) => ({
      type: file.file.type.startsWith('video') ? 'VIDEO' : 'IMAGE',
      url: file.url,
    }));

    const finalDto: SubmitSurveyReportDto = {
      notes: values.notes,
      evidence: evidencePayload,
    };

    mutation.mutate({ id: processId, data: finalDto });
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Loading Assignment..." />
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  if (isError || !survey) {
    return (
      <PageHeader
        title="Error"
        description="Assignment not found or you are not assigned to it."
      />
    );
  }

  const isSubmitted =
    survey.status === 'SUBMITTED' || survey.status === 'COMPLETED';

  return (
    <div>
      <PageHeader
        title={survey.villa.name.en || 'Survey Details'}
        description={`Scheduled for: ${new Date(survey.scheduledForDate).toLocaleDateString()}`}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* --- Left Column: Details --- */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <Home className="text-muted-foreground mr-2 h-4 w-4" />{' '}
                <span>{survey.villa.name.en}</span>
              </div>
              <div className="flex items-center">
                <MapPin className="text-muted-foreground mr-2 h-4 w-4" />{' '}
                <span>{survey.villa.address}</span>
              </div>
              <div className="flex items-center">
                <User className="text-muted-foreground mr-2 h-4 w-4" />{' '}
                <span>Requested by: {survey.requester?.firstName || '-'}</span>
              </div>
              <Separator />
              <p className="text-sm font-medium">Requester Notes:</p>
              <p className="text-muted-foreground text-sm italic">
                {survey.requestDetails}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Checklist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockChecklist.map((item) => (
                <div key={item.id} className="flex items-center">
                  <Check className="text-primary mr-2 h-4 w-4" />
                  <span>{item.label}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* --- Right Column: Action (Submit or View) --- */}
        <div className="lg:col-span-1">
          {isSubmitted ? (
            <Card>
              <CardHeader>
                <CardTitle>Your Submitted Report</CardTitle>
                <CardDescription>Status: {survey.status}</CardDescription>
              </CardHeader>
              <CardContent>
                <h4 className="mb-2 font-semibold">Notes:</h4>
                <p className="text-muted-foreground bg-muted mb-4 rounded-md p-3 text-sm">
                  {(survey.report?.notes as any) || 'No notes provided.'}
                </p>
                <h4 className="mb-2 font-semibold">Evidence:</h4>
                <div className="space-y-2">
                  -
                  {/* {(survey.report.evidence as EvidenceDto[]).map(
                    (item: EvidenceDto) => (
                      <a
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary text-sm underline"
                      >
                        View {item.type.toLowerCase()}
                      </a>
                    )
                  )} */}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Submit Your Report</CardTitle>
                <CardDescription>
                  Complete the form to submit your findings.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Report Notes</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe your findings, issues, etc."
                              rows={5}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div>
                      <FormLabel>Upload Evidence (Photos/Videos)</FormLabel>
                      <FileUploader
                        onUploadComplete={(files) => setUploadedEvidence(files)}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={mutation.isPending}
                    >
                      {mutation.isPending ? 'Submitting...' : 'Submit Report'}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
