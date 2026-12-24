import { ValidationError } from '../../src/errors/validation-error';
import { splitOrder, SplitSettings } from '../../src/services/order-splitter';

const settings: SplitSettings = { quantityPrecision: 3, defaultStockPrice: 100 };

describe('splitOrder', () => {
	it('splits the amount by weight at the default price', () => {
		const lines = splitOrder(
			100,
			[
				{ symbol: 'AAPL', weight: 0.6 },
				{ symbol: 'TSLA', weight: 0.4 },
			],
			settings,
		);

		expect(lines).toEqual([
			{ symbol: 'AAPL', weight: 0.6, price: 100, amount: 60, quantity: 0.6 },
			{ symbol: 'TSLA', weight: 0.4, price: 100, amount: 40, quantity: 0.4 },
		]);
	});

	it('uses the partner market price over the default price', () => {
		const [line] = splitOrder(100, [{ symbol: 'TSLA', weight: 1, marketPrice: 200 }], settings);

		expect(line).toMatchObject({ price: 200, amount: 100, quantity: 0.5 });
	});

	it('rounds quantity down to the configured precision', () => {
		const portfolio = [{ symbol: 'AAPL', weight: 1, marketPrice: 3 }];

		expect(splitOrder(100, portfolio, settings)[0]?.quantity).toBe(33.333);
		expect(splitOrder(100, portfolio, { ...settings, quantityPrecision: 7 })[0]?.quantity).toBe(
			33.3333333,
		);
	});

	it('rounds amounts down to cents and never exceeds the total', () => {
		const third = 1 / 3;
		const lines = splitOrder(
			100,
			[
				{ symbol: 'A', weight: third, marketPrice: 7 },
				{ symbol: 'B', weight: third, marketPrice: 7 },
				{ symbol: 'C', weight: third, marketPrice: 7 },
			],
			settings,
		);

		lines.forEach((line) => {
			expect(line.amount).toBe(33.33);
			expect(line.quantity).toBe(4.761);
		});
	});

	it('avoids floating point errors', () => {
		const [line] = splitOrder(0.3, [{ symbol: 'AAPL', weight: 1, marketPrice: 0.1 }], settings);

		expect(line?.quantity).toBe(3);
	});

	it('supports whole-share precision', () => {
		const [line] = splitOrder(250, [{ symbol: 'AAPL', weight: 1 }], {
			...settings,
			quantityPrecision: 0,
		});

		expect(line?.quantity).toBe(2);
	});

	it('throws when the amount is too small to trade any shares', () => {
		expect(() =>
			splitOrder(0.01, [{ symbol: 'BRK.A', weight: 1, marketPrice: 700000 }], settings),
		).toThrow(new ValidationError('Amount is too small to trade any shares of BRK.A'));
	});
});
