import { api } from '$lib/api';
import type { ApiResponse, PermissionType } from '$lib/types';

export async function loadPermissions(filters: { type?: 'authority' | 'user' }) {
	const query = new URLSearchParams();
	if (filters.type != null) query.set('type', filters.type);

	const res = await api
		.get('permissions', { searchParams: query })
		.json<ApiResponse<PermissionType[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadRolePerms(id: number) {
	const res = await api.get(`roles/${id}/permissions`).json<ApiResponse<PermissionType[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function updateRolePermissions(roleId: number, permissionIds: number[]) {
	if (!roleId && !permissionIds) {
		throw new Error('Role ID and Permission list are required');
	}
	const res = await api.put(`roles/${roleId}/permissions`, { json: { permissionIds } }).json<
		ApiResponse<
			{
				id: number;
			}[]
		>
	>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}
