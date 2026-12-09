<script lang="ts">
	import { page } from '$app/state';
	import { loadOrgs } from '$lib/api/organizations';
	import {
		addVenueAuthorityHolder,
		getVenueById,
		loadVenueAllottedEvents,
		loadVenueAuthorityHolders,
		loadVenueMembers
	} from '$lib/api/venue';
	import { loadRolesVenueType } from '$lib/api/venues';
	import DataTableActions from '$lib/components/app/data-table-actions.svelte';
	import DynamicSelectButton from '$lib/components/app/dynamic-select-button.svelte';
	import SearchInput from '$lib/components/app/search-input.svelte';
	import ShapeAvatarSvg from '$lib/components/app/shape-avatar-svg.svelte';
	import Button, { buttonVariants } from '$lib/components/ui/button/button.svelte';
	import * as Dialog from '$lib/components/ui/dialog';
	import { eventStatusColors, eventStatusTextColors } from '$lib/constants';
	import { formatDate, permissionGrantedSomewhere } from '$lib/helpers';
	import {
		type ActionMenuItem,
		type AuthorityHolder,
		type EntityMember,
		type LoadedData,
		type Organization,
		type Role,
		type Venue,
		type VenueAllottedEvent
	} from '$lib/types';
	import { Calendar, LoaderIcon, PlusIcon, UserPlus, Users } from '@lucide/svelte';
	import { isHTTPError } from 'ky';
	import { toast } from 'svelte-sonner';
	import { slide } from 'svelte/transition';
	import { nav } from '../../header.svelte';
	import AddMember from './add-member.svelte';
	import AuthorityPermissionSheet from '$lib/components/app/authority-permission-sheet.svelte';

	let addMemberSheetOpen = $state(false);
	let searchValue = $state('');

	let venue = $state<LoadedData<Venue>>({
		state: 'pending',
		message: 'Loading venue details...'
	});

	let venueMembers = $state<LoadedData<EntityMember[]>>({
		state: 'pending',
		message: 'Loading members...'
	});

	let roles = $state<LoadedData<Role[]>>({
		state: 'pending',
		message: 'Loading roles...'
	});

	let authorityHolders = $state<LoadedData<AuthorityHolder[]>>({
		state: 'pending',
		message: 'Loading authority holder list...'
	});
	let addAuthorityHolderDialogOpen = $state(false);
	let addingAuthorityHolder = $state(false);
	let authorityHolderOrg = $state<Organization | null>(null);
	let showAllAuthorityHolders = $state(false);
	let selectedAuthorityHolder = $state<AuthorityHolder | null>(null);
	let modifyAuthorityHolderSheetOpen = $state(false);

	let venueEvents = $state<LoadedData<VenueAllottedEvent[]>>({
		state: 'pending',
		message: 'Loading events...'
	});
	let eventsFilter = $state<'all' | 'upcoming'>('all');
	let showAllEvents = $state(false);

	function getRolesText(member: EntityMember) {
		if (roles.state === 'pending') {
			return 'Loading';
		} else if (roles.state === 'success') {
			const rolesData = roles.data;
			return member.roles.reduce((acc: string, role, i) => {
				const name = rolesData.find((_role) => _role.id === role.roleId)?.name ?? '';
				return acc ? acc + ', ' + name : acc + name;
			}, '');
		}
		return 'undefined';
	}

	const optionsList: ActionMenuItem<EntityMember>[] = [
		{
			id: 1,
			name: 'Edit Role(s)',
			onclick: (row) => {
				selectedMember = row;
				addMemberSheetOpen = true;
			}
		}
	];

	let selectedMember: null | EntityMember = $state(null);
	let venueId = $derived(Number(page.params.id!));

	let filteredMembers = $derived.by<EntityMember[]>(() => {
		if (venueMembers.state !== 'success') return [];
		if (!searchValue) return venueMembers.data;
		const lower = searchValue.toLowerCase().trim();
		return venueMembers.data.filter(
			(member) =>
				member.fullName.toLowerCase().includes(lower) || member.email?.toLowerCase().includes(lower)
		);
	});

	$effect(() => {
		nav.set([{ title: 'Venues', url: '/venues' }]);

		(async () => {
			try {
				venue = {
					state: 'success',
					data: await getVenueById(venueId)
				};
				nav.set([
					{ title: 'Venues', url: '/venues' },
					{ title: venue.data.name, url: `/venues/${venue.data.id}` }
				]);
			} catch (err) {
				venue = {
					state: 'failed',
					message: 'Failed to load venue details'
				};
			}
			try {
				venueMembers = {
					state: 'success',
					data: await loadVenueMembers(venueId)
				};
			} catch (err) {
				venueMembers = {
					state: 'failed',
					message: 'Failed to load members'
				};
			}
			if (venue.state === 'success') {
				try {
					roles = {
						state: 'success',
						data: await loadRolesVenueType(venue.data.venueTypeId)
					};
				} catch (err) {
					roles = {
						state: 'failed',
						message: 'Failed to load roles'
					};
				}
				try {
					authorityHolders = {
						state: 'success',
						data: await loadVenueAuthorityHolders(venue.data.id)
					};
				} catch {
					authorityHolders = { state: 'failed', message: 'Failed to load authority holders' };
				}
			} else {
				roles = {
					state: 'failed',
					message: 'Roles unavailable'
				};
			}
		})();
	});

	let canAddMember = $derived(permissionGrantedSomewhere('venue:add_member'));

	$effect(() => {
		const id = venueId;
		const filter = eventsFilter;
		let cancelled = false;

		venueEvents = {
			state: 'pending',
			message: 'Loading events...'
		};

		(async () => {
			try {
				const data = await loadVenueAllottedEvents(id, filter);
				if (!cancelled) {
					venueEvents = { state: 'success', data };
					showAllEvents = false;
				}
			} catch (err) {
				if (!cancelled) {
					venueEvents = {
						state: 'failed',
						message: err instanceof Error ? err.message : 'Failed to load events'
					};
				}
			}
		})();

		return () => {
			cancelled = true;
		};
	});
</script>

<div class="mx-auto w-full max-w-prose pb-16">
	<div class="sticky top-12 z-40 flex gap-xs bg-background p-3">
		<div class="flex w-full place-items-center gap-2">
			<SearchInput bind:value={searchValue} placeholder="Search members..." />

			{#if canAddMember}
				<Button
					class="hidden md:inline-flex"
					onclick={() => {
						selectedMember = null;
						addMemberSheetOpen = true;
					}}>Manage Members</Button
				>
				<Button
					class="md:hidden"
					size="icon"
					onclick={() => {
						selectedMember = null;
						addMemberSheetOpen = true;
					}}
				>
					<UserPlus />
				</Button>
			{/if}
		</div>
	</div>

	<div class="flex flex-col gap-y-4 p-r-pad px-3">
		{#if venueMembers.state === 'pending'}
			<p class="p-4 text-center text-sm text-muted-foreground">{venueMembers.message}</p>
		{:else if venueMembers.state === 'success'}
			<div class="rounded-sm border bg-background">
				{#each filteredMembers as member, index (member.id ?? index)}
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="flex cursor-pointer items-center gap-3 border-b p-3 last:border-0 hover:bg-accent/50"
						onclick={() => {
							selectedMember = member;
							addMemberSheetOpen = true;
						}}
					>
						<ShapeAvatarSvg
							seed={member.fullName}
							size={32}
							styleName={'thumb'}
							class="rounded-xs"
						/>
						<div class="flex min-w-0 flex-1 flex-col">
							<span class="text-sm font-medium">{member.fullName}</span>
							{#if member.email}
								<span class="truncate text-xs text-muted-foreground">{member.email}</span>
							{/if}
							<span class="truncate text-xs text-muted-foreground">{getRolesText(member)}</span>
						</div>
						{#if canAddMember}
							<div class="flex items-center justify-end" onclick={(e) => e.stopPropagation()}>
								<DataTableActions selectedItem={member} actions={optionsList} />
							</div>
						{/if}
					</div>
				{/each}
				{#if filteredMembers.length === 0}
					<div class="p-4 text-center text-sm text-muted-foreground">No members found.</div>
				{/if}
			</div>
		{:else}
			<p class="p-4 text-center text-red-500">{venueMembers.message}</p>
		{/if}
	</div>
	<div class="m-3 space-y-2">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="flex items-center gap-2">
				<div class="font-medium">Events</div>
				{#if venueEvents.state === 'success'}
					<span class="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
						{venueEvents.data.length}
					</span>
				{/if}
			</div>
			<div class="flex items-center gap-1 rounded-sm border p-0.5">
				<Button
					variant={eventsFilter === 'all' ? 'secondary' : 'ghost'}
					size="sm"
					class="h-7 px-2.5 text-xs"
					onclick={() => (eventsFilter = 'all')}
				>
					All
				</Button>
				<Button
					variant={eventsFilter === 'upcoming' ? 'secondary' : 'ghost'}
					size="sm"
					class="h-7 px-2.5 text-xs"
					onclick={() => (eventsFilter = 'upcoming')}
				>
					Upcoming
				</Button>
			</div>
		</div>

		{#if venueEvents.state === 'pending'}
			<div class="rounded-sm border bg-background p-4 text-center text-sm text-muted-foreground">
				{venueEvents.message}
			</div>
		{:else if venueEvents.state === 'failed'}
			<div class="rounded-sm border bg-background p-4 text-center text-sm text-red-500">
				{venueEvents.message}
			</div>
		{:else if venueEvents.data.length === 0}
			<div class="rounded-sm border bg-background p-4 text-center text-sm text-muted-foreground">
				No {eventsFilter === 'upcoming' ? 'upcoming ' : ''}events allotted to this venue.
			</div>
		{:else}
			{#snippet eventRow(event: VenueAllottedEvent)}
				{@const hostOrganizer = event.organizers.find((o) => o.role === 'host') ?? event.organizers[0]}
				<a
					href={`/events/${event.id}`}
					class="block border-b p-3 transition-colors last:border-0 hover:bg-accent/50"
				>
					<div class="flex flex-wrap items-start justify-between gap-2">
						<div class="min-w-0 flex-1">
							<div class="text-xs text-muted-foreground">
								<span class="font-medium">{event.type.name}</span> ·
								<span>{event.category.name}</span>
							</div>
							<p class="font-semibold">
								{event.title}
								{#if event.parentEvent}
									<span class="font-normal text-muted-foreground italic">
										({event.parentEvent.title})
									</span>
								{/if}
							</p>
						</div>
						<span
							class="shrink-0 rounded-sm px-2 py-0.5 text-xs font-medium capitalize {eventStatusColors[
								event.status
							]} {eventStatusTextColors[event.status]}"
						>
							{event.status}
						</span>
					</div>

					<div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
						{#if hostOrganizer}
							<div class="flex items-center gap-1.5">
								<ShapeAvatarSvg
									size={14}
									seed={hostOrganizer.organization.name}
									class="rounded-xs"
								/>
								<span class="font-medium text-foreground">
									{hostOrganizer.organization.name}
								</span>
								{#if event.organizers.length > 1}
									<span>+ {event.organizers.length - 1}</span>
								{/if}
							</div>
						{/if}
						<div class="flex items-center gap-1">
							<Users size={13} />
							<span>{event.expectedParticipants} expected</span>
						</div>
					</div>

					{#if event.venueAllotments.length > 0}
						<div class="mt-2 flex flex-col gap-1.5">
							{#each event.venueAllotments as allotment (allotment.id)}
								<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
									<div class="flex items-center gap-1">
										<Calendar size={13} class="shrink-0" />
										<span>
											{formatDate(allotment.startsAt)} – {formatDate(allotment.endsAt)}
										</span>
									</div>
									{#if allotment.facilities.length > 0}
										<div class="flex flex-wrap items-center gap-1">
											{#each allotment.facilities as item (item.id)}
												<span class="rounded bg-muted px-1.5 py-0.5 text-[11px] text-foreground">
													{item.facility.name}
												</span>
											{/each}
										</div>
									{/if}
								</div>
							{/each}
						</div>
					{:else}
						<div class="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
							<Calendar size={13} class="shrink-0" />
							<span>{formatDate(event.startsAt)} – {formatDate(event.endsAt)}</span>
						</div>
					{/if}
				</a>
			{/snippet}

			<div class="rounded-sm border bg-background">
				{#each venueEvents.data.slice(0, 5) as event (event.id)}
					{@render eventRow(event)}
				{/each}

				{#if showAllEvents}
					<div transition:slide={{ duration: 200 }}>
						{#each venueEvents.data.slice(5) as event (event.id)}
							{@render eventRow(event)}
						{/each}
					</div>
				{/if}
			</div>

			{#if venueEvents.data.length > 5}
				<div class="pt-1">
					<Button
						variant="outline"
						size="sm"
						onclick={() => {
							showAllEvents = !showAllEvents;
						}}
					>
						{#if showAllEvents}
							Show collapsed
						{:else}
							Show all {venueEvents.data.length}
						{/if}
					</Button>
				</div>
			{/if}
		{/if}
	</div>
	<div class="m-3">
		<div class="mb-2">
			<div class="mb-0 flex place-items-center justify-between gap-2">
				<div class="font-medium">Authority Holders</div>
				<Button
					disabled={venue.state !== 'success' || authorityHolders.state !== 'success'}
					variant="ghost"
					size="icon-sm"
					onclick={() => {
						addAuthorityHolderDialogOpen = true;
					}}
				>
					{#if venue.state !== 'success' || authorityHolders.state !== 'success'}
						<LoaderIcon class="animate-spin" />
					{:else}
						<PlusIcon />
					{/if}
				</Button>
			</div>
			<p class="text-sm text-muted-foreground">
				You can manage the list of organizations which can have authority on this venue below.
			</p>
		</div>
		<div class="rounded-sm border px-3 py-2">
			<div>
				{#if authorityHolders.state === 'pending'}
					<p class="text-sm text-muted-foreground">{authorityHolders.message}</p>
				{:else if authorityHolders.state === 'failed'}
					<p class="text-sm text-red-500">{authorityHolders.message}</p>
				{:else if authorityHolders.data.length === 0}
					<p class="text-sm">No authority relations are specified.</p>
				{:else}
					{#snippet holderRow(holder: AuthorityHolder)}
						<div class="group/holder flex items-center justify-between gap-2 px-1 py-1">
							<div>
								{holder.scope.name}
								<span class="text-muted-foreground">{holder.scope.kind.name}</span>
							</div>
							<Button
								variant="link"
								size="sm"
								class="opacity-0 duration-75 group-hover/holder:opacity-100"
								onclick={() => {
									selectedAuthorityHolder = holder;
									modifyAuthorityHolderSheetOpen = true;
								}}
							>
								Modify
							</Button>
						</div>
					{/snippet}

					<div>
						<div class="divide-y">
							{#each authorityHolders.data.slice(0, 5) as holder (holder)}
								{@render holderRow(holder)}
							{/each}

							{#if showAllAuthorityHolders}
								<div class="divide-y" transition:slide={{ duration: 200 }}>
									{#each authorityHolders.data.slice(5) as holder (holder)}
										{@render holderRow(holder)}
									{/each}
								</div>
							{/if}
						</div>

						<div class="mt-2 flex items-center justify-between gap-2">
							{#if authorityHolders.data.length > 5}
								<Button
									variant="outline"
									size="sm"
									onclick={() => {
										showAllAuthorityHolders = !showAllAuthorityHolders;
									}}
								>
									{#if showAllAuthorityHolders}
										Show collapsed
									{:else}
										Show all {authorityHolders.data.length}
									{/if}
								</Button>
							{/if}
							<p class="ml-auto text-right text-xs text-muted-foreground">
								Hover on a holder to modify its permissions.
							</p>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>

{#if venueMembers.state === 'success' && roles.state === 'success'}
	<AddMember
		bind:member={selectedMember}
		id={venueId}
		roles={roles.data}
		bind:open={addMemberSheetOpen}
	/>
{/if}

{#if venue.state === 'success' && authorityHolders.state === 'success'}
	<Dialog.Root bind:open={addAuthorityHolderDialogOpen}>
		<!-- <Dialog.Trigger class={buttonVariants({ variant: 'ghost', size: 'icon' })}>
			<X class="inline size-4" />
		</Dialog.Trigger> -->
		<Dialog.Content class="flex max-h-[80vh] flex-col rounded-sm p-3">
			<Dialog.Header>
				<Dialog.Title>Add authority holder</Dialog.Title>
				<Dialog.Description>
					Choose an organization to add as the authority holder
				</Dialog.Description>
			</Dialog.Header>

			<div class="my-4 flex min-h-0 flex-col space-y-2">
				<div class="space-y-2 overflow-y-scroll p-2">
					<div class="w-full">
						<label>
							<p class="mb-1 text-sm font-medium">Choose an organization:</p>
							<DynamicSelectButton
								class="w-full"
								name="authority-holder-organization"
								bind:value={authorityHolderOrg}
								loadFn={loadOrgs}
								labelFn={(organization) => `${organization.name} (${organization.type.name})`}
								filterFn={(organizations) => {
									if (authorityHolders.state !== 'success') return [];
									const holderOrganizationIds = authorityHolders.data
										.filter((holder) => holder.scope.type === 'organization')
										.map((holder) => holder.scope.id);
									return organizations.filter((o) => !holderOrganizationIds.includes(o.id));
								}}
							/>
						</label>
					</div>

					<p>
						You will be able to give permissions after adding the organization as an authority
						holder.
					</p>
				</div>
			</div>

			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
				<Button
					disabled={addingAuthorityHolder}
					onclick={async () => {
						if (
							addingAuthorityHolder ||
							venue.state !== 'success' ||
							authorityHolders.state !== 'success'
						)
							return;
						if (authorityHolderOrg == null) {
							return toast.info('Choose an organization first.');
						}
						addingAuthorityHolder = true;

						try {
							const result = await addVenueAuthorityHolder(venue.data.id, authorityHolderOrg.id);
							authorityHolders.data.push({
								id: result.id,
								scope: {
									type: 'organization',
									id: authorityHolderOrg.id,
									name: authorityHolderOrg.name,
									kind: { id: authorityHolderOrg.type.id, name: authorityHolderOrg.type.name }
								}
							});
							addAuthorityHolderDialogOpen = false;
							authorityHolderOrg = null;
						} catch (err) {
							if (isHTTPError(err)) {
								toast.error('Failed to add the authority holder', {
									description: err.message ?? 'Something went wrong'
								});
							} else {
								toast.error('Something went wrong');
							}
						} finally {
							addingAuthorityHolder = false;
						}
					}}
				>
					Add
				</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>

	<AuthorityPermissionSheet
		bind:authorityHolder={selectedAuthorityHolder}
		id={venue.data.id}
		type="venue"
		bind:open={modifyAuthorityHolderSheetOpen}
		bind:authorityHolders={authorityHolders.data}
	/>
{/if}
