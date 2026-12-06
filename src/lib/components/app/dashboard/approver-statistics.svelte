<script lang="ts">
	import type { DashboardBodyResponseType, LoadedData } from '$lib/types';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';

	let { dashboardData }: { dashboardData: LoadedData<DashboardBodyResponseType> } = $props();
</script>

{#if dashboardData.state !== 'success' || (dashboardData.state === 'success' && dashboardData.data.statistics !== null)}
	<section class="flex flex-col gap-xs rounded-xl bg-muted p-xs" aria-label="Approver Statistics">
		{#if dashboardData.state === 'pending'}
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{#each Array.from({ length: 2 }) as _, i (i)}
					<div class="rounded-lg border bg-background p-4">
						<Skeleton class="mb-2 h-8 w-16" />
						<Skeleton class="h-4 w-24" />
					</div>
				{/each}
			</div>
		{:else if dashboardData.state === 'failed'}
			<p class="text-sm text-muted-foreground">{dashboardData.message}</p>
		{:else if dashboardData.data.statistics !== null}
			<h2 class="text-xl font-bold">Statistics</h2>
			{@const statistics = dashboardData.data.statistics}
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<div
					class="rounded-lg bg-green-100 p-4"
					role="status"
					aria-label="Approved Events: {statistics.approvedEvents}"
				>
					<p class="text-3xl font-bold text-green-700">
						{statistics.approvedEvents}
					</p>
					<p class="text-sm text-green-800">Approved Events</p>
				</div>

				<div
					class="rounded-lg bg-yellow-100 p-4"
					role="status"
					aria-label="Pending Event Approvals: {statistics.pendingEventApprovals}"
				>
					<p class="text-3xl font-bold text-yellow-700">
						{statistics.pendingEventApprovals}
					</p>
					<p class="text-sm text-yellow-800">Pending Event Approvals</p>
				</div>

				<!-- <div
				class="rounded-lg bg-red-100 p-4"
				role="status"
				aria-label="Pending Reports: {statistics.pendingReports}"
			>
				<p class="text-3xl font-bold text-red-700">
					{statistics.pendingReports}
				</p>
				<p class="text-sm text-red-800">Pending Reports</p>
			</div> -->
			</div>
		{:else}
			<p class="text-sm text-muted-foreground">Statistics data unavailable</p>
		{/if}
	</section>
{/if}
