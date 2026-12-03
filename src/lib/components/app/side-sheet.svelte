<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import * as Sheet from '../ui/sheet/index';
	import type { WithoutChildrenOrChild } from '$lib/utils';
	import { Dialog as SheetPrimitive } from 'bits-ui';
	import type { Side } from '../ui/sheet/sheet-content.svelte';

	let {
		title,
		description,
		children,
		sheetOpen = $bindable(false),
		errorText,
		...restProps
	}: {
		title: string;
		description: string;
		children: Snippet<[]>;
		sheetOpen: boolean;
		errorText: string;
	} & WithoutChildrenOrChild<SheetPrimitive.ContentProps> & {
			portalProps?: WithoutChildrenOrChild<ComponentProps<typeof Sheet.SheetPortal>>;
			side?: Side;
			children: Snippet;
			showCloseXIcon?: boolean;
		} = $props();
</script>

<Sheet.Root bind:open={sheetOpen}>
	<Sheet.Content
		class="flex h-screen w-full flex-col gap-y-0 overflow-auto sm:min-w-100"
		side="right"
		{...restProps}
	>
		<Sheet.Header class="sticky top-0 flex flex-col border border-b bg-background">
			<div class="flex flex-col">
				<h2 class="text-lg font-semibold">{title}</h2>
				<h3 class="text-sm">
					{description}
				</h3>
			</div>
		</Sheet.Header>
		<div class="flex h-full flex-col gap-y-4 px-2 py-2">
			{#if errorText}
				<p class="text-sm text-red-500">{errorText}</p>
			{/if}
			{@render children()}
		</div>
	</Sheet.Content>
</Sheet.Root>
