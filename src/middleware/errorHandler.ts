import { NextFunction, Request, Response } from 'express';

export function notFoundHandler(req: Request, res: Response): void {
	res.status(404).json({
		error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` },
	});
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
	console.error(err);
	res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}
