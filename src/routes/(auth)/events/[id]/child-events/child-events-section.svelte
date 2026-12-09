<script lang="ts">
	import ShapeAvatarSvg from '$lib/components/app/shape-avatar-svg.svelte';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import { formatDateDayAndMonth, formatDateOnlyTime, getDuration } from '$lib/helpers';
	import type { ChildEventData, LoadedData } from '$lib/types';
	import { MapPin, UsersRound } from '@lucide/svelte';

	let { childEvents }: { childEvents: LoadedData<ChildEventData[]> } = $props();
</script>

<div class="space-y-2">
	<div class="flex place-items-center justify-between">
		<p class="text-lg font-medium">Sub Events</p>
	</div>

	{#if childEvents.state === 'pending'}
		<div class="flex w-full animate-pulse flex-col gap-1">
			<div class="h-10 w-full rounded-sm bg-neutral-200/80"></div>
			<div class="h-10 w-full rounded-sm bg-neutral-200/80"></div>
			<div class="h-10 w-full rounded-sm bg-neutral-200/80"></div>
			<div class="h-10 w-full rounded-sm bg-neutral-200/80"></div>
		</div>
	{:else if childEvents.state === 'failed'}
		<p class="text-red-400 italic">Failed to load sub events</p>
	{:else if childEvents.state === 'success'}
		{@const events = childEvents.data}
		<div class="">
			{#each events as event}
				<button
					onclick={() => {}}
					class="flex w-full gap-x-sm gap-y-6 border-x border-b bg-background p-xs first:rounded-t-lg first:border-t last:rounded-b-lg max-sm:flex-col sm:justify-between"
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
							<span class="text-md text-left font-bold">{event.title}</span>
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
				</button>
			{/each}
		</div>
	{/if}
</div>
