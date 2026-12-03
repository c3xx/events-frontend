import type { PendingApprovalEvent } from '$lib/types';

/**
 * Extends the existing PendingApprovalEvent with the venue/location field
 * needed by the dashboard approval cards.
 *
 * When the backend dashboard API is ready, this type should match its
 * response shape. Only the `location` field is new; everything else is
 * inherited from PendingApprovalEvent.
 */
export type DashboardPendingApproval = PendingApprovalEvent & {
	/** Venue or location display name (e.g. "Full college") */
	location: string;
};

export type DashboardApproverStatistics = {
	approvedEvents: number;
	pendingEventApprovals: number;
	pendingReports: number;
};

export type ReportStatus = 'pending' | 'submitted';

export type DashboardCompletedEvent = {
	id: number;
	eventName: string;
	clubName: string;
	/** ISO date string */
	dateCompleted: string;
	reportStatus: ReportStatus;
};
