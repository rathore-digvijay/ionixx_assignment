import request from 'supertest';
import { app } from '../../src/app';

const body = {
	side: 'BUY',
	totalAmount: 100,
	portfolio: [
		{ symbol: 'AAPL', weight: 0.6 },
		{ symbol: 'TSLA', weight: 0.4, marketPrice: 200 },
	],
};

describe('GET /api/v1/orders', () => {
	beforeAll(() => jest.spyOn(console, 'log').mockImplementation(() => undefined));

	it('returns an empty list when no orders exist', async () => {
		const res = await request(app).get('/api/v1/orders');

		expect(res.status).toBe(200);
		expect(res.body).toEqual({ count: 0, orders: [] });
	});

	it('returns all orders newest first, matching the POST responses', async () => {
		const created = [];
		for (const totalAmount of [100, 200, 300]) {
			const res = await request(app)
				.post('/api/v1/orders')
				.send({ ...body, totalAmount });
			created.push(res.body);
		}

		const res = await request(app).get('/api/v1/orders');

		expect(res.status).toBe(200);
		expect(res.body).toEqual({ count: 3, orders: created.reverse() });
	});
});
