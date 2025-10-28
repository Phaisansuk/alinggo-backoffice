"use client"

import { useQuery } from "@tanstack/react-query";
import { getOwnerUpcomingCheckins, getOwnerTopVillas, getOwnerUnansweredReviews } from "@/services/owner.service";
import { DataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Skeleton } from "@/components/ui/skeleton";
import type { UpcomingCheckin, TopVilla, UnansweredReview } from "@/types";
import { DateRange } from "react-day-picker";

// Columns for Upcoming Check-ins
export const upcomingCheckinColumns: ColumnDef<UpcomingCheckin>[] = [
    { accessorKey: "guestName", header: "Guest" },
    { accessorKey: "villaName", header: "Villa" },
    { accessorKey: "checkInDate", header: "Check-in", cell: ({ row }) => new Date(row.original.checkInDate).toLocaleDateString() },
];

// Columns for Top Villas
export const topVillasColumns: ColumnDef<TopVilla>[] = [
    { accessorKey: "villaName", header: "Villa" },
    { accessorKey: "totalRevenue", header: "Total Revenue", cell: ({ row }) => `฿${row.original.totalRevenue.toLocaleString()}` },
];

// Columns for Unanswered Reviews
export const unansweredReviewsColumns: ColumnDef<UnansweredReview>[] = [
    { accessorKey: "guestName", header: "Guest" },
    { accessorKey: "villaName", header: "Villa" },
    { accessorKey: "comment", header: "Comment", cell: ({ row }) => <p className="truncate max-w-xs">{row.original.comment}</p> },
];

export function UpcomingCheckinsTable({ villaId }: { villaId?: string }) {
    const { data, isLoading } = useQuery({
        queryKey: ['upcomingCheckins', villaId],
        queryFn: () => getOwnerUpcomingCheckins(villaId),
    });
    if (isLoading) return <Skeleton className="h-64" />;
    return <DataTable columns={upcomingCheckinColumns} data={data || []} />;
}

export function TopVillasTable({ dateRange }: { dateRange?: DateRange }) {
    const { data, isLoading } = useQuery({
        queryKey: ['topVillas', dateRange],
        queryFn: () => getOwnerTopVillas({ startDate: dateRange?.from?.toISOString(), endDate: dateRange?.to?.toISOString() }),
        enabled: !!dateRange?.from && !!dateRange?.to,
    });
    if (isLoading) return <Skeleton className="h-64" />;
    return <DataTable columns={topVillasColumns} data={data || []} />;
}

export function UnansweredReviewsTable({ villaId }: { villaId?: string }) {
    const { data, isLoading } = useQuery({
        queryKey: ['unansweredReviews', villaId],
        queryFn: () => getOwnerUnansweredReviews(villaId),
    });
    if (isLoading) return <Skeleton className="h-64" />;
    return <DataTable columns={unansweredReviewsColumns} data={data || []} />;
}