<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import Calendar from '$lib/components/ui/calendar/calendar.svelte';
	import * as Popover from '$lib/components/ui/popover/index.js';
	import { getLocalTimeZone, type CalendarDate, type DateValue } from '@internationalized/date';
	import { CalendarIcon } from '@lucide/svelte';
	import type { ClassValue } from 'tailwind-variants';

	let {
		value = $bindable(),
		class: className,
		minValue,
		maxValue
	}: {
		value: CalendarDate | undefined;
		class?: ClassValue;
		minValue?: DateValue | undefined;
		maxValue?: DateValue | undefined;
	} = $props();

	let open = $state(false);
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				variant="outline"
				class={[
					'w-full justify-between rounded-none border-x border-t-0 border-b text-sm font-normal shadow-none first:rounded-t-sm first:border-t last:rounded-b-sm sm:w-48',
					className
				]}
			>
				{value ? value.toDate(getLocalTimeZone()).toLocaleDateString() : 'Select date'}
				<CalendarIcon />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-auto overflow-hidden p-0" align="start">
		<Calendar
			type="single"
			bind:value
			captionLayout="dropdown"
			onValueChange={() => {
				open = false;
			}}
			{minValue}
			{maxValue}
		/>
	</Popover.Content>
</Popover.Root>
