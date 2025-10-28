'use client';

import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { getOwnerVillas, deleteVilla } from '@/services/owner.service';
import { getVillaColumns } from '@/app/(dashboards)/owner/components/villa-columns';

import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function PropertiesPage() {
  const queryClient = useQueryClient();
  const { data: villas, isLoading } = useQuery({
    queryKey: ['ownerVillas'],
    queryFn: getOwnerVillas,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteVilla,
    onSuccess: () => {
      toast.success('Villa deleted successfully.');
      queryClient.invalidateQueries({ queryKey: ['ownerVillas'] });
    },
    onError: (error) => {
      toast.error('Failed to delete villa.', { description: error.message });
    },
  });

  const columns = getVillaColumns((id) => deleteMutation.mutate(id));

  return (
    <div>
      <PageHeader
        title="Your Properties"
        description="Manage all your villa listings here."
      >
        <Link href="/owner/properties/new">
          <Button>Add New Villa</Button>
        </Link>
      </PageHeader>

      {isLoading ? (
        <Skeleton className="h-[400px]" />
      ) : (
        <DataTable columns={columns} data={villas || []} />
      )}
    </div>
  );
}
