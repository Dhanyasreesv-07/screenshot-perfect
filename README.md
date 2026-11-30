# SHOP LEDGER

A working, mobile-first hackathon prototype for small Indian shops. React 19, TypeScript, TanStack Start, Tailwind CSS v4, and browser localStorage. No API keys, paid AI, or backend required.

## Run locally

Install Bun, then:

```sh
bun install
bun run dev --host 0.0.0.0
```

## Demo login

- Phone: **9876543210**
- PIN: **1234**

The first login opens a populated ledger with six realistic customers. Sign-in is a tab-scoped demo session. This is not production security: anyone with these demo details or access to browser storage can access the records.

## Pages

- `/` — dashboard with derived totals and recent transactions
- `/voice` — voice recognition, editable transcript and explicit confirmation
- `/customers` — add, edit, delete, search, and individual customer ledgers
- `/transactions` — add, edit, delete, search, and type filters
- `/settings` — five interface languages and saved owner/shop profile
- `/login` — demo login

## Voice entry

Uses the native Web Speech API where available. Browser support and recognition languages vary. Microphone permission, a secure context (HTTPS or localhost), and sometimes an internet connection are required. If unsupported or permission is denied, manual entry remains available. Voice parsing is a conservative local heuristic, not an AI service. It supports the brief's English, Tamil and Hindi examples, multilingual numeric credit keywords, and common English spoken amounts. Ambiguous customers/types are left for correction. **Speech never saves a transaction automatically.**

## Data rules

Credit increases outstanding; a cash debit does not affect credit; repayment reduces outstanding. Totals are always derived from records. Overpayments are rejected. Editing/deleting a credit that backs existing repayments is prevented when it would produce a negative outstanding balance. Deleting a customer requires confirmation and removes all of that customer's transactions.

Versioned records use `shop-ledger-v1` in localStorage; settings/profile use separate keys; demo session is in sessionStorage. Clearing browser storage removes data. Data is neither encrypted nor synced across devices. Storage errors are shown; failed writes do not update the screen. The domain module is separate from the browser persistence functions so a future authenticated backend adapter can replace localStorage.

## Tests

```sh
bun run test -- --maxWorkers=2
```

Tests cover balance rules, edits/deletions, demo credentials, persistence, voice proposals and supported languages.

## Docker (local prototype)

```sh
docker build -t shop-ledger .
docker run --rm -p 8080:8080 shop-ledger
```

This image runs the development server for a hackathon demo, not a production deployment. Publish using Lovable for the managed deployment. For public GitHub, include source/configuration and the lockfile; never upload credentials, browser ledger exports, dependency folders or build output.
