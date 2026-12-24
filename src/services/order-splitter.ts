import Decimal from 'decimal.js';
import { ValidationError } from '../errors/validation-error';
import { PortfolioItem } from '../schemas/order-schema';
import { OrderLine } from '../types/order';

export interface SplitSettings {
	readonly quantityPrecision: number;
	readonly defaultStockPrice: number;
}

const CENTS = 2;

/** Splits the total amount across the portfolio by weight. Amounts and quantities round down. */
export function splitOrder(
	totalAmount: number,
	portfolio: readonly PortfolioItem[],
	settings: SplitSettings,
): OrderLine[] {
	return portfolio.map((item) => toOrderLine(new Decimal(totalAmount), item, settings));
}

function toOrderLine(total: Decimal, item: PortfolioItem, settings: SplitSettings): OrderLine {
	const price = new Decimal(item.marketPrice ?? settings.defaultStockPrice);
	const amount = total.times(item.weight).toDecimalPlaces(CENTS, Decimal.ROUND_DOWN);
	const quantity = toQuantity(amount, price, settings.quantityPrecision);

	if (quantity.isZero()) {
		throw new ValidationError(`Amount is too small to trade any shares of ${item.symbol}`);
	}

	return {
		symbol: item.symbol,
		weight: item.weight,
		price: price.toNumber(),
		amount: amount.toNumber(),
		quantity: quantity.toNumber(),
	};
}

function toQuantity(amount: Decimal, price: Decimal, precision: number): Decimal {
	return amount.dividedBy(price).toDecimalPlaces(precision, Decimal.ROUND_DOWN);
}
