import request from 'supertest';
import { app } from '../../src/app';

const body = {
	side: 'BUY',
	totalAmount: 100,
	currency: 'USD',
	portfolio: [
		{ symbol: 'AAPL', weight: 0.6 },
		{ symbol: 'TSLA', weight: 0.4, marketPrice: 200 },
	],
};

describe('POST /api/v1/orders', () => {
	beforeAll(() => jest.spyOn(console, 'log').mockImplementation(() => undefined));

	it.each(['BUY', 'SELL'])('creates a %s order and returns the split', async (side) => {
		const res = await request(app)
			.post('/api/v1/orders')
			.send({ ...body, side });

		expect(res.status).toBe(201);
		expect(res.body).toMatchObject({
			id: expect.any(String),
			side,
			currency: 'USD',
			totalAmount: 100,
			executeAt: expect.any(String),
			createdAt: expect.any(String),
			orders: [
				{ symbol: 'AAPL', weight: 0.6, price: 100, amount: 60, quantity: 0.6 },
				{ symbol: 'TSLA', weight: 0.4, price: 200, amount: 40, quantity: 0.2 },
			],
		});
	});

	it('returns 400 with field details for an invalid body', async () => {
		const res = await request(app)
			.post('/api/v1/orders')
			.send({ ...body, side: 'HOLD', totalAmount: -1 });

		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe('VALIDATION_ERROR');
		expect(res.body.error.message).toContain('side');
		expect(res.body.error.message).toContain('totalAmount');
	});

	it('returns 400 when the amount is too small to buy any shares', async () => {
		const res = await request(app)
			.post('/api/v1/orders')
			.send({ ...body, totalAmount: 0.01, portfolio: [{ symbol: 'AAPL', weight: 1 }] });

		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe('VALIDATION_ERROR');
	});

	it('returns 400 for malformed JSON', async () => {
		const res = await request(app)
			.post('/api/v1/orders')
			.set('Content-Type', 'application/json')
			.send('{"side": "BUY",');

		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe('INVALID_JSON');
	});

	it('returns 400 when the body is missing', async () => {
		const res = await request(app).post('/api/v1/orders');

		expect(res.status).toBe(400);
		expect(res.body.error.code).toBe('VALIDATION_ERROR');
	});
});
