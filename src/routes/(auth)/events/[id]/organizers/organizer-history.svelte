<script lang="ts">
	import { loadOrgs } from '$lib/api/organizations';
	import ShapeAvatarSvg from '$lib/components/app/shape-avatar-svg.svelte';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import {
		eventOrganizerInvitationStatusColors,
		eventOrganizerInvitationStatusTextColors
	} from '$lib/constants';
	import {
		EVENT_ORGANIZER_ROLE,
		type AuthUser,
		type EventOrganizer,
		type EventOrganizerInvitation,
		type EventOrganizerRole,
		type LoadedData,
		type Organization
	} from '$lib/types';
	import { Check, ClockAlert, Minus, Search, X } from '@lucide/svelte';

	let {
		isOpen = $bindable(false),
		organizerInvitations
	}: {
		isOpen: boolean;
		organizerInvitations: LoadedData<EventOrganizerInvitation[]>;
	} = $props();

	let filteredOrganizations = $derived.by(() => {
		if (organizerInvitations.state !== 'success') return;
		return organizerInvitations.data.filter((o) =>
			o.recipientOrganization.name.toLowerCase().includes(searchText.toLowerCase())
		);
	});

	let searchText = $state('');
</script>

<Dialog.Root bind:open={isOpen}>
	<form>
		<Dialog.Content class="flex flex-col overflow-hidden rounded-xl sm:max-w-lg">
			<div class="flex flex-col gap-sm p-r-pad">
				<p class="mr-5 text-sm font-bold">History</p>
				<div
					class="flex h-10 w-full items-center gap-x-xxs rounded-lg border border-foreground p-xxs text-sm"
				>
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
				<div class="h-50 w-full overflow-auto">
					{#if organizerInvitations.state === 'pending' || organizerInvitations.state === 'failed'}
						<p class="p-xs text-xs text-muted-foreground">{organizerInvitations.message}</p>
					{:else}
						<div>
							{#each filteredOrganizations as o}
								<div
									class="flex w-full cursor-pointer items-center justify-start gap-xs border-b border-foreground p-xs first:rounded-t-lg first:border-t last:rounded-b-lg hover:bg-neutral-200"
								>
									<div
										class={`flex h-4 w-4 items-center justify-center rounded-full ${eventOrganizerInvitationStatusColors[o.status]} ${eventOrganizerInvitationStatusTextColors[o.status]}`}
									>
										{#if o.status === 'accepted'}
											<Check size="10" />
										{:else if o.status === 'expired'}
											<ClockAlert size="10" />
										{:else if o.status === 'rejected'}
											<X size="10" />
										{:else if o.status === 'revoked'}
											<Minus size="10" />
										{/if}
									</div>
									<ShapeAvatarSvg size={20} seed={o.recipientOrganization.name} />
									<p class="text-left text-sm">{o.recipientOrganization.name}</p>
								</div>
							{/each}
							{#if filteredOrganizations?.length === 0}
								<span class="text-sm text-muted-foreground italic">Nothing to be shown here</span>
							{/if}
						</div>
					{/if}
				</div>
			</div>
		</Dialog.Content>
	</form>
</Dialog.Root>
