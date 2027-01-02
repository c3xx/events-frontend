import type { PublicEventDetail } from '$lib/types';
import { mockPublicEventDetails } from './public-events.mock';

// todo: replace with the api call to `public/events/${id}` once the backend is ready
export async function loadPublicEventById(id: number): Promise<PublicEventDetail | null> {
	return mockPublicEventDetails.find((event) => event.id === id) ?? null;
}
