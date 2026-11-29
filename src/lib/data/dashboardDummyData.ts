// ─── Dashboard dummy data ────────────────────────────────────────────────────

export type UpcomingEvent = {
	id: number;
	title: string;
	organizationName: string;
	clubName: string;
	location: string;
	startDate: string; // e.g. '06 Nov, 2026'
	endDate: string;
	startTime: string; // e.g. '4:30 pm'
	endTime: string;
	logoSeed: string; // used to generate a placeholder avatar colour
};

export type CompletedEvent = {
	id: number;
	eventName: string;
	clubName: string;
	dateCompleted: string; // e.g. '30 Oct, 2026'
};

export type Statistic = {
	label: string;
	value: number;
	variant: 'green' | 'yellow';
};

// ─── Upcoming events ──────────────────────────────────────────────────────────
export const upcomingEvents: UpcomingEvent[] = [
	{
		id: 1,
		title: 'Hackade',
		organizationName: 'CSI TKMCE',
		clubName: 'Coding Club TKMCE',
		location: 'APJ Hall, CS Seminar Hall',
		startDate: '06 Nov, 2026',
		endDate: '07 Nov, 2026',
		startTime: '4:30 pm',
		endTime: '8:00 am',
		logoSeed: 'CSI'
	},
	{
		id: 2,
		title: 'L&D Orientation',
		organizationName: 'L&D',
		clubName: 'Literature and Debate Club TKMCE',
		location: 'APJ Park',
		startDate: '06 Nov, 2026',
		endDate: '06 Nov, 2026',
		startTime: '4:45 pm',
		endTime: '8:00 am',
		logoSeed: 'LD'
	},
	{
		id: 3,
		title: 'Talk Session',
		organizationName: 'CSE Association',
		clubName: 'CSE Association',
		location: 'Arch Seminar Hall',
		startDate: '07 Nov, 2026',
		endDate: '07 Nov, 2026',
		startTime: '4:30 pm',
		endTime: '8:00 am',
		logoSeed: 'CSE'
	}
];

// ─── Statistics ────────────────────────────────────────────────────────────────
export const statistics: Statistic[] = [
	{ label: 'Completed Events', value: 6, variant: 'green' },
	{ label: 'Upcoming Events', value: 17, variant: 'yellow' }
];

// ─── Recently completed events ────────────────────────────────────────────────
export const completedEvents: CompletedEvent[] = [
	{ id: 1, eventName: 'Dread in Two', clubName: 'Coding Club', dateCompleted: '30 Oct, 2026' },
	{ id: 2, eventName: 'Code it if you can', clubName: 'CSI TKMCE', dateCompleted: '31 Oct, 2026' },
	{ id: 3, eventName: 'Code it if you can', clubName: 'CSI TKMCE', dateCompleted: '31 Oct, 2026' }
];
