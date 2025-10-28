"use client"

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts"
import { getOwnerRevenueChart } from "@/services/owner.service";
import { DateRange } from "react-day-picker";
import { Skeleton } from "@/components/ui/skeleton";

interface RevenueChartProps {
  dateRange?: DateRange;
  villaId?: string;
}

export function RevenueChart({ dateRange, villaId }: RevenueChartProps) {
  const { data: chartData, isLoading } = useQuery({
    queryKey: ['ownerRevenueChart', dateRange, villaId],
    queryFn: () => getOwnerRevenueChart({
      startDate: dateRange?.from?.toISOString(),
      endDate: dateRange?.to?.toISOString(),
      villaId,
    }),
    enabled: !!dateRange?.from && !!dateRange?.to,
  });

  if (isLoading) {
    return <Skeleton className="h-[350px] w-full" />;
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={chartData?.data ?? []}>
        <XAxis
          dataKey="date"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `฿${value / 1000}k`}
        />
        <Tooltip
          contentStyle={{
              background: "hsl(var(--background))",
              borderColor: "hsl(var(--border))",
          }}
        />
        <Legend />
        <Bar dataKey="revenue" fill="hsl(var(--primary))" name="Revenue" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}