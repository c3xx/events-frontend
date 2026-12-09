import { goto } from '$app/navigation';
import { ROUTE_PERMISSIONS, UNPROTECTED_ROUTES } from './constants';
import { authInfo } from './global/auth.svelte';
import type { UserPermissionCode } from './types';

export function formatDate(dateStr: string) {
	return new Date(dateStr).toLocaleString('en-IN', {
		dateStyle: 'medium',
		timeStyle: 'short'
	});
}

export function formatDateDayAndMonth(dateStr: string) {
	return new Date(dateStr).toLocaleString('en-IN', {
		day: '2-digit',
		month: 'short'
	});
}

export function formatDateDayAndMonthAndYear(dateStr: string) {
	return new Date(dateStr).toLocaleString('en-IN', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	});
}

export function formatDateOnlyTime(dateStr: string) {
	return new Date(dateStr).toLocaleString('en-IN', {
		timeStyle: 'short'
	});
}

export function getDaysInMonth(year: number, month: number) {
	return new Date(year, month, 0).getDate();
}

export function getDaysInPrevMonth(year: number, month: number) {
	if (month == 1) {
		year--;
		month = 12;
	} else {
		month--;
	}
	return new Date(year, month, 0).getDate();
}

export function getDuration(start: string, end: string): string {
	const diff = new Date(end).getTime() - new Date(start).getTime();

	const totalMinutes = Math.floor(diff / (1000 * 60));

	const days = Math.floor(totalMinutes / (24 * 60));
	const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
	const minutes = totalMinutes % 60;

	if (days) {
		if (hours && hours >= 12) {
			return `${days + 1}d`;
		} else {
			return `${days}d`;
		}
	}
	if (hours) {
		if (minutes && minutes >= 30) {
			return `${hours + 1}h`;
		} else {
			return `${hours}h`;
		}
	}
	return `${minutes}m`;
}

export function canAccessRoute(route: string): boolean {
	if (UNPROTECTED_ROUTES.includes(route)) return true;
	const user = authInfo.get();

	if (!user) return false;
	if (user.type === 'admin') return true;

	const requiredPermissions = ROUTE_PERMISSIONS[route as keyof typeof ROUTE_PERMISSIONS];

	if (!requiredPermissions) return true;

	return user.memberships.some((membership) =>
		membership.roles.some((role) =>
			role.permissions.some((permission) => requiredPermissions.includes(permission))
		)
	);
}

export function permissionGrantedSomewhere(permission: UserPermissionCode): boolean {
	const user = authInfo.get();
	if (!user) return false;
	if (user.type === 'admin') return true;
	return user.memberships.some((m) =>
		m.roles.some((r) => r.permissions.some((p) => p === permission))
	);
}

export function permissionGrantedUnderEntity(
	entityId: number,
	permission: UserPermissionCode
): boolean {
	const user = authInfo.get();
	if (!user) return false;
	const memberShips = user.memberships.find((m) => m.id === entityId);
	if (!memberShips) return false;
	return memberShips.roles.some((r) => r.permissions.some((p) => p === permission));
}

export function stringToColor(str: string) {
	let hash = 0;
	for (const c of str) {
		hash = c.charCodeAt(0) + ((hash << 5) - hash);
	}
	const hue = Math.abs(hash) % 360;
	return {
		bg: `hsl(${hue}, 65%, 55%)`,
		fg: `hsl(${hue}, 20%, 95%)`
	};
}
