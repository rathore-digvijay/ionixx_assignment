import { z } from 'zod';

export class ValidationError extends Error {
	readonly code = 'VALIDATION_ERROR';

	constructor(message: string) {
		super(message);
		this.name = 'ValidationError';
	}

	static fromZod(error: z.ZodError): ValidationError {
		const messages = error.issues.map((issue) =>
			issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message,
		);
		return new ValidationError(messages.join('; '));
	}
}
