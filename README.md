# Order Splitter API

Robo-advisor order splitter proof-of-concept (Node.js, Express, TypeScript).

## Getting started

```bash
npm install
cp .env.example .env   # required: dev/start load it via --env-file
npm run dev            # watch mode
npm run build && npm start
npm test
```

Health check: `curl http://localhost:3000/api/v1/health`

## Configuration

| Env var               | Default  | Meaning                                         |
| --------------------- | -------- | ----------------------------------------------- |
| `PORT`                | `3000`   | HTTP port                                       |
| `QUANTITY_PRECISION`  | `3`      | Max decimal places for share quantities (0–10)  |
| `DEFAULT_STOCK_PRICE` | `100`    | Price used when `marketPrice` is not sent       |
| `WEIGHT_TOLERANCE`    | `0.0001` | Allowed deviation when weights are summed to 1  |

## Endpoints

### Create order — `POST /api/v1/orders`

```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H 'Content-Type: application/json' \
  -d '{
    "side": "BUY",
    "totalAmount": 100,
    "portfolio": [
      { "symbol": "AAPL", "weight": 0.6 },
      { "symbol": "TSLA", "weight": 0.4, "marketPrice": 200 }
    ]
  }'
```

Returns `201` with the amount and quantity per stock and `executeAt`. Full contract: [spec/create-order.md](spec/create-order.md).

### List orders — `GET /api/v1/orders`

```bash
curl http://localhost:3000/api/v1/orders
```

Returns `200` with all stored orders, newest first: `{ count, orders }`. Full contract: [spec/list-orders.md](spec/list-orders.md).

## Dependencies

| Package      | Why                                         |
| ------------ | ------------------------------------------- |
| `express`    | HTTP server and routing                     |
| `zod`        | Request body and env validation             |
| `decimal.js` | Exact decimal math for amounts and quantities |

Dev: TypeScript, tsx (dev server), Jest + ts-jest + supertest (tests), ESLint + Prettier.

