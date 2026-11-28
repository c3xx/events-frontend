<script lang="ts">
	import * as Sheet from "$lib/components/ui/sheet/index";
	import { Bell } from "@lucide/svelte";
	import DashboardSidebar from "./dashboard-sidebar.svelte";

	let DATE_NOW = new Date(Date.now());
	let CURRENT_YEAR = DATE_NOW.getFullYear();
	let YEARS = Array.from({ length: 21 }, (_, i) => CURRENT_YEAR - 10 + i);

	let activeYear = $state(CURRENT_YEAR);
	let activeMonth = $state(DATE_NOW.toLocaleString('en-IN', { month: 'long' }));

	let sheetOpen = $state(false);
</script>

<button class="flex w-full items-center gap-xxs rounded-sm bg-muted/60 cursor-pointer shadow/5 p-2" onclick={()=>{sheetOpen = true}}>
    <div>{activeMonth}</div>
	<div class="mr-auto">{activeYear}</div>
	<Bell size="18" />
</button>

<Sheet.Root bind:open={sheetOpen}>
	<Sheet.Content
		class="flex h-screen pt-10 px-5 pb-5 w-full flex-col gap-y-0 overflow-auto sm:min-w-100"
		side="right"
	>
		<DashboardSidebar />
	</Sheet.Content>
</Sheet.Root>
