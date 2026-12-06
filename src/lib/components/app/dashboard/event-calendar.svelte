<script lang="ts">
	import { loadCalculatedCalendarEvents } from '$lib/api/me/me';
	import Button from '$lib/components/ui/button/button.svelte';
	import { MONTHS, WEEK_DAYS } from '$lib/constants';
	import { formatDateOnlyTime, getDaysInMonth, getDaysInPrevMonth } from '$lib/helpers';
	import type { CalendarEventsAndDate, LoadedData } from '$lib/types';
	import { CalendarSearch, ChevronLeft, ChevronRight, Loader, X } from '@lucide/svelte';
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
	let selectedMonth: undefined | null | number = $state(undefined);
	let selectedYear: undefined | null | number = $state(undefined);
	let selectedWeekDay: undefined | null | number = $state(undefined);

	let activeMonthEvents: LoadedData<CalendarEventsAndDate[]> = $state({
		state: 'pending',
		message: 'Loading events of this month'
	});
	let selectedDayEvents: CalendarEventsAndDate['events'] | undefined | null = $state(undefined);

	function prevMonth() {
		if (activeMonthNumeric == 1) {
			activeMonth = MONTHS[11];
			activeYear--;
		} else {
			activeMonth = MONTHS[activeMonthNumeric - 2];
		}
		activeMonth = MONTHS[activeMonthNumeric - 1];
		closeSelectedDay();
	}

	function nextMonth() {
		if (activeMonthNumeric == 12) {
			activeMonth = MONTHS[0];
			activeYear++;
		} else {
			activeMonth = MONTHS[activeMonthNumeric];
		}
		closeSelectedDay();
	}

	function checkIfToday(day: number, month: number, year: number): boolean {
		if (
			day == DATE_NOW.getDate() &&
			month == DATE_NOW.getMonth() + 1 &&
			year == DATE_NOW.getFullYear()
		)
			return true;
		return false;
	}

	function gotoNow() {
		activeYear = CURRENT_YEAR;
		activeMonth = CURRENT_MONTH;
		closeSelectedDay();
	}

	function onDayClick(day: number, month: number, year: number, weekDay: number) {
		selectedDayEvents = null;
		if (day === selectedDay && month === selectedMonth && year === selectedYear) {
			closeSelectedDay();
			return;
		}
		selectedDay = day;
		selectedMonth = month;
		selectedYear = year;
		selectedWeekDay = weekDay;
		getDayEvents(day, month, year);
	}

	function closeSelectedDay() {
		selectedDayEvents = null;
		selectedDay = null;
		selectedMonth = null;
		selectedYear = null;
		selectedWeekDay = null;
	}

	$effect(() => {
		(async () => {
			try {
				activeMonthEvents = {
					state: 'pending',
					message: 'Loading events of this month'
				};
				closeSelectedDay();
				let month: number, year: number, day: number;
				if (dayOffset > 0) {
					month = activeMonthNumeric - 1 === 0 ? 11 : activeMonthNumeric - 1;
					year = activeMonthNumeric - 1 === 0 ? activeYear - 1 : activeYear;
					day = daysInPrevMonthYear - dayOffset + 1;
				} else {
					month = activeMonthNumeric;
					year = activeYear;
					day = 1;
				}
				const startDate = new Date(year, month - 1, day);
				activeMonthEvents = {
					state: 'success',
					data: await loadCalculatedCalendarEvents({
						start: startDate,
						next: 42,
						status: ['approved', 'pending']
					})
				};
			} catch (err: any) {
				activeMonthEvents = {
					state: 'failed',
					message: 'Failed to load events'
				};
			}
		})();
	});

	function getUTCDate(day: number, month: number, year: number) {
		const monthString = String(month).padStart(2, '0');
		const date = String(day).padStart(2, '0');
		return `${year}-${monthString}-${date}`;
	}

	function isDayEventful(day: number, month: number, year: number) {
		if (activeMonthEvents.state !== 'success') return;
		return activeMonthEvents.data.some((e) => e.utcDate === getUTCDate(day, month, year));
	}

	function getDayEvents(day: number, month: number, year: number) {
		if (activeMonthEvents.state !== 'success') return;
		for (const set of activeMonthEvents.data) {
			if (getUTCDate(day, month, year) === set.utcDate) {
				selectedDayEvents = set.events;
			}
		}
	}
</script>

<div class="w-full max-w-100 rounded-lg border p-sm">
	<div class="text-md mb-xs flex items-center gap-xxs font-bold">
		<div>{activeMonth}</div>
		<div>{activeYear}</div>
		{#if activeMonthEvents.state === 'pending'}
			<div class="flex items-center"><Loader class="animate-spin" size="10" /></div>
		{/if}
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
			{@const day = daysInPrevMonthYear - dayOffset + index + 1}
			{@const month = activeMonthNumeric - 1 === 0 ? 12 : activeMonthNumeric - 1}
			{@const year = activeMonthNumeric - 1 === 0 ? activeYear - 1 : activeYear}
			<button
				onclick={() => {
					onDayClick(day, month, year, index % 7);
				}}
				class={`flex aspect-square w-full cursor-pointer items-center justify-center rounded-full p-1 opacity-30 ${activeMonthEvents.state === 'success' ? 'transition' : ''} ${selectedDay === day && selectedMonth === month && selectedYear === year ? 'border border-foreground bg-primary/10' : isDayEventful(day, month, year) ? 'bg-primary/30' : checkIfToday(day, month, year) ? 'bg-foreground text-background hover:bg-foreground/90' : 'hover:bg-muted'}`}
			>
				{day}
			</button>
		{/each}
		{#each days as day, index}
			<button
				onclick={() => {
					onDayClick(day, activeMonthNumeric, activeYear, (dayOffset + index) % 7);
				}}
				class={`flex aspect-square w-full cursor-pointer items-center justify-center rounded-full p-1 ${activeMonthEvents.state === 'success' ? 'transition' : ''} ${selectedDay === day && selectedMonth === activeMonthNumeric && selectedYear === activeYear ? 'border border-foreground bg-primary/10' : isDayEventful(day, activeMonthNumeric, activeYear) ? 'bg-primary/30' : checkIfToday(day, activeMonthNumeric, activeYear) ? 'bg-foreground text-background hover:bg-foreground/90' : 'hover:bg-muted'}`}
			>
				{day}
			</button>
		{/each}
		{#each Array.from({ length: 42 - (dayOffset + daysInActiveMonthYear) }) as offsetDay, index}
			{@const day = index + 1}
			{@const month = activeMonthNumeric + 1 > 12 ? 1 : activeMonthNumeric + 1}
			{@const year = activeMonthNumeric + 1 > 12 ? activeYear + 1 : activeYear}
			<button
				onclick={() => {
					onDayClick(day, month, year, (dayOffset + daysInActiveMonthYear + index) % 7);
				}}
				class={`flex aspect-square w-full cursor-pointer items-center justify-center rounded-full p-1 opacity-30 ${activeMonthEvents.state === 'success' ? 'transition' : ''} ${selectedDay === day && selectedMonth === month && selectedYear === year ? 'border border-foreground bg-primary/10' : isDayEventful(day, month, year) ? 'bg-primary/30' : checkIfToday(day, month, year) ? 'bg-foreground text-background hover:bg-foreground/90' : 'hover:bg-muted'}`}
			>
				{day}
			</button>
		{/each}
	</div>
	{#if selectedDay !== null && selectedDay !== undefined && selectedWeekDay !== null && selectedWeekDay !== undefined && selectedMonth !== null && selectedMonth !== undefined}
		<div transition:slide class="mt-xxs space-y-xxs rounded-lg bg-muted p-xs">
			<div class="flex items-center justify-between text-sm font-bold">
				<div>
					{WEEK_DAYS[selectedWeekDay] + ','}
					{selectedDay}
					{MONTHS[selectedMonth - 1].substring(0, 3)}
				</div>
				<Button variant="ghost" size="icon-sm" onclick={closeSelectedDay}><X /></Button>
			</div>
			{#if selectedDayEvents !== null && selectedDayEvents !== undefined}
				<div transition:slide class="flex w-full flex-col text-sm">
					{#each selectedDayEvents as event}
						<div
							class="w-full space-x-xxs border-b bg-background p-xs first:rounded-t-sm last:rounded-b-sm last:border-b-0"
						>
							<span
								class={`rounded-sm ${event.status === 'approved' ? 'bg-green-200' : 'bg-yellow-200'} px-1 py-0.5`}
								>{formatDateOnlyTime(event.timings.startsAt)}</span
							>
							<span class="mr-0 space-y-xs">
								<span class="font-bold">{event.title}</span>
								<span class="text-muted-foreground">{event.hostOrganization.name}</span>
							</span>
						</div>
					{/each}
				</div>
			{:else}
				<div class="w-full rounded-sm bg-background p-xs text-sm text-muted-foreground italic">
					No events for the day
				</div>
			{/if}
		</div>
	{/if}
</div>
