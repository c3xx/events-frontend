<script lang="ts">
	import type { LoadedData } from '$lib/types';
	import type { DashboardCompletedEvent } from './types';
	import { loadDashboardCompletedEvents } from './service';
	import { formatDateDayAndMonthAndYear } from '$lib/helpers';
	import Badge from '$lib/components/ui/badge/badge.svelte';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import { onMount } from 'svelte';

	let events = $state<LoadedData<DashboardCompletedEvent[]>>({
		state: 'pending',
		message: 'Loading recently completed events...'
	});

	onMount(async () => {
		try {
			events = {
				state: 'success',
				data: await loadDashboardCompletedEvents()
			};
		} catch (err: unknown) {
			events = {
				state: 'failed',
				message: err instanceof Error ? err.message : 'Failed to load completed events'
			};
		}
	});
</script>

<section aria-label="Recently Completed Events">
	<h2 class="mb-sm text-xl font-bold">Recently Completed Events</h2>

	{#if events.state === 'pending'}
		<div class="flex flex-col gap-3">
			{#each Array.from({ length: 3 }) as _, i (i)}
				<Skeleton class="h-10 w-full" />
			{/each}
		</div>
	{:else if events.state === 'failed'}
		<p class="text-sm text-muted-foreground">{events.message}</p>
	{:else if events.data.length === 0}
		<div class="flex items-center justify-center rounded-lg border border-dashed p-8">
			<p class="text-sm text-muted-foreground">No recently completed events</p>
		</div>
	{:else}
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead>
					<tr class="border-b text-left text-xs text-muted-foreground">
						<th class="pb-2 pr-4 font-medium">Event Name</th>
						<th class="pb-2 pr-4 font-medium">Club Name</th>
						<th class="pb-2 pr-4 font-medium">Date Completed</th>
						<th class="pb-2 font-medium">Event Report Status</th>
					</tr>
				</thead>
				<tbody>
					{#each events.data as event (event.id)}
						<tr class="border-b last:border-b-0">
							<td class="py-3 pr-4">{event.eventName}</td>
							<td class="py-3 pr-4">
								<Badge variant="secondary" class="text-xs font-normal">
									{event.clubName}
								</Badge>
							</td>
							<td class="py-3 pr-4 text-muted-foreground">
								{formatDateDayAndMonthAndYear(event.dateCompleted)}
							</td>
							<td class="py-3">
								{#if event.reportStatus === 'pending'}
									<Badge
										class="border-transparent bg-red-100 text-red-700 hover:bg-red-100"
									>
										Pending
									</Badge>
								{:else}
									<Badge
										class="border-transparent bg-green-100 text-green-700 hover:bg-green-100"
									>
										Submitted
									</Badge>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>
