<script lang="ts">
	import type { NotificationDataType } from '$lib/types';
	import NotificationCard from './notification-card.svelte';

	let notifications: NotificationDataType[] = [];
</script>

<div class="rounded-lg border p-sm">
	<div class="text-md mb-xs font-bold">Notifications</div>
	<div class="space-y-2">
		{#each notifications as notification}
			<NotificationCard data={notification} />
		{/each}
	</div>
</div>
