import request from 'supertest';
import { app } from '../../src/app';

describe('GET /api/v1/health', () => {
	beforeAll(() => jest.spyOn(console, 'log').mockImplementation(() => undefined));

	it('returns 200 with status ok', async () => {
		const res = await request(app).get('/api/v1/health');

		expect(res.status).toBe(200);
		expect(res.body).toEqual({ status: 'ok' });
	});

	it('returns 404 for unknown routes', async () => {
		const res = await request(app).get('/api/v1/unknown');

		expect(res.status).toBe(404);
		expect(res.body.error.code).toBe('NOT_FOUND');
	});
});
