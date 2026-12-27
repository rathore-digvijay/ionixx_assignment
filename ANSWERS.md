# Answers

## 1. Approach

I kept the solution small and split it into clear layers: route → controller → service → repository.

Steps I followed:

1. Read the problem and listed the unclear parts (rounding, weights, weekends, SELL orders).
2. Set up a basic Node + Express + TypeScript project with a health check, Jest, ESLint and Prettier.
3. Added a middleware that logs every request's response time in ms to the console.
4. Wrote a spec for each endpoint before coding it (see `spec/`).
5. Built `POST /api/v1/orders` to split an amount across a model portfolio and save the order.
6. Built `GET /api/v1/orders` to return order history.
7. Wrote unit tests for the core logic (splitter, market calendar, validation, repository) and integration tests for the endpoints.

Main design choices:

- **Validation with Zod** at the edge, so services only get clean data.
- **decimal.js for money math.** Plain JS numbers give results like `0.29 * 100 = 28.999999999999996`, which breaks rounding.
- **Pure functions** for splitting and execution time, so they are easy to test.
- **Config through env vars** (`QUANTITY_PRECISION`, `DEFAULT_STOCK_PRICE`, `WEIGHT_TOLERANCE`), so decimal places can change from 3 to 7 without code changes.
- **One error format** for every error: `{ "error": { "code", "message" } }`.

## 2. Assumptions

- Portfolio weights are fractions (0.6 = 60%) and must add up to 1.
- Only USD is supported.
- `totalAmount` can have at most 2 decimal places.
- If the partner sends `marketPrice`, it is used; otherwise the price is $100.
- The amount per stock is rounded **down** to cents, and the quantity is rounded **down** to the allowed decimal places, so we never buy or sell more than asked.
- The small amount left over after rounding is not invested.
- If a stock's amount is too small to buy any shares at the allowed precision, the request is rejected (400).
- SELL uses the same math as BUY. We don't track holdings, so there is no check that the user owns the shares.
- Markets are open Monday to Friday (UTC). Weekday orders execute right away; weekend orders execute next Monday at 00:00 UTC. Holidays and trading hours are not handled.
- Symbols are trimmed, uppercased and must be unique in a portfolio.
- Orders are stored in memory only and are lost on restart.
- Order history returns all orders, newest first, with no pagination or filters.
- There is no authentication, so all orders are visible to every caller.

## 3. Challenges

- **Unclear requirements.** I had to decide on rounding, weight format, weekend handling and SELL behaviour. I wrote these down as assumptions in the spec files.
- **Decimal precision.** Floating point errors made rounding down give wrong results, so I moved all calculations to decimal.js.
- **Validation edge case.** Zod still ran the "weights sum to 1" check on an empty portfolio, which crashed. A unit test caught it and I fixed the sum to start from zero.
- **Tooling setup.** The latest TypeScript (v6) and ts-jest needed small config changes (`moduleResolution`, `isolatedModules`) to build and test without warnings.
- **Keeping it simple.** I added and then removed features like pagination to keep the code close to what was asked.

## 4. Moving to production

- **Database** (e.g. PostgreSQL) instead of the in-memory store, behind the same repository.
- **Authentication** with an API key or OAuth per partner, and each partner only sees their own orders.
- **Pagination and filters** on order history.
- **Idempotency key** on `POST /orders` so retries don't create duplicate orders.
- **Rate limiting**, `helmet` security headers, CORS rules and HTTPS only.
- **Stricter input limits:** max portfolio size, max amounts, max request size with proper 413/415 errors.
- **Real market data:** live prices, exchange holidays, trading hours and time zones.
- **Structured logging** (e.g. pino) with request IDs, plus metrics and alerts on response times and errors.
- **Audit trail** for every order, since this is financial data.
- **CI pipeline** running lint, tests and build on every PR; Docker image for deployment; secrets in a secret manager.

## 5. LLM usage

I used **Claude (Claude Code in VS Code)** throughout the project.

- **Spec files.** I wrote a basic spec for each endpoint from the problem statement (request JSON, config values, expected response). I then improved it with Claude: it pointed out gaps such as rounding direction, weekend rules and error cases. The final specs in `spec/create-order.md` and `spec/list-orders.md` were the input for development.
- **Project rules.** I wrote a `CLAUDE.md` with coding standards. Claude reviewed it against the actual repo and found rules that didn't match, like ESM imports and a logger file that didn't exist. I kept it short and specific to this project.
- **Planning.** Before each endpoint, Claude drafted a plan from the spec. I reviewed it, answered its questions (route path, ID format, sort order) and approved or changed it.
- **Code and tests.** Claude wrote most of the code and tests from the approved plan. I reviewed every change and ran lint, tests and build each time.
- **Examples where it helped:**
  - It explained why plain floats fail for rounding down and suggested decimal.js.
  - Its tests caught the empty-portfolio crash in validation.
  - It found that `.env` was never loaded, so I added `--env-file` to the scripts.
- **Where I overruled it.** It suggested pagination for history, extra error mapping (413/415) and input limits. I removed these to keep the solution simple and listed them under production changes instead.
