import { getExecutionTime } from '../../src/services/market-calendar';

describe('getExecutionTime', () => {
	it.each([
		['Monday', '2026-12-21T10:15:00.000Z'],
		['Wednesday', '2026-12-23T00:00:00.000Z'],
		['Friday', '2026-12-25T23:59:59.999Z'],
	])('executes immediately on %s', (_day, now) => {
		expect(getExecutionTime(new Date(now)).toISOString()).toBe(now);
	});

	it.each([
		['Saturday', '2026-12-26T09:00:00.000Z'],
		['Sunday', '2026-12-27T23:30:00.000Z'],
	])('defers %s orders to Monday 00:00 UTC', (_day, now) => {
		expect(getExecutionTime(new Date(now)).toISOString()).toBe('2026-12-28T00:00:00.000Z');
	});

	it('handles month and year rollover', () => {
		expect(getExecutionTime(new Date('2027-01-30T12:00:00.000Z')).toISOString()).toBe(
			'2027-02-01T00:00:00.000Z',
		);
	});

	it('does not mutate the input date', () => {
		const now = new Date('2026-12-26T09:00:00.000Z');
		getExecutionTime(now);

		expect(now.toISOString()).toBe('2026-12-26T09:00:00.000Z');
	});
});
