<script lang="ts">
	import { MapPin } from '@lucide/svelte';
	import type { UpcomingEvent } from '$lib/data/dashboardDummyData';
	import { upcomingEvents } from '$lib/data/dashboardDummyData';
	import ShapeAvatarSvg from '../shape-avatar-svg.svelte';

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

<div class="@container w-full rounded-lg border bg-card p-3 sm:p-4">
	<!-- Header -->
	<div class="mb-3 flex items-center justify-between gap-2">
		<div class="flex items-center gap-2">
			<h2 class="text-base font-bold sm:text-lg">Upcoming Events</h2>
			<span
				class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white"
			>
				{events.length}
			</span>
		</div>
		<a href="/event-calendar" class="shrink-0 text-xs text-muted-foreground hover:underline">
			View all
		</a>
	</div>

	<!-- Event list -->
	<div class="divide-y">
		{#each events as event (event.id)}
			<div class="flex items-start gap-3 py-3 @md:items-center">
				<!-- Logo / avatar -->
				<!-- <div
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white sm:h-12 sm:w-12 sm:text-sm"
					style="background-color: {seedColour(event.logoSeed)}"
				>
					{event.logoSeed}
				</div> -->
				<ShapeAvatarSvg seed={event.logoSeed} />

				<!-- Event details + Dates/times -->
				<div
					class="flex min-w-0 flex-1 flex-col gap-2 @md:flex-row @md:items-center @md:justify-between @md:gap-4"
				>
					<!-- Name + club + location -->
					<div class="min-w-0 flex-1">
						<p class="leading-tight font-semibold wrap-break-word">
							{event.title}
						</p>
						<p class="mt-0.5 text-xs wrap-break-word text-muted-foreground">
							{event.organizationName} · {event.clubName}
						</p>
						<p class="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
							<MapPin size={12} class="mt-0.5 shrink-0" />
							<span class="wrap-break-word">{event.location}</span>
						</p>
					</div>

					<!-- Dates / times (stacked below on mobile/narrow view, right-aligned on wide view) -->
					<div class="flex items-center gap-x-2.5 gap-y-1 text-xs text-foreground @max-sm:w-full">
						<div class="flex flex-col">
							<div class="">{event.startDate}</div>
							<div class="font-medium">{event.startTime}</div>
						</div>
						<div class="mx-auto text-muted-foreground sm:hidden">...</div>
						<div class="mx-auto px-xs text-muted-foreground max-sm:hidden">-</div>
						<div class="flex flex-col items-end">
							<div class="">{event.endDate}</div>
							<div class="font-medium">{event.endTime}</div>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>
</div>
