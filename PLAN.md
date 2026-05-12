# Build Plan — Soroban Contract Explorer

## Goal

A web app where anyone can paste a Soroban contract ID and immediately see decoded contract state, function invocations, and event logs — no raw XDR, no protocol knowledge required.

---

## Current Status

| Component | Status |
|-----------|--------|
| Project scaffold | ✅ Done |
| SorobanService — RPC connection + wasm hash | ✅ Done |
| StateService — instance storage decoding | ✅ Done |
| EventsService — event log decoding | ✅ Done |
| ContractsService — contract info endpoint | 🔧 In progress ([#1](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/1)) |
| ContractsService — invocation history | 🔧 In progress ([#2](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/2)) |
| Input validation | 🔧 In progress ([#3](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/3)) |
| Pagination | 🔧 In progress ([#4](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/4)) |
| Persistent + temporary state entries | 🔧 In progress ([#5](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/5)) |
| Frontend | 🔧 Separate repo |

---

## Phase 1 — Backend Core ✅ In Progress

This is the critical path. The frontend is useless without decoded data.

### 1.1 SorobanService ✅ Done

File: `backend/src/soroban/soroban.service.ts`

- [x] `getContractWasmHash(contractId)` — read the `CONTRACT_INSTANCE` ledger entry, extract wasm hash
- [x] `getEvents(contractId, startLedger)` — call `rpc.getEvents()`, return raw event objects
- [x] `getLedgerEntries(...keys)` — thin wrapper around `rpc.getLedgerEntries()`
- [x] `decodeScVal(val)` — wraps `scValToNative`, used by all other services

### 1.2 StateService ✅ Done

File: `backend/src/state/state.service.ts`

- [x] Fetch `CONTRACT_INSTANCE` ledger entry
- [x] Extract instance storage map and decode each key/value with `scValToNative`
- [x] Tag each entry with durability `'instance'`
- [ ] Fetch persistent `CONTRACT_DATA` entries ([#5](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/5))
- [ ] Fetch temporary `CONTRACT_DATA` entries ([#5](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/5))

### 1.3 EventsService ✅ Done

File: `backend/src/events/events.service.ts`

- [x] Call `SorobanService.getEvents`, decode topics and data via `decodeScVal`
- [x] Map to `ContractEvent` response shape
- [ ] Add cursor-based pagination ([#4](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/4))

### 1.4 ContractsService 🔧 In Progress

File: `backend/src/contracts/contracts.service.ts`

**`getContractInfo`** ([#1](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/1))
- [ ] Reuse `getContractWasmHash` from `SorobanService`
- [ ] Extract `lastModifiedLedgerSeq` as creation ledger
- [ ] Return `ContractInfo` shape

**`getInvocations`** ([#2](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/2))
- [ ] Query Horizon `/operations?type=invoke_host_function` filtered by contract ID
- [ ] Decode function name from `hostFunction.invokeContract().functionName()`
- [ ] Decode args from `hostFunction.invokeContract().args()` using `scValToNative`
- [ ] Return `DecodedInvocation[]`

### 1.5 Input Validation 🔧 In Progress ([#3](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues/3))

- [ ] Validate contract ID is a 56-character base32 string starting with `C`
- [ ] Return HTTP 400 with a clear message for invalid IDs
- [ ] Return HTTP 404 when a valid ID has no on-chain data

---

## Phase 2 — Frontend

> The frontend lives in a separate repository: [Stellar-Soroban-Contract-Explorer-Frontend](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer-Frontend)

Once each API endpoint returns real data, the frontend wires up:

- [ ] `ContractSearch` — search form, validates contract ID format before navigating
- [ ] `ContractDetail` — wasm hash, creation ledger, recent invocations table
- [ ] `EventLog` — decoded topics + data, paginate by ledger range
- [ ] `StateViewer` — decoded key/value table, grouped by durability
- [ ] Loading skeletons and friendly error messages per page

---

## Phase 3 — Polish

Once the core works end-to-end, these are good contributor tasks:

**Trivial**
- Copy-to-clipboard on contract ID and tx hashes
- Breadcrumb navigation on detail pages
- Better empty state messages

**Medium**
- Network switcher (testnet / mainnet toggle)
- Search history in localStorage
- Argument drill-down — click an invocation to see full decoded args as JSON

**High**
- WASM inspector — show the contract's exported function signatures
- State diff view — compare state across two ledger heights
- In-memory caching layer to reduce RPC calls on repeated lookups

---

## Implementation Order

```
✅ 1. SorobanService.getContractWasmHash     ← foundation
✅ 2. SorobanService.getEvents               ← unblocks EventsService
✅ 3. StateService.getContractState          ← instance storage working
✅ 4. EventsService.getEvents                ← event decoding working
   5. ContractsService.getContractInfo       ← depends on (1)       [issue #1]
   6. Input validation                       ← hardens all endpoints [issue #3]
   7. ContractsService.getInvocations        ← Horizon + XDR        [issue #2]
   8. Pagination on events                   ← UX improvement       [issue #4]
   9. Persistent + temporary state           ← completes state view  [issue #5]
  10. Frontend wiring                        ← separate repo
```

---

## Definition of Done (MVP)

- A user can enter any Soroban contract ID and see decoded state, events, and invocations
- No raw XDR is shown to the user anywhere
- The API returns HTTP 400 for malformed contract IDs and HTTP 404 for contracts not found
- The app works against both testnet and mainnet via a single env var change
- CI passes on every PR
