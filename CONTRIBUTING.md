# Contributing to Soroban Contract Explorer

Thanks for your interest in contributing. This guide covers everything you need to get started — from setting up the project locally to getting your PR merged.

---

## What We're Building

A block explorer for Soroban smart contracts on Stellar. The core problem: existing explorers show raw XDR blobs. We decode them into human-readable JSON using the Stellar SDK's `scValToNative` function.

If you're new to Soroban, the [Stellar Developer Docs](https://developers.stellar.org/docs/smart-contracts) are a good starting point. You don't need deep protocol knowledge to contribute — most tasks are well-scoped TypeScript work.

---

## Development Setup

```bash
# 1. Fork and clone
git clone https://github.com/<your-username>/Stellar-Soroban-Contract-Explorer.git
cd Stellar-Soroban-Contract-Explorer

# 2. Install dependencies (from repo root)
npm install

# 3. Configure environment
cp backend/.env.example backend/.env
# The default SOROBAN_RPC_URL points to testnet — no changes needed to get started

# 4. Start the backend
npm run dev
```

The API will be available at `http://localhost:3001/api`.

### Verify it's working

```bash
curl http://localhost:3001/api/contracts/CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA/state
```

You should see decoded JSON, not XDR.

---

## Project Structure

```
backend/src/
├── soroban/soroban.service.ts   ← ALL Stellar SDK calls go here
├── contracts/                   ← contract info + invocation history
├── events/                      ← event log
├── state/                       ← contract storage state
└── types.ts                     ← shared response types
```

The most important file to understand is `soroban.service.ts`. It's the only file that imports `@stellar/stellar-sdk` — everything else calls through it.

---

## How to Contribute

1. **Find an issue** — browse [open issues](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/issues). Issues are tagged by complexity (see below).
2. **Comment to claim it** — leave a comment saying you're working on it so others don't duplicate effort.
3. **Create a branch** — `git checkout -b feat/your-feature-name`
4. **Implement and verify** — run `cd backend && npx tsc --noEmit` before pushing. CI will catch type errors.
5. **Open a PR** — target `main`. Include a short description of what you changed and why.

---

## Issue Complexity Labels

| Label | Description | Example |
|-------|-------------|---------|
| `complexity: trivial` | Small, self-contained changes | Add input validation, fix a type error |
| `complexity: medium` | Standard feature work | Implement a new endpoint, add pagination |
| `complexity: high` | Complex features or new integrations | Horizon query + XDR decoding, state diff view |

If you're new to the codebase, start with a `trivial` issue to get familiar with the structure.

---

## Code Standards

- **TypeScript strict mode is on** — no `any` without a comment explaining why.
- **Keep functions small** — if a function is doing more than one thing, split it.
- **All Stellar SDK calls go through `SorobanService`** — don't import `@stellar/stellar-sdk` directly in feature services.
- **Leave `// TODO:` comments** on stubs — they help the next contributor understand what's needed.
- **No console.log in committed code** — use NestJS's built-in `Logger` if you need logging.

---

## Running Checks Locally

```bash
# Type check
cd backend && npx tsc --noEmit

# Build
cd backend && npx nest build
```

CI runs both of these on every PR. Make sure they pass locally before pushing.

---

## PR Guidelines

- Keep PRs focused — one issue per PR.
- PR title should match the issue: `feat: implement getContractInfo endpoint`
- If your PR is a work in progress, open it as a draft.
- Don't force-push to a PR branch after review has started.

---

## Questions?

Open a [GitHub Discussion](https://github.com/Sunday-Explorer/Stellar-Soroban-Contract-Explorer/discussions) or comment on the relevant issue.
