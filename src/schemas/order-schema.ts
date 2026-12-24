import Decimal from 'decimal.js';
import { z } from 'zod';
import { config } from '../config';

const SYMBOL_PATTERN = /^[A-Z.]{1,10}$/;

const portfolioItemSchema = z.object({
	symbol: z.string().trim().toUpperCase().regex(SYMBOL_PATTERN, 'must be 1-10 letters or dots'),
	weight: z.number().gt(0).lte(1),
	marketPrice: z.number().positive().optional(),
});

type PortfolioItemInput = z.infer<typeof portfolioItemSchema>;

function hasMaxTwoDecimals(value: number): boolean {
	return new Decimal(value).decimalPlaces() <= 2;
}

function hasUniqueSymbols(items: readonly PortfolioItemInput[]): boolean {
	return new Set(items.map((item) => item.symbol)).size === items.length;
}

function weightsSumToOne(items: readonly PortfolioItemInput[]): boolean {
	const sum = items.reduce((total, item) => total.plus(item.weight), new Decimal(0));
	return sum.minus(1).abs().lte(config.weightTolerance);
}

export const createOrderSchema = z.object({
	side: z.enum(['BUY', 'SELL']),
	totalAmount: z
		.number()
		.positive()
		.refine(hasMaxTwoDecimals, 'must have at most 2 decimal places'),
	currency: z.literal('USD').default('USD'),
	portfolio: z
		.array(portfolioItemSchema)
		.min(1)
		.refine(hasUniqueSymbols, 'symbols must be unique')
		.refine(weightsSumToOne, 'weights must sum to 1'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type PortfolioItem = CreateOrderInput['portfolio'][number];
