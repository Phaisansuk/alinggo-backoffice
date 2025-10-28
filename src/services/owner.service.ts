import api from "@/lib/api";

// Principal Dev Note: We import all our clean, aliased types from the central /types/index.ts file.
// This ensures consistency and makes the code highly maintainable.
import type {
	Villa,
	CreateVillaDto,
	UpdateVillaDto,
	Booking,
	OwnerUpdateBookingStatusDto,
	KeyLog,
	CreateKeyLogDto,
	PriceRule,
	CreatePriceRuleDto,
	SetVillaPricingDto,
	Review,
	CreateReplyDto,
	// OwnerStats,
	OwnerFinanceReport,
	CreateVillaAssetDto,
	VillaAsset,
	SubmitOwnerVerificationDto,
	OwnerVerificationDocument,
	// OwnerAnalyticsReport,
	OwnerRevenueChart,
	OwnerKpi,
	OwnerDashboardQuery,
	UpcomingCheckin,
	TopVilla,
	UnansweredReview,
	MarketerPerformanceReport,
	LegalRegistrationProcess,
	UploadDocumentDto,
	LegalRegistrationDocument,
	LegalRegistrationUpdate
} from "@/types";


// --- DASHBOARD & REPORTS ---

export interface OwnerStatsParams {
  startDate?: string;
  endDate?: string;
  villaId?: string;
}

// /**
//  * Fetches high-level statistics for the owner dashboard.
//  * Corresponds to: GET /owner/stats
//  */
// export const getOwnerStats = async (params: OwnerStatsParams): Promise<OwnerStats> => {
//     const { data } = await api.get('/api/v1/owner/stats', { params });
//     return data;
// };

/**
 * Generates a financial report for the owner.
 * Corresponds to: GET /owner/report
 */
export const getOwnerFinanceReport = async (params: { startDate: string; endDate: string; villaId?: string }): Promise<OwnerFinanceReport> => {
	const { data } = await api.get('/api/v1/owner/report', { params });
	return data;
}

export const exportOwnerFinanceReport = async (params: { startDate: string; endDate: string; villaId?: string }): Promise<Blob> => {
    const { data } = await api.get('/api/v1/owner/report/export', { 
        params,
        responseType: 'blob', // Important: Tell Axios to expect a file blob
    });
    return data;
}

// --- VILLA MANAGEMENT ---

/**
 * Fetches all villas for the currently authenticated owner.
 * Corresponds to: GET /villas
 */
export const getOwnerVillas = async (): Promise<Villa[]> => {
	const { data } = await api.get('/api/v1/villas');
	return data;
};

/**
 * Fetches a single villa by its ID.
 * Corresponds to: GET /villas/:id
 */
export const getVillaById = async (id: string): Promise<Villa> => {
	const { data } = await api.get(`/api/v1/villas/${id}`);
	return data;
};

/**
 * Creates a new villa.
 * @param villaData - The data for the new villa.
 * @returns The newly created Villa object.
 */
export const createVilla = async (villaData: CreateVillaDto): Promise<Villa> => {
	const { data } = await api.post('/api/v1/villas', villaData);
	return data;
};

/**
 * Updates an existing villa.
 * @param params - An object containing the villa ID and the update data.
 * @returns The updated Villa object.
 */
export const updateVilla = async ({ id, villaData }: { id: string; villaData: UpdateVillaDto }): Promise<Villa> => {
	const { data } = await api.patch(`/api/v1/villas/${id}`, villaData);
	return data;
};

/**
 * Deletes a villa by its ID.
 * @param id - The UUID of the villa to delete.
 */
export const deleteVilla = async (id: string): Promise<void> => {
	await api.delete(`/api/v1/villas/${id}`);
};


// --- BOOKING & KEY MANAGEMENT ---

/**
 * Fetches all bookings for the owner's villas, with optional filtering.
 * @param filters - Optional filters, e.g., { villaId: '...' }.
 * @returns An array of Booking objects.
 */
export const getOwnerBookings = async (filters?: { villaId?: string }): Promise<Booking[]> => {
	const { data } = await api.get('/api/v1/bookings/owner', { params: filters });
	return data;
};

/**
 * Updates the status of a booking (e.g., check-in, check-out).
 * @param params - An object containing the booking ID and the action DTO.
 * @returns The updated Booking object.
 */
export const updateBookingStatus = async ({ bookingId, dto }: { bookingId: string; dto: OwnerUpdateBookingStatusDto }): Promise<Booking> => {
	const { data } = await api.patch(`/api/v1/bookings/owner/${bookingId}/status`, dto);
	return data;
}

/**
 * Creates a key log entry for a booking.
 * @param params - An object containing the booking ID and the key log data.
 * @returns The new KeyLog object.
 */
export const createKeyLog = async ({ bookingId, dto }: { bookingId: string, dto: CreateKeyLogDto }): Promise<KeyLog> => {
	const { data } = await api.post(`/api/v1/bookings/${bookingId}/key-log`, dto);
	return data;
}

/**
 * Fetches the key log history for a specific booking.
 * @param bookingId - The UUID of the booking.
 * @returns An array of KeyLog objects.
 */
export const getKeyLogsForBooking = async (bookingId: string): Promise<KeyLog[]> => {
	const { data } = await api.get(`/api/v1/bookings/${bookingId}/key-log`);
	return data;
}

// --- PRICING MANAGEMENT ---

/**
 * Fetches all price rules for a specific villa.
 * @param villaId - The UUID of the villa.
 * @returns An array of PriceRule objects.
 */
export const getVillaPriceRules = async (villaId: string): Promise<PriceRule[]> => {
	const { data } = await api.get(`/api/v1/pricing/villas/${villaId}/rules`);
	return data;
}

/**
 * Creates a new price rule for a villa.
 * @param params - An object containing the villa ID and the price rule data.
 * @returns The new PriceRule object.
 */
export const createVillaPriceRule = async ({ villaId, dto }: { villaId: string; dto: CreatePriceRuleDto }): Promise<PriceRule> => {
	const { data } = await api.post(`/api/v1/pricing/villas/${villaId}/rules`, dto);
	return data;
}

/**
 * Sets the base pricing for a specific villa.
 * @param params - An object containing the villa ID and the base pricing data.
 * @returns The updated Villa object.
 */
export const setVillaBasePricing = async ({ villaId, dto }: { villaId: string; dto: SetVillaPricingDto }): Promise<Villa> => {
	const { data } = await api.patch(`/api/v1/pricing/villas/${villaId}`, dto);
	return data;
}

/**
 * Deletes a price rule by its ID.
 * Corresponds to: DELETE /pricing/rules/:ruleId
 */
export const deleteVillaPriceRule = async (ruleId: string): Promise<void> => {
    await api.delete(`/api/v1/pricing/rules/${ruleId}`);
};

// --- REVIEW MANAGEMENT ---

/**
 * Posts a reply to a specific review.
 * @param params - An object containing the review ID and the reply data.
 * @returns The updated Review object.
 */
export const replyToReview = async ({ reviewId, dto }: { reviewId: string; dto: CreateReplyDto }): Promise<Review> => {
	const { data } = await api.post(`/api/v1/reviews/${reviewId}/reply`, dto);
	return data;
}

// --- REVIEW MANAGEMENT ---
export const getOwnerReviews = async (): Promise<Review[]> => {
	// This now correctly calls the GET /reviews/owner endpoint we just created.
	const { data } = await api.get('/api/v1/reviews/owner');
	return data;
}

export const addVillaAsset = async ({ villaId, assetData }: { villaId: string; assetData: CreateVillaAssetDto }): Promise<VillaAsset> => {
    const { data } = await api.post(`/api/v1/villas/${villaId}/assets`, assetData);
    return data;
};


export const deleteVillaAsset = async (assetId: string): Promise<void> => {
    await api.delete(`/api/v1/villas/assets/${assetId}`);
};

// --- OWNER VERIFICATION ---

/**
 * Submits a new ownership verification document.
 * @param dto - The verification data including villaId, documentType, and fileUrl.
 * @returns The created verification document record.
 */
export const submitOwnerVerificationDocument = async (dto: SubmitOwnerVerificationDto): Promise<OwnerVerificationDocument> => {
    const { data } = await api.post('/api/v1/owner/verification/submit', dto);
    return data;
};

/**
 * Fetches all verification document submissions for a specific villa.
 * @param villaId - The UUID of the villa.
 * @returns An array of verification document records.
 */
export const getVerificationDocumentsForVilla = async (villaId: string): Promise<OwnerVerificationDocument[]> => {
    const { data } = await api.get(`/api/v1/owner/verification/villa/${villaId}`);
    return data;
};

// export const getOwnerAnalyticsReport = async (params: { startDate: string; endDate: string; }): Promise<OwnerAnalyticsReport> => {
//   const { data } = await api.get('/api/v1/owner/analytics', { params });
//   return data;
// }

// --- DASHBOARD & ANALYTICS API ---

/**
 * Fetches dynamic KPIs for the owner dashboard.
 * Corresponds to: GET /owner-dashboard/kpis
 */
export const getOwnerKpis = async (params: OwnerDashboardQuery): Promise<OwnerKpi> => {
    const { data } = await api.get('/api/v1/owner/kpis', { params });
    return data;
};

/**
 * Fetches time-series data for the revenue chart.
 * Corresponds to: GET /owner-dashboard/revenue-chart
 */
export const getOwnerRevenueChart = async (params: OwnerDashboardQuery): Promise<OwnerRevenueChart> => {
    const { data } = await api.get('/api/v1/owner/revenue-chart', { params });
    return data;
};

/**
 * Fetches upcoming check-ins for the next 7 days.
 * Corresponds to: GET /owner-dashboard/upcoming-checkins
 */
export const getOwnerUpcomingCheckins = async (villaId?: string): Promise<UpcomingCheckin[]> => {
    const { data } = await api.get('/api/v1/owner/upcoming-checkins', { params: { villaId } });
    return data;
};

/**
 * Fetches top-performing villas by revenue for the selected period.
 * Corresponds to: GET /owner-dashboard/top-villas
 */
export const getOwnerTopVillas = async (params: OwnerDashboardQuery): Promise<TopVilla[]> => {
    const { data } = await api.get('/api/v1/owner/top-villas', { params });
    return data;
};

/**
 * Fetches unanswered reviews from the last 30 days.
 * Corresponds to: GET /owner-dashboard/unanswered-reviews
 */
export const getOwnerUnansweredReviews = async (villaId?: string): Promise<UnansweredReview[]> => {
    const { data } = await api.get('/api/v1/owner/unanswered-reviews', { params: { villaId } });
    return data;
};

export const getMarketerPerformanceReport = async (params: OwnerDashboardQuery): Promise<MarketerPerformanceReport[]> => {
    const { data } = await api.get('/api/v1/owner/reports/marketer-performance', { params });
    return data;
};


// --- LEGAL REGISTRATION SERVICE ---
/**
 * Starts a new legal registration process for a villa.
 * Corresponds to: POST /legal-registrations
 */
export const startLegalProcess = async (villaId: string): Promise<LegalRegistrationProcess> => {
    const { data } = await api.post('/api/v1/legal-registrations', { villaId });
    return data;
};

/**
 * Fetches all legal registration processes for the current owner.
 * Corresponds to: GET /legal-registrations
 */
export const getMyLegalProcesses = async (): Promise<LegalRegistrationProcess[]> => {
    const { data } = await api.get('/api/v1/legal-registrations');
    return data;
};

/**
 * Fetches the details of a single legal registration process.
 * Corresponds to: GET /legal-registrations/:id
 */
export const getLegalProcessDetails = async (processId: string): Promise<LegalRegistrationProcess> => {
    const { data } = await api.get(`/api/v1/legal-registrations/${processId}`);
    return data;
};

/**
 * Uploads a document for a specific registration process.
 * Corresponds to: POST /legal-registrations/:id/documents
 */
export const uploadLegalDocument = async ({ processId, dto }: { processId: string, dto: UploadDocumentDto }): Promise<LegalRegistrationDocument> => {
    const { data } = await api.post(`/api/v1/legal-registrations/${processId}/documents`, dto);
    return data;
};

/**
 * Submits a pending registration for admin review.
 * Corresponds to: PATCH /legal-registrations/:id/submit
 */
export const submitLegalProcessForReview = async (processId: string): Promise<LegalRegistrationProcess> => {
    const { data } = await api.patch(`/api/v1/legal-registrations/${processId}/submit`);
    return data;
};

export const deleteLegalProcess = async (processId: string): Promise<void> => {
    await api.delete(`/api/v1/legal-registrations/${processId}`);
};

export const getLegalRegistrationUpdates = async (processId: string): Promise<LegalRegistrationUpdate[]> => {
    const { data } = await api.get(`/api/v1/legal-registrations/${processId}/updates`);
    return data;
};