import type {
	DashboardPendingApproval,
	DashboardApproverStatistics,
	DashboardCompletedEvent
} from './types';

/**
 * Dummy data matching the design screenshots.
 * Values taken directly from the Figma/screenshot reference.
 *
 * Replace with real API responses when the backend is ready —
 * only the service.ts function bodies need to change.
 */

export const mockPendingApprovals: DashboardPendingApproval[] = [
	{
		id: 1,
		title: 'Treasure Hunt',
		createdAt: '2026-11-10T10:00:00',
		startsAt: '2026-11-15T16:30:00',
		endsAt: '2026-11-15T18:30:00',
		type: { id: 1, name: 'Competition' },
		category: { id: 1, name: 'Technical' },
		parentEvent: null,
		organizers: [{ id: 1, role: 'host', organization: { id: 1, name: 'Coding Club' } }],
		location: 'Full college'
	},
	{
		id: 2,
		title: 'Treasure Hunt',
		createdAt: '2026-11-10T10:00:00',
		startsAt: '2026-11-15T16:30:00',
		endsAt: '2026-11-15T18:30:00',
		type: { id: 1, name: 'Competition' },
		category: { id: 1, name: 'Technical' },
		parentEvent: null,
		organizers: [{ id: 1, role: 'host', organization: { id: 1, name: 'Coding Club' } }],
		location: 'Full college'
	},
	{
		id: 3,
		title: 'Treasure Hunt',
		createdAt: '2026-11-10T10:00:00',
		startsAt: '2026-11-15T16:30:00',
		endsAt: '2026-11-15T18:30:00',
		type: { id: 1, name: 'Competition' },
		category: { id: 1, name: 'Technical' },
		parentEvent: null,
		organizers: [{ id: 1, role: 'host', organization: { id: 1, name: 'Coding Club' } }],
		location: 'Full college'
	}
];

export const mockStatistics: DashboardApproverStatistics = {
	approvedEvents: 14,
	pendingEventApprovals: 3,
	pendingReports: 2
};

export const mockCompletedEvents: DashboardCompletedEvent[] = [
	{
		id: 1,
		eventName: 'Dread in Two',
		clubName: 'Coding Club',
		dateCompleted: '2026-10-30T00:00:00',
		reportStatus: 'pending'
	},
	{
		id: 2,
		eventName: 'Code it if you can',
		clubName: 'CSI TKMCE',
		dateCompleted: '2026-10-31T00:00:00',
		reportStatus: 'submitted'
	}
];
