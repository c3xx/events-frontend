<script lang="ts">
	import { loadNotifications } from '$lib/api/me/dashboard';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import type { LoadedData, NotificationDataType } from '$lib/types';
	import NotificationCard from './notification-card.svelte';

	let notificationsData: LoadedData<NotificationDataType[]> = $state({
		state: 'pending',
		message: 'Loading notifications...'
	});

	$effect(() => {
		(async () => {
			try {
				notificationsData = {
					state: 'success',
					data: await loadNotifications()
					// data: [
					// 	{
					// 		id: 42,
					// 		type: 'invitation.received',
					// 		data: {
					// 			invitationId: 8,
					// 			eventId: 24,
					// 			eventName: 'Tech Fest',
					// 			senderOrganizationId: 4,
					// 			senderOrganizationName: 'Computer Society',
					// 			recipientOrganizationId: 10,
					// 			intendedRole: 'co_host'
					// 		},
					// 		createdAt: '2026-12-22 09:30:00+00',
					// 		readAt: null
					// 	},
					// 	{
					// 		id: 41,
					// 		type: 'invitation.responded',
					// 		data: {
					// 			invitationId: 7,
					// 			eventId: 25,
					// 			eventName: 'Open Day',
					// 			senderOrganizationId: 10,
					// 			recipientOrganizationId: 12,
					// 			recipientOrganizationName: 'Robotics Club',
					// 			response: 'rejected'
					// 		},
					// 		createdAt: '2026-12-21 09:30:00+00',
					// 		readAt: '2026-12-21 10:00:00+00'
					// 	},
					// 	{
					// 		id: 41,
					// 		type: 'workflow.approval_assigned',
					// 		data: {
					// 			eventId: 1,
					// 			eventName: 'Open Day',
					// 			stepId: 3,
					// 			stepName: 'Coordinator',
					// 			workflowInstanceId: 3
					// 		},
					// 		createdAt: '2026-12-21 09:30:00+00',
					// 		readAt: '2026-12-21 10:00:00+00'
					// 	},
					// 	{
					// 		id: 41,
					// 		type: 'workflow.approved',
					// 		data: {
					// 			eventId: 2,
					// 			eventName: 'Tech fest',
					// 			workflowInstanceId: 2
					// 		},
					// 		createdAt: '2026-12-21 09:30:00+00',
					// 		readAt: '2026-12-21 10:00:00+00'
					// 	},
					// 	{
					// 		id: 41,
					// 		type: 'workflow.rejected',
					// 		data: {
					// 			eventId: 2,
					// 			eventName: 'Tech fest',
					// 			remarks: 'Not good',
					// 			stepId: 2,
					// 			stepName: 'Pricipal approval',
					// 			workflowInstanceId: 3
					// 		},
					// 		createdAt: '2026-12-21 09:30:00+00',
					// 		readAt: '2026-12-21 10:00:00+00'
					// 	},
					// 	{
					// 		id: 41,
					// 		type: 'workflow.step_completed',
					// 		data: {
					// 			eventId: 2,
					// 			eventName: 'Tech Fest',
					// 			stepId: 2,
					// 			stepName: 'Principal',
					// 			workflowInstanceId: 2
					// 		},
					// 		createdAt: '2026-12-21 09:30:00+00',
					// 		readAt: '2026-12-21 10:00:00+00'
					// 	}
					// ]
				};
			} catch (err: any) {
				notificationsData = {
					state: 'failed',
					message: err.message ?? 'Failed to load notifications'
				};
			}
		})();
	});
</script>

<div class="rounded-lg border p-sm">
	<div class="text-md mb-xs font-bold">Notifications</div>
	<div class="space-y-2">
		{#if notificationsData.state === 'pending'}
			<Skeleton />
		{:else if notificationsData.state === 'failed'}
			<div>{notificationsData.message}</div>
		{:else}
			{#each notificationsData.data as notification}
				<NotificationCard data={notification} />
			{/each}
		{/if}
	</div>
</div>
