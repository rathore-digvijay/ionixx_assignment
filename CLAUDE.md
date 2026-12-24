# Project Guidelines

Order splitter API (robo-advisor POC). Node 20+, TypeScript (strict), Express 5, Zod, Jest + supertest.

## Commands

Run all before considering a task complete:

- `npm run format`
- `npm run lint`
- `npm test`
- `npm run build`

## Structure

- `src/app.ts`: Express app (imported by tests); `src/server.ts`: listen + graceful shutdown
- `src/config/`: env config, validated at startup
- `src/routes/` → `src/controllers/` → `src/services/` → `src/repositories/`
- `src/schemas/`: Zod request schemas; `src/errors/`: domain error classes; `src/middleware/`
- `tests/unit/`, `tests/integration/`: Jest only looks in `tests/`

## Coding Standards

- Never use `any`; use `unknown` and narrow it.
- Explicit return types on exported functions and service methods.
- Relative imports, no file extensions (compiles to CommonJS). Order: Node built-ins → packages → local.
- File names in kebab-case (e.g. `order-service.ts`).
- Express 5 forwards async handler errors to the error middleware; don't wrap handlers in try/catch.

## Architecture

- Thin route handlers: validate input, call a service, format the response.
- Validate all external input (body, params, query, env) with Zod at the boundary.
- Services throw domain errors (`ValidationError`, `NotFoundError`); the error middleware maps them to HTTP status codes.
- Error response shape: `{ error: { code, message } }`. All routes are under `/api/v1`.

## Domain Rules

- Money/quantity math uses `decimal.js`, never plain floats.
- Quantity is rounded **down** to `QUANTITY_PRECISION` (configurable); stock price defaults to `DEFAULT_STOCK_PRICE` (100) unless the partner supplies `marketPrice`.
- Storage is in-memory only; data must not survive a restart.
- Every request's response time (ms) is logged to the console. Never log sensitive data.

## Testing

- Unit-test services thoroughly; use the real in-memory repository rather than mocks.
- Integration tests use supertest against `app`, never a running server.
- When fixing a bug, write a failing test first.

## Workflow

- Don't modify `.env` files or commit secrets.
- Keep diffs focused; no unrelated refactors.
- Explain why a new dependency is needed before installing it.
- Keep `README.md` and `ANSWERS.md` in sync with behaviour and assumptions.
