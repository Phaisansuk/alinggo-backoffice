import type { components } from "./api.d.ts";

// This file is the single source of truth for API types in the frontend.
// We derive our clean types from the auto-generated file and export them for easy use.

// --- User & Auth ---
export type SanitizedUser = components["schemas"]["SanitizedUserDto"];
// export type OwnerStats = components["schemas"]["OwnerStatsResponseDto"];
export type OwnerVerificationDocument = components["schemas"]["OwnerVerificationResponseDto"];
export type SubmitOwnerVerificationDto = components["schemas"]["SubmitOwnerVerificationDto"];

// --- Villa ---
export type Villa = components["schemas"]["VillaResponseDto"];
export type CreateVillaDto = components["schemas"]["CreateVillaDto"];
export type UpdateVillaDto = components["schemas"]["UpdateVillaDto"];
export type CreateVillaAssetDto = components["schemas"]["CreateVillaAssetDto"];
export type VillaAsset = components["schemas"]["VillaAssetResponseDto"];

// --- Booking & Keys ---
export type Booking = components["schemas"]["BookingResponseDto"];
export type CreateBookingDto = components["schemas"]["CreateBookingDto"];
export type OwnerUpdateBookingStatusDto = components["schemas"]["OwnerUpdateStatusDto"];
export type KeyLog = components["schemas"]["KeyLogResponseDto"];
export type CreateKeyLogDto = components["schemas"]["CreateKeyLogDto"];

// --- Reviews ---
export type Review = components["schemas"]["ReviewResponseDto"];
export type CreateReplyDto = components["schemas"]["CreateReplyDto"];
export type RatingsDto = components["schemas"]["RatingsDto"];
export type CreateReviewDto = components["schemas"]["CreateReviewDto"];

// --- Pricing ---
export type PriceRule = components["schemas"]["PriceRuleResponseDto"];
export type CreatePriceRuleDto = components["schemas"]["CreatePriceRuleDto"];
export type SetVillaPricingDto = components["schemas"]["SetVillaPricingDto"];
export type Quote = components["schemas"]["QuoteResponseDto"];

// --- Finance ---
export type OwnerFinanceReport = components["schemas"]["OwnerReportResponseDto"];
// export type OwnerAnalyticsReport = components["schemas"]["OwnerAnalyticsResponseDto"];

// --- Analytics & Reports ---
export type UnansweredReview = components["schemas"]["UnansweredReviewDto"];
export type TopVilla = components["schemas"]["TopVillaDto"];
export type UpcomingCheckin = components["schemas"]["UpcomingCheckinDto"];
export type OwnerKpi = components["schemas"]["OwnerKpiResponseDto"];
export type OwnerRevenueChart = components["schemas"]["RevenueChartResponseDto"];
// export type OwnerDashboardQuery = components["query"]
export type OwnerDashboardQuery = {
	startDate?: string;
	endDate?: string;
	villaId?: string;
};

export type MarketerPerformanceReport = components["schemas"]["MarketerPerformanceDto"];

export type LegalRegistrationProcess = components["schemas"]["LegalRegistrationProcessResponseDto"];
export type UploadDocumentDto = components["schemas"]["UploadDocumentDto"];
export type LegalRegistrationDocument = components["schemas"]["LegalRegistrationDocumentResponseDto"];
export type LegalRegistrationUpdate = components["schemas"]["LegalRegistrationUpdateResponseDto"];


export type MarketplaceVilla = components["schemas"]["MarketplaceVillaDto"];
export type MarketerAnalytics = components["schemas"]["MarketerAnalyticsResponseDto"];


export type PayoutSettings = components["schemas"]["PayoutSettingsResponseDto"];
export type Payout = components["schemas"]["Payout"];