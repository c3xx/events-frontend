<script lang="ts">
	import { goto } from '$app/navigation';
	import Button from '$lib/components/ui/button/button.svelte';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import Skeleton from '$lib/components/ui/skeleton/skeleton.svelte';
	import type { DashboardBodyResponseType, LoadedData } from '$lib/types';
	import {
		ArrowRight,
		ArrowUpRightIcon,
		Check,
		ChevronLast,
		CircleSlash,
		Clock,
		CopySlash,
		Skull,
		UsersRound,
		X
	} from '@lucide/svelte';

	let { dashboardData }: { dashboardData: LoadedData<DashboardBodyResponseType> } = $props();
</script>

{#if dashboardData.state !== 'success' || (dashboardData.state === 'success' && dashboardData.data.pendingEvents !== null)}
	<section class="flex flex-col gap-xs rounded-xl bg-muted p-xs" aria-label="Event Approval Status">
		{#if dashboardData.state === 'pending'}
			<div class="flex flex-col gap-3">
				{#each Array.from({ length: 3 }) as _, i (i)}
					<Skeleton class="h-10 w-full bg-background" />
				{/each}
			</div>
		{:else if dashboardData.state === 'failed'}
			<p class="text-sm text-muted-foreground">{dashboardData.message}</p>
		{:else if dashboardData.data.pendingEvents === null}
			<div class="flex items-center justify-center rounded-lg border border-dashed p-8">
				<p class="text-sm text-muted-foreground">Events unavailable</p>
			</div>
		{:else if dashboardData.data.pendingEvents.length === 0}
			<div class="flex items-center justify-center rounded-lg border border-dashed p-8">
				<p class="text-sm text-muted-foreground">No events to be shown here</p>
			</div>
		{:else}
			<div class="flex w-full justify-between">
				<h2 class="text-xl font-bold">Pending Approvals</h2>
				<Button
					onclick={() => {
						goto('events');
					}}
					size="sm"
					variant="ghost"><ArrowUpRightIcon /> View all</Button
				>
			</div>
			{@const events = dashboardData.data.pendingEvents}
			<div class="grid grid-cols-1 gap-3 lg:grid-cols-2">
				{#each events as event}
					<div class="flex flex-col gap-x-sm gap-y-6 rounded-lg border bg-background p-xs">
						<div class="flex items-center gap-sm">
							<div class="flex w-full flex-col">
								<span class="text-md font-bold"
									>{event.title}
									{#if event.parentEvent !== null}<span class="font-normal text-muted-foreground"
											>{event.parentEvent.title}</span
										>
									{/if}</span
								>
								<div class="flex items-center gap-xxxs text-xs text-foreground/80">
									<UsersRound size={15} />
									{#each event.organizers as organizer, i}
										<span>{organizer.name}</span>
										{#if i !== event.organizers.length - 1}
											<span>,</span>
										{/if}
									{/each}
								</div>
								<div class="my-6 flex w-full items-center">
									{#each event.steps as step, index}
										<div
											class={[
												'aspect-square rounded-full p-1 text-background',
												step.status === 'completed'
													? 'bg-emerald-600'
													: step.status === 'denied' ||
														  step.status === 'blocked' ||
														  step.status === 'overridden'
														? 'bg-red-700'
														: step.status === 'skipped'
															? 'bg-neutral-300'
															: step.status === 'active'
																? 'bg-amber-300 text-foreground'
																: step.status === 'pending'
																	? 'bg-background text-foreground'
																	: 'bg-background text-foreground'
											]}
										>
											{#if step.status === 'completed'}
												<Check size="12" strokeWidth={3} />
											{:else if step.status === 'denied'}
												<X size="12" strokeWidth={3} />
											{:else if step.status === 'skipped'}
												<ChevronLast size="12" strokeWidth={3} />
											{:else if step.status === 'active'}
												<Clock size="12" strokeWidth={3} />
												<!-- <LoaderCircle class="animate-spin" size="12" strokeWidth={3} /> -->
											{:else if step.status === 'pending'}
												<Clock size="12" strokeWidth={3} />
											{:else if step.status === 'blocked'}
												<CircleSlash size="12" strokeWidth={3} />
											{:else if step.status === 'overridden'}
												<CopySlash size="12" strokeWidth={3} />
											{:else}
												<Skull size="12" strokeWidth={3} />
											{/if}
										</div>
										{#if index !== event.steps.length - 1}
											<Separator
												class="h-0 max-w-30 flex-1 border-t border-dashed border-muted-foreground bg-transparent"
											/>
										{/if}
									{/each}
								</div>
								<span class="text-sm text-muted-foreground"
									>{#if event.steps.every((s) => s.status === 'completed' || s.status === 'skipped')}
										{'Event Request accepted'}
									{:else if event.steps.some((s) => s.status === 'blocked')}
										{@const blockedStep = event.steps.find((s) => s.status === 'denied')}
										Waiting for authorities to assign a person for
										<span class="font-bold">{blockedStep?.name}</span> step
									{:else if event.steps.some((s) => s.status === 'active')}
										{@const activeStep = event.steps.find((s) => s.status === 'active')}
										Waiting for
										<span class="font-bold text-foreground"
											>{activeStep?.pendingAssignments[0].user.fullName}'s</span
										> approval
									{/if}</span
								>
								<div class="mt-xs flex w-full justify-end">
									<Button
										onclick={() => {
											goto(`events/${event.id}/`);
										}}
										variant="ghost"
										class="cursor-pointer text-secondary-foreground hover:text-foreground has-[>svg]:px-0"
										>View details <ArrowRight /></Button
									>
								</div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</section>
{/if}
