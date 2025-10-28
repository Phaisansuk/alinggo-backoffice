'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Percent, Star, Users } from 'lucide-react';
import { useDebounce } from 'react-use';

// 1. Import Hooks และ Types/Enums ที่ Orval สร้างขึ้นอัตโนมัติ
import {
  useMarketerControllerFindVillasInMarketplace,
  MarketerControllerFindVillasInMarketplaceSortBy as MarketplaceSortBy,
  MarketplaceVillaDto as Villa,
  VillaAssetResponseDto,
} from '@/services/api.generated';

// Import Shared Components
import { PageHeader } from '@/components/shared/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type MarketplaceQueryDto = Parameters<
  typeof useMarketerControllerFindVillasInMarketplace
>[0];
/**
 * VillaCard Component
 * Component ย่อยสำหรับแสดงผล Villa แต่ละใบใน Marketplace
 */
function VillaCard({ villa }: { villa: Villa }) {
  const coverAsset =
    villa.assets?.find((asset: VillaAssetResponseDto) => asset.isCover) || villa.assets?.[0];
  const commissionRate = villa.commissionRate || 0;
  const averageRating = (villa.averageRating || 0).toFixed(1);

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={coverAsset?.url || '/placeholder.jpg'} // ใช้ placeholder ถ้าไม่มีรูป
            alt={villa.name.en || 'Villa image'}
            fill
            className="object-cover"
          />
          <div className="absolute top-2 right-2">
            <Badge className="bg-green-600 text-base font-bold hover:bg-green-700">
              <Percent className="mr-1 h-4 w-4" /> {commissionRate}%
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <CardTitle className="mb-2 truncate text-lg">
          {villa.name.en || villa.name.th}
        </CardTitle>
        <div className="text-muted-foreground flex items-center space-x-4 text-sm">
          <div className="flex items-center">
            <Users className="mr-1 h-4 w-4" />
            <span>{villa.maxGuests} Guests</span>
          </div>
          {parseFloat(averageRating) > 0 && (
            <div className="flex items-center">
              <Star className="mr-1 h-4 w-4 text-yellow-500" />
              <span>{averageRating}</span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Link href={`/marketer/links/${villa.id}`} className="w-full">
          <Button className="w-full">Get Link</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

/**
 * Marketplace Page
 * หน้าหลักสำหรับ Marketer ในการค้นหาที่พัก
 */
export default function MarketerMarketplacePage() {
  // --- UI States (สิ่งที่ผู้ใช้กำลังพิมพ์/เลื่อน) ---
  const [search, setSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<MarketplaceSortBy>(
    MarketplaceSortBy.COMMISSION_DESC
  );
  const [priceRange, setPriceRange] = useState([0, 50000]);

  // --- Debounced Values (ค่าที่จะใช้ส่งไปยิง API) ---
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [debouncedPriceRange, setDebouncedPriceRange] = useState([0, 50000]);

  // 2. ใช้ Hook `useDebounce` จาก 'react-use'
  // หน่วงเวลาการ Search 500ms
  useDebounce(
    () => {
      setDebouncedSearch(search);
    },
    500,
    [search]
  );

  // หน่วงเวลาการเลื่อน Slider 500ms
  useDebounce(
    () => {
      setDebouncedPriceRange(priceRange);
    },
    500,
    [priceRange]
  );

  // 3. `queryParams` object ที่จะถูกส่งไปกับ React Query
  // (Orval จะสร้าง Type สำหรับ params นี้ให้โดยอัตโนมัติ)
  const queryParams: MarketplaceQueryDto = {
    sortBy,
    search: debouncedSearch || undefined,
    minPrice: debouncedPriceRange[0],
    maxPrice:
      debouncedPriceRange[1] === 50000 ? undefined : debouncedPriceRange[1],
  };

  // 4. `useQuery` ที่เรียกใช้ Hook จาก Orval
  const { data, isLoading } = useMarketerControllerFindVillasInMarketplace(
    queryParams,
    {
      query: {
        select: (res) => res.data as Villa[],
        placeholderData: (prev) => prev, // แสดงข้อมูลเก่าค้างไว้ระหว่างรอโหลดข้อมูลใหม่
      },
    }
  );

  return (
    <div>
      <PageHeader
        title="Marketplace"
        description="Find properties to promote and start earning."
      />

      {/* ส่วนควบคุมการกรอง */}
      <div className="mb-8 flex flex-col gap-4">
        <div className="flex flex-col gap-4 md:flex-row">
          <Input
            placeholder="Search by name or location..."
            className="w-full md:flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)} // อัปเดต UI State ทันที
          />
          <Select
            value={sortBy}
            onValueChange={(value) => setSortBy(value as MarketplaceSortBy)} // อัปเดต UI State ทันที
          >
            <SelectTrigger className="w-full md:w-[240px]">
              <SelectValue placeholder="Sort by..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={MarketplaceSortBy.COMMISSION_DESC}>
                Highest Commission
              </SelectItem>
              <SelectItem value={MarketplaceSortBy.CONVERSION_RATE_DESC}>
                Highest Conversion Rate
              </SelectItem>
              <SelectItem value={MarketplaceSortBy.POPULARITY}>
                Most Popular
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-full md:w-[300px]">
          <Label>
            Price Range: ฿{priceRange[0]} - ฿
            {priceRange[1] === 50000 ? '50,000+' : priceRange[1]}
          </Label>
          <Slider
            value={priceRange}
            max={50000}
            step={100}
            onValueChange={setPriceRange} // อัปเดต UI State ทันที
            className="mt-2"
          />
        </div>
      </div>

      {/* ส่วนแสดงผล Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-[350px]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data?.map((villa) => (
            <VillaCard key={villa.id} villa={villa as Villa} />
          ))}
          {data?.length === 0 && (
            <p className="text-muted-foreground col-span-full text-center">
              No properties found matching your criteria.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
