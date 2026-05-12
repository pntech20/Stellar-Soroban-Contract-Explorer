# Build Plan — Soroban Contract Explorer

## Goal

A web app where anyone can paste a Soroban contract ID and immediately see decoded contract state, function invocations, and event logs — no raw XDR.

---

## Phase 1 — Backend Core

This is the critical path. The frontend is useless without decoded data.

### 1.1 SorobanService (RPC wrapper)

File: `backend/src/soroban/soroban.service.ts`

- [ ] `getContractWasmHash(contractId)` — read the `CONTRACT_INSTANCE` ledger entry, extract wasm hash
- [ ] `getEvents(contractId, startLedger)` — call `rpc.getEvents()`, decode topics and data from XDR using `scValToNative`
- [ ] `getLedgerEntries(keys)` — already wired, used by state

This service is the foundation. Everything else depends on it.

### 1.2 StateService

File: `backend/src/state/state.service.ts`

- [ ] Fetch all `CONTRACT_DATA` ledger entries for the contract
- [ ] Decode each key and value with `scValToNative`
- [ ] Tag each entry with its durability (`persistent`, `temporary`, `instance`)

Can be built in parallel with 1.3 — both depend only on `SorobanService`.

### 1.3 EventsService

File: `backend/src/events/events.service.ts`

- [ ] Call `SorobanService.getEvents`, map results to the `ContractEvent` shape
- [ ] Handle pagination via `startLedger` query param

### 1.4 ContractsService

File: `backend/src/contracts/contracts.service.ts`

- [ ] `getContractInfo` — wasm hash + creation ledger from ledger entry metadata
- [ ] `getInvocations` — query transaction history, find `InvokeHostFunction` operations, decode function name + args from XDR

> **Note on invocations:** This is the most complex piece. We need to decide between using Horizon's `/operations` endpoint (indexed, easy to query) or Stellar RPC's `getTransactions` (lower-level). Horizon is the pragmatic choice for the MVP.

---

## Phase 2 — Frontend

> The frontend lives in a separate repository: [Stellar-Soroban-Contract-Explorer-Frontend](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer-Frontend)

Once each API endpoint returns real data, the frontend wires up:

- [ ] `ContractSearch` — validate contract ID format before navigating
- [ ] `ContractDetail` — display wasm hash, creation ledger, invocations table
- [ ] `EventLog` — decoded topics + data, paginate by ledger range
- [ ] `StateViewer` — decoded key/value table, grouped by durability
- [ ] Loading skeletons and friendly error messages per page

---

## Phase 3 — Polish and Contributor Issues

Once the core works end-to-end, open well-scoped issues for contributors:

**Trivial**
- Add copy-to-clipboard on contract ID and tx hashes
- Add a "back" breadcrumb on detail pages
- Improve empty state messages

**Medium**
- Network switcher (testnet / mainnet toggle)
- Search history stored in localStorage
- Argument drill-down — click an invocation to see full decoded args

**High**
- Add a WASM inspector — show the contract's exported function signatures
- Add a diff view for state changes across ledgers
- Add caching layer (in-memory or Redis) to avoid hammering the RPC

---

## Implementation Order

```
1. SorobanService.getContractWasmHash     ← unblocks ContractsService
2. SorobanService.getEvents               ← unblocks EventsService
3. StateService.getContractState          ← independent
4. EventsService.getEvents                ← depends on (2)
5. ContractsService.getContractInfo       ← depends on (1)
6. ContractsService.getInvocations        ← hardest, do last
7. Wire frontend pages                    ← after each service is done
8. Error handling + edge cases            ← throughout
```

---

## Definition of Done (MVP)

- A user can enter any mainnet Soroban contract ID and see decoded state, events, and invocations
- No raw XDR is shown to the user anywhere
- The app works against both testnet and mainnet via env config
