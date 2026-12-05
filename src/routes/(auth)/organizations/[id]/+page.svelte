<script lang="ts">
	import { page } from '$app/state';
	import { LoaderIcon, PlusIcon, UserPlus } from '@lucide/svelte';
	import type {
		LoadedData,
		Organization,
		EntityMember,
		Role,
		ActionMenuItem,
		AuthorityHolder
	} from '$lib/types';
	import Button, { buttonVariants } from '$lib/components/ui/button/button.svelte';
	import {
		addOrganizationAuthorityHolder,
		getOrgById,
		loadOrganizationAuthorityHolders,
		loadOrganizationMembers,
		loadOrgs,
		loadRolesOrgType
	} from '$lib/api/organizations';
	import DataTableActions from '$lib/components/app/data-table-actions.svelte';
	import AddMember from './add-member.svelte';
	import { permissionGrantedSomewhere } from '$lib/helpers';
	import { nav } from '../../header.svelte';
	import SearchInput from '$lib/components/app/search-input.svelte';
	import ShapeAvatarSvg from '$lib/components/app/shape-avatar-svg.svelte';
	import { slide } from 'svelte/transition';
	import AuthorityPermissionSheet from '$lib/components/app/authority-permission-sheet.svelte';
	import * as Dialog from '$lib/components/ui/dialog';
	import DynamicSelectButton from '$lib/components/app/dynamic-select-button.svelte';
	import { toast } from 'svelte-sonner';
	import { isHTTPError } from 'ky';

	let addMemberSheetOpen = $state(false);
	let searchValue = $state('');

	let org = $state<LoadedData<Organization>>({
		state: 'pending',
		message: 'Loading organization details...'
	});

	let orgMembers = $state<LoadedData<EntityMember[]>>({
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
	let organizationId = $derived(Number(page.params.id!));

	let filteredMembers = $derived.by<EntityMember[]>(() => {
		if (orgMembers.state !== 'success') return [];
		if (!searchValue) return orgMembers.data;
		const lower = searchValue.toLowerCase().trim();
		return orgMembers.data.filter(
			(member) =>
				member.fullName.toLowerCase().includes(lower) || member.email?.toLowerCase().includes(lower)
		);
	});

	$effect(() => {
		nav.set([{ title: 'Organizations', url: '/organizations' }]);

		(async () => {
			try {
				org = {
					state: 'success',
					data: await getOrgById(organizationId)
				};
				nav.set([
					{ title: 'Organizations', url: '/organizations' },
					{ title: org.data.name, url: `/organizations/${org.data.id}` }
				]);
			} catch (err) {
				org = {
					state: 'failed',
					message: 'Failed to load organization details'
				};
			}
			try {
				orgMembers = {
					state: 'success',
					data: await loadOrganizationMembers(organizationId)
				};
			} catch (err) {
				orgMembers = {
					state: 'failed',
					message: 'Failed to load members'
				};
			}
			if (org.state === 'success') {
				try {
					roles = {
						state: 'success',
						data: await loadRolesOrgType(org.data.organizationTypeId)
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
						data: await loadOrganizationAuthorityHolders(org.data.id)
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

	let canAddMember = $derived(permissionGrantedSomewhere('organization:add_member'));
</script>

<div class="mx-auto w-full max-w-prose">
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

	<div class="flex flex-col gap-y-4 p-r-pad">
		{#if orgMembers.state === 'pending'}
			<p class="p-4 text-center text-sm text-muted-foreground">{orgMembers.message}</p>
		{:else if orgMembers.state === 'success'}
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
			<p>{orgMembers.message}</p>
		{/if}
	</div>

	<div class="m-3">
		<div class="mb-2">
			<div class="mb-0 flex place-items-center justify-between gap-2">
				<div class="font-medium">Authority Holders</div>
				<Button
					disabled={org.state !== 'success' || authorityHolders.state !== 'success'}
					variant="ghost"
					size="icon-sm"
					onclick={() => {
						addAuthorityHolderDialogOpen = true;
					}}
				>
					{#if org.state !== 'success' || authorityHolders.state !== 'success'}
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

{#if orgMembers.state === 'success' && roles.state === 'success'}
	<AddMember
		bind:member={selectedMember}
		id={organizationId}
		roles={roles.data}
		bind:open={addMemberSheetOpen}
	/>
{/if}

{#if org.state === 'success' && authorityHolders.state === 'success'}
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
							org.state !== 'success' ||
							authorityHolders.state !== 'success'
						)
							return;
						if (authorityHolderOrg == null) {
							return toast.info('Choose an organization first.');
						}
						addingAuthorityHolder = true;

						try {
							const result = await addOrganizationAuthorityHolder(
								org.data.id,
								authorityHolderOrg.id
							);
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
		id={org.data.id}
		type="organization"
		bind:open={modifyAuthorityHolderSheetOpen}
		bind:authorityHolders={authorityHolders.data}
	/>
{/if}
