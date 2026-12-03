<script lang="ts">
	import { loadEventVenueCandidates } from '$lib/api/events';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import {
		type EventDetail,
		type EventVenueAllotment,
		type EventVenueCandidate,
		type LoadedData
	} from '$lib/types';
	import { Search, X } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	let {
		isOpen = $bindable(false),
		isDateTimePopupOpen = $bindable(false),
		allotedVenues = $bindable(),
		selectedVenue = $bindable(),
		event = $bindable()
	}: {
		isOpen: boolean;
		isDateTimePopupOpen: boolean;
		allotedVenues: EventVenueAllotment[];
		selectedVenue: null | EventVenueCandidate;
		event: EventDetail;
	} = $props();

	let venueCandidates = $state<LoadedData<EventVenueCandidate[]>>({
		state: 'pending',
		message: 'Loading venues...'
	});

	let filteredVenues = $derived.by(() => {
		if (venueCandidates.state !== 'success') return [];
		return venueCandidates.data.filter((v) =>
			v.name.toLowerCase().includes(searchText.toLowerCase())
		);
	});

	let searchText = $state('');

	$effect(() => {
		(async () => {
			try {
				venueCandidates = {
					state: 'success',
					data: await loadEventVenueCandidates(event.id)
				};
			} catch (err: any) {
				venueCandidates = {
					state: 'failed',
					message: err.message ?? 'Failed to load venues'
				};
			}
		})();
	});
</script>

<Dialog.Root bind:open={isOpen}>
	<form>
		<Dialog.Content class="flex flex-col overflow-hidden rounded sm:max-w-lg">
			<div class="flex flex-col gap-sm p-sm">
				<p class="mr-5 text-lg">Allot a new venue for the event</p>
				<div class="flex h-10 w-full items-center gap-x-xxs rounded bg-muted p-xxs">
					<Search class="text-muted-foreground" size="20" />
					<input
						bind:value={searchText}
						onchange={(e) => (searchText = e.currentTarget.value)}
						type="text"
						placeholder="Search venues"
						class="w-full text-foreground placeholder:text-muted-foreground focus:outline-none"
					/>
					{#if searchText && searchText.trim().length > 0}
						<button
							class="cursor-pointer"
							onclick={() => {
								searchText = '';
							}}><X size="15" /></button
						>
					{/if}
				</div>
				<div class="h-50 w-full overflow-auto rounded bg-muted">
					{#if venueCandidates.state === 'pending' || venueCandidates.state === 'failed'}
						<p class="p-xs text-xs text-muted-foreground">{venueCandidates.message}</p>
					{:else}
						<div>
							{#each filteredVenues as v}
								<button
									onclick={() => {
										if (!v.isAvailable) {
											return toast.error('This venue is unavailable for requesting.');
										}
										selectedVenue = v;
										isDateTimePopupOpen = true;
										isOpen = false;
									}}
									disabled={!v.isAvailable}
									class="w-full cursor-pointer items-center justify-start gap-xs border-b p-xs last:border-b-0 hover:bg-neutral-200"
								>
									<p class="text-left">{v.name}</p>
									{#if !v.isAvailable}
										<p class="text-left text-sm text-red-500">
											{v.unavailabilityReason ?? 'The reason of unavailability is not specified.'}
										</p>
									{/if}
								</button>
							{/each}
						</div>
					{/if}
				</div>
				<p class="text-xs">Choose one to continue</p>
			</div>
		</Dialog.Content>
	</form>
</Dialog.Root>
