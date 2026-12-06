<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import type { EventDetail } from '$lib/types';
	import { Plus, X } from '@lucide/svelte';
	import FacilityAssignmentDeletionPopup from './facility-assignment-deletion-popup.svelte';
	import FacilityAssignmentPopup from './facility-assignment-popup.svelte';

	let {
		event,
		facilities = $bindable()
	}: {
		event: EventDetail;
		facilities: EventDetail['facilities'];
	} = $props();

	let facilitySelectedForDeletetion: EventDetail['facilities'][0] | null = $state(null);

	let selectVenuePopupOpen = $state(false);
	let selectDateTimePopupOpen = $state(false);
	let deleteFacilityPopupOpen = $state(false);
	let facilityAssignmentPopupOpen = $state(false);
</script>

<div class="space-y-2">
	<div class="flex place-items-center justify-between">
		<p class="w-full text-lg font-medium">Facilities</p>
		<FacilityAssignmentPopup bind:event />
	</div>

	{#if facilities.length === 0}
		<div class="rounded-lg border p-4 text-center text-muted-foreground">
			<p class="text-xs italic">Nothing to show here!</p>
		</div>
	{:else}
		<div class="divide-y rounded-lg border">
			{#each facilities as facility, i}
				<div
					class="flex w-full place-items-center justify-between gap-4 rounded-sm border px-3 py-2"
				>
					<div>
						<div class="font-medium">{facility.facility.name}</div>
						<div class="text-sm text-muted-foreground">{facility.facility.type.name}</div>
					</div>

					<FacilityAssignmentDeletionPopup bind:event facilityIndex={i} />
				</div>
			{/each}
		</div>
	{/if}
</div>
