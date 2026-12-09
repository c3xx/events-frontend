import { api } from '$lib/api';
import type {
	ApiResponse,
	DashboardUpcomingEventsScopeType,
	DashboardUpcomingEventsType
} from '$lib/types';

export async function loadDashboardUpcomingEvents(scope: DashboardUpcomingEventsScopeType[]) {
	if (!scope) {
		throw new Error('Scope of upcoming events required');
	}
	const res = await api
		.get(`me/dashboard/upcoming-events?scope=${scope}`)
		.json<ApiResponse<DashboardUpcomingEventsType[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}
