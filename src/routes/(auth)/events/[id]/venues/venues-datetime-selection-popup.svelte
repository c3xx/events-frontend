<script lang="ts">
	import { allotEventVenue } from '$lib/api/events/venue-allotments';
	import Button from '$lib/components/ui/button/button.svelte';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import {
		type EventDetail,
		type EventVenueAllotment,
		type EventVenueCandidate,
		type Venue
	} from '$lib/types';
	import { CalendarClock, Loader, MapPin } from '@lucide/svelte';

	let {
		eventId,
		event,
		isOpen = $bindable(false),
		selectedVenue = $bindable(),
		allotedVenues = $bindable()
	}: {
		eventId: number;
		event: EventDetail;
		isOpen: boolean;
		selectedVenue: null | EventVenueCandidate;
		allotedVenues: EventVenueAllotment[];
	} = $props();

	let addVenueLoading = $state(false);
	let errorText = $state('');

	let newStartDateTime = $state('');
	let newEndDateTime = $state('');

	async function onAllotVenue() {
		if (addVenueLoading) return;
		errorText = '';
		if (!newStartDateTime) {
			errorText = 'Please enter a valid start date and time';
			return;
		}
		if (!newEndDateTime) {
			errorText = 'Please enter a valid end date and time';
			return;
		}
		const start = new Date(newStartDateTime);
		const end = new Date(newEndDateTime);

		if (isNaN(start.getTime()) || isNaN(end.getTime())) {
			errorText = 'Invalid date and time';
			return;
		}

		if (end <= start) {
			errorText = 'End date and time must be after start date and time';
			return;
		}

		try {
			addVenueLoading = true;

			const startsAt = start.toISOString();
			const endsAt = end.toISOString();

			const { id } = await allotEventVenue(eventId, selectedVenue?.id!, startsAt, endsAt);
			allotedVenues.push({
				id: id,
				venue: {
					id: selectedVenue?.id!,
					name: selectedVenue?.name!
				},
				startsAt,
				endsAt
			});
			selectedVenue = null;
			isOpen = false;
		} catch (err: any) {
			errorText = err.message ?? 'Something went wrong';
			console.log(err);
		} finally {
			addVenueLoading = false;
		}
	}
</script>

<Dialog.Root bind:open={isOpen}>
	<form>
		<Dialog.Content class="flex flex-col overflow-hidden rounded-xl sm:max-w-lg">
			<div class="flex flex-col gap-sm p-r-pad">
				<p class="mr-5 text-sm font-bold">Allot a new venue for the event</p>
				<div class="flex w-full items-center gap-xs">
					<!-- <span class="text-xs text-muted-foreground">Venue</span> -->
					<MapPin size="20" />
					<span>{selectedVenue?.name}</span>
				</div>
				<div class="flex gap-sm rounded-xl border p-sm max-sm:flex-col">
					<div class="flex min-w-0 flex-1 flex-col items-start gap-xxs text-sm">
						<p class="">Start</p>
						<div class="flex w-full gap-xxs rounded-lg bg-muted p-xs text-sm text-foreground">
							<!-- <CalendarClock class="shrink-0 text-muted-foreground" size="20" /> -->
							<input
								bind:value={newStartDateTime}
								onchange={(e) => (newStartDateTime = e.currentTarget.value)}
								class="focus:outline-none"
								type="datetime-local"
							/>
						</div>
					</div>
					<div class="flex min-w-0 flex-1 flex-col items-start gap-xxs text-sm">
						<p class="">End</p>
						<div class="flex w-full gap-xxs rounded-lg bg-muted p-xs text-sm text-foreground">
							<!-- <CalendarClock class="shrink-0 text-muted-foreground" size="20" /> -->
							<input
								bind:value={newEndDateTime}
								onchange={(e) => (newEndDateTime = e.currentTarget.value)}
								class="focus:outline-none"
								type="datetime-local"
							/>
						</div>
					</div>
				</div>
				{#if errorText}
					<p class="text-xs text-red-700">{errorText}</p>
				{/if}
				<div class="flex w-full gap-sm max-sm:flex-col-reverse">
					<Button
						class="flex-1"
						variant="secondary"
						onclick={() => {
							isOpen = false;
						}}>Close</Button
					>
					<Button onclick={onAllotVenue} class="flex-1"
						>{#if addVenueLoading}
							<Loader size="15" class="animate-spin" />
						{/if}Allot</Button
					>
				</div>
			</div>
		</Dialog.Content>
	</form>
</Dialog.Root>
