<script lang="ts">
	import { loadPublicEvents } from '$lib/api/public-events';
	import TabButton from '$lib/components/app/tab-button.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import type { LoadedData, PublicEvent, PublicEventPeriod } from '$lib/types';
	import EventCard from './event-card.svelte';

	const tabs: { title: string; period: PublicEventPeriod }[] = [
		{ title: 'Upcoming Events', period: 'upcoming' },
		{ title: 'Completed Events', period: 'completed' }
	];

	let activePeriod: PublicEventPeriod = $state('upcoming');
	let events: LoadedData<PublicEvent[]> = $state({
		state: 'pending',
		message: 'Loading events...'
	});

	$effect(() => {
		const period = activePeriod;
		// set on tab change, so that a slow response doesn't replace the events of the newer tab
		let stale = false;
		(async () => {
			events = {
				state: 'pending',
				message: 'Loading events...'
			};
			try {
				const data = await loadPublicEvents(period);
				if (stale) return;
				events = { state: 'success', data };
			} catch (err: any) {
				if (stale) return;
				events = {
					state: 'failed',
					message: err.message ?? 'Failed to load events'
				};
			}
		})();
		return () => {
			stale = true;
		};
	});
</script>

<svelte:head>
	<title>Events | C3XX TKMCE</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-muted">
	<header class="bg-background">
		<div class="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
			<p class="text-sm font-semibold"><span class="text-primary">C3XX</span> TKMCE</p>
			<Button href="/login" size="sm" class="rounded-none">Login</Button>
		</div>
	</header>

	<main class="flex-1">
		<section class="relative overflow-hidden bg-primary/10">
			<svg
				viewBox="0 0 400 400"
				class="absolute top-0 right-0 h-full translate-x-1/2 overflow-visible text-primary sm:translate-x-1/4"
				fill="none"
				stroke="currentColor"
				aria-hidden="true"
			>
				<circle cx="200" cy="0" r="120" stroke-width="40" opacity="0.3" />
				<circle cx="200" cy="0" r="200" stroke-width="40" opacity="0.2" />
				<circle cx="200" cy="0" r="280" stroke-width="40" opacity="0.1" />
			</svg>
			<div
				class="relative mx-auto flex min-h-60 max-w-7xl flex-col justify-center gap-sm px-4 py-10 sm:min-h-75 sm:px-8 lg:px-12"
			>
				<h1 class="max-w-xl font-bold text-balance sm:text-4xl lg:text-5xl">
					Discover What's Happening at TKMCE
				</h1>
				<p class="max-w-lg text-sm text-foreground/70 sm:text-base">
					Explore upcoming events, workshops, competitions and activities organised by clubs and
					associations at TKMCE.
				</p>
			</div>
		</section>

		<section class="mx-auto max-w-7xl px-4 py-4 sm:px-8 lg:px-12" aria-label="Events">
			<div class="flex">
				{#each tabs as tab (tab.period)}
					<TabButton
						title={tab.title}
						isActive={activePeriod === tab.period}
						onclick={() => (activePeriod = tab.period)}
					/>
				{/each}
			</div>

			<div class="mt-6" aria-live="polite" aria-busy={events.state === 'pending'}>
				{#if events.state === 'failed'}
					<p class="text-sm text-muted-foreground">{events.message}</p>
				{:else if events.state === 'success' && events.data.length === 0}
					<div class="flex items-center justify-center border border-dashed p-8">
						<p class="text-sm text-muted-foreground">
							No {activePeriod} events at the moment.
						</p>
					</div>
				{:else}
					<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{#if events.state === 'pending'}
							{#each Array.from({ length: 4 }) as _, i (i)}
								<Skeleton class="h-46 rounded-none bg-background" />
							{/each}
						{:else}
							{#each events.data as event (event.id)}
								<EventCard {event} />
							{/each}
						{/if}
					</div>
				{/if}
			</div>
		</section>
	</main>
</div>
