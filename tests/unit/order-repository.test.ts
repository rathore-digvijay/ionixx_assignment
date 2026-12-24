import { InMemoryOrderRepository } from '../../src/repositories/order-repository';
import { Order } from '../../src/types/order';

function makeOrder(id: string): Order {
	return {
		id,
		side: 'BUY',
		currency: 'USD',
		totalAmount: 100,
		executeAt: '2026-12-24T10:00:00.000Z',
		createdAt: '2026-12-24T10:00:00.000Z',
		orders: [],
	};
}

describe('InMemoryOrderRepository', () => {
	it('returns an empty list when no orders are stored', () => {
		expect(new InMemoryOrderRepository().findAll()).toEqual([]);
	});

	it('returns all orders newest first', () => {
		const repository = new InMemoryOrderRepository();
		['a', 'b', 'c'].forEach((id) => repository.save(makeOrder(id)));

		expect(repository.findAll().map((order) => order.id)).toEqual(['c', 'b', 'a']);
	});

	it('returns a copy that does not affect the store', () => {
		const repository = new InMemoryOrderRepository();
		repository.save(makeOrder('a'));

		repository.findAll().pop();

		expect(repository.findAll()).toHaveLength(1);
	});
});
