import api from "@/lib/api";

interface PresignedUrlResponse {
    presignedUrl: string;
    finalUrl: string;
}

export const getPresignedUrl = async ({ fileName, fileType }: { fileName: string, fileType: string }): Promise<PresignedUrlResponse> => {
    const { data } = await api.post('/api/v1/uploads/presigned-url', { fileName, fileType });
    return data;
};