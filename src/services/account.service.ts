import api from "@/lib/api";
import type { Payout, PayoutSettings } from "@/types"; // สร้าง Type เหล่านี้

export const getPayoutHistory = async (): Promise<Payout[]> => {
    const { data } = await api.get('/api/v1/account/payouts/history');
    return data;
};

export const getPayoutSettings = async (): Promise<PayoutSettings> => {
    const { data } = await api.get('/api/v1/account/payout-settings');
    return data;
};

export const updatePayoutSettings = async (settings: PayoutSettings): Promise<PayoutSettings> => {
    const { data } = await api.patch('/api/v1/account/payout-settings', settings);
    return data;
};

export const exportPayoutHistory = async (): Promise<Blob> => {
    const { data } = await api.get('/api/v1/account/payouts/history/export', { 
        responseType: 'blob',
    });
    return data;
};