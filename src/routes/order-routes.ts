import { Router } from 'express';
import { createOrderHandler } from '../controllers/order-controller';

export const orderRouter = Router();

orderRouter.post('/', createOrderHandler);
