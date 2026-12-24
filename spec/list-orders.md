# Spec: List Orders — `GET /api/v1/orders`

Returns all historic orders stored in memory, newest first. The store is empty after a restart.

## Request

`GET /api/v1/orders`. No body or query params; unknown query params are ignored.

## Response — `200 OK`

```json
{
	"count": 1,
	"orders": [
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
	]
}
```

| Field    | Meaning                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `count`  | Number of orders returned                                                                                                 |
| `orders` | All orders, newest first. Each has the same shape as the `POST /api/v1/orders` response ([create-order.md](create-order.md)) |

No orders (or after a restart):

```json
{ "count": 0, "orders": [] }
```

## Errors

| Status | Code             | When             |
| ------ | ---------------- | ---------------- |
| 500    | `INTERNAL_ERROR` | Unexpected error |

## Assumptions

- Orders are kept in memory only and are lost on restart.
- Newest first means reverse creation order.
- The list is not paginated, so the response grows with the number of stored orders. This is fine for a POC; production would add pagination.
- No filtering and no per-partner scoping (there is no authentication in this POC).
