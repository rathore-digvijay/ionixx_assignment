import { z } from 'zod';

const envSchema = z.object({
	PORT: z.coerce.number().int().min(1).max(65535).default(3000),
	QUANTITY_PRECISION: z.coerce.number().int().min(0).max(10).default(3),
	DEFAULT_STOCK_PRICE: z.coerce.number().positive().default(100),
	WEIGHT_TOLERANCE: z.coerce.number().min(0).max(0.01).default(0.0001),
});

function loadConfig() {
	const result = envSchema.safeParse(process.env);
	if (!result.success) {
		throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
	}
	const env = result.data;
	return {
		port: env.PORT,
		quantityPrecision: env.QUANTITY_PRECISION,
		defaultStockPrice: env.DEFAULT_STOCK_PRICE,
		weightTolerance: env.WEIGHT_TOLERANCE,
	} as const;
}

export const config = loadConfig();
