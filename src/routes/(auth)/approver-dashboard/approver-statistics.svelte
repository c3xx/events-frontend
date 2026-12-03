<script lang="ts">
	import type { LoadedData } from '$lib/types';
	import type { DashboardApproverStatistics } from './types';
	import { loadDashboardApproverStatistics } from './service';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import { onMount } from 'svelte';

	let statistics = $state<LoadedData<DashboardApproverStatistics>>({
		state: 'pending',
		message: 'Loading statistics...'
	});

	onMount(async () => {
		try {
			statistics = {
				state: 'success',
				data: await loadDashboardApproverStatistics()
			};
		} catch (err: unknown) {
			statistics = {
				state: 'failed',
				message: err instanceof Error ? err.message : 'Failed to load statistics'
			};
		}
	});
</script>

<section aria-label="Approver Statistics">
	<h2 class="mb-sm text-xl font-bold">Statistics</h2>

	{#if statistics.state === 'pending'}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			{#each Array.from({ length: 3 }) as _, i (i)}
				<div class="rounded-lg border p-4">
					<Skeleton class="mb-2 h-8 w-16" />
					<Skeleton class="h-4 w-24" />
				</div>
			{/each}
		</div>
	{:else if statistics.state === 'failed'}
		<p class="text-sm text-muted-foreground">{statistics.message}</p>
	{:else}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div
				class="rounded-lg bg-green-100 p-4"
				role="status"
				aria-label="Approved Events: {statistics.data.approvedEvents}"
			>
				<p class="text-3xl font-bold text-green-700">
					{statistics.data.approvedEvents}
				</p>
				<p class="text-sm text-green-800">Approved Events</p>
			</div>

			<div
				class="rounded-lg bg-yellow-100 p-4"
				role="status"
				aria-label="Pending Event Approvals: {statistics.data.pendingEventApprovals}"
			>
				<p class="text-3xl font-bold text-yellow-700">
					{statistics.data.pendingEventApprovals}
				</p>
				<p class="text-sm text-yellow-800">Pending Event Approvals</p>
			</div>

			<div
				class="rounded-lg bg-red-100 p-4"
				role="status"
				aria-label="Pending Reports: {statistics.data.pendingReports}"
			>
				<p class="text-3xl font-bold text-red-700">
					{statistics.data.pendingReports}
				</p>
				<p class="text-sm text-red-800">Pending Reports</p>
			</div>
		</div>
	{/if}
</section>
