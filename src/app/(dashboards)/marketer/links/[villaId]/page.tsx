'use client';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { getMarketplaceVillaById } from '@/services/marketer.service';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';

import { PageHeader } from '@/components/shared/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Copy } from 'lucide-react';

export default function MarketerLinkPage() {
  const params = useParams();
  const villaId = params.villaId as string;
  const { user } = useAuthStore();
  const [utmCampaign, setUtmCampaign] = useState('');

  const { data: villa, isLoading } = useQuery({
    queryKey: ['marketplaceVilla', villaId],
    queryFn: () => getMarketplaceVillaById(villaId),
    enabled: !!villaId,
  });

  // สร้าง Referral Link ที่สมบูรณ์แบบไดนามิก
  const referralLink = useMemo(() => {
    if (!user) return '';
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') ||
      'http://localhost:3001';
    let link = `${baseUrl}/marketer/track/${user.id}/${villaId}`;
    if (utmCampaign) {
      link += `?utm_campaign=${encodeURIComponent(utmCampaign)}`;
    }
    return link;
  }, [user, villaId, utmCampaign]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied to clipboard!');
  };

  if (isLoading) {
    return <Skeleton className="h-screen w-full" />;
  }

  if (!villa) {
    return <div>Villa not found or not available for commission.</div>;
  }

  return (
    <div>
      <PageHeader
        title="Referral Toolkit"
        description={`Generate links and tools for: ${villa.name.en}`}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Link Generator */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Your Referral Link</CardTitle>
              <CardDescription>
                Use this link to track your clicks and commissions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="utm">Campaign Name (Optional)</Label>
                <Input
                  id="utm"
                  placeholder="e.g., 'Facebook Ad Q4' or 'LINE OA Broadcast'"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="referral-link">Your Generated Link</Label>
                <div className="flex w-full space-x-2">
                  <Input id="referral-link" value={referralLink} readOnly />
                  <Button size="icon" onClick={copyToClipboard}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>QR Code</CardTitle>
              <CardDescription>
                Use this QR Code for offline marketing (brochures, business
                cards).
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center p-6">
              <div className="rounded-lg bg-white p-4">
                <QRCodeSVG
                  value={referralLink}
                  size={256}
                  includeMargin={true}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Villa Preview */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 overflow-hidden">
            <div className="relative aspect-video w-full">
              <Image
                src={
                  villa.assets?.find((a) => a.isCover)?.url ||
                  '/placeholder.jpg'
                }
                alt={villa.name.en || 'Villa image'}
                fill
                className="object-cover"
              />
            </div>
            <CardHeader>
              <CardTitle>{villa.name.en || villa.name.th}</CardTitle>
              <CardDescription>{villa.address}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-lg font-bold text-green-600">
                  {villa.commissionRate}%
                </div>
                <div className="text-muted-foreground">Commission</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
