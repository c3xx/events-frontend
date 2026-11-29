<script lang="ts">
	import { MapPin } from '@lucide/svelte';
	import type { UpcomingEvent } from '$lib/data/dashboardDummyData';
	import { upcomingEvents } from '$lib/data/dashboardDummyData';

	const events: UpcomingEvent[] = upcomingEvents;

	function seedColour(seed: string): string {
		let hash = 0;
		for (let i = 0; i < seed.length; i++) {
			hash = seed.charCodeAt(i) + ((hash << 5) - hash);
		}
		const h = Math.abs(hash) % 360;
		return `hsl(${h}, 60%, 40%)`;
	}
</script>

<div class="rounded-lg border bg-card p-4">
	<!-- Header -->
	<div class="mb-3 flex items-center justify-between">
		<div class="flex items-center gap-2">
			<h2 class="text-lg font-bold">Upcoming Events</h2>
			<span
				class="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white"
			>
				{events.length}
			</span>
		</div>
		<a href="/event-calendar" class="text-xs text-muted-foreground hover:underline">View all</a>
	</div>

	<!-- Event list -->
	<div class="divide-y">
		{#each events as event (event.id)}
			<div class="flex items-center gap-3 py-3">
				<!-- Logo / avatar -->
				<div
					class="flex h-12 w-12 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white"
					style="background-color: {seedColour(event.logoSeed)}"
				>
					{event.logoSeed}
				</div>

				<!-- Name + club + location -->
				<div class="min-w-0 flex-1">
					<p class="truncate font-semibold leading-tight">{event.title}</p>
					<p class="truncate text-xs text-muted-foreground">
						{event.organizationName} · {event.clubName}
					</p>
					<p class="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
						<MapPin size={11} />
						{event.location}
					</p>
				</div>

				<!-- Dates / times -->
				<div class="shrink-0 text-right text-xs">
					<div class="grid grid-cols-2 gap-x-3">
						<span class="text-muted-foreground">{event.startDate}</span>
						<span class="text-muted-foreground">{event.endDate}</span>
						<span class="font-medium">{event.startTime}</span>
						<span class="font-medium">{event.endTime}</span>
					</div>
				</div>
			</div>
		{/each}
	</div>
</div>
