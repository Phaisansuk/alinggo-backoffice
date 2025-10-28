'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ColumnDef } from '@tanstack/react-table';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import type { LegalRegistrationProcess, Villa } from '@/types';
import {
  getMyLegalProcesses,
  getOwnerVillas,
  startLegalProcess,
  deleteLegalProcess,
} from '@/services/owner.service';

import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const startProcessSchema = z.object({
  villaId: z.string().min(1, { message: 'Please select a villa to start the process.' }),
});

export default function LegalRegistrationPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: processes, isLoading } = useQuery({
    queryKey: ['legalProcesses'],
    queryFn: getMyLegalProcesses,
  });

  const { data: villas } = useQuery({
    queryKey: ['ownerVillas'],
    queryFn: getOwnerVillas,
  });

  const form = useForm<z.infer<typeof startProcessSchema>>({
    resolver: zodResolver(startProcessSchema),
  });

  const startMutation = useMutation({
    mutationFn: startLegalProcess,
    onSuccess: () => {
      toast.success('Registration process started successfully!');
      queryClient.invalidateQueries({ queryKey: ['legalProcesses'] });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error: Error) =>
      toast.error('Failed to start process', { description: error.message }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteLegalProcess,
    onSuccess: () => {
      toast.success('Application deleted permanently.');
      queryClient.invalidateQueries({ queryKey: ['legalProcesses'] });
    },
    onError: (error: Error) =>
      toast.error('Failed to delete application.', {
        description: error.message,
      }),
  });

  function onSubmit(values: z.infer<typeof startProcessSchema>) {
    startMutation.mutate(values.villaId);
  }

  const columns: ColumnDef<LegalRegistrationProcess>[] = [
    {
      accessorKey: 'id',
      header: 'Process ID',
      cell: ({ row }) => (
        <span className="font-mono text-xs">
          {row.original.id.substring(0, 8).toUpperCase()}
        </span>
      ),
    },
    {
      accessorKey: 'villa.name',
      header: 'Villa',
      cell: ({ row }) => row.original.villa?.name?.en || 'N/A',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant="secondary" className="capitalize">
          {row.original.status.toLowerCase().replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Started On',
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const process = row.original;
        const isDeletable = [
          'DOCUMENTS_PENDING',
          'DOCUMENTS_SUBMITTED',
          'REJECTED',
        ].includes(process.status);

        return (
          <div className="text-right">
            <AlertDialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link href={`/owner/legal-registration/${process.id}`}>
                      View Details
                    </Link>
                  </DropdownMenuItem>
                  {isDeletable && (
                    <>
                      <DropdownMenuSeparator />
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem className="text-red-500">
                          Delete Application
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete your application and all its
                    documents. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMutation.mutate(process.id)}
                    disabled={deleteMutation.isPending}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Confirm Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Non-Hotel Registration Service"
        description="Manage your applications for official non-hotel accommodation registration."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              Start New Application
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start New Registration</DialogTitle>
              <DialogDescription>
                Select the property you wish to start the registration process
                for.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="villaId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a villa..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {villas?.map((villa: Villa) => (
                            <SelectItem key={villa.id} value={villa.id}>
                              {villa.name.en || villa.name.th}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={startMutation.isPending}>
                    {startMutation.isPending ? 'Starting...' : 'Start Process'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>My Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <DataTable columns={columns} data={processes || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
