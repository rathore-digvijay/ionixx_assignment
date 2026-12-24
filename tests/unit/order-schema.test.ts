import { createOrderSchema } from '../../src/schemas/order-schema';

const validInput = {
	side: 'BUY',
	totalAmount: 100,
	currency: 'USD',
	portfolio: [
		{ symbol: 'AAPL', weight: 0.6 },
		{ symbol: 'TSLA', weight: 0.4, marketPrice: 200 },
	],
};

function parse(overrides: Record<string, unknown>): ReturnType<typeof createOrderSchema.safeParse> {
	return createOrderSchema.safeParse({ ...validInput, ...overrides });
}

describe('createOrderSchema', () => {
	it('accepts a valid order', () => {
		expect(parse({}).success).toBe(true);
	});

	it('defaults currency to USD and normalises symbols', () => {
		const result = parse({ currency: undefined, portfolio: [{ symbol: ' aapl ', weight: 1 }] });

		expect(result.data?.currency).toBe('USD');
		expect(result.data?.portfolio[0]?.symbol).toBe('AAPL');
	});

	it('accepts weights within the tolerance', () => {
		const portfolio = [
			{ symbol: 'A', weight: 0.33333 },
			{ symbol: 'B', weight: 0.33333 },
			{ symbol: 'C', weight: 0.33333 },
		];

		expect(parse({ portfolio }).success).toBe(true);
	});

	it.each([
		['an unknown side', { side: 'HOLD' }],
		['a zero amount', { totalAmount: 0 }],
		['a negative amount', { totalAmount: -5 }],
		['more than 2 decimals', { totalAmount: 10.001 }],
		['a string amount', { totalAmount: '100' }],
		['an unsupported currency', { currency: 'EUR' }],
		['an empty portfolio', { portfolio: [] }],
		['weights not summing to 1', { portfolio: [{ symbol: 'AAPL', weight: 0.5 }] }],
		[
			'duplicate symbols',
			{
				portfolio: [
					{ symbol: 'AAPL', weight: 0.5 },
					{ symbol: 'aapl', weight: 0.5 },
				],
			},
		],
		['a zero weight', { portfolio: [{ symbol: 'AAPL', weight: 0 }] }],
		['a weight above 1', { portfolio: [{ symbol: 'AAPL', weight: 1.5 }] }],
		[
			'a non-positive market price',
			{ portfolio: [{ symbol: 'AAPL', weight: 1, marketPrice: 0 }] },
		],
		['an invalid symbol', { portfolio: [{ symbol: 'AAPL1', weight: 1 }] }],
		['a missing side', { side: undefined }],
	])('rejects %s', (_case, overrides) => {
		expect(parse(overrides).success).toBe(false);
	});
});
