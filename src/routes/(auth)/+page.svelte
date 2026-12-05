<script lang="ts">
	import EventCalendar from '$lib/components/app/dashboard/event-calendar.svelte';
	import NotificationsPannel from '$lib/components/app/dashboard/notifications-pannel.svelte';
	import ApproverStatistics from '$lib/components/app/dashboard/approver-statistics.svelte';
	import type { DashboardBodyResponseType, LoadedData } from '$lib/types';
	import { onMount } from 'svelte';
	import { loadDashboardData } from '$lib/api/me/dashboard';
	import UpcomingEvents from '$lib/components/app/dashboard/upcoming-events.svelte';
	import EventApprovalStatus from '$lib/components/app/dashboard/event-approval-status.svelte';

	let dashboardData = $state<LoadedData<DashboardBodyResponseType>>({
		state: 'pending',
		message: 'Loading dashboard'
	});

	onMount(async () => {
		try {
			dashboardData = {
				state: 'success',
				// data: {
				// 	statistics: {
				// 		approvedEvents: 2,
				// 		pendingEventApprovals: 3
				// 	},
				// 	pendingEvents: [
				// 		{
				// 			id: 1,
				// 			category: { id: 2, name: 'sdsd' },
				// 			organizers: [
				// 				{ id: 2, name: 'Coding Club' },
				// 				{ id: 3, name: 'ACM' }
				// 			],
				// 			parentEvent: { id: 2, title: 'Athena' },
				// 			steps: [
				// 				{
				// 					name: 'sas',
				// 					pendingAssignments: [],
				// 					status: 'completed'
				// 				},
				// 				{
				// 					name: 'sadsdds',
				// 					pendingAssignments: [],
				// 					status: 'completed'
				// 				},
				// 				{
				// 					name: 'sadsdds',
				// 					pendingAssignments: [
				// 						{
				// 							id: 2,
				// 							user: { id: 2, fullName: 'Jim' }
				// 						},
				// 						{
				// 							id: 3,
				// 							user: { id: 2, fullName: 'Jack' }
				// 						}
				// 					],
				// 					status: 'active'
				// 				},
				// 				{
				// 					name: 'sadsdds',
				// 					pendingAssignments: [
				// 						{
				// 							id: 2,
				// 							user: { id: 2, fullName: 'Jim' }
				// 						},
				// 						{
				// 							id: 3,
				// 							user: { id: 2, fullName: 'Jack' }
				// 						},
				// 						{
				// 							id: 4,
				// 							user: { id: 2, fullName: 'Jack' }
				// 						}
				// 					],
				// 					status: 'pending'
				// 				}
				// 			],
				// 			title: 'Event Name',
				// 			type: { id: 23, name: 'sdsdsd' }
				// 		},
				// 		{
				// 			id: 2,
				// 			category: { id: 2, name: 'sdsd' },
				// 			organizers: [
				// 				{ id: 2, name: 'Coding Club' },
				// 				{ id: 3, name: 'ACM' }
				// 			],
				// 			parentEvent: { id: 2, title: 'Athena' },
				// 			steps: [
				// 				{
				// 					name: 'sas',
				// 					pendingAssignments: [],
				// 					status: 'completed'
				// 				},
				// 				{
				// 					name: 'sadsdds',
				// 					pendingAssignments: [],
				// 					status: 'completed'
				// 				},
				// 				{
				// 					name: 'sadsdds',
				// 					pendingAssignments: [
				// 						{
				// 							id: 2,
				// 							user: { id: 2, fullName: 'Jim' }
				// 						},
				// 						{
				// 							id: 3,
				// 							user: { id: 2, fullName: 'Jack' }
				// 						}
				// 					],
				// 					status: 'active'
				// 				},
				// 				{
				// 					name: 'sadsdds',
				// 					pendingAssignments: [
				// 						{
				// 							id: 2,
				// 							user: { id: 2, fullName: 'Jim' }
				// 						},
				// 						{
				// 							id: 3,
				// 							user: { id: 2, fullName: 'Jack' }
				// 						},
				// 						{
				// 							id: 4,
				// 							user: { id: 2, fullName: 'Jack' }
				// 						}
				// 					],
				// 					status: 'pending'
				// 				}
				// 			],
				// 			title: 'Event Name',
				// 			type: { id: 23, name: 'sdsdsd' }
				// 		}
				// 	],
				// 	pendingReports: [],
				// 	upcomingEvents: [
				// 		{
				// 			id: 1,
				// 			category: { id: 1, name: 'hchdbc' },
				// 			endsAt: '2026-12-08 05:45:00+00',
				// 			organizers: [{ id: 1, name: 'Coding Club' }],
				// 			parentEvent: { id: 3, title: 'Athena' },
				// 			startsAt: '2026-12-06 04:30:00+00',
				// 			title: 'sdsdsdsd',
				// 			type: { id: 2, name: 'sdsds' },
				// 			venueAllotments: [{ id: 2, venue: { id: 2, name: 'sasa' } }]
				// 		},
				// 		{
				// 			id: 2,
				// 			category: { id: 1, name: 'hchdbc' },
				// 			endsAt: '2026-12-06 05:30:00+00',
				// 			organizers: [
				// 				{ id: 1, name: 'Coding Club' },
				// 				{ id: 1, name: 'CSI' }
				// 			],
				// 			parentEvent: null,
				// 			startsAt: '2026-12-06 04:30:00+00',
				// 			title: 'sdsdsdsd',
				// 			type: { id: 2, name: 'sdsds' },
				// 			venueAllotments: [{ id: 2, venue: { id: 2, name: 'sasa' } }]
				// 		}
				// 	]
				// }
				data: await loadDashboardData()
			};
		} catch (err: any) {
			dashboardData = {
				state: 'failed',
				message: 'Failed to load the dashboard data'
			};
			console.log(dashboardData.message);
		}
	});
</script>

<div>
	<div class="flex h-full w-full gap-r-pad p-r-pad max-sm:flex-col">
		<div class="flex flex-1 justify-center">
			<div class="flex max-w-prose flex-1 flex-col gap-r-pad">
				<!-- Place the necessary widgets here -->
				<EventApprovalStatus {dashboardData} />
				<ApproverStatistics {dashboardData} />
				<UpcomingEvents {dashboardData} />
			</div>
		</div>
		<div class="flex w-full flex-col gap-r-pad sm:max-w-70">
			<EventCalendar />
			<NotificationsPannel />
		</div>
	</div>
</div>
