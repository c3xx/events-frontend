<script lang="ts">
	import { assignFacilityToEvent, unassignFacilityFromEvent } from '$lib/api/events';
	import { getEventAssociatedFacilities } from '$lib/api/facilities';
	import { getVenueById, getVenueByIdInDetail } from '$lib/api/venue';
	import { Button, buttonVariants } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
	import { type EventDetail, type LoadedData, type VenueDetail } from '$lib/types';
	import { Delete, Plus, Search, X } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	let {
		open = $bindable(false),
		event = $bindable(),
		facilityIndex
	}: {
		open?: boolean;
		event: EventDetail;
		facilityIndex: number;
	} = $props();

	let facilities = $state<
		LoadedData<
			{
				id: number;
				name: string;
				type: {
					id: number;
					name: string;
				};
				association: 'event' | 'venue_allotment';
				overlapPolicy: 'shared' | 'exclusive';
				workflowParticipationPolicy: 'include' | 'exclude';
				isAvailable: boolean;
				providers: {
					id: number;
					scope: {
						type: 'organization' | 'venue';
						id: number;
						name: string;
						kind: {
							id: number;
							name: string;
						};
					};
				}[];
			}[]
		>
	>({
		state: 'pending',
		message: 'Loading facilities...'
	});

	let facilityAssignment = $derived(event.facilities[facilityIndex]);

	$effect(() => {
		if (open) {
			(async () => {
				try {
					const data = await getEventAssociatedFacilities();
					facilities = {
						state: 'success',
						data: data
					};
				} catch (error: any) {
					facilities = {
						state: 'failed',
						message: error.message ?? 'Something went wrong'
					};
				}
			})();
		}
	});

	let removingFacility = $state(false);
</script>

{#if facilityAssignment != null}
	<Dialog.Root bind:open>
		<Dialog.Trigger class={buttonVariants({ variant: 'ghost', size: 'icon' })}>
			<X class="inline size-4" />
		</Dialog.Trigger>
		<Dialog.Content class="flex flex-col gap-2.5 overflow-hidden rounded-lg p-r-pad sm:max-w-lg">
			<p class="mt-1 text-sm font-bold">Unassign facility from event?</p>
			<div class="flex min-w-60 flex-col gap-2.5 py-2">
				<p class="text-sm leading-5">
					Are you sure you want to remove <b>{facilityAssignment.facility.name}</b> from the event
					<b>{event.title}</b>?
				</p>
			</div>
			<div class="flex w-full gap-2.5 text-sm sm:flex-row">
				<Button
					onclick={() => {
						open = false;
					}}
					variant="secondary"
					class="flex-1 border"
				>
					Cancel
				</Button>
				<!-- <Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close> -->
				<Button
					variant="destructive"
					disabled={removingFacility}
					class="flex-1"
					onclick={async () => {
						if (removingFacility) return;
						removingFacility = true;

						try {
							await unassignFacilityFromEvent(event.id, facilityAssignment.id);
							event.facilities = event.facilities.filter((fa) => fa.id !== facilityAssignment.id);
							open = false;
						} catch (err: any) {
							toast.error(err.message ?? 'Failed to unassign facility from event');
						} finally {
							removingFacility = false;
						}
					}}>Yes, remove</Button
				>
			</div>
		</Dialog.Content>
	</Dialog.Root>
{/if}
