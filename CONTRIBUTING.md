# Contributing to Soroban Contract Explorer

Thanks for your interest in contributing! This guide covers everything you need to get started.

## Development Setup

```bash
# 1. Fork and clone the repo
git clone https://github.com/<your-username>/stellar-soroban-contract-explorer.git
cd stellar-soroban-contract-explorer

# 2. Install dependencies
npm install

# 3. Configure environment
cp backend/.env.example backend/.env

# 4. Start dev servers
npm run dev
```

## How to Contribute

1. Browse open issues and pick one that interests you.
2. Leave a comment on the issue to let others know you're working on it.
3. Create a branch: `git checkout -b feat/your-feature-name`
4. Make your changes and commit with a clear message.
5. Open a pull request against `main` with a description of what you changed and why.

## Code Style

- TypeScript strict mode is enabled — no `any` without justification.
- Keep functions small and focused.
- Add a `// TODO:` comment if you're leaving a stub for someone else to implement.

## Issue Complexity Labels

Issues are tagged to help you pick the right challenge:

| Label | Description |
|-------|-------------|
| `complexity: trivial` | Small fixes — good first issues |
| `complexity: medium` | Standard features or involved bug fixes |
| `complexity: high` | Complex features, new integrations, or refactors |

## Questions?

Open a GitHub Discussion or comment on the relevant issue.
