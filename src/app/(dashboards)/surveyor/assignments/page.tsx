'use client';

import * as React from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/shared/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// --- 1. THE FIX: Import เฉพาะ Type และ Hook ---
import { 
  useSiteSurveysControllerFindMyAssignedJobs,
} from '@/services/api.generated';
import type { 
  SiteSurveyResponseDto as SiteSurvey,
  SiteSurveysControllerFindMyAssignedJobsFilter as AssignmentFilter, // <-- 1a. Import 'Type' (เช่น 'TODAY' | 'UPCOMING' | 'OVERDUE')
} from '@/services/api.generated';
// ------------------------------------------

import { assignmentColumns } from '@/app/(dashboards)/surveyor/components/assignment-columns';

export default function SurveyorAssignmentsPage() {
  
  // 2. State "filter" จะมี Type เป็น AssignmentFilter (string literal)
  //    และเรากำหนดค่าเริ่มต้นเป็น string 'TODAY' โดยตรง
  const [filter, setFilter] = React.useState<AssignmentFilter>('TODAY');

  const { data: response, isLoading } = useSiteSurveysControllerFindMyAssignedJobs(
    { filter: filter }, // ส่ง string 'TODAY' (หรือค่าอื่นๆ) เข้าไป
    { 
      query: { 
        queryKey: ['myAssignments', filter],
        select: (res) => res.data as SiteSurvey[],
      } 
    }
  );

  const data = response || [];

  return (
    <div>
      <PageHeader
        title="My Assignments"
        description="View all jobs you have accepted."
      />

      {/* 3. `value` (string) จะตรงกับ `TabsTrigger value` (string) แล้ว */}
      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as AssignmentFilter)}
        className="mb-8"
      >
        <TabsList>
          {/* 4. ใช้ "String" ธรรมดาในการกำหนดค่าของ Trigger */}
          <TabsTrigger value="TODAY">Today</TabsTrigger>
          <TabsTrigger value="UPCOMING">Upcoming</TabsTrigger>
          <TabsTrigger value="OVERDUE">Overdue</TabsTrigger>
        </TabsList>
      
        {/* 5. เนื้อหา DataTable จะถูกแสดงเมื่อ Filter ตรงกัน */}
        <TabsContent value="TODAY">
           <DataTableCard data={data} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="UPCOMING">
           <DataTableCard data={data} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="OVERDUE">
           <DataTableCard data={data} isLoading={isLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// --- Component ย่อยสำหรับแสดงตาราง ---
// (เพื่อไม่ให้โค้ดซ้ำซ้อนในแต่ละ Tab)
const DataTableCard = ({ data, isLoading }: { data: SiteSurvey[], isLoading: boolean }) => (
  <Card>
    <CardHeader>
      <CardTitle>Jobs</CardTitle>
      <CardDescription>
        List of jobs you need to complete.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <DataTable
        columns={assignmentColumns}
        data={data}
        isLoading={isLoading}
      />
    </CardContent>
  </Card>
);