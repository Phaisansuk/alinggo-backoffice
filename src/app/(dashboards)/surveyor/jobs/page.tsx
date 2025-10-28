'use client';

import * as React from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/shared/data-table';
import { 
  useSiteSurveysControllerFindAvailableJobs, 
  useSiteSurveysControllerAcceptJob, 
  useSiteSurveysControllerDeclineJob 
} from '@/services/api.generated';
import { getJobColumns } from '@/app/(dashboards)/surveyor/components/job-columns';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function SurveyorJobsPage() {
  const queryClient = useQueryClient();

  // 1. [THE FIX] เราจะเรียก API โดยใช้ค่าคงที่ เพื่อดึงข้อมูลมา "ทั้งหมด"
  // (เราต้องไปแก้ Backend ให้ `page` และ `limit` เป็น optional)
  const queryKey = ['availableJobs']; 
  const fetchParams = { page: 1, limit: 100 }; // ดึงมาสูงสุด 1000 งาน

  const { data: response, isLoading } = useSiteSurveysControllerFindAvailableJobs(
    fetchParams,
    { query: { 
        queryKey: queryKey,
        select: (res) => res.data,
      }
    }
  );

  const mutationSuccess = () => {
    toast.success("Action successful!");
    queryClient.invalidateQueries({ queryKey: queryKey });
  };

  const mutationError = (err: Error) => {
    toast.error("Action failed", { description: err.message || "An unknown error occurred" });
  };

  const acceptMutation = useSiteSurveysControllerAcceptJob({
    mutation: { onSuccess: mutationSuccess, onError: mutationError }
  });

  const declineMutation = useSiteSurveysControllerDeclineJob({
    mutation: { onSuccess: mutationSuccess, onError: mutationError }
  });

  const handleAccept = (jobId: string) => {
    acceptMutation.mutate({ id: jobId });
  };

  const handleDecline = (jobId: string, reason: string) => {
    declineMutation.mutate({ id: jobId, data: { reason } });
  };

  const columns = getJobColumns(
    handleAccept,
    handleDecline,
    (jobId) => acceptMutation.isPending && acceptMutation.variables?.id === jobId,
    (jobId) => declineMutation.isPending && declineMutation.variables?.id === jobId
  );

  const data = response?.data || [];

  return (
    <div>
      <PageHeader
        title="Work Board"
        description="Find and accept new survey jobs here."
      />
      <Card>
        <CardHeader>
          <CardTitle>Available Jobs</CardTitle>
          <CardDescription>
            These jobs are available for you to accept.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* 2. [THE FIX] ใช้ DataTable แบบเดิม
              มันจะจัดการ Pagination ด้วยตัวเอง (Client-side) */}
          <DataTable
            columns={columns}
            data={data}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}