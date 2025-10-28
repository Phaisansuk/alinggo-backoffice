"use client"

import { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { ArrowUpDown, Eye } from "lucide-react"

// --- CORRECTED IMPORT ---
// Import Type DTO โดยตรงจากไฟล์ที่ gen อัตโนมัติ
// และใช้ "as" เพื่อตั้งชื่อเล่น (alias) ให้สั้นลง
import type { SiteSurveyResponseDto as SiteSurvey } from "@/services/api.generated" 
// ------------------------

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'ACCEPTED':
      return 'secondary'
    case 'IN_PROGRESS':
      return 'default'
    default:
      return 'outline'
  }
}

// Type ของ props จะใช้ SiteSurvey (alias)
export const assignmentColumns: ColumnDef<SiteSurvey>[] = [
  {
    accessorKey: "scheduledForDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Scheduled Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <span>{new Date(row.original.scheduledForDate).toLocaleDateString()}</span>
  },
  { 
    accessorKey: "villa.name", 
    header: "Villa",
    cell: ({ row }) => <span>{row.original.villa?.name?.en || 'N/A'}</span>
  },
  { 
    accessorKey: "villa.address", 
    header: "Address",
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.villa?.address}</span>
  },
  { 
    accessorKey: "status", 
    header: "Status",
    cell: ({ row }) => (
      <Badge 
        variant={getStatusVariant(row.original.status)} 
        className="capitalize"
      >
        {row.original.status.toLowerCase().replace('_', ' ')}
      </Badge>
    )
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const job = row.original;
      return (
        <div className="flex justify-end">
          <Link href={`/surveyor/assignments/${job.id}`}>
            <Button variant="outline" size="sm">
              <Eye className="mr-2 h-4 w-4" />
              View & Submit
            </Button>
          </Link>
        </div>
      )
    },
  },
]