export type OrderSide = 'BUY' | 'SELL';

export interface OrderLine {
	readonly symbol: string;
	readonly weight: number;
	readonly price: number;
	readonly amount: number;
	readonly quantity: number;
}

export interface Order {
	readonly id: string;
	readonly side: OrderSide;
	readonly currency: string;
	readonly totalAmount: number;
	readonly executeAt: string;
	readonly createdAt: string;
	readonly orders: readonly OrderLine[];
}

export interface OrderHistory {
	readonly count: number;
	readonly orders: readonly Order[];
}
