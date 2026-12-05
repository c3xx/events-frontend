<script lang="ts">
	import type { LoadedData } from '$lib/types';
	import type { DashboardPendingApproval } from './types';
	import { loadDashboardPendingApprovals } from './service';
	import { formatDateOnlyTime } from '$lib/helpers';
	import Badge from '$lib/components/ui/badge/badge.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import { Calendar, Clock, MapPin } from '@lucide/svelte';
	import { onMount } from 'svelte';

	let approvals = $state<LoadedData<DashboardPendingApproval[]>>({
		state: 'pending',
		message: 'Loading pending approvals...'
	});

	onMount(async () => {
		try {
			approvals = {
				state: 'success',
				data: await loadDashboardPendingApprovals()
			};
		} catch (err: unknown) {
			approvals = {
				state: 'failed',
				message: err instanceof Error ? err.message : 'Failed to load pending approvals'
			};
		}
	});

	function formatFullDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString('en-IN', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	function getClubName(approval: DashboardPendingApproval): string {
		return approval.organizers.find((o) => o.role === 'host')?.organization.name ?? '';
	}
</script>

<section aria-label="Pending Event Approvals">
	<div class="mb-sm flex items-center gap-xxs">
		<h2 class="text-xl font-bold">Pending Event Approvals</h2>
		{#if approvals.state === 'success' && approvals.data.length > 0}
			<Badge
				variant="destructive"
				class="h-5 min-w-5 justify-center p-0 text-[10px]"
				aria-label="{approvals.data.length} pending approvals"
			>
				{approvals.data.length}
			</Badge>
		{/if}
	</div>

	{#if approvals.state === 'pending'}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			{#each Array.from({ length: 2 }) as _, i (i)}
				<div class="flex flex-col gap-3 rounded-lg border p-xs">
					<Skeleton class="h-5 w-3/4" />
					<Skeleton class="h-4 w-1/2" />
					<Skeleton class="h-4 w-1/3" />
					<Skeleton class="h-4 w-2/5" />
					<Skeleton class="h-9 w-full" />
				</div>
			{/each}
		</div>
	{:else if approvals.state === 'failed'}
		<p class="text-sm text-muted-foreground">{approvals.message}</p>
	{:else if approvals.data.length === 0}
		<div class="flex items-center justify-center rounded-lg border border-dashed p-8">
			<p class="text-sm text-muted-foreground">No pending event approvals</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			{#each approvals.data as approval (approval.id)}
				<div class="flex flex-col rounded-lg border bg-background p-xs">
					<div class="mb-2 flex items-start justify-between gap-2">
						<p class="text-sm font-bold">{approval.title}</p>
						<p class="shrink-0 text-xs text-muted-foreground">{getClubName(approval)}</p>
					</div>

					<div class="flex flex-col gap-1 text-xs text-muted-foreground">
						<div class="flex items-center gap-xxs">
							<Calendar size={14} aria-hidden="true" />
							<span>{formatFullDate(approval.startsAt)}</span>
						</div>
						<div class="flex items-center gap-xxs">
							<Clock size={14} aria-hidden="true" />
							<span>
								{formatDateOnlyTime(approval.startsAt)} - {formatDateOnlyTime(approval.endsAt)}
							</span>
						</div>
						<div class="flex items-center gap-xxs">
							<MapPin size={14} aria-hidden="true" />
							<span>{approval.location}</span>
						</div>
					</div>

					<!-- Navigates to the existing approval detail page -->
					<Button
						href="/approvals/{approval.id}"
						class="mt-3 w-full bg-foreground text-background hover:bg-foreground/80"
						size="sm"
					>
						view more details
					</Button>
				</div>
			{/each}
		</div>
	{/if}
</section>
