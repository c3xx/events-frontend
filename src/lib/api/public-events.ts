import type { PublicEvent, PublicEventPeriod } from '$lib/types';
import { mockPublicEvents } from './public-events.mock';

// todo: replace with the api call to `public/events?period=${period}` once the backend is ready
export async function loadPublicEvents(period: PublicEventPeriod): Promise<PublicEvent[]> {
	return mockPublicEvents[period];
}
