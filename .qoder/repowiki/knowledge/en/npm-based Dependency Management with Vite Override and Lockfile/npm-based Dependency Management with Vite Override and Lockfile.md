---
kind: dependency_management
name: npm-based Dependency Management with Vite Override and Lockfile
category: dependency_management
scope:
    - '**'
source_files:
    - package.json
    - package-lock.json
    - .gitignore
    - vercel.json
    - .github/copilot-instructions.md
---

## System / Approach

The repository uses **npm** as its package manager for both the frontend (Vite + React) and the Node.js backend. Dependencies are declared in a single `package.json` at the repository root, and deterministic installs are enforced via a committed `package-lock.json` (lockfileVersion 3). There is no monorepo tooling (no `pnpm-workspace.yaml`, no Lerna, no Turborepo); the project is a flat npm package.

## Key Files

- `package.json` — declares runtime dependencies (`react`, `@mui/material`, `bootstrap`, `react-router-dom`, `node-fetch`, etc.), devDependencies (`vite`, `eslint`, `@vitejs/plugin-react`, TypeScript types), and scripts (`dev`, `build`, `lint`, `preview`).
- `package-lock.json` — committed lockfile pinning every transitive dependency to an exact version resolved from the public npm registry (`https://registry.npmjs.org/...`).
- `.gitignore` — excludes `node_modules`, `dist`, `dist-ssr`, `.env*`, and `.vercel`; lockfiles are explicitly treated as generated/machine-managed by Copilot instructions.
- `vercel.json` — deployment configuration; rewrites `/api/(.*)` to serverless handlers and all other routes to `index.html` (SPA fallback).
- `.github/copilot-instructions.md` — documents that `dist/`, lockfiles, `.vercel`, and environment files are machine-managed artifacts.

## Architecture and Conventions

1. **Single-package layout.** All dependencies live under one `package.json`; there is no per-module or per-environment manifest.
2. **Runtime vs. build-time separation.** Runtime libraries (React, MUI, Bootstrap, react-router-dom, node-fetch, react-markdown, react-social-icons, react-countdown) go under `dependencies`; tooling (Vite, ESLint, React type definitions, Vite React plugin) goes under `devDependencies`. The backend code (`server.cjs`, `local-api.mjs`, `api/*.js`) runs on Node without additional runtime packages beyond what's declared.
3. **Vite replacement via override.** The project pins `vite` to `npm:rolldown-vite@7.2.5` using both a direct entry in `devDependencies` and an `overrides` block. This forces the standard `vite` package name to resolve to the Rolldown-backed fork, ensuring reproducible builds across environments.
4. **Public npm registry only.** All resolved URLs in `package-lock.json` point at `https://registry.npmjs.org/`; no private registries, scoped registries, or vendored third-party code are configured.
5. **Lockfile is authoritative.** The lockfile is committed alongside source, so CI and local installs should produce identical trees. The Copilot instructions state: "Treat `dist/`, lockfiles, `.vercel`, and environment files as generated or machine-managed. Do not hand-edit build output; update source and regenerate artifacts only when the task requires it."
6. **No vendoring strategy.** `node_modules` is gitignored; third-party code is never checked in.

## Conventions and Constraints

- **Package manager:** npm is the documented and used toolchain (scripts use `npm run ...`; README instructs `npm run dev`; Copilot instructions reference `npm install`, `npm run dev`, `npm run lint`, `npm run build`, `npm run preview`).
- **Version ranges:** All dependencies use caret (`^`) ranges against major versions (e.g. `"react": "^19.2.0"`, `"@mui/material": "^7.3.6"`), allowing minor/patch updates while holding majors fixed. The sole exception is the `vite` override, which pins an exact version (`npm:rolldown-vite@7.2.5`).
- **Deterministic installs:** `package-lock.json` is committed and must be regenerated (not hand-edited) when dependencies change.
- **Private registries / vendoring:** Not used. No `.npmrc`, no `resolutions`, no `yarn.lock`, no `pnpm-lock.yaml`, no `vendor/` directory, and no `GOPRIVATE` or Go module files exist.
- **Deployment:** Vercel consumes the same `package.json`/`package-lock.json`; `vercel.json` handles routing but does not declare additional build/install hooks.