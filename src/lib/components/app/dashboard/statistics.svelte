<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import type { Statistic, CompletedEvent } from '$lib/data/dashboardDummyData';
	import { statistics, completedEvents } from '$lib/data/dashboardDummyData';

	const stats: Statistic[] = statistics;
	const recentEvents: CompletedEvent[] = completedEvents;

	const variantClasses: Record<Statistic['variant'], string> = {
		green: 'bg-green-100 text-green-800',
		yellow: 'bg-yellow-50 text-yellow-800'
	};
</script>

<div class="rounded-lg border bg-card p-4">
	<!-- Header -->
	<div class="mb-3 flex items-center justify-between">
		<h2 class="text-lg font-bold">Statistics</h2>
		<button class="flex items-center gap-1 text-xs text-muted-foreground hover:underline">
			7 days <ChevronDown size={13} />
		</button>
	</div>

	<!-- Stat cards -->
	<div class="mb-4 grid grid-cols-2 gap-3">
		{#each stats as stat (stat.label)}
			<div class="rounded-lg px-5 py-4 {variantClasses[stat.variant]}">
				<p class="text-4xl font-bold">{stat.value}</p>
				<p class="mt-1 text-sm font-semibold">{stat.label}</p>
			</div>
		{/each}
	</div>

	<!-- Recently completed table -->
	<table class="w-full text-sm">
		<thead>
			<tr class="border-b text-left text-muted-foreground">
				<th class="pb-2 font-normal">Event Name</th>
				<th class="pb-2 font-normal">Club Name</th>
				<th class="pb-2 font-normal">Date Completed</th>
			</tr>
		</thead>
		<tbody>
			{#each recentEvents as ev (ev.id)}
				<tr class="border-b last:border-0">
					<td class="py-2 font-medium">{ev.eventName}</td>
					<td class="py-2 text-muted-foreground">{ev.clubName}</td>
					<td class="py-2 text-muted-foreground">{ev.dateCompleted}</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<div class="mt-3 text-center">
		<button class="text-xs text-muted-foreground hover:underline">view more</button>
	</div>
</div>
