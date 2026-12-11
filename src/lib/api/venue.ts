import { api } from '$lib/api';
import type {
	ApiResponse,
	Venue,
	VenueMember,
	CreateVenueData,
	Role,
	EntityMember,
	VenueFacility,
	VenueDetail,
	AuthorityHolder,
	AuthorityPermissionCode,
	VenueAllottedEvent
} from '$lib/types';

export async function getVenueById(id: number) {
	if (!id) {
		throw new Error('Venue ID required');
	}
	const res = await api.get(`venues/${id}`).json<ApiResponse<Venue>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

// todo: clean this up
export async function getVenueByIdInDetail(id: number) {
	if (!id) {
		throw new Error('Venue ID required');
	}
	const res = await api.get(`venues/${id}`).json<ApiResponse<VenueDetail>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadRolesVenueType(id: number) {
	if (!id) {
		throw new Error('Parent ID is required');
	}
	const res = await api.get(`venue-types/${id}/roles`).json<ApiResponse<Role[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadVenues() {
	const res = await api.get('venues').json<ApiResponse<Venue[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function createVenue(data: CreateVenueData) {
	const res = await api
		.post('venues', {
			json: data
		})
		.json<ApiResponse<{ id: number }>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadVenueMembers(id: number) {
	if (!id) {
		throw new Error('Venue ID is required');
	}
	const res = await api.get(`venues/${id}/members`).json<ApiResponse<EntityMember[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function addMemberToVenue(id: number, memberData: { userId: number; roleId: number }) {
	const res = await api
		.post(`venues/${id}/members`, {
			json: memberData
		})
		.json<ApiResponse<VenueMember>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function getVenueFacilities(id: number) {
	const res = await api.get(`venues/${id}/facilities`).json<ApiResponse<VenueFacility[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function setVenueFacilities(id: number, facilityIds: number[]) {
	const res = await api
		.put(`venues/${id}/facilities`, {
			json: { facilityId: facilityIds }
		})
		.json<
			ApiResponse<
				{
					facilityId: number;
				}[]
			>
		>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function getVenueMemberByEmail(id: number, email: string) {
	if (!id) {
		throw new Error('Venue ID required');
	}
	if (!email) {
		throw new Error('Email ID required');
	}
	const res = await api
		.get(`venues/${id}/members?email=${email}`)
		.json<ApiResponse<EntityMember[]>>();
	if (res.success) {
		return res.data[0];
	} else {
		throw new Error(res.message);
	}
}

export async function updateVenueMemberRoles(id: number, userId: number, roleIds: number[]) {
	if (!id) {
		throw new Error('Venue ID required');
	}
	if (!userId) {
		throw new Error('User ID required');
	}
	const res = await api
		.put(`venues/${id}/members/${userId}`, {
			json: {
				roleIds: roleIds
			}
		})
		.json<ApiResponse<{ id: number; roleId: number }[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function deleteVenueMember(id: number, userId: number) {
	if (!id) {
		throw new Error('Venue ID required');
	}
	if (!userId) {
		throw new Error('User ID required');
	}
	const res = await api
		.delete(`venues/${id}/members/${userId}`)
		.json<ApiResponse<{ id: number; roleId: number }[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function addVenueTypeRole(parentId: number, name: string) {
	if (!parentId || !name) {
		throw new Error('Parent ID and Name are required');
	}
	const res = await api.post(`venue-types/${parentId}/roles`, { json: { name } }).json<
		ApiResponse<{
			id: number;
		}>
	>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadChildrenVenueType(id: number) {
	if (!id) {
		throw new Error('Parent ID is required');
	}
	const res = await api.get(`venue-types/${id}/children`).json<
		ApiResponse<
			{
				id: number;
				name: string;
			}[]
		>
	>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadVenueAuthorityHolders(venueId: number) {
	if (venueId == null) {
		throw new Error('Venue ID is required');
	}
	const res = await api.get(`venues/${venueId}/authorities`).json<ApiResponse<AuthorityHolder[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadVenueAuthorityHolderPermissions(venueId: number, authorityId: number) {
	if (venueId == null || authorityId == null) {
		throw new Error('Organization ID is required');
	}
	const res = await api
		.get(`venues/${venueId}/authorities/${authorityId}/permissions`)
		.json<ApiResponse<{ code: AuthorityPermissionCode; description: string }[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function addVenueAuthorityHolder(venueId: number, holderOrganizationId: number) {
	if (venueId == null || holderOrganizationId == null) {
		throw new Error('All fields are required');
	}
	const res = await api
		.post(`venues/${venueId}/authorities`, {
			json: { organizationId: holderOrganizationId }
		})
		.json<ApiResponse<{ id: number }>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function setVenueAuthorityHolderPermissions(
	venueId: number,
	authorityId: number,
	permissionCodes: AuthorityPermissionCode[]
) {
	if (venueId == null || authorityId == null) {
		throw new Error('All fields are required');
	}
	const res = await api
		.put(`venues/${venueId}/authorities/${authorityId}/permissions`, {
			json: { permissionCodes: permissionCodes }
		})
		.json<ApiResponse<true>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function removeVenueAuthorityHolder(venueId: number, authorityId: number) {
	if (venueId == null || authorityId == null) {
		throw new Error('All fields are required');
	}
	const res = await api
		.delete(`venues/${venueId}/authorities/${authorityId}`)
		.json<ApiResponse<true>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}

export async function loadVenueAllottedEvents(
	venueId: number,
	filter: 'all' | 'upcoming' = 'all'
) {
	if (!venueId) {
		throw new Error('Venue ID is required');
	}
	const response = await api.get(`venues/${venueId}/events`, { searchParams: { filter } });
	const contentType = response.headers.get('content-type') ?? '';
	if (!contentType.includes('application/json')) {
		throw new Error(`Endpoint returned ${response.status} (non-JSON). Restart/update the backend server.`);
	}
	const res = await response.json<ApiResponse<VenueAllottedEvent[]>>();
	if (res.success) {
		return res.data;
	} else {
		throw new Error(res.message);
	}
}
