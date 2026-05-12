# Soroban Contract Explorer

A block explorer focused on Soroban smart contracts on the Stellar network. Existing explorers display raw XDR — this tool decodes contract state, function call arguments, and event logs into human-readable form.

## The Problem

Stellar's existing block explorers don't decode Soroban contract data well. Developers debugging contracts, users tracking DeFi activity, and auditors reviewing on-chain behavior are all forced to read raw XDR blobs. This project fixes that.

## Features (in progress)

- **Contract Search** — look up any deployed Soroban contract by ID
- **Decoded Invocations** — function name + arguments decoded from `InvokeHostFunction` XDR
- **Event Log** — contract events with decoded topics and data
- **State Viewer** — all `CONTRACT_DATA` ledger entries decoded via `scValToNative`

## Project Structure

```
.
├── backend/         # NestJS API — fetches and decodes Soroban data via Stellar RPC
└── shared/          # Shared TypeScript types
```

> The frontend lives in a separate repository: [Stellar-Soroban-Contract-Explorer-Frontend](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer-Frontend)

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install

```bash
npm install
```

### Configure

```bash
cp backend/.env.example backend/.env
# Edit backend/.env and set SOROBAN_RPC_URL
```

### Run (development)

```bash
npm run dev
```

Backend API: http://localhost:3001/api

## API Reference

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/contracts/:contractId` | Contract info (wasm hash, creation ledger) |
| GET | `/api/contracts/:contractId/invocations` | Decoded function invocations |
| GET | `/api/contracts/:contractId/events` | Decoded contract events |
| GET | `/api/contracts/:contractId/state` | Decoded contract state entries |

## Contributing

Issues are tagged by complexity:

- **Trivial** — small fixes, typos, minor improvements
- **Medium** — standard features or involved bug fixes
- **High** — complex features or new integrations

Pick an open issue, comment to claim it, then open a PR against `main`. See [CONTRIBUTING.md](CONTRIBUTING.md) for full guidelines.

## Tech Stack

- **Backend**: NestJS, TypeScript
- **Blockchain**: `@stellar/stellar-sdk` — Soroban RPC, XDR decoding

## License

MIT
