<script lang="ts">
	import { MONTHS_SHORT } from '$lib/constants';
	import { formatDateOnlyTime } from '$lib/helpers';
	import type { PublicEvent } from '$lib/types';

	let { event }: { event: PublicEvent } = $props();

	const STARTS_SOON_MS = 24 * 60 * 60 * 1000;

	const uid = $props.id();
	const startDate = $derived(new Date(event.startsAt));
	const status = $derived.by(() => {
		const now = Date.now();
		if (new Date(event.endsAt).getTime() <= now) return 'Completed';
		if (startDate.getTime() <= now) return 'Ongoing';
		if (startDate.getTime() - now <= STARTS_SOON_MS) return 'Starts Soon';
		return 'Upcoming';
	});
	let failedBannerUrl: string | null = $state(null);
</script>

<a
	href="/public/{event.id}"
	class="relative flex h-46 flex-col justify-between overflow-hidden bg-background p-sm no-underline transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary"
>
	{#if event.bannerUrl && event.bannerUrl !== failedBannerUrl}
		<img
			src={event.bannerUrl}
			alt=""
			loading="lazy"
			class="absolute inset-0 h-full w-full object-cover opacity-20"
			onerror={() => (failedBannerUrl = event.bannerUrl)}
		/>
	{/if}

	{#if status === 'Ongoing' || status === 'Starts Soon'}
		<svg
			viewBox="0 0 102 82"
			class={`absolute top-0 right-0 h-20.5 w-25.5 ${status === 'Ongoing' ? 'text-lime-400' : 'text-amber-300'}`}
			aria-hidden="true"
		>
			<path
				id={uid}
				d="M 12 0 A 70 70 0 0 0 152 0"
				fill="none"
				stroke="currentColor"
				stroke-width="21"
			/>
			<text dy="3.5" class="fill-foreground text-[10px] font-semibold uppercase">
				<textPath href="#{uid}">{`${status} · `.repeat(4)}</textPath>
			</text>
		</svg>
	{/if}

	<div class="relative flex items-start justify-between">
		<div>
			<p class="text-lg leading-tight italic">{startDate.getDate()}</p>
			<p class="text-sm font-semibold">{MONTHS_SHORT[startDate.getMonth()]}</p>
		</div>
		<div class="flex flex-col items-end gap-xxs">
			<p class="text-xs text-muted-foreground uppercase">{formatDateOnlyTime(event.startsAt)}</p>
			{#if status === 'Ongoing' || status === 'Starts Soon'}
				<span class="sr-only">{status}</span>
			{:else}
				<span
					class={`px-1 py-0.5 text-[10px] font-semibold uppercase ${status === 'Upcoming' ? 'bg-blue-100 text-blue-700' : 'bg-neutral-200 text-neutral-700'}`}
				>
					{status}
				</span>
			{/if}
		</div>
	</div>

	<div class="relative">
		<p class="truncate text-xs text-muted-foreground">
			{event.organizers.map((o) => o.name).join(' · ')}
		</p>
		<p class="line-clamp-2 text-sm font-semibold">{event.title}</p>
	</div>
</a>
