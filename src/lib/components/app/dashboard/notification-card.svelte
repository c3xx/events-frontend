<script lang="ts">
	import { formatDateOnlyTime } from '$lib/helpers';
	import type { NotificationDataType } from '$lib/types';
	import ShapeAvatarSvg from '../shape-avatar-svg.svelte';

	let { data }: { data: NotificationDataType } = $props();
</script>

<div class="space-xs w-full rounded-sm bg-muted/50 p-xs">
	<div class="flex gap-1 text-xs text-muted-foreground">
		<div>
			{data.type == 'event-invitation'
				? 'Event Invitation'
				: data.type == 'event-approval'
					? 'Event Approval'
					: ''}
		</div>
		<div>&middot;</div>
		<div>{data.sender.organization.name}</div>
		<div class="ml-auto">{formatDateOnlyTime(data.timestamp)}</div>
	</div>
	<div class="flex items-center gap-xs py-xs">
		<ShapeAvatarSvg seed={data.sender.fullName} styleName="thumb" />
		<div class="text-sm">
			<span class="font-bold">{data.sender.fullName}</span> invited for you an event
		</div>
	</div>
</div>
