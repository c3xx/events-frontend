<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import { MONTHS, WEEK_DAYS } from '$lib/constants';
	import { getDaysInMonth, getDaysInPrevMonth } from '$lib/helpers';
	import { CalendarSearch, ChevronLeft, ChevronRight } from '@lucide/svelte';
	import { slide } from 'svelte/transition';

	let DATE_NOW = new Date(Date.now());
	let CURRENT_MONTH = DATE_NOW.toLocaleString('en-IN', { month: 'long' });
	let CURRENT_YEAR = DATE_NOW.getFullYear();
	let YEARS = Array.from({ length: 21 }, (_, i) => CURRENT_YEAR - 10 + i);

	let activeYear = $state(CURRENT_YEAR);
	let activeMonth = $state(CURRENT_MONTH);
	let activeMonthNumeric = $derived(new Date(`${activeMonth} 1, ${activeYear}`).getMonth() + 1);

	let dayOffset = $derived(new Date(`${activeMonth} 1, ${activeYear}`).getDay());

	let daysInActiveMonthYear = $derived(getDaysInMonth(activeYear, activeMonthNumeric));
	let daysInPrevMonthYear = $derived(getDaysInPrevMonth(activeYear, activeMonthNumeric));
	let days = $derived(Array.from({ length: daysInActiveMonthYear }, (_, i) => i + 1));

	let selectedDay: undefined | null | number = $state(undefined);
	let selectedWeekDay: undefined | null | number = $state(undefined);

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
		selectedDay = null;
		selectedWeekDay = null;
	}

	function nextMonth() {
		if (activeMonthNumeric == 12) {
			activeYear++;
		}
		activeMonthNumeric = (activeMonthNumeric % 12) + 1;
		activeMonth = MONTHS[activeMonthNumeric - 1];
		selectedDay = null;
		selectedWeekDay = null;
	}

	function checkIfCurrentMonth(): boolean {
		if (activeMonthNumeric == DATE_NOW.getMonth() + 1 && activeYear == DATE_NOW.getFullYear())
			return true;
		return false;
	}

	function gotoNow() {
		activeYear = CURRENT_YEAR;
		activeMonth = CURRENT_MONTH;
	}

	function onDayClick(day: number, weekDay: number) {
		selectedDay = day;
		selectedWeekDay = weekDay;
	}
</script>

<div class="w-full rounded-lg border p-sm">
	<div class="text-md mb-xs flex items-center gap-xxs font-bold">
		<div>{activeMonth}</div>
		<div>{activeYear}</div>
		<div class="w-full"></div>
		{#if activeMonth !== CURRENT_MONTH || activeYear !== CURRENT_YEAR}
			<Button
				class="cursor-pointer border-none bg-transparent p-0 shadow-none"
				onclick={gotoNow}
				size="icon"
				variant="outline"><CalendarSearch /></Button
			>
		{/if}
		<Button
			class="cursor-pointer border-none bg-transparent p-0 shadow-none"
			onclick={prevMonth}
			size="icon"
			variant="outline"><ChevronLeft /></Button
		>
		<Button
			class="cursor-pointer border-none bg-transparent p-0 shadow-none"
			size="icon"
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
		{#each Array.from({ length: dayOffset }) as offsetDay, index}
			<div
				class="flex aspect-square w-full items-center justify-center rounded-sm p-1 text-muted-foreground/50"
			>
				{daysInPrevMonthYear - dayOffset + index + 1}
			</div>
		{/each}
		{#each days as day, index}
			<button
				onclick={() => {
					onDayClick(day, (dayOffset + index) % 7);
				}}
				class={`flex aspect-square w-full cursor-pointer items-center justify-center rounded-full p-1 ${selectedDay === day ? 'bg-primary/10' : checkIfCurrentMonth() && day == DATE_NOW.getDate() ? 'bg-primary/60 hover:bg-primary/70' : 'hover:bg-muted'}`}
			>
				{day}
			</button>
		{/each}
		{#each Array.from({ length: 42 - (dayOffset + daysInActiveMonthYear) }) as offsetDay, index}
			<div
				class="flex aspect-square w-full items-center justify-center rounded-sm p-1 text-muted-foreground/50"
			>
				{index + 1}
			</div>
		{/each}
	</div>
	{#if selectedDay !== null && selectedDay !== undefined && selectedWeekDay !== null && selectedWeekDay !== undefined}
		<div transition:slide class="space-y-xs rounded-lg bg-muted p-xs">
			<div class="text-sm font-bold">{WEEK_DAYS[selectedWeekDay]} {selectedDay}</div>
			{#each [] as day}
				//
			{/each}
		</div>
	{/if}
</div>
