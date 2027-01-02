import type { PublicEventDetail } from '$lib/types';

function hoursFromNow(hours: number, minutes = 30) {
	const date = new Date();
	date.setHours(date.getHours() + hours, minutes, 0, 0);
	return date.toISOString();
}

const LOREM_DESCRIPTION = `Lorem Ipsum Dolor Sit Amet, Consectetur Adipiscing Elit. Phasellus Sit Amet Purus Luctus, Gravida Felis Quis, Varius Augue. Aliquam Ornare Tincidunt Neque. Sed Maximus, Dolor Sed Ornare Faucibus, Felis Enim Aliquam Turpis, A Scelerisque Quam Elit Et Neque. Nam Lectus Tellus, Aliquet Id Tellus Sed, Ornare Placerat Lectus. Pellentesque Habitant Morbi Tristique Senectus Et Netus Et Malesuada Fames Ac Turpis Egestas. Duis Vitae Quam Eu Neque Interdum Accumsan Quis At Erat.

Vestibulum Vel Augue Et Elit Congue Consequat A Et Tortor. Vestibulum Imperdiet Bibendum Vestibulum. Duis Sit Amet Bibendum Orci, At Ullamcorper Sem. Fusce Sapien Enim, Gravida Eget Risus Eget, Efficitur Commodo Nisi. Mauris Sed Viverra Odio. Aenean Ac Molestie Ipsum, Id Elementum Lectus.

Phasellus Eu Gravida Erat. Morbi Tincidunt Urna Purus, Vel Mollis Leo Interdum A.`;

export const mockPublicEventDetails: PublicEventDetail[] = [
	{
		id: 1,
		title: 'Hackade',
		startsAt: hoursFromNow(-2, 30),
		endsAt: hoursFromNow(14, 0),
		organizers: [
			{ id: 1, name: 'CSI TKMCE' },
			{ id: 2, name: 'Coding Club' }
		],
		bannerUrl: null,
		venues: [
			{ id: 1, name: 'APJ Hall' },
			{ id: 2, name: 'CS Seminar Hall' }
		],
		description: LOREM_DESCRIPTION,
		coordinators: [
			{ name: 'Person 1', phone: '9XXXXXXXX' },
			{ name: 'Person 2', phone: '9XXXXXXXX' }
		],
		registrationUrl: null
	},
	{
		id: 2,
		title: 'CS Association Orientation',
		startsAt: hoursFromNow(3, 30),
		endsAt: hoursFromNow(5, 30),
		organizers: [{ id: 3, name: 'CS Association' }],
		bannerUrl: null,
		venues: [{ id: 3, name: 'Main Auditorium' }],
		description: LOREM_DESCRIPTION,
		coordinators: [{ name: 'Person 1', phone: '9XXXXXXXX' }],
		registrationUrl: null
	},
	{
		id: 3,
		title: 'L&D Orientation',
		startsAt: hoursFromNow(30, 0),
		endsAt: hoursFromNow(32, 0),
		organizers: [{ id: 4, name: 'L&D' }],
		bannerUrl: null,
		venues: [{ id: 4, name: 'APJ Park' }],
		description: LOREM_DESCRIPTION,
		coordinators: [{ name: 'Person 1', phone: '9XXXXXXXX' }],
		registrationUrl: null
	},
	{
		id: 4,
		title: 'Movie Screening',
		startsAt: hoursFromNow(54, 0),
		endsAt: hoursFromNow(57, 0),
		organizers: [{ id: 5, name: 'ACM' }],
		bannerUrl: null,
		venues: [{ id: 5, name: 'Arch Seminar Hall' }],
		description: LOREM_DESCRIPTION,
		coordinators: [{ name: 'Person 1', phone: '9XXXXXXXX' }],
		registrationUrl: null
	},
	{
		id: 5,
		title: 'Blindspot',
		startsAt: hoursFromNow(78, 0),
		endsAt: hoursFromNow(80, 0),
		organizers: [{ id: 6, name: 'Film and Drama Club' }],
		bannerUrl: null,
		venues: [{ id: 3, name: 'Main Auditorium' }],
		description: LOREM_DESCRIPTION,
		coordinators: [{ name: 'Person 1', phone: '9XXXXXXXX' }],
		registrationUrl: null
	},
	{
		id: 6,
		title: 'Intro to Git Workshop',
		startsAt: hoursFromNow(-50, 0),
		endsAt: hoursFromNow(-47, 0),
		organizers: [{ id: 2, name: 'Coding Club' }],
		bannerUrl: null,
		venues: [{ id: 2, name: 'CS Seminar Hall' }],
		description: LOREM_DESCRIPTION,
		coordinators: [{ name: 'Person 1', phone: '9XXXXXXXX' }],
		registrationUrl: null
	},
	{
		id: 7,
		title: 'Short Film Contest',
		startsAt: hoursFromNow(-122, 0),
		endsAt: hoursFromNow(-118, 0),
		organizers: [{ id: 6, name: 'Film and Drama Club' }],
		bannerUrl: null,
		venues: [{ id: 3, name: 'Main Auditorium' }],
		description: LOREM_DESCRIPTION,
		coordinators: [{ name: 'Person 1', phone: '9XXXXXXXX' }],
		registrationUrl: null
	}
];
