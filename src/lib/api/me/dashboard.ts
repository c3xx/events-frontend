import { api } from '$lib/api';
import type { ApiResponse, DashboardBodyResponseType } from '$lib/types';

export async function loadDashboardData() {
	const res = await api.get('me/dashboard').json<ApiResponse<DashboardBodyResponseType>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}
