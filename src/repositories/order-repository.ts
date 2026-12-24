import { Order } from '../types/order';

/** Keeps orders in process memory; data is intentionally lost on restart. */
export class InMemoryOrderRepository {
	private readonly orders = new Map<string, Order>();

	save(order: Order): Order {
		this.orders.set(order.id, order);
		return order;
	}

	/** Returns all orders, newest first. */
	findAll(): Order[] {
		return [...this.orders.values()].reverse();
	}
}

export const orderRepository = new InMemoryOrderRepository();
