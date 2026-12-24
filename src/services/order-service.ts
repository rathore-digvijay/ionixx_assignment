import { randomUUID } from 'node:crypto';
import { config } from '../config';
import { orderRepository } from '../repositories/order-repository';
import { CreateOrderInput } from '../schemas/order-schema';
import { Order, OrderHistory } from '../types/order';
import { getExecutionTime } from './market-calendar';
import { splitOrder } from './order-splitter';

export function createOrder(input: CreateOrderInput, now: Date = new Date()): Order {
	const order: Order = {
		id: randomUUID(),
		side: input.side,
		currency: input.currency,
		totalAmount: input.totalAmount,
		executeAt: getExecutionTime(now).toISOString(),
		createdAt: now.toISOString(),
		orders: splitOrder(input.totalAmount, input.portfolio, config),
	};
	return orderRepository.save(order);
}

export function listOrders(): OrderHistory {
	const orders = orderRepository.findAll();
	return { count: orders.length, orders };
}
