const SUNDAY = 0;
const SATURDAY = 6;

/**
 * Markets are open Monday-Friday (UTC). Orders placed on a weekday execute immediately;
 * weekend orders execute at the start of the next Monday.
 */
export function getExecutionTime(now: Date): Date {
	const day = now.getUTCDay();
	if (day === SATURDAY) return startOfUtcDay(now, 2);
	if (day === SUNDAY) return startOfUtcDay(now, 1);
	return new Date(now);
}

function startOfUtcDay(date: Date, daysToAdd: number): Date {
	return new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + daysToAdd),
	);
}
