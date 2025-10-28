'use client';

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { DateRange } from "react-day-picker";
import { subDays } from "date-fns";
import { DollarSign, Package, MessageSquare, ArrowUpRight, TrendingUp } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DatePickerWithRange } from "@/components/shared/date-range-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { getOwnerKpis, getOwnerVillas } from "@/services/owner.service";
import { RevenueChart } from "@/app/(dashboards)/owner/components/revenue-chart";
import { UpcomingCheckinsTable, TopVillasTable, UnansweredReviewsTable } from "@/app/(dashboards)/owner/components/dashboard-tables";
import type { Villa } from "@/types";

export default function OwnerDashboardPage() {
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });
  const [selectedVillaId, setSelectedVillaId] = useState<string | undefined>();

  const { data: villas, isLoading: isLoadingVillas } = useQuery({
    queryKey: ['ownerVillas'],
    queryFn: getOwnerVillas,
  });

  const { data: kpis, isLoading: isLoadingKpis } = useQuery({
    queryKey: ['ownerKpis', date, selectedVillaId],
    queryFn: () => getOwnerKpis({
      startDate: date?.from?.toISOString(),
      endDate: date?.to?.toISOString(),
      villaId: selectedVillaId,
    }),
    // This query will run automatically when date or villaId changes
    enabled: !!date?.from && !!date?.to,
  });

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Showing data for the selected period.`}
      >
        <Link href="/owner/properties/new">
          <Button>Add New Villa</Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <DatePickerWithRange date={date} setDate={setDate} className="md:col-span-1" />
        <Select value={selectedVillaId} onValueChange={(v) => setSelectedVillaId(v === 'all' ? undefined : v)}>
          <SelectTrigger className="w-full md:col-span-1">
            <SelectValue placeholder={isLoadingVillas ? "Loading villas..." : "Filter by Villa..."} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Properties</SelectItem>
            {villas?.map((villa: Villa) => (
              <SelectItem key={villa.id} value={villa.id}>{villa.name.en || villa.name.th}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-8">
        {isLoadingKpis ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[126px]" />)
        ) : (
          <>
            <StatCard title="Total Revenue" value={kpis?.totalRevenue || 0} prefix="฿" icon={DollarSign} />
            <StatCard title="Net Income" value={kpis?.netIncome || 0} prefix="฿" icon={TrendingUp} />
            <StatCard title="Active Bookings" value={kpis?.activeBookings || 0} icon={Package} />
            <StatCard title="Unanswered Reviews" value={kpis?.newReviews || 0} icon={MessageSquare} />
            <StatCard title="Occupancy Rate" value={kpis?.occupancyRate || 0} suffix="%" icon={ArrowUpRight} />
          </>
        )}
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="topVillas">Top Villas</TabsTrigger>
          <TabsTrigger value="reviews">Unanswered Reviews</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader><CardTitle>Revenue</CardTitle></CardHeader>
              <CardContent className="pl-2">
                <RevenueChart dateRange={date} villaId={selectedVillaId} />
              </CardContent>
            </Card>
            <Card className="col-span-4 lg:col-span-3">
              <CardHeader><CardTitle>Upcoming Check-ins (Next 7 Days)</CardTitle><CardDescription>Confirmed bookings checking in soon.</CardDescription></CardHeader>
              <CardContent>
                <UpcomingCheckinsTable villaId={selectedVillaId} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="topVillas">
          <Card>
            <CardHeader><CardTitle>Top Villas by Revenue</CardTitle><CardDescription>Showing top performing villas for the selected period.</CardDescription></CardHeader>
            <CardContent>
              <TopVillasTable dateRange={date} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="reviews">
          <Card>
            <CardHeader><CardTitle>Unanswered Reviews</CardTitle><CardDescription>Reviews from the last 30 days that need a reply.</CardDescription></CardHeader>
            <CardContent>
              <UnansweredReviewsTable villaId={selectedVillaId} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}