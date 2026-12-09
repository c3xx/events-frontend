<script lang="ts">
	import {
		DASHBOARD_UPCOMING_EVENTS_SCOPES,
		type DashboardUpcomingEventsScopeType,
		type DashboardUpcomingEventsType,
		type LoadedData
	} from '$lib/types';
	import { formatDateDayAndMonth, formatDateOnlyTime, getDuration } from '$lib/helpers';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import { Check, MapPin, UsersRound } from '@lucide/svelte';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import ShapeAvatarSvg from '../shape-avatar-svg.svelte';
	import { loadDashboardUpcomingEvents } from '$lib/api/me/upcoming-events';
	import * as Popover from '$lib/components/ui/popover/index';
	import { buttonVariants } from '$lib/components/ui/button';
	import Button from '$lib/components/ui/button/button.svelte';

	// let { dashboardData }: { dashboardData: LoadedData<DashboardUpcomingEventsType> } = $props();
	let upcomingEvents: LoadedData<DashboardUpcomingEventsType[]> = $state({
		state: 'pending',
		message: 'Loading events...'
	});
	let eventsScope: DashboardUpcomingEventsScopeType[] = $state(['own']);
	let eventScopePopupOpen = $state(false);

	$effect(() => {
		(async () => {
			upcomingEvents = {
				state: 'pending',
				message: 'Loading events...'
			};
			try {
				upcomingEvents = {
					state: 'success',
					data: await loadDashboardUpcomingEvents(eventsScope)
				};
			} catch (err: any) {
				upcomingEvents = {
					state: 'failed',
					message: err.message ?? 'Failed to load events'
				};
			}
		})();
	});
</script>

<section class="flex flex-col gap-xs rounded-xl bg-muted p-xs" aria-label="Upcoming Events">
	<div class="flex items-center justify-between">
		<h2 class="text-xl font-bold">Upcoming Events</h2>
		<Popover.Root bind:open={eventScopePopupOpen}>
			<Popover.Trigger
				class={buttonVariants({
					variant: 'outline',
					size: 'sm',
					class: 'w-fit items-center px-2'
				})}
			>
				Filter
				{#if eventsScope.length > 0}
					<div
						class="flex aspect-square h-3 items-center justify-center rounded-full bg-primary p-1 text-[8px] text-background"
					>
						{eventsScope.length}
					</div>
				{/if}
			</Popover.Trigger>
			<Popover.Content class="w-60 overflow-hidden rounded-lg p-0" align="start">
				{#each DASHBOARD_UPCOMING_EVENTS_SCOPES as scope}
					<Button
						variant="outline"
						size="sm"
						class={`w-full justify-start rounded-none border-none shadow-none`}
						onclick={() => {
							if (eventsScope.includes(scope)) {
								eventsScope = eventsScope.filter((s) => s !== scope);
							} else {
								eventsScope = [...eventsScope, scope];
							}
						}}
					>
						<Check class={eventsScope.includes(scope) ? '' : 'invisible'} />
						{scope[0].toUpperCase() + scope.slice(1)}
					</Button>
				{/each}
			</Popover.Content>
		</Popover.Root>
	</div>
	{#if upcomingEvents.state === 'pending'}
		<div class="flex flex-col gap-3">
			{#each Array.from({ length: 3 }) as _, i (i)}
				<Skeleton class="h-10 w-full bg-background" />
			{/each}
		</div>
	{:else if upcomingEvents.state === 'failed'}
		<p class="text-sm text-muted-foreground">{upcomingEvents.message}</p>
		<!-- {:else if dashboardData.data.upcomingEvents === null}
		<div class="flex items-center justify-center rounded-lg border border-dashed p-8">
			<p class="text-sm text-muted-foreground">Events unavailable</p>
		</div> -->
	{:else if upcomingEvents.data.length === 0}
		<div class="flex items-center justify-center rounded-lg border border-dashed p-8">
			<p class="text-sm text-muted-foreground">No events to be shown here</p>
		</div>
	{:else}
		{@const events = upcomingEvents.data}
		<div class="">
			{#each events as event}
				<div
					class="flex gap-x-sm gap-y-6 border-x border-b bg-background p-xs first:rounded-t-lg first:border-t last:rounded-b-lg max-lg:flex-col sm:justify-between"
				>
					<div class="flex items-center gap-sm">
						{#if event.organizers.length === 1}
							<div class="flex h-8 w-8 items-center justify-center">
								<ShapeAvatarSvg
									seed={event.organizers[0].name}
									size={30}
									class="rounded-full shadow-md/30"
								/>
							</div>
						{:else if event.organizers.length > 1}
							<div class="relative h-8 w-8">
								<ShapeAvatarSvg
									seed={event.organizers[0].name}
									size={20}
									class="absolute top-1/2 left-1/2 z-30 -translate-x-2/3 -translate-y-2/3 rounded-full shadow-md/30"
								/>
								<ShapeAvatarSvg
									seed={event.organizers[1].name}
									size={20}
									class="absolute top-1/2 left-1/2 z-20 -translate-x-1/3 -translate-y-1/3 rounded-full shadow-sm/50"
								/>
							</div>
						{/if}
						<div class="flex flex-col">
							<span class="text-md font-bold"
								>{event.title}
								{#if event.parentEvent !== null}<span class="font-normal text-muted-foreground"
										>{event.parentEvent.title}</span
									>
								{/if}</span
							>
							<div class="flex items-center gap-xxxs text-xs text-foreground/80">
								<UsersRound size={15} />
								{#each event.organizers as organizer, i}
									<span>{organizer.name}</span>
									{#if i !== event.organizers.length - 1}
										<span>,</span>
									{/if}
								{/each}
							</div>
							<div class="flex items-center gap-xxxs text-xs text-muted-foreground">
								<MapPin size={15} />
								{#each event.venueAllotments as venue, i}
									<span>{venue.venue.name}</span>
									{#if i !== event.venueAllotments.length - 1}
										<span>,</span>
									{/if}
								{/each}
							</div>
						</div>
					</div>
					<div class="flex gap-xs text-xs max-lg:items-center">
						<div class="flex shrink-0 flex-col gap-xxxs whitespace-nowrap">
							<span class="text-muted-foreground">STARTS</span>
							<span
								>{formatDateDayAndMonth(event.startsAt)}, {formatDateOnlyTime(event.startsAt)}</span
							>
						</div>
						<div class="relative flex min-w-12 flex-1 items-center lg:w-20 lg:flex-none">
							<div
								class="absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary-foreground px-1 py-0.5 text-center text-[10px] font-bold text-background"
							>
								{getDuration(event.startsAt, event.endsAt)}
							</div>
							<Separator
								class="absolute top-1/2 z-20 h-0 w-full -translate-y-1/2 border-t border-dashed border-muted-foreground bg-transparent"
							/>
						</div>
						<div class="flex shrink-0 flex-col gap-xxxs whitespace-nowrap">
							<span class="text-muted-foreground">ENDS</span>
							<span>{formatDateDayAndMonth(event.endsAt)}, {formatDateOnlyTime(event.endsAt)}</span>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>
