import { NextFunction, Request, Response } from 'express';
import { ValidationError } from '../errors/validation-error';

export function notFoundHandler(req: Request, res: Response): void {
	res.status(404).json({
		error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` },
	});
}

// Express identifies error middleware by its 4 parameters, so `_next` must stay.
export function errorHandler(
	err: unknown,
	_req: Request,
	res: Response,
	_next: NextFunction,
): void {
	if (err instanceof ValidationError) {
		res.status(400).json({ error: { code: err.code, message: err.message } });
		return;
	}
	if (isJsonParseError(err)) {
		res.status(400).json({
			error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON' },
		});
		return;
	}
	console.error(err);
	res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}

function isJsonParseError(err: unknown): boolean {
	return err instanceof SyntaxError && 'type' in err && err.type === 'entity.parse.failed';
}
