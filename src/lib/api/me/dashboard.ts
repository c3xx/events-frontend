import { api } from '$lib/api';
import type {
	ApiResponse,
	DashboardBodyResponseType,
	DashboardUpcomingEventsScopeType,
	DashboardUpcomingEventsType,
	NotificationDataType
} from '$lib/types';

export async function loadDashboardData() {
	const res = await api.get('me/dashboard').json<ApiResponse<DashboardBodyResponseType>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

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

export async function loadNotifications() {
	const res = await api.get('me/notifications').json<ApiResponse<NotificationDataType[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}
