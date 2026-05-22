# Architecture — Soroban Contract Explorer

## Overview

Soroban Contract Explorer is a stateless, read-only web application. It has no smart contracts of its own and writes nothing to the blockchain. Its sole purpose is to fetch raw on-chain data from the Stellar network and present it in a decoded, human-readable form.

```
Browser
  └── React frontend (separate repo)
        └── HTTP /api calls
              └── NestJS backend (port 3001)
                    ├── Stellar Soroban RPC  ← state, events, wasm hash
                    └── Stellar Horizon API  ← invocation history
```

Every request is live — there is no database, no cache layer, and no persistent state. The backend is a pure transformation layer: fetch XDR, decode it, return JSON.

---

## Repository Structure

This repo contains the backend API and shared TypeScript types.

```
.
├── backend/
│   └── src/
│       ├── soroban/          # RPC client and XDR decoding — the core
│       ├── contracts/        # Contract info + invocation history
│       ├── events/           # Contract event log
│       ├── state/            # Contract storage state
│       ├── types.ts          # Shared response types
│       ├── app.module.ts
│       └── main.ts
├── shared/
│   └── src/                  # TypeScript types mirrored to the frontend
├── .github/
│   └── workflows/
│       └── ci.yml
├── ARCHITECTURE.md
├── PLAN.md
├── CONTRIBUTING.md
└── README.md
```

The frontend lives in a separate repository: [Stellar-Soroban-Contract-Explorer-Frontend](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer-Frontend)

---

## Backend

### Responsibility

1. Accept a contract ID from the HTTP layer
2. Fetch the relevant raw data from Stellar RPC or Horizon
3. Decode XDR-encoded `ScVal` types into plain JavaScript values
4. Return clean, typed JSON

### Module Layout

NestJS organises the backend into feature modules. Each module owns its controller, service, and module definition.

```
app.module.ts
  ├── ContractsModule   → GET /api/contracts/:id
  │                       GET /api/contracts/:id/invocations
  ├── EventsModule      → GET /api/contracts/:id/events
  └── StateModule       → GET /api/contracts/:id/state
```

All three feature modules import `SorobanModule`, which provides `SorobanService` as a shared dependency.

---

### SorobanService — the core

`backend/src/soroban/soroban.service.ts`

This is the only file that imports `@stellar/stellar-sdk`. Every other service goes through it. Isolating the SDK here means a breaking SDK change only requires updating one file.

```
SorobanService
  ├── rpc: SorobanRpc.Server
  │     └── initialised from SOROBAN_RPC_URL env var
  │
  ├── getContractWasmHash(contractId)
  │     └── builds CONTRACT_INSTANCE ledger key
  │         calls getLedgerEntries
  │         extracts wasmHash from contractData.val().instance()
  │
  ├── getEvents(contractId, startLedger)
  │     └── calls rpc.getEvents() with contractId filter
  │         returns raw RPC event objects
  │
  ├── getLedgerEntries(...keys)
  │     └── thin wrapper around rpc.getLedgerEntries()
  │
  └── decodeScVal(val: xdr.ScVal): unknown
        └── calls scValToNative() — converts XDR to JS primitive
```

---

### XDR Decoding — the core problem

Stellar stores all Soroban contract data as XDR-encoded `ScVal` types. This is a binary format that is unreadable without protocol knowledge. The Stellar SDK's `scValToNative` function converts `ScVal` into plain JavaScript:

```
ScVal (XDR binary)
  │
  ├── scvSymbol    → string
  ├── scvString    → string
  ├── scvI128      → bigint
  ├── scvU64       → bigint
  ├── scvBool      → boolean
  ├── scvAddress   → "G..." or "C..." string
  ├── scvMap       → Record<string, unknown>
  └── scvVec       → unknown[]
```

`scValToNative` handles all of these recursively. The result is a plain JavaScript value that can be serialised directly to JSON.

This decoding is applied in three places:
- **State** — each `CONTRACT_DATA` entry's key and value
- **Events** — each event's topics array and data field
- **Invocations** — each `InvokeHostFunction` operation's function arguments

---

### StateService

`backend/src/state/state.service.ts`

Fetches the `CONTRACT_INSTANCE` ledger entry for a contract. This entry contains the contract's instance storage — a `ScMap` of key/value pairs embedded directly in the instance.

```
1. Build CONTRACT_INSTANCE ledger key using Address + xdr.LedgerKeyContractData
2. Call getLedgerEntries
3. Extract contractData.val().instance().storage()  ← ScMapEntry[]
4. For each entry: decodeScVal(key) + decodeScVal(val)
5. Tag with durability: 'instance'
6. Return ContractStateEntry[]
```

Persistent and temporary `CONTRACT_DATA` entries are separate ledger entries keyed by the contract address and a custom `ScVal` key. Fetching these requires knowing the keys in advance — this is tracked in [issue #5](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/5).

---

### EventsService

`backend/src/events/events.service.ts`

```
1. Call SorobanService.getEvents(contractId, startLedger)
2. For each raw event:
   - topics: ev.topic.map(t => decodeScVal(t))
   - data:   decodeScVal(ev.value)
3. Return ContractEvent[]
```

The Stellar RPC `getEvents` endpoint accepts a `startLedger` and optional `cursor` for pagination. Pagination support is tracked in [issue #4](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/4).

---

### ContractsService

`backend/src/contracts/contracts.service.ts`

**`getContractInfo`** (in progress — [issue #1](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/1))
```
1. Call getContractInstanceInfo(contractId)
2. Extract wasmHash and lastModifiedLedgerSeq from the contract instance entry
3. Fetch the ledger close timestamp from Horizon
4. Return ContractInfo
```

**`getInvocations`** (in progress — [issue #2](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/2))
```
1. Query Horizon /operations?type=invoke_host_function filtered by contractId
2. For each operation, decode the InvokeHostFunction XDR:
   - hostFunction.invokeContract().functionName() → string
   - hostFunction.invokeContract().args()         → ScVal[] → scValToNative[]
3. Return DecodedInvocation[]
```

Horizon is used here rather than Stellar RPC because Horizon indexes operations by contract ID. Stellar RPC's `getTransactions` requires a ledger range, making it impractical for open-ended history queries.

---

## Data Sources

| Data | Source | Endpoint / Method |
|------|--------|-------------------|
| Contract wasm hash | Stellar RPC | `getLedgerEntries` — `CONTRACT_INSTANCE` key |
| Contract instance state | Stellar RPC | `getLedgerEntries` — `CONTRACT_INSTANCE` key |
| Persistent/temporary state | Stellar RPC | `getLedgerEntries` — `CONTRACT_DATA` keys |
| Contract events | Stellar RPC | `getEvents` with contract ID filter |
| Invocation history | Horizon API | `GET /operations?type=invoke_host_function` |

---

## REST API

All routes are prefixed with `/api` (set in `main.ts`).

| Method | Path | Service method |
|--------|------|----------------|
| GET | `/api/contracts/:contractId` | `ContractsService.getContractInfo` |
| GET | `/api/contracts/:contractId/invocations` | `ContractsService.getInvocations` |
| GET | `/api/contracts/:contractId/events` | `EventsService.getEvents` |
| GET | `/api/contracts/:contractId/state` | `StateService.getContractState` |

---

## Shared Types

`backend/src/types.ts` defines the response shapes used across all services:

```typescript
ContractInfo {
  contractId: string
  wasmHash: string
  ledger: number
  createdAt: string
}

DecodedInvocation {
  functionName: string
  args: Record<string, unknown>
  result: unknown
  txHash: string
  ledger: number
  timestamp: string
}

ContractEvent {
  id: string
  contractId: string
  topics: unknown[]
  data: unknown
  ledger: number
  timestamp: string
  txHash: string
}

ContractStateEntry {
  key: string
  value: unknown
  durability: 'persistent' | 'temporary' | 'instance'
  lastModifiedLedger: number
}
```

The `shared/` package mirrors these types for the frontend to import.

---

## Environment Configuration

```bash
# backend/.env
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
PORT=3001
```

Switching between testnet and mainnet is a single env var change — no code changes required.

---

## CI Pipeline

`.github/workflows/ci.yml` runs on every push and pull request to `main`:

```
1. actions/checkout
2. actions/setup-node (Node 20)
3. npm install          ← from root workspace
4. tsc --noEmit         ← TypeScript strict mode check
5. nest build           ← full NestJS compilation
```

All steps must pass before a PR can be merged.

---

## Key Design Decisions

**No database.** Querying the RPC directly keeps the stack simple and data always fresh. Caching can be added later if RPC rate limits become a problem.

**No smart contract.** This is a read-only explorer. It reads public blockchain data the same way any HTTP client would — no on-chain deployment needed.

**Single SDK entry point.** `SorobanService` is the only file that touches `@stellar/stellar-sdk`. This makes the codebase easier to navigate for new contributors and isolates SDK upgrades to one file.

**Horizon for invocation history.** Stellar RPC's `getTransactions` requires a ledger range. Horizon's `/operations` endpoint is indexed by contract ID, making it the practical choice for open-ended history queries.

**Separate frontend repo.** The UI and API evolve independently. Contributors can work on just the frontend without cloning the backend, and vice versa.

**TypeScript strict mode.** Enabled across the entire backend. This catches null/undefined bugs at compile time rather than runtime, which matters when dealing with optional fields in RPC responses.
