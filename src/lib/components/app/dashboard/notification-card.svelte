<script lang="ts">
	import { formatDateOnlyTime } from '$lib/helpers';
	import type { NotificationDataType } from '$lib/types';
	import {
		CircleCheck,
		CircleX,
		ClipboardPenLine,
		FlagTriangleRight,
		MessageSquare
	} from '@lucide/svelte';
	import ShapeAvatarSvg from '../shape-avatar-svg.svelte';

	let { data }: { data: NotificationDataType } = $props();
</script>

<div class="w-full space-y-xxs rounded-sm border p-xs">
	<!-- <div class="text-xs font-medium">
		{#if data.type === 'invitation.received' || data.type === 'invitation.responded'}
			Event Invitation
		{:else}
			Request Status
		{/if}
	</div> -->
	<div class="flex items-center gap-sm text-sm">
		{#if data.type === 'invitation.received'}
			<ShapeAvatarSvg seed={data.data.senderOrganizationName} class="h-8 rounded-full" />
			<div>
				<span class="font-bold">{data.data.senderOrganizationName}</span> invited you to Co-Host the
				event
				<span class="font-bold">{data.data.eventName}</span>
			</div>
		{:else if data.type === 'invitation.responded'}
			<div class="relative h-8 w-16">
				{#if data.data.response === 'accepted'}
					<CircleCheck
						class="absolute top-1/2 left-1/2 z-30 rounded-full bg-green-500 text-background"
						size="20"
					/>
				{:else}
					<CircleX
						class="absolute top-1/2 left-1/2 z-30 rounded-full bg-red-500 text-background"
						size="20"
					/>
				{/if}
				<ShapeAvatarSvg
					seed={data.data.recipientOrganizationName}
					size={20}
					class="absolute top-1/2 left-1/2 z-20 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full "
				/>
			</div>
			<div>
				<span class="font-bold">{data.data.recipientOrganizationName}</span>
				{data.data.response} your invitation to Co-Host
				<span class="font-bold">{data.data.eventName}</span>
			</div>
		{:else if data.type === 'workflow.approval_assigned'}
			<div
				class="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 p-xxs text-primary"
			>
				<ClipboardPenLine />
			</div>
			<div>
				<span class="font-bold">{data.data.eventName}</span> needs your approval
			</div>
		{:else if data.type === 'workflow.approved'}
			<div
				class="flex h-8 w-8 items-center justify-center rounded-full bg-green-200 p-xxs text-green-600"
			>
				<CircleCheck />
			</div>
			<div>
				Your event <span class="font-bold">{data.data.eventName}</span> was approved
			</div>
		{:else if data.type === 'workflow.rejected'}
			<div class="flex flex-col gap-sm">
				<div class="flex items-center gap-sm">
					<div
						class="flex h-8 w-8 items-center justify-center rounded-full bg-red-200 p-xxs text-red-600"
					>
						<CircleX />
					</div>
					<div class="flex flex-col gap-xxxs">
						<div>Your event <span class="font-bold">{data.data.eventName}</span> was rejected</div>
					</div>
				</div>
				{#if data.data.remarks}
					<div class="flex flex-col gap-xxs rounded-lg border p-xxs">
						<div class="flex items-center space-x-xxs">
							<MessageSquare size="10" class="text-muted-foreground" />
							<div class="text-xs font-bold text-muted-foreground">{data.data.stepName}</div>
						</div>
						<div class="rounded-sm bg-muted p-xxs text-xs">
							{data.data.remarks}
						</div>
					</div>
				{/if}
			</div>
		{:else if data.type === 'workflow.step_completed'}
			<div class="flex flex-col gap-sm">
				<div class="flex items-center gap-sm">
					<div
						class="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 p-xxs text-primary"
					>
						<FlagTriangleRight />
					</div>
					<div class="flex flex-col gap-xxxs">
						<div>
							<span class="font-bold">{data.data.stepName}</span> completed for
							<span class="font-bold">{data.data.eventName}</span>
						</div>
					</div>
				</div>
				<!-- {#if data.data.remarks}
					<div class="flex flex-col gap-xxs rounded-lg border p-xxs">
						<div class="flex items-center space-x-xxs">
							<MessageSquare size="10" class="text-muted-foreground" />
							<div class="text-xs font-bold text-muted-foreground">{data.data.stepName}</div>
						</div>
						<div class="rounded-sm bg-muted p-xxs text-xs">
							{data.data.remarks}
						</div>
					</div>
				{/if} -->
			</div>
		{/if}
	</div>
	<div class="ml-auto w-fit text-xs text-muted-foreground">
		{formatDateOnlyTime(data.createdAt)}
	</div>
</div>
