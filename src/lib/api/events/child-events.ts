import { api } from '$lib/api';
import type { ApiResponse, ChildEventData } from '$lib/types';

export async function getChildEvents(id: number) {
	if (!id) {
		throw new Error('Event ID required');
	}
	const res = await api.get(`events/${id}/child-events`).json<ApiResponse<ChildEventData[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}
