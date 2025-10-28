import api from "@/lib/api";
import type { MarketerAnalytics, MarketplaceVilla, Villa } from "@/types";

export interface MarketplaceQuery {
  search?: string;
  sortBy?: 'COMMISSION_DESC' | 'POPULARITY';
}

/**
 * Fetches all villas available in the marketer marketplace.
 * Corresponds to: GET /marketer/marketplace
 */
export const getMarketplaceVillas = async (params: MarketplaceQuery): Promise<MarketplaceVilla[]> => {
  const { data } = await api.get('/api/v1/marketer/marketplace', { params });
  return data;
};

/**
 * [NEW] Fetches a single villa's public details.
 * Assumes backend has a public or marketer-accessible endpoint for villa details.
 * We will reuse the GET /villas/:id endpoint.
 */
export const getMarketplaceVillaById = async (villaId: string): Promise<Villa> => {
  const { data } = await api.get(`/api/v1/villas/${villaId}`);
  return data;
};

export const getMarketerAnalytics = async (): Promise<MarketerAnalytics> => {
  const { data } = await api.get('/api/v1/marketer/analytics');
  return data;
};