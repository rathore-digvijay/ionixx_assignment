import { Request, Response } from 'express';
import { ValidationError } from '../errors/validation-error';
import { createOrderSchema } from '../schemas/order-schema';
import { createOrder, listOrders } from '../services/order-service';

export function createOrderHandler(req: Request, res: Response): void {
	const result = createOrderSchema.safeParse(req.body);
	if (!result.success) {
		throw ValidationError.fromZod(result.error);
	}
	res.status(201).json(createOrder(result.data));
}

export function listOrdersHandler(_req: Request, res: Response): void {
	res.status(200).json(listOrders());
}
