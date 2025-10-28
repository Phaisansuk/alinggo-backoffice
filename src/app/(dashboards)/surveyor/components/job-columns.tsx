"use client"

import { ColumnDef } from "@tanstack/react-table"
import type { AvailableJobResponseDto } from "@/services/api.generated"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { cn } from "@/lib/utils"

// --- Component ย่อยสำหรับ Decline Dialog ---
// เราต้องแย component นี้ออกมาเพื่อให้สามารถใช้ State ของตัวเองได้
const DeclineAction = ({
  jobId,
  onDecline,
  isPending
}: {
  jobId: string,
  onDecline: (jobId: string, reason: string) => void,
  isPending: boolean
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");

  const handleSubmit = () => {
    onDecline(jobId, reason);
    setIsOpen(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm" disabled={isPending}>Decline</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Decline Job?</DialogTitle>
          <DialogDescription>Please provide a reason for declining this job.</DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="Type your reason here..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button variant="destructive" onClick={handleSubmit} disabled={!reason || isPending}>
            {isPending ? "Declining..." : "Decline Job"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// --- ฟังก์ชันหลักสำหรับกำหนด Columns ---
export const getJobColumns = (
  onAccept: (jobId: string) => void,
  onDecline: (jobId: string, reason: string) => void,
  isAcceptPending: (jobId: string) => boolean,
  isDeclinePending: (jobId: string) => boolean
): ColumnDef<AvailableJobResponseDto>[] => [
  { 
    accessorKey: "villa.name", 
    header: "Villa",
    cell: ({ row }) => {
      const enName = row.original.villa?.name?.en;
      const display = typeof enName === "string" && enName.trim() !== "" ? enName : 'N/A';
      return <span>{display}</span>;
    }
  },
  { 
    accessorKey: "villa.address", 
    header: "Address",
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.villa?.address}</span>
  },
  { 
    accessorKey: "scheduledForDate", 
    header: "Scheduled Date",
    cell: ({ row }) => <span>{new Date(row.original.scheduledForDate).toLocaleDateString()}</span>
  },
  { 
    accessorKey: "surveyFee", 
    header: "Fee",
    cell: ({ row }) => (
      <span className={cn(
        "font-medium",
        (row.original.surveyFee || 0) > 0 ? "text-green-600" : "text-muted-foreground"
      )}>
        ฿{row.original.surveyFee?.toLocaleString() || 'N/A'}
      </span>
    )
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const job = row.original;
      return (
        <div className="flex justify-end gap-2">
          <Button 
            size="sm" 
            onClick={() => onAccept(job.id)}
            disabled={isAcceptPending(job.id)}
          >
            {isAcceptPending(job.id) ? "Accepting..." : "Accept"}
          </Button>
          <DeclineAction
            jobId={job.id}
            isPending={isDeclinePending(job.id)}
            onDecline={onDecline} 
          />
        </div>
      )
    },
  },
]