# Architecture — Soroban Contract Explorer

## Overview

A read-only web application. It has no smart contracts of its own — it reads public data from the Stellar blockchain and presents it in a decoded, human-readable form.

```
Browser
  └── React frontend (port 3000)
        └── /api proxy
              └── NestJS backend (port 3001)
                    └── Stellar Soroban RPC
```

---

## Monorepo Structure

```
.
├── frontend/        # React + Vite + TypeScript
├── backend/         # NestJS REST API
└── shared/          # TypeScript types shared between frontend and backend
```

The `shared` package enforces the API contract at compile time — if the backend changes a response shape, the frontend will fail to build.

---

## Backend

### Responsibility

Fetch raw data from Stellar RPC, decode XDR into plain JSON, serve it via REST.

### Module Layout

```
backend/src/
├── soroban/
│   ├── soroban.module.ts
│   └── soroban.service.ts     ← single point of contact with Stellar SDK
├── contracts/
│   ├── contracts.module.ts
│   ├── contracts.controller.ts
│   └── contracts.service.ts
├── events/
│   ├── events.module.ts
│   ├── events.controller.ts
│   └── events.service.ts
├── state/
│   ├── state.module.ts
│   ├── state.controller.ts
│   └── state.service.ts
├── app.module.ts
└── main.ts
```

### SorobanService

The only module that imports `@stellar/stellar-sdk`. All other services go through it. This keeps the Stellar SDK isolated — if the SDK changes, only one file needs updating.

```
SorobanService
  ├── rpc: SorobanRpc.Server        ← initialized from SOROBAN_RPC_URL env var
  ├── getContractWasmHash()         ← reads CONTRACT_INSTANCE ledger entry
  ├── getEvents()                   ← calls rpc.getEvents(), decodes XDR
  └── getLedgerEntries()            ← raw ledger entry fetch, used by StateService
```

### XDR Decoding

The core technical challenge. Stellar stores all contract data as XDR-encoded `ScVal` types. We use `scValToNative` from the Stellar SDK to convert them to plain JavaScript values:

```
ScVal (XDR) → scValToNative() → string | number | bigint | object | array
```

This applies to:
- Contract state keys and values
- Event topics and data
- Function call arguments in `InvokeHostFunction` operations

### REST API

| Method | Path | Handler |
|--------|------|---------|
| GET | `/api/contracts/:contractId` | `ContractsController.getContractInfo` |
| GET | `/api/contracts/:contractId/invocations` | `ContractsController.getInvocations` |
| GET | `/api/contracts/:contractId/events` | `EventsController.getEvents` |
| GET | `/api/contracts/:contractId/state` | `StateController.getState` |

---

## Frontend

### Responsibility

Provide a clean UI for searching contracts and browsing decoded data.

### Page Layout

```
/                              → ContractSearch   (search form)
/contract/:contractId          → ContractDetail   (info + invocations)
/contract/:contractId/events   → EventLog         (decoded event list)
/contract/:contractId/state    → StateViewer      (decoded state table)
```

### Data Flow

```
Page component
  └── useEffect → api.ts fetch → /api/...
        └── JSON response (typed via shared/)
              └── setState → render table/list
```

All API calls go through `frontend/src/lib/api.ts` — a thin typed wrapper around `fetch`. No external HTTP client library needed.

---

## Shared Types

```typescript
ContractInfo         // contractId, wasmHash, ledger, createdAt
DecodedInvocation    // functionName, args, result, txHash, ledger, timestamp
ContractEvent        // id, contractId, topics[], data, ledger, timestamp, txHash
ContractStateEntry   // key, value, durability, lastModifiedLedger
```

These are the only types that cross the frontend/backend boundary.

---

## Data Sources

| Data | Source | Method |
|------|--------|--------|
| Contract wasm hash | Stellar RPC | `getLedgerEntries` on `CONTRACT_INSTANCE` key |
| Contract state | Stellar RPC | `getLedgerEntries` on all `CONTRACT_DATA` keys |
| Contract events | Stellar RPC | `getEvents` with contract ID filter |
| Invocation history | Horizon API | `/operations?type=invoke_host_function&contract=...` |

> Horizon is used for invocation history because Stellar RPC does not index historical transactions by contract ID. Horizon has this indexed and queryable.

---

## Environment Configuration

```bash
# backend/.env
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org   # or mainnet RPC
PORT=3001
```

No database. No auth. No write operations. The app is stateless — every request fetches live data from the RPC.

---

## Key Design Decisions

**No database** — querying the RPC directly keeps the stack simple and the data always fresh. Caching can be added later if RPC rate limits become a problem.

**No smart contract** — this is a read-only explorer. It reads public blockchain data the same way any HTTP client would.

**Horizon for invocations** — Stellar RPC's `getTransactions` requires knowing ledger ranges. Horizon's `/operations` endpoint is indexed by contract ID, making it the practical choice for the MVP.

**Shared types package** — prevents the frontend and backend from drifting out of sync silently. A breaking API change is a compile error, not a runtime bug.
