import { NextFunction, Request, Response } from 'express';

/** Logs each request's response time in milliseconds to the console. */
export function responseTime(req: Request, res: Response, next: NextFunction): void {
	const start = process.hrtime.bigint();

	res.on('finish', () => {
		const ms = Number(process.hrtime.bigint() - start) / 1e6;
		console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${ms.toFixed(3)}ms`);
	});

	next();
}
