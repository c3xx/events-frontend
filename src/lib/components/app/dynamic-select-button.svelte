<script lang="ts" generics="T extends { id: number; name?: string }">
	import type { LoadedData } from '$lib/types';
	import { Check, ChevronsUpDown, ChevronsUp, ChevronsDown } from '@lucide/svelte';
	import { Select } from 'bits-ui';
	import { cn } from 'tailwind-variants';

	let {
		name,
		class: className,
		value = $bindable(null),
		placeholder = 'Select an option',
		loadFn,
		labelFn = (item) => item.name,
		filterFn = (items) => items
	}: {
		name: string;
		class?: string;
		value: T | null;
		placeholder?: string;
		loadFn: () => Promise<T[]>;
		labelFn?: (item: T) => unknown;
		filterFn?: (items: T[]) => T[];
	} = $props();

	let itemsList = $state<LoadedData<T[]>>({
		state: 'pending',
		message: 'Loading...'
	});

	const selectItems = $derived(
		itemsList.state === 'success'
			? itemsList.data.map((item) => ({
					value: String(item.id),
					label: String(labelFn(item) ?? '')
				}))
			: value
				? [{ value: String(value.id), label: String(labelFn(value) ?? '') }]
				: []
	);

	async function loadItems() {
		if (itemsList.state === 'success') return;
		try {
			itemsList = {
				state: 'success',
				data: filterFn(await loadFn())
			};
		} catch (err: any) {
			itemsList = {
				state: 'failed',
				message: err.message ?? 'Failed to load'
			};
		}
	}
</script>

<Select.Root
	type="single"
	{name}
	items={selectItems}
	allowDeselect={true}
	onOpenChange={(open) => {
		if (open) loadItems();
	}}
	bind:value={
		() => (value ? String(value.id) : ''),
		(v) => {
			if (itemsList.state === 'success') {
				value = itemsList.data.find((item) => String(item.id) === v) ?? null;
			}
		}
	}
>
	<Select.Trigger
		class={cn(
			'flex h-9 min-w-0 items-center rounded-sm border bg-background px-3 py-1 text-sm outline-none select-none data-placeholder:text-muted-foreground',
			className
		)}
	>
		{#if value == null}
			{placeholder}
		{:else}
			{labelFn(value) ?? value.name}
		{/if}
		<ChevronsUpDown class="ml-auto size-4 shrink-0 text-muted-foreground" />
	</Select.Trigger>

	<Select.Portal>
		<Select.Content
			sideOffset={6}
			class="focus-override z-50 max-h-(--bits-select-content-available-height) w-(--bits-select-anchor-width) min-w-(--bits-select-anchor-width) rounded-md border border-muted bg-background p-1 shadow-popover outline-hidden select-none data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
		>
			<Select.ScrollUpButton class="flex w-full items-center justify-center py-1">
				<ChevronsUp class="size-3" />
			</Select.ScrollUpButton>

			<Select.Viewport class="p-1">
				{#if itemsList.state === 'success'}
					{#if itemsList.data.length === 0}
						<div class="px-3 py-1.5 text-sm text-muted-foreground">Empty</div>
					{:else}
						{#each selectItems as item (item.value)}
							<Select.Item
								value={item.value}
								label={item.label}
								class="flex h-9 w-full items-center rounded-sm py-1.5 pr-2 pl-3 text-sm outline-hidden select-none data-disabled:opacity-50 data-highlighted:bg-muted"
							>
								{#snippet children({ selected })}
									{item.label}
									{#if selected}
										<Check class="ml-auto size-4" aria-label="check" />
									{/if}
								{/snippet}
							</Select.Item>
						{/each}
					{/if}
				{:else}
					<div class="px-3 py-1.5 text-sm text-muted-foreground">{itemsList.message}</div>
				{/if}
			</Select.Viewport>

			<Select.ScrollDownButton class="flex w-full items-center justify-center py-1">
				<ChevronsDown class="size-3" />
			</Select.ScrollDownButton>
		</Select.Content>
	</Select.Portal>
</Select.Root>
