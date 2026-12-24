# Spec: Create Order — `POST /api/v1/orders`

Splits a total BUY or SELL amount across a model portfolio. Returns the dollar amount and share quantity per stock, and when the order should execute. The order is stored in memory for order history.

## Configuration

| Env var               | Default  | Meaning                                                    |
| --------------------- | -------- | ---------------------------------------------------------- |
| `QUANTITY_PRECISION`  | `3`      | Max decimal places for share quantities (0–10)             |
| `DEFAULT_STOCK_PRICE` | `100`    | Price per share used when `marketPrice` is not sent        |
| `WEIGHT_TOLERANCE`    | `0.0001` | Allowed deviation when checking that weights sum to `1`    |

These are validated at startup; an invalid value stops the server.

## Request

`Content-Type: application/json`

```json
{
	"side": "BUY",
	"totalAmount": 100,
	"currency": "USD",
	"portfolio": [
		{ "symbol": "AAPL", "weight": 0.6 },
		{ "symbol": "TSLA", "weight": 0.4, "marketPrice": 200 }
	]
}
```

| Field                     | Type   | Required | Rules                                               |
| ------------------------- | ------ | -------- | --------------------------------------------------- |
| `side`                    | string | yes      | `BUY` or `SELL`                                     |
| `totalAmount`             | number | yes      | > 0, at most 2 decimal places                       |
| `currency`                | string | no       | Only `USD`; defaults to `USD`                       |
| `portfolio`               | array  | yes      | At least 1 item; weights sum to 1 (± tolerance)     |
| `portfolio[].symbol`      | string | yes      | 1–10 letters or dots, unique; trimmed and uppercased |
| `portfolio[].weight`      | number | yes      | > 0 and ≤ 1 (fraction, e.g. `0.6` = 60%)            |
| `portfolio[].marketPrice` | number | no       | > 0; overrides `DEFAULT_STOCK_PRICE`                |

## Calculation

For each portfolio item:

1. `price = marketPrice ?? DEFAULT_STOCK_PRICE`
2. `amount = totalAmount × weight`, rounded **down** to cents
3. `quantity = amount ÷ price`, rounded **down** to `QUANTITY_PRECISION` decimals

All math uses `decimal.js` (no floating-point errors). Rounding down guarantees we never buy or sell more than requested.

## Execution time

Markets are open Monday–Friday (UTC).

- Weekday → `executeAt` = now
- Saturday or Sunday → `executeAt` = next Monday 00:00 UTC

## Response — `201 Created`

```json
{
	"id": "8f0c6a1e-0f5c-4c1b-9b4e-2f7f1d1f4a10",
	"side": "BUY",
	"currency": "USD",
	"totalAmount": 100,
	"executeAt": "2026-12-24T10:00:00.000Z",
	"createdAt": "2026-12-24T10:00:00.000Z",
	"orders": [
		{ "symbol": "AAPL", "weight": 0.6, "price": 100, "amount": 60, "quantity": 0.6 },
		{ "symbol": "TSLA", "weight": 0.4, "price": 200, "amount": 40, "quantity": 0.2 }
	]
}
```

## Errors

All errors use the shape `{ "error": { "code": string, "message": string } }`.

| Status | Code               | When                                                       |
| ------ | ------------------ | ---------------------------------------------------------- |
| 400    | `VALIDATION_ERROR` | Body fails the rules above (message lists each field)       |
| 400    | `VALIDATION_ERROR` | A line's quantity rounds to 0 (amount too small for price)  |
| 400    | `INVALID_JSON`     | Body is not valid JSON                                     |
| 500    | `INTERNAL_ERROR`   | Unexpected error                                           |

## Assumptions

- Weights are fractions summing to 1, not percentages.
- Only USD is supported.
- SELL uses the same math as BUY; we hold no positions, so there is no holdings check.
- Market holidays and trading hours are out of scope; only weekends are handled, in UTC.
- Money left over from rounding down stays uninvested and is not redistributed.
- Orders are kept in memory only and are lost on restart.
