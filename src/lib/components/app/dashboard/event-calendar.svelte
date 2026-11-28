<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import { MONTHS, WEEK_DAYS } from '$lib/constants';
	import { getDaysInMonth } from '$lib/helpers';
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';

	let DATE_NOW = new Date(Date.now());
	let CURRENT_YEAR = DATE_NOW.getFullYear();
	let YEARS = Array.from({ length: 21 }, (_, i) => CURRENT_YEAR - 10 + i);

	let activeYear = $state(CURRENT_YEAR);
	let activeMonth = $state(DATE_NOW.toLocaleString('en-IN', { month: 'long' }));
	let activeMonthNumeric = $derived(new Date(`${activeMonth} 1, ${activeYear}`).getMonth() + 1);

	let dayOffset = $derived(new Date(`${activeMonth} 1, ${activeYear}`).getDay());

	let daysInActiveMonthYear = $derived(getDaysInMonth(activeYear, activeMonthNumeric));
	let days = $derived(Array.from({ length: daysInActiveMonthYear }, (_, i) => i + 1));

	$effect(() => {
		console.log(activeMonthNumeric);
		console.log(daysInActiveMonthYear);
	});

	function prevMonth() {
		if (activeMonthNumeric == 1) {
			activeYear--;
			activeMonthNumeric = 12;
		} else {
			activeMonthNumeric -= 1;
		}
		activeMonth = MONTHS[activeMonthNumeric - 1];
	}

	function nextMonth() {
		if (activeMonthNumeric == 12) {
			activeYear++;
		}
		activeMonthNumeric = (activeMonthNumeric % 12) + 1;
		activeMonth = MONTHS[activeMonthNumeric - 1];
	}

	function checkIfCurrentMonth(): boolean {
	    if(activeMonthNumeric == DATE_NOW.getMonth()+1 && activeYear == DATE_NOW.getFullYear()) return true;
		return false;
	}
</script>

<div class="w-full">
	<!-- <div class="flex w-full items-center justify-center gap-2.5 p-2.5">
		<select bind:value={activeMonth} class="select-button">
			{#each MONTHS as month}
				<option value={month}>{month} </option>
			{/each}
		</select>
		<select bind:value={activeYear} class="select-button">
			{#each YEARS as year}
				<option value={year}>{year}</option>
			{/each}
		</select>
	</div> -->
	<div class="text-md mb-xs flex items-center gap-xxs font-bold">
		<div>{activeMonth}</div>
		<div>{activeYear}</div>
		<div class="w-full"></div>
		<Button
			class="cursor-pointer border-none bg-transparent p-0 shadow-none"
			onclick={prevMonth}
			variant="outline"><ChevronLeft /></Button
		>
		<Button
			class="cursor-pointer border-none bg-transparent p-0 shadow-none"
			onclick={nextMonth}
			variant="outline"><ChevronRight /></Button
		>
	</div>
	<div class="grid grid-cols-7">
		{#each WEEK_DAYS as day}
			<div class="w-full p-1 text-center text-xs">
				<span class="text-muted-foreground">{day.slice(0, 3)}</span>
			</div>
		{/each}
		{#each Array.from({ length: dayOffset }) as offsetDay}
			<div class="aspect-square w-full p-1 text-center">
				{offsetDay}
			</div>
		{/each}
		{#each days as day}
			<div
				class={`flex aspect-square w-full cursor-pointer items-center justify-center rounded-sm border p-1 ${checkIfCurrentMonth() && day == DATE_NOW.getDate() ? 'bg-primary/50 hover:bg-primary/70' : 'hover:bg-muted'}`}
			>
				{day}
			</div>
		{/each}
		<!-- {#each Array.from({ length: daysInActiveMonthYear }) as offsetDay}
			<div class="aspect-square w-full border bg-muted p-1 text-center">
				{offsetDay}
			</div>
		{/each} -->
	</div>
</div>
