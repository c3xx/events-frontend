import type {
	DashboardPendingApproval,
	DashboardApproverStatistics,
	DashboardCompletedEvent
} from './types';
import { mockPendingApprovals, mockStatistics, mockCompletedEvents } from './mock-data';

/**
 * Dashboard approver service layer (mock).
 *
 * Each function mirrors the async pattern used in $lib/api/ so that
 * swapping to the real backend later only requires changing the function
 * body. Example real implementation:
 *
 *   import { api } from '$lib/api';
 *   import type { ApiResponse } from '$lib/types';
 *
 *   export async function loadDashboardPendingApprovals() {
 *     const res = await api
 *       .get('dashboard/pending-approvals')
 *       .json<ApiResponse<DashboardPendingApproval[]>>();
 *     if (res.success) return res.data;
 *     else throw new Error(res.message);
 *   }
 */

const SIMULATED_DELAY_MS = 500;

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function loadDashboardPendingApprovals(): Promise<DashboardPendingApproval[]> {
	await delay(SIMULATED_DELAY_MS);
	return mockPendingApprovals;
}

export async function loadDashboardApproverStatistics(): Promise<DashboardApproverStatistics> {
	await delay(SIMULATED_DELAY_MS);
	return mockStatistics;
}

export async function loadDashboardCompletedEvents(): Promise<DashboardCompletedEvent[]> {
	await delay(SIMULATED_DELAY_MS);
	return mockCompletedEvents;
}
