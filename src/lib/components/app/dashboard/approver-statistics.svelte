<script lang="ts">
	import type { DashboardBodyResponseType, LoadedData } from '$lib/types';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';

	let { dashboardData }: { dashboardData: LoadedData<DashboardBodyResponseType> } = $props();
</script>

{#if dashboardData.state !== 'success' || (dashboardData.state === 'success' && dashboardData.data.statistics !== null)}
	<section class="/bg-muted /p-xs flex flex-col gap-xs rounded-xl" aria-label="Approver Statistics">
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
				{#each statistics as stat}
					<div
						class="rounded-lg border border-neutral-400/80 p-4"
						role="status"
						aria-label={stat.label}
					>
						<p
							class={`text-3xl font-bold ${stat.key === 'approvedEvents' ? 'text-green-600' : stat.key === 'pendingEventApprovals' ? 'text-amber-400' : 'text-foreground'}`}
						>
							{stat.value}
						</p>
						<p class="text-sm">{stat.label}</p>
					</div>
				{/each}
			</div>
		{:else}
			<p class="text-sm text-muted-foreground">Statistics data unavailable</p>
		{/if}
	</section>
{/if}
