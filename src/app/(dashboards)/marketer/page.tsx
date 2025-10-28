'use client';

import { useQuery } from "@tanstack/react-query";
import { getMarketerAnalytics } from "@/services/marketer.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Eye, Target, MousePointerClick, Wallet, Banknote } from 'lucide-react';

export default function MarketerDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['marketerAnalytics'],
    queryFn: getMarketerAnalytics,
  });

  return (
    <div>
      <PageHeader
        title="Marketer Dashboard"
        description="Track your performance and commissions."
      />

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-8">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[126px]" />)
        ) : (
          <>
            <StatCard title="Total Clicks" value={stats?.totalClicks || 0} icon={MousePointerClick} />
            <StatCard title="Total Bookings" value={stats?.totalBookings || 0} icon={Target} />
            <StatCard title="Conversion Rate" value={stats?.conversionRate || 0} suffix="%" icon={Eye} />
            <StatCard title="Accrued Commission" value={stats?.accruedCommission || 0} prefix="฿" icon={Wallet} />
            <StatCard title="Available for Payout" value={stats?.availableCommission || 0} prefix="฿" icon={Banknote} />
          </>
        )}
      </div>

      {/* Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Performance (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[350px]" />
          ) : (
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="clicks" fill="hsl(var(--primary-foreground))" name="Clicks" />
                  <Bar dataKey="bookings" fill="hsl(var(--primary))" name="Bookings" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}