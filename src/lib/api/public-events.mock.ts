import type { PublicEvent, PublicEventPeriod } from '$lib/types';

// relative to the current time, so that every event status stays visible
function hoursFromNow(hours: number) {
	const date = new Date();
	date.setHours(date.getHours() + hours, 30, 0, 0);
	return date.toISOString();
}

export const mockPublicEvents: Record<PublicEventPeriod, PublicEvent[]> = {
	upcoming: [
		{
			id: 1,
			title: 'Hackade',
			startsAt: hoursFromNow(-2),
			endsAt: hoursFromNow(14),
			organizers: [
				{ id: 1, name: 'CSI TKMCE' },
				{ id: 2, name: 'Coding Club' }
			],
			bannerUrl: null
		},
		{
			id: 2,
			title: 'CS Association Orientation',
			startsAt: hoursFromNow(3),
			endsAt: hoursFromNow(5),
			organizers: [{ id: 3, name: 'CS Association' }],
			bannerUrl: null
		},
		{
			id: 3,
			title: 'L&D Orientation',
			startsAt: hoursFromNow(30),
			endsAt: hoursFromNow(32),
			organizers: [{ id: 4, name: 'L&D' }],
			bannerUrl: null
		},
		{
			id: 4,
			title: 'Movie Screening',
			startsAt: hoursFromNow(54),
			endsAt: hoursFromNow(57),
			organizers: [{ id: 5, name: 'ACM' }],
			bannerUrl: null
		},
		{
			id: 5,
			title: 'Blindspot',
			startsAt: hoursFromNow(78),
			endsAt: hoursFromNow(80),
			organizers: [{ id: 6, name: 'Film and Drama Club' }],
			bannerUrl: null
		}
	],
	completed: [
		{
			id: 6,
			title: 'Intro to Git Workshop',
			startsAt: hoursFromNow(-50),
			endsAt: hoursFromNow(-47),
			organizers: [{ id: 2, name: 'Coding Club' }],
			bannerUrl: null
		},
		{
			id: 7,
			title: 'Short Film Contest',
			startsAt: hoursFromNow(-122),
			endsAt: hoursFromNow(-118),
			organizers: [{ id: 6, name: 'Film and Drama Club' }],
			bannerUrl: null
		}
	]
};
