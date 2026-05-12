# Soroban Contract Explorer

A focused block explorer for Soroban smart contracts on the Stellar network. Where existing explorers show raw XDR, this tool decodes contract state, function call arguments, and event logs into human-readable JSON — making on-chain activity accessible to developers, auditors, and users alike.

---

## The Problem

Stellar's existing block explorers were built primarily for classic Stellar operations — payments, offers, account management. Soroban smart contracts are a fundamentally different data model, and the tooling hasn't caught up.

When you look up a Soroban contract on most explorers today, you see:

```
AAAABQAAAAEAAAAGAAAADwAAAAdCYWxhbmNlAAAAABIAAAAAAAAAAA==
```

That's a base64-encoded XDR blob. It contains real, meaningful data — a function name, an argument, a storage key — but it's completely unreadable without deep protocol knowledge.

This project decodes it:

```json
{
  "functionName": "transfer",
  "args": {
    "from": "GABC...XYZ",
    "to": "GDEF...ABC",
    "amount": "1000000000"
  }
}
```

---

## Features

| Feature | Status |
|---------|--------|
| Contract lookup by ID | ✅ Implemented |
| Decoded contract state (instance storage) | ✅ Implemented |
| Decoded event log (topics + data) | ✅ Implemented |
| Contract info (wasm hash, creation ledger) | 🔧 In progress |
| Decoded invocation history | 🔧 In progress |
| Persistent + temporary storage entries | 🔧 In progress |
| Input validation | 🔧 In progress |
| Pagination | 🔧 In progress |

---

## How It Works

The core of this project is XDR decoding. Stellar stores all Soroban contract data — state, event topics, function arguments — as XDR-encoded `ScVal` types. The Stellar SDK's `scValToNative` function converts these into plain JavaScript values.

```
ScVal (XDR binary) → scValToNative() → string | number | bigint | object | array
```

The backend fetches raw data from Stellar's Soroban RPC, applies this decoding, and serves clean JSON via a REST API. The frontend (separate repo) consumes that API and renders it.

There is no database, no authentication, and no on-chain component. This is a stateless read-only application — every request fetches live data directly from the Stellar network.

---

## Project Structure

This repository contains the backend API and shared TypeScript types.

```
.
├── backend/
│   └── src/
│       ├── soroban/          # RPC client and XDR decoding (core)
│       ├── contracts/        # Contract info and invocation history
│       ├── events/           # Contract event log
│       ├── state/            # Contract storage state
│       ├── app.module.ts
│       └── main.ts
├── shared/
│   └── src/                  # TypeScript types shared with the frontend
├── .github/
│   └── workflows/
│       └── ci.yml            # GitHub Actions — type check + build on every PR
├── ARCHITECTURE.md           # System design and data flow
├── PLAN.md                   # Build roadmap and implementation order
└── CONTRIBUTING.md           # Contributor guide
```

> The frontend lives in a separate repository: [Stellar-Soroban-Contract-Explorer-Frontend](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer-Frontend)

---

## API Reference

Base URL: `http://localhost:3001/api`

### `GET /api/contracts/:contractId`

Returns basic information about a deployed Soroban contract.

**Parameters**
- `contractId` — a 56-character Stellar contract ID (starts with `C`)

**Response**
```json
{
  "contractId": "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
  "wasmHash": "a1b2c3d4...",
  "ledger": 1234567,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### `GET /api/contracts/:contractId/state`

Returns all decoded storage entries for a contract.

**Response**
```json
[
  {
    "key": "Balance",
    "value": { "GABC...": "1000000000" },
    "durability": "instance",
    "lastModifiedLedger": 1234567
  }
]
```

**Durability types**
- `instance` — stored inside the contract instance, archived with it
- `persistent` — survives contract archival, must be explicitly extended
- `temporary` — automatically deleted after a TTL

---

### `GET /api/contracts/:contractId/events`

Returns decoded contract events.

**Query Parameters**
- `startLedger` (optional, default `0`) — only return events from this ledger onwards

**Response**
```json
[
  {
    "id": "0000000123-0000000001",
    "contractId": "CBIELTK6...",
    "topics": ["transfer", "GABC...", "GDEF..."],
    "data": "1000000000",
    "ledger": 1234568,
    "timestamp": "2024-01-15T10:31:00Z",
    "txHash": "abc123..."
  }
]
```

---

### `GET /api/contracts/:contractId/invocations`

Returns decoded function invocations for a contract.

**Response**
```json
[
  {
    "functionName": "transfer",
    "args": {
      "from": "GABC...",
      "to": "GDEF...",
      "amount": "1000000000"
    },
    "result": true,
    "txHash": "abc123...",
    "ledger": 1234568,
    "timestamp": "2024-01-15T10:31:00Z"
  }
]
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install

```bash
git clone https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer.git
cd Stellar-Soroban-Contract-Explorer
npm install
```

### Configure

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
# Testnet (default)
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org

# Mainnet (uncomment to use)
# SOROBAN_RPC_URL=https://mainnet.stellar.validationcloud.io/v1/<API_KEY>

PORT=3001
```

### Run

```bash
npm run dev
```

API is available at `http://localhost:3001/api`.

### Test a live contract

```bash
# Fetch state for a known testnet contract
curl http://localhost:3001/api/contracts/CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA/state
```

---

## Development

### Type check

```bash
cd backend && npx tsc --noEmit
```

### Build

```bash
cd backend && npx nest build
```

### CI

Every push and pull request to `main` runs the CI pipeline automatically via GitHub Actions:
1. Install dependencies
2. TypeScript type check
3. NestJS build

---

## Contributing

Contributions are welcome. Issues are tagged by complexity to help you find the right task:

| Label | Points | Description |
|-------|--------|-------------|
| `complexity: trivial` | Low | Small fixes, validation, copy changes |
| `complexity: medium` | Medium | Standard features, involved bug fixes |
| `complexity: high` | High | Complex features, new integrations |

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full workflow.

Open issues: [github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend framework | NestJS 10 |
| Language | TypeScript 5 (strict mode) |
| Blockchain SDK | `@stellar/stellar-sdk` 12 |
| RPC | Stellar Soroban RPC |
| Historical data | Stellar Horizon API |
| CI | GitHub Actions |

---

## License

MIT
