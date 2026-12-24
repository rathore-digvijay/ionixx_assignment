import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { responseTime } from './middleware/responseTime';
import { healthRouter } from './routes/health.routes';

export const app = express();

app.use(responseTime);
app.use(express.json());

app.use('/api/v1/health', healthRouter);

app.use(notFoundHandler);
app.use(errorHandler);
