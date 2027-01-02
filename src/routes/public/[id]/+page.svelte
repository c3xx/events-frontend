<script lang="ts">
	import { page } from '$app/state';
	import { loadPublicEventById } from '$lib/api/public-events';
	import Button from '$lib/components/ui/button/button.svelte';
	import * as Dialog from '$lib/components/ui/dialog';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import { MONTHS_SHORT } from '$lib/constants';
	import { formatDateOnlyTime } from '$lib/helpers';
	import type { LoadedData, PublicEventDetail } from '$lib/types';
	import { Maximize2 } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	const STARTS_SOON_MS = 24 * 60 * 60 * 1000;
	const uid = $props.id();

	let eventId = $derived(Number(page.params.id));
	let eventState = $state<LoadedData<PublicEventDetail | null>>({
		state: 'pending',
		message: 'Loading event...'
	});

	let failedBannerUrl: string | null = $state(null);
	let posterDialogOpen = $state(false);

	function formatMonthAndDay(dateStr: string) {
		const d = new Date(dateStr);
		return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
	}

	function getEventStatus(startsAt: string, endsAt: string) {
		const now = Date.now();
		const start = new Date(startsAt).getTime();
		const end = new Date(endsAt).getTime();
		if (end <= now) return 'Completed';
		if (start <= now) return 'Ongoing';
		if (start - now <= STARTS_SOON_MS) return 'Starts Soon';
		return 'Upcoming';
	}

	$effect(() => {
		const id = eventId;
		let stale = false;
		failedBannerUrl = null;
		posterDialogOpen = false;

		(async () => {
			eventState = {
				state: 'pending',
				message: 'Loading event...'
			};
			try {
				if (Number.isNaN(id) || id <= 0) {
					eventState = { state: 'success', data: null };
					return;
				}
				const data = await loadPublicEventById(id);
				if (stale) return;
				eventState = { state: 'success', data };
			} catch (err: any) {
				if (stale) return;
				eventState = {
					state: 'failed',
					message: err?.message ?? 'Failed to load event details'
				};
			}
		})();

		return () => {
			stale = true;
		};
	});
</script>

<svelte:head>
	<title>
		{eventState.state === 'success' && eventState.data
			? `${eventState.data.title} | C3XX TKMCE`
			: 'Event Details | C3XX TKMCE'}
	</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-muted">
	<header class="bg-background">
		<div class="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
			<a href="/public" class="text-sm font-semibold no-underline">
				<span class="text-primary">C3XX</span> TKMCE
			</a>
			<Button href="/login" size="sm" class="rounded-none">Login</Button>
		</div>
	</header>

	<main class="mx-auto flex w-full max-w-6xl flex-1 items-start px-3 py-4 sm:px-8 sm:py-8 lg:px-12">
		{#if eventState.state === 'pending'}
			<div class="w-full bg-background p-4 sm:p-8 lg:p-10">
				<div class="grid grid-cols-1 gap-6 md:grid-cols-[260px_1fr] md:gap-8 lg:grid-cols-[290px_1fr] lg:gap-10">
					<div>
						<Skeleton class="mx-auto aspect-[4/5] w-full max-w-[230px] rounded-none sm:max-w-[260px] md:max-w-none" />
						<div class="mx-auto mt-4 flex max-w-[230px] justify-between sm:max-w-[260px] md:max-w-none">
							<Skeleton class="h-9 w-20 rounded-none" />
							<Skeleton class="h-9 w-20 rounded-none" />
						</div>
					</div>
					<div class="flex flex-col gap-4">
						<Skeleton class="h-8 w-48 rounded-none" />
						<Skeleton class="h-4 w-56 rounded-none" />
						<div class="flex gap-2">
							<Skeleton class="h-6 w-20 rounded-none" />
							<Skeleton class="h-6 w-28 rounded-none" />
						</div>
						<Separator class="my-2" />
						<Skeleton class="h-4 w-full rounded-none" />
						<Skeleton class="h-4 w-full rounded-none" />
						<Skeleton class="h-4 w-3/4 rounded-none" />
					</div>
				</div>
			</div>
		{:else if eventState.state === 'failed'}
			<div class="flex w-full flex-col items-center justify-center gap-3 bg-background p-10 text-center">
				<p class="text-sm text-destructive">{eventState.message}</p>
				<Button href="/public" variant="outline" size="sm" class="rounded-none">Back to Events</Button>
			</div>
		{:else if eventState.data === null}
			<div class="flex w-full flex-col items-center justify-center gap-3 bg-background p-10 text-center">
				<h1 class="text-xl font-bold">Event Not Found</h1>
				<p class="text-sm text-muted-foreground">
					The event you are looking for does not exist or is no longer public.
				</p>
				<Button href="/public" variant="outline" size="sm" class="rounded-none">Back to Events</Button>
			</div>
		{:else}
			{@const event = eventState.data}
			{@const status = getEventStatus(event.startsAt, event.endsAt)}
			{@const hasValidBanner = Boolean(event.bannerUrl && event.bannerUrl !== failedBannerUrl)}

			<article class="relative w-full overflow-hidden bg-background p-4 sm:p-8 lg:p-10">
				{#if status === 'Ongoing' || status === 'Starts Soon'}
					<svg
						viewBox="0 0 102 82"
						class={`pointer-events-none absolute top-0 right-0 h-18 w-22 sm:h-20.5 sm:w-25.5 md:h-24 md:w-30 ${status === 'Ongoing' ? 'text-lime-400' : 'text-amber-300'}`}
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
				{:else}
					<span
						class={`absolute top-4 right-4 px-2 py-0.5 text-[11px] font-semibold uppercase sm:top-6 sm:right-6 md:top-8 md:right-8 ${
							status === 'Upcoming'
								? 'bg-blue-100 text-blue-700'
								: 'bg-neutral-200 text-neutral-700'
						}`}
					>
						{status}
					</span>
				{/if}

				<div class="grid grid-cols-1 gap-5 md:grid-cols-[260px_1fr] md:gap-8 lg:grid-cols-[290px_1fr] lg:gap-10">
					<!-- Left Column: Poster & Schedule -->
					<div class="mx-auto mt-6 w-full max-w-[230px] sm:max-w-[260px] md:mt-0 md:max-w-none">
						<div class="relative aspect-[4/5] w-full overflow-hidden bg-[#eaedf8]">
							{#if hasValidBanner}
								<img
									src={event.bannerUrl}
									alt={event.title}
									class="h-full w-full object-cover"
									onerror={() => (failedBannerUrl = event.bannerUrl)}
								/>
							{:else}
								<svg
									viewBox="0 0 100 125"
									preserveAspectRatio="none"
									class="h-full w-full border border-foreground/15 text-foreground/30"
									aria-label="Event poster placeholder"
								>
									<line x1="0" y1="0" x2="100" y2="125" stroke="currentColor" stroke-width="0.6" />
									<line x1="100" y1="0" x2="0" y2="125" stroke="currentColor" stroke-width="0.6" />
								</svg>
							{/if}

							<button
								type="button"
								onclick={() => (posterDialogOpen = true)}
								aria-label="Expand poster"
								class="absolute right-2.5 bottom-2.5 flex size-8 cursor-pointer items-center justify-center rounded-full bg-foreground text-background shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:top-3 md:right-3 md:bottom-auto"
							>
								<Maximize2 size={14} />
							</button>
						</div>

						<div class="mt-3 flex items-center justify-between gap-2 sm:mt-4">
							<div class="min-w-0">
								<p class="text-sm font-bold leading-tight">{formatMonthAndDay(event.startsAt)}</p>
								<p class="mt-0.5 text-xs text-muted-foreground uppercase">
									{formatDateOnlyTime(event.startsAt)}
								</p>
							</div>
							<span class="shrink-0 text-sm text-muted-foreground">-</span>
							<div class="min-w-0 text-right">
								<p class="text-sm font-bold leading-tight">{formatMonthAndDay(event.endsAt)}</p>
								<p class="mt-0.5 text-xs text-muted-foreground uppercase">
									{formatDateOnlyTime(event.endsAt)}
								</p>
							</div>
						</div>
					</div>

					<!-- Right Column: Event Info -->
					<div class="flex min-w-0 flex-col">
						<div class="md:pr-24">
							<h1 class="text-xl font-bold tracking-tight wrap-break-word sm:text-2xl lg:text-3xl">
								{event.title}
							</h1>
							{#if event.organizers.length > 0}
								<p class="mt-1 text-sm text-muted-foreground wrap-break-word">
									{event.organizers.map((o) => o.name).join(' · ')}
								</p>
							{/if}

							{#if event.venues.length > 0}
								<div class="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
									{#each event.venues as venue (venue.id)}
										<span class="bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
											{venue.name}
										</span>
									{/each}
								</div>
							{/if}
						</div>

						<Separator class="my-4 sm:my-5" />

						<div class="flex-1">
							<p class="text-sm leading-relaxed whitespace-pre-line wrap-break-word text-foreground/90">
								{event.description}
							</p>
						</div>

						<Separator class="my-4 sm:my-5" />

						<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
							<div class="min-w-0">
								<p class="text-xs text-muted-foreground">Coordinators</p>
								{#if event.coordinators.length > 0}
									<div class="mt-1 space-y-0.5">
										{#each event.coordinators as coordinator, i (`${coordinator.name}-${i}`)}
											<p class="text-sm text-foreground wrap-break-word">
												{coordinator.name} - {coordinator.phone}
											</p>
										{/each}
									</div>
								{:else}
									<p class="mt-1 text-sm text-muted-foreground">TBA</p>
								{/if}
							</div>

							{#if event.registrationUrl}
								<Button
									href={event.registrationUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="h-10 w-full rounded-none bg-foreground px-5 text-background hover:bg-foreground/90 sm:w-auto"
								>
									Apply For Event
								</Button>
							{:else}
								<Button
									type="button"
									disabled={status === 'Completed'}
									onclick={() => toast.info('Registration link will be available soon.')}
									class="h-10 w-full rounded-none bg-foreground px-5 text-background hover:bg-foreground/90 sm:w-auto"
								>
									Apply For Event
								</Button>
							{/if}
						</div>
					</div>
				</div>
			</article>

			<Dialog.Root bind:open={posterDialogOpen}>
				<Dialog.Content class="max-h-[90vh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto rounded-none p-3 sm:p-4">
					<Dialog.Header>
						<Dialog.Title>{event.title}</Dialog.Title>
						<Dialog.Description>
							{event.organizers.map((o) => o.name).join(' · ')}
						</Dialog.Description>
					</Dialog.Header>
					<div class="mt-2 aspect-[4/5] w-full overflow-hidden bg-[#eaedf8]">
						{#if hasValidBanner}
							<img src={event.bannerUrl} alt={event.title} class="h-full w-full object-contain" />
						{:else}
							<svg
								viewBox="0 0 100 125"
								preserveAspectRatio="none"
								class="h-full w-full border border-foreground/15 text-foreground/30"
								aria-label="Event poster placeholder"
							>
								<line x1="0" y1="0" x2="100" y2="125" stroke="currentColor" stroke-width="0.6" />
								<line x1="100" y1="0" x2="0" y2="125" stroke="currentColor" stroke-width="0.6" />
							</svg>
						{/if}
					</div>
				</Dialog.Content>
			</Dialog.Root>
		{/if}
	</main>
</div>
