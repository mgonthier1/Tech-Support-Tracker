# Problem Tracker

A browser-based app for tracking hardware and software problems, with a SQLite database for lightweight local storage.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/problem-tracker run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: SQLite via `better-sqlite3` + Drizzle ORM (stored at `/home/runner/data/problems.db`)
- Frontend: React + Vite + TanStack Query + shadcn/ui + Tailwind
- Validation: Zod (`zod/v4`), generated from OpenAPI spec
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not hand-edit)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not hand-edit)
- `artifacts/api-server/src/lib/sqlite.ts` — SQLite database setup and schema
- `artifacts/api-server/src/routes/problems.ts` — problem CRUD routes
- `artifacts/problem-tracker/src/` — React frontend

## Architecture decisions

- SQLite chosen over PostgreSQL for lightweight, zero-config local storage
- `better-sqlite3` is used synchronously (no async overhead for SQLite)
- DB file is stored in `/home/runner/data/problems.db` (persistent across restarts)
- OpenAPI-first: spec drives both frontend hooks and server-side Zod validation
- `@workspace/db` (PostgreSQL) is a declared dependency but not imported — SQLite is used instead

## Product

Track hardware and software problems with title, description, type, priority, and status. Dashboard shows summary stats. Problems can be filtered, updated, and resolved with optional resolution notes.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `better-sqlite3` requires native build — must be listed in `onlyBuiltDependencies` in `pnpm-workspace.yaml`
- Google Fonts `@import url(...)` must be the VERY FIRST line in `index.css` — before `@import "tailwindcss"`
- After OpenAPI spec changes, always run `pnpm --filter @workspace/api-spec run codegen` before editing routes

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
