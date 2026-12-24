import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { responseTime } from './middleware/response-time';
import { healthRouter } from './routes/health-routes';
import { orderRouter } from './routes/order-routes';

export const app = express();

app.use(responseTime);
app.use(express.json());

app.use('/api/v1/health', healthRouter);
app.use('/api/v1/orders', orderRouter);

app.use(notFoundHandler);
app.use(errorHandler);
