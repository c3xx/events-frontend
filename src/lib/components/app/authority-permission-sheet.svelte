<script lang="ts">
	import {
		loadOrganizationAuthorityHolderPermissions,
		removeOrganizationAuthorityHolder,
		setOrganizationAuthorityHolderPermissions
	} from '$lib/api/organizations';
	import { loadPermissions } from '$lib/api/permissions';
	import {
		loadVenueAuthorityHolderPermissions,
		removeVenueAuthorityHolder,
		setVenueAuthorityHolderPermissions
	} from '$lib/api/venue';
	import SideSheet from '$lib/components/app/side-sheet.svelte';
	import Button, { buttonVariants } from '$lib/components/ui/button/button.svelte';
	import Checkbox from '$lib/components/ui/checkbox/checkbox.svelte';
	import * as Sheet from '$lib/components/ui/sheet/index.js';
	import type {
		AuthorityHolder,
		AuthorityPermissionCode,
		LoadedData,
		PermissionChildType,
		PermissionType
	} from '$lib/types';
	import { LoaderIcon } from '@lucide/svelte';
	import { isHTTPError } from 'ky';
	import { toast } from 'svelte-sonner';
	import { slide } from 'svelte/transition';

	let {
		open = $bindable(false),
		title,
		type,
		id,
		authorityHolders = $bindable(),
		authorityHolder = $bindable()
	}: {
		open: boolean;
		title?: string;
		type: 'organization' | 'venue'; // todo: facility
		id: number;
		authorityHolder: AuthorityHolder | null;
		authorityHolders: AuthorityHolder[];
	} = $props();

	let errorText = $state('');
	let removing = $state(false);
	let saving = $state(false);

	const fns = $derived<{
		setPermissions: (
			scopeId: number,
			authorityId: number,
			permissionCodes: AuthorityPermissionCode[]
		) => Promise<true>;
		loadPermissions: (
			scopeId: number,
			authorityId: number
		) => Promise<{ code: AuthorityPermissionCode; description: string }[]>;
		remove: (scopeId: number, authorityId: number) => Promise<true>;
	}>(
		type === 'organization'
			? {
					setPermissions: setOrganizationAuthorityHolderPermissions,
					loadPermissions: loadOrganizationAuthorityHolderPermissions,
					remove: removeOrganizationAuthorityHolder
				}
			: {
					setPermissions: setVenueAuthorityHolderPermissions,
					loadPermissions: loadVenueAuthorityHolderPermissions,
					remove: removeVenueAuthorityHolder
				}
	);

	let permissionSet = $state<LoadedData<PermissionType[]>>({
		state: 'pending',
		message: 'Loading permissions...'
	});

	let authorityHolderPermissionSet = $state<
		LoadedData<{ code: AuthorityPermissionCode; description: string }[]>
	>({
		state: 'pending',
		message: 'Loading authority holder permissions...'
	});

	let permissionWithScope = $state<
		Record<string, (PermissionChildType & { code: AuthorityPermissionCode })[]>
	>({});
	let saveDisabled = $state(true);

	async function handleSubmit(e: SubmitEvent) {
		if (saving) return;
		if (authorityHolder == null) return;
		saving = true;
		e.preventDefault();
		const selectedPermissionCodes = Object.values(permissionWithScope).flatMap((value) =>
			value.filter((permission) => permission.status).map((permission) => permission.code)
		);
		try {
			errorText = '';
			if (await fns.setPermissions(id, authorityHolder.id, selectedPermissionCodes)) {
				open = false;
				authorityHolder = null;
			}
		} catch (err: any) {
			errorText = err.message;

			if (isHTTPError(err)) {
				toast.error('Failed to remove the authority holder', {
					description: err.message ?? 'Something went wrong'
				});
			} else {
				toast.error('Something went wrong');
			}
		} finally {
			saving = false;
		}
	}

	function isScopeChecked(scope: string) {
		return permissionWithScope[scope].every((item) => item.status === true);
	}

	function isScopeIndeterminate(scope: string) {
		return (
			permissionWithScope[scope].some((item) => item.status === true) &&
			!permissionWithScope[scope].every((item) => item.status === true)
		);
	}

	$effect(() => {
		if (!open) return;
		if (authorityHolder == null) return;
		errorText = '';

		const currentId = id;
		const currentHolderId = authorityHolder.id;
		let cancelled = false;

		permissionSet = {
			state: 'pending',
			message: 'Loading Permissions...'
		};
		authorityHolderPermissionSet = {
			state: 'pending',
			message: 'Loading authority holder permissions...'
		};

		(async () => {
			try {
				const [allPermissions, holderPermissions] = await Promise.all([
					loadPermissions({ type: 'authority' }),
					fns.loadPermissions(currentId, currentHolderId)
				]);

				if (cancelled) return;

				const assignedCodes = new Set(holderPermissions.map((perm) => perm.code));

				permissionWithScope = allPermissions.reduce(
					(acc, item) => {
						const [scope, action] = item.code.split(':', 2);
						if (!acc[scope]) acc[scope] = [];

						acc[scope].push({
							id: item.id,
							title: action,
							description: item.description,
							code: item.code as AuthorityPermissionCode,
							status: assignedCodes.has(item.code as AuthorityPermissionCode)
						});
						return acc;
					},
					{} as Record<string, (PermissionChildType & { code: AuthorityPermissionCode })[]>
				);

				permissionSet = { state: 'success', data: allPermissions };
				authorityHolderPermissionSet = { state: 'success', data: holderPermissions };
			} catch (err) {
				if (cancelled) return;
				permissionSet = { state: 'failed', message: 'Failed to load permissions' };
				authorityHolderPermissionSet = {
					state: 'failed',
					message: 'Failed to load role permissions'
				};
			}
		})();

		return () => {
			cancelled = true;
		};
	});
</script>

<SideSheet
	{errorText}
	title={title ?? 'Modify authority permissions'}
	description={authorityHolder == null
		? 'Choose the permissions to give to the organization'
		: `Modify the permissions of ${authorityHolder.scope.name} (${authorityHolder.scope.kind.name})`}
	bind:sheetOpen={open}
	interactOutsideBehavior={saving || removing ? 'ignore' : 'close'}
>
	<form onsubmit={handleSubmit} class="flex h-full flex-col gap-sm">
		<div class="divide-y overflow-hidden rounded border">
			{#if permissionSet.state === 'pending' || authorityHolderPermissionSet.state === 'pending'}
				<div transition:slide={{ duration: 180 }} class="flex items-center gap-2 p-xs">
					<LoaderIcon class="size-4 animate-spin" />
					<p>
						{permissionSet.state === 'pending'
							? permissionSet.message
							: authorityHolderPermissionSet.state === 'pending'
								? authorityHolderPermissionSet.message
								: 'Grouping permissions...'}
					</p>
				</div>
			{:else if permissionSet.state === 'success' && authorityHolderPermissionSet.state === 'success'}
				<div in:slide={{ duration: 220 }} class="divide-y">
					{#each Object.keys(permissionWithScope) as scope}
						<div class="flex flex-col px-3 py-2">
							<label class="flex items-center gap-x-2 font-medium">
								<Checkbox
									onCheckedChange={(value) => {
										if (saveDisabled) saveDisabled = false;
										permissionWithScope[scope].forEach((item) => (item.status = value));
									}}
									indeterminate={isScopeIndeterminate(scope)}
									checked={isScopeChecked(scope)}
								/>
								<p>{scope}</p>
							</label>
							<div class="mt-2 ml-6 space-y-1">
								{#each permissionWithScope[scope] as childPerm}
									<div class="flex flex-col">
										<label class="flex items-center gap-x-2">
											<Checkbox
												onCheckedChange={(value) => {
													if (saveDisabled) saveDisabled = false;
												}}
												bind:checked={childPerm.status}
											/>
											<p>{childPerm.title}</p>
										</label>
										<p class="ml-6 text-sm text-muted-foreground">{childPerm.description}</p>
									</div>
								{/each}
							</div>
						</div>
					{/each}
				</div>
			{:else if permissionSet.state === 'failed'}
				<p class="p-xs">{permissionSet.message}</p>
			{:else if authorityHolderPermissionSet.state === 'failed'}
				<p class="p-xs">{authorityHolderPermissionSet.message}</p>
			{:else}
				<p class="p-xs">Something went wrong</p>
			{/if}
		</div>
		<Sheet.Footer class="sticky bottom-0 z-30 bg-background p-0">
			<Button
				disabled={removing || saving}
				variant="destructive"
				type="button"
				onclick={async () => {
					if (removing) return;
					if (authorityHolder == null) return;
					removing = true;
					const holderId = authorityHolder.id;
					try {
						await fns.remove(id, holderId);
						open = false;
						authorityHolders = authorityHolders.filter((holder) => holder.id !== holderId);
						authorityHolder = null;
					} catch (err) {
						if (isHTTPError(err)) {
							toast.error('Failed to remove the authority holder', {
								description: err.message ?? 'Something went wrong'
							});
						} else {
							toast.error('Something went wrong');
						}
					} finally {
						removing = false;
					}
				}}
			>
				{#if removing}
					<LoaderIcon class="animate-spin" /> Removing authority...
				{:else}
					Remove authority
				{/if}
			</Button>
			<Button disabled={removing || saving || saveDisabled} type="submit">
				{#if saving}
					<LoaderIcon class="animate-spin" /> Saving changes...
				{:else}
					Save changes
				{/if}
			</Button>
			<Sheet.Close
				disabled={saving || removing}
				type="button"
				class={buttonVariants({ variant: 'outline' })}>Close</Sheet.Close
			>
		</Sheet.Footer>
	</form>
</SideSheet>
