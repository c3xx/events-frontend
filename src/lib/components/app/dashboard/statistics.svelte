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

<div class="@container w-full rounded-lg border bg-card p-3 sm:p-4">
	<!-- Header -->
	<div class="mb-3 flex items-center justify-between gap-2">
		<h2 class="text-base font-bold sm:text-lg">Statistics</h2>
		<button
			type="button"
			class="flex shrink-0 items-center gap-1 text-xs text-muted-foreground hover:underline"
		>
			7 days <ChevronDown size={13} />
		</button>
	</div>

	<!-- Stat cards -->
	<div class="mb-4 grid grid-cols-1 gap-2.5 @[280px]:grid-cols-2 @sm:gap-3">
		{#each stats as stat (stat.label)}
			<div class="rounded-lg px-3.5 py-3 @sm:px-5 @sm:py-4 {variantClasses[stat.variant]}">
				<p class="text-3xl font-bold @sm:text-4xl">{stat.value}</p>
				<p class="mt-1 text-xs font-semibold @sm:text-sm">{stat.label}</p>
			</div>
		{/each}
	</div>

	<!-- Mobile / narrow recently completed list -->
	<div class="divide-y @md:hidden">
		{#each recentEvents as ev (ev.id)}
			<div class="flex flex-col gap-1.5 py-2.5 text-sm">
				<div class="flex items-start justify-between gap-2">
					<span class="font-medium wrap-break-word">{ev.eventName}</span>
					<span class="shrink-0 text-xs text-muted-foreground">{ev.dateCompleted}</span>
				</div>
				<div>
					<span class="inline-block rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
						{ev.clubName}
					</span>
				</div>
			</div>
		{/each}
	</div>

	<!-- Desktop / wide recently completed table -->
	<div class="hidden overflow-x-auto @md:block">
		<table class="w-full text-sm">
			<thead>
				<tr class="border-b text-left text-muted-foreground">
					<th class="pr-3 pb-2 font-normal">Event Name</th>
					<th class="pr-3 pb-2 font-normal">Club Name</th>
					<th class="pb-2 font-normal">Date Completed</th>
				</tr>
			</thead>
			<tbody>
				{#each recentEvents as ev (ev.id)}
					<tr class="border-b last:border-0">
						<td class="py-2 pr-3 font-medium">{ev.eventName}</td>
						<td class="py-2 pr-3">
							<span class="inline-block rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
								{ev.clubName}
							</span>
						</td>
						<td class="py-2 whitespace-nowrap text-muted-foreground">{ev.dateCompleted}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="mt-3 text-center">
		<button type="button" class="text-xs text-muted-foreground hover:underline">view more</button>
	</div>
</div>
