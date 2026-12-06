# Collaboration Guidelines

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [copilot-instructions.md](file://.github/copilot-instructions.md)
- [package.json](file://package.json)
- [rate-limits.md](file://rate-limits.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document defines the collaboration guidelines for developing and contributing to the Tonicist Association website. It covers branching strategy, commit conventions, pull request workflows, code review quality gates, approval processes, AI assistance with GitHub Copilot, documentation standards, communication protocols, issue reporting, templates, conflict handling, merge strategies, and release management. The guidance is grounded in the repository’s actual setup: a Vite-based React application deployed on Vercel, with serverless API handlers, a Gist-backed content model, and an assistant integration that proxies requests to Groq.

## Project Structure
The repository follows a clear separation between client-side React code, serverless API handlers, static assets, tests, and configuration:

- Client application under `src/`, including views, components, styles, and utilities.
- Serverless API handlers under `api/`.
- Static files under `public/`.
- Tests under `tests/`.
- Configuration and deployment metadata at the repository root.

```mermaid
graph TB
subgraph "Client"
SRC["src/"]
PUBLIC["public/"]
INDEX["index.html"]
end
subgraph "Serverless API"
API["api/"]
LOCAL_API["local-api.mjs"]
VERCEL_JSON["vercel.json"]
end
subgraph "Build and Tooling"
PKG["package.json"]
VITE["vite.config.js"]
ESLINT["eslint.config.js"]
end
subgraph "Tests"
TESTS["tests/"]
end
subgraph "Documentation"
README["README.md"]
COPILOT[".github/copilot-instructions.md"]
RATE_LIMITS["rate-limits.md"]
end
SRC --> PUBLIC
SRC --> API
LOCAL_API --> API
VERCEL_JSON --> API
PKG --> VITE
PKG --> ESLINT
TESTS --> LOCAL_API
README --> COPILOT
COPILOT --> RATE_LIMITS
```

**Diagram sources**
- [README.md:1-21](file://README.md#L1-L21)
- [copilot-instructions.md:1-23](file://.github/copilot-instructions.md#L1-L23)
- [package.json:1-41](file://package.json#L1-L41)

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [copilot-instructions.md:1-23](file://.github/copilot-instructions.md#L1-L23)
- [package.json:1-41](file://package.json#L1-L41)

## Core Components
The collaboration workflow centers around these core areas:

- Development environment and commands.
- Content contract backed by a GitHub Gist.
- Serverless API endpoints.
- Assistant integration via Groq.
- Build, lint, test, and preview tooling.

Key responsibilities:

- Developers run local development using Vite and validate changes with lint, build, and focused tests.
- Contributors must preserve the Gist-backed content schema and update all consumers when changing it.
- Secrets and environment variables are managed outside the client and never committed.
- Changes should be small, coherent, and validated against affected surfaces.

**Section sources**
- [copilot-instructions.md:24-45](file://.github/copilot-instructions.md#L24-L45)
- [copilot-instructions.md:67-95](file://.github/copilot-instructions.md#L67-L95)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [copilot-instructions.md:120-124](file://.github/copilot-instructions.md#L120-L124)
- [copilot-instructions.md:148-155](file://.github/copilot-instructions.md#L148-L155)

## Architecture Overview
The application uses a client-rendered React UI served by Vite and deployed to Vercel. Public routes read content from a single Gist JSON document through serverless API handlers. Admin operations authenticate and persist updates back to the same Gist. The assistant endpoint proxies conversation messages to Groq while keeping secrets server-side.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant App as "React App"
participant API as "Serverless API"
participant Gist as "GitHub Gist"
participant Groq as "Groq API"
Browser->>Vite : Request site
Vite-->>Browser : SPA shell
App->>API : GET /api/get-gist
API->>Gist : Read content
Gist-->>API : JSON content
API-->>App : Content payload
App->>API : POST /api/update-visitCount
API->>API : Update counter service
Note over App,Groq : Assistant flow
App->>API : POST /api/assistant-response
API->>Groq : Chat completions
Groq-->>API : Assistant reply
API-->>App : Safe Markdown response
```

**Diagram sources**
- [copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)
- [copilot-instructions.md:105-124](file://.github/copilot-instructions.md#L105-L124)

## Detailed Component Analysis

### Branching Strategy
Recommended branches:

- `main`: Stable production branch. Only merged after successful review and checks.
- `feature/<short-description>`: New features or enhancements.
- `fix/<short-description>`: Bug fixes.
- `docs/<short-description>`: Documentation-only changes.
- `chore/<short-description>`: Maintenance tasks such as dependency updates or configuration tweaks.

Rules:

- Keep branches short-lived.
- Rebase frequently onto `main` to minimize conflicts.
- Use descriptive branch names that reflect the change type and purpose.
- Avoid long-running feature branches; split large work into smaller PRs.

### Commit Message Conventions
Use concise, meaningful commit messages that explain what changed and why. Recommended structure:

- Type: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`.
- Scope: Optional area such as `admin`, `api`, `assistant`, `routes`, `styles`.
- Subject: Short summary in imperative mood.
- Body: Explain motivation, impact, and validation steps.
- Breaking changes: Clearly note if the Gist schema, API contract, or route behavior changes.

Examples of acceptable patterns:

- `feat(admin): add new editor for resources section`
- `fix(api): handle non-JSON GitHub responses gracefully`
- `docs: update copilot instructions for assistant grounding`
- `chore(deps): update React Router to v7`

Validation expectations:

- For JavaScript or JSX changes, run lint and build.
- For UI changes, inspect desktop and mobile behavior.
- For Gist schema or admin changes, verify every reader and editor involved.

**Section sources**
- [copilot-instructions.md:136-155](file://.github/copilot-instructions.md#L136-L155)

### Pull Request Process
Pull request workflow:

1. Create a feature, fix, docs, or chore branch from `main`.
2. Implement the smallest coherent change.
3. Run local checks: install dependencies, start dev server, lint, build, preview, and run focused tests.
4. Update relevant documentation if the change affects project contracts.
5. Open a pull request with a clear description, linked issues, and validation notes.
6. Address review feedback promptly.
7. Ensure approvals and required checks pass before merging.

PR checklist:

- Does the change solve the stated problem?
- Are there any breaking changes to routes, Gist schema, or API endpoints?
- Have you updated affected consumers and editors?
- Have you tested locally and reviewed UI across devices?
- Are secrets and environment variables handled securely?
- Is documentation updated when necessary?

**Section sources**
- [copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)
- [copilot-instructions.md:67-95](file://.github/copilot-instructions.md#L67-L95)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [copilot-instructions.md:148-155](file://.github/copilot-instructions.md#L148-L155)

### Code Review Checklist
Reviewers should verify:

- Correctness and alignment with requirements.
- Preservation of the Gist-backed content contract.
- Proper handling of serverless API methods, errors, and JSON responses.
- Secure treatment of secrets and environment variables.
- Consistent styling and reuse of shared components.
- Accessibility and responsive behavior where applicable.
- No unnecessary refactors unrelated to the change.
- Updated documentation when contracts or architecture change.

Quality gates:

- Lint passes.
- Build succeeds.
- Focused tests pass.
- No secret exposure.
- Affected surfaces validated.
- Documentation updated when needed.

Approval workflow:

- At least one maintainer review for routine changes.
- Two reviews for breaking changes to routes, Gist schema, API endpoints, or security-sensitive logic.
- Approvals required before merging to `main`.

**Section sources**
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [copilot-instructions.md:126-146](file://.github/copilot-instructions.md#L126-L146)
- [copilot-instructions.md:148-155](file://.github/copilot-instructions.md#L148-L155)

### AI Assistance with GitHub Copilot
GitHub Copilot can accelerate development by suggesting code, explaining patterns, and helping refactor safely. Effective usage guidelines:

- Treat suggestions as drafts; verify them against the repository’s conventions.
- Preserve functional component and hook patterns.
- Respect existing prop and content field names.
- Do not introduce unrelated UI libraries or styling approaches.
- Keep API calls in focused modules and avoid duplicating helpers.
- Validate generated code with lint, build, and tests.
- Never expose secrets or client-side state to logs or browser storage.
- Update `.github/copilot-instructions.md` when implementation behavior diverges from documented contracts.

Copilot-specific rules derived from the repository:

- Use JavaScript and JSX, not TypeScript.
- Follow React 19 functional components and hooks.
- Use React Router DOM 7 routing patterns.
- Prefer React Bootstrap and plain CSS over introducing new frameworks.
- Reuse shared components like collapsible lists, galleries, recital cards, and alert modals.
- Keep assistant grounding limited to approved content sections.
- Maintain server-side responsibility for external model communication.

**Section sources**
- [copilot-instructions.md:24-45](file://.github/copilot-instructions.md#L24-L45)
- [copilot-instructions.md:126-146](file://.github/copilot-instructions.md#L126-L146)
- [copilot-instructions.md:157-161](file://.github/copilot-instructions.md#L157-L161)

### Documentation Standards
Documentation responsibilities:

- Update `README.md` for local development changes, environment variables, or deployment differences.
- Update `.github/copilot-instructions.md` whenever routes, Gist schema, admin editors, API endpoints, environment variables, deployment architecture, build tooling, major dependencies, core UI conventions, data flow, or assistant grounding change materially.
- Keep documentation concise, verified, and tied to actual implementation.
- Avoid leaving known discrepancies between code and instructions.

Change discipline:

- Make small, coherent changes.
- Inspect relevant files before editing.
- Treat generated output and lockfiles as machine-managed.
- Validate directly affected behavior first.
- Report pre-existing unrelated failures rather than silently fixing unrelated code.

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [copilot-instructions.md:157-161](file://.github/copilot-instructions.md#L157-L161)
- [copilot-instructions.md:148-155](file://.github/copilot-instructions.md#L148-L155)

### Communication Protocols
Communication norms:

- Use issues for bug reports, feature requests, and task tracking.
- Link related issues in pull requests.
- Provide clear context in comments and reviews.
- Escalate security concerns immediately and avoid discussing secrets publicly.
- Keep discussions focused on the change scope.

Issue reporting guidelines:

- Describe the problem clearly.
- Include steps to reproduce.
- Attach screenshots or logs when helpful.
- Specify environment details such as browser, device, and deployment stage.
- Tag appropriately and assign if needed.

Feature request guidelines:

- Explain user value and expected behavior.
- Outline constraints and compatibility considerations.
- Identify affected routes, content schema, API endpoints, and admin editors.
- Propose minimal viable changes first.

**Section sources**
- [copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)
- [copilot-instructions.md:67-95](file://.github/copilot-instructions.md#L67-L95)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

### Templates for Collaboration Artifacts

#### Pull Request Description Template
- Purpose: What problem does this change solve?
- Changes: Bullet list of modified areas.
- Breaking changes: Routes, Gist schema, API contracts, environment variables.
- Validation: Commands run, local results, UI checks.
- Related issues: Links to tracked items.
- Notes: Security, performance, or deployment considerations.

#### Bug Report Template
- Summary: One-line description.
- Steps to reproduce: Numbered steps.
- Expected behavior: What should happen.
- Actual behavior: What happened.
- Environment: Browser, device, deployment stage.
- Screenshots or logs: Attach when useful.
- Impact: Severity and affected users.

#### Feature Proposal Template
- Goal: User or business objective.
- Proposed solution: High-level approach.
- Affected areas: Routes, components, API endpoints, Gist schema.
- Compatibility: Backward-compatible reads or migration plan.
- Risks: Performance, security, rate limits, external dependencies.
- Validation: Local testing and review criteria.

### Conflict Handling and Merge Strategies
Conflict resolution process:

1. Fetch latest `main`.
2. Rebase or merge into your branch.
3. Resolve conflicts carefully, preserving content schema and API contracts.
4. Run lint, build, and tests after resolving conflicts.
5. Verify affected UI and admin flows.
6. Push resolved branch and update the pull request.

Merge strategies:

- Prefer rebasing feature branches onto `main` for linear history.
- Squash merges may be used for small, self-contained changes if team policy allows.
- Never force-push to `main`.
- Require approvals and passing checks before merging.

Release management:

- Use `main` as the stable release branch.
- Tag releases when appropriate.
- Update versioning in package metadata only when releasing.
- Confirm deployment configuration remains consistent with Vercel routing and SPA fallback.
- Monitor external service rate limits and error responses during releases.

**Section sources**
- [copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [package.json:1-41](file://package.json#L1-L41)

## Dependency Analysis
The repository depends on React, React Router DOM, Vite, ESLint, and various UI libraries. Build and development scripts are defined in `package.json`. The local API adapter supports focused Node.js tests.

```mermaid
graph TB
PKG["package.json"]
REACT["react"]
ROUTER["react-router-dom"]
BOOTSTRAP["react-bootstrap"]
MUI["@mui/material"]
MARKDOWN["react-markdown"]
COUNTDOWN["react-countdown"]
SOCIAL["react-social-icons"]
NODE_FETCH["node-fetch"]
VITE["vite"]
ESLINT["eslint"]
PKG --> REACT
PKG --> ROUTER
PKG --> BOOTSTRAP
PKG --> MUI
PKG --> MARKDOWN
PKG --> COUNTDOWN
PKG --> SOCIAL
PKG --> NODE_FETCH
PKG --> VITE
PKG --> ESLINT
```

**Diagram sources**
- [package.json:1-41](file://package.json#L1-L41)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

## Performance Considerations
- Avoid duplicate global fetches; use the app-wide content provider.
- Preserve loading gates so public routes do not assume content exists prematurely.
- Reuse shared components instead of creating parallel implementations.
- Keep effects limited to synchronization and external side effects.
- Use immutable updates and stable list keys.
- Be mindful of external API rate limits, especially for assistant responses and visit counters.

Rate limit awareness:

- External services may return `429 Too Many Requests`.
- Handle upstream HTTP failures and return JSON responses.
- Respect retry behavior and token quotas where applicable.

**Section sources**
- [copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [rate-limits.md:74-79](file://rate-limits.md#L74-L79)

## Troubleshooting Guide
Common issues and resolutions:

- Local development requires environment variables; restart Vite after changing `.env`.
- Admin authentication and Gist updates require server-side secrets; never expose them to the client.
- Gist schema changes must update all readers and editors together.
- Assistant grounding is limited; do not expand knowledge scope without explicit product requirements.
- External API failures should be handled gracefully with JSON error responses.
- Rate limit errors indicate throttling; implement retries or reduce request frequency.

Validation steps:

- Run `npm run lint` and `npm run build` for JavaScript or JSX changes.
- Run `npm run dev` and inspect UI across devices.
- Run focused tests for the local API adapter.
- Verify navigation, routes, and admin flows after changes.

**Section sources**
- [README.md:5-21](file://README.md#L5-L21)
- [copilot-instructions.md:97-104](file://.github/copilot-instructions.md#L97-L104)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [copilot-instructions.md:120-124](file://.github/copilot-instructions.md#L120-L124)
- [rate-limits.md:74-79](file://rate-limits.md#L74-L79)

## Conclusion
These collaboration guidelines ensure consistent, secure, and maintainable development practices for the Tonicist Association website. By following the branching strategy, commit conventions, pull request workflow, code review checklist, and documentation standards, contributors can deliver high-quality changes. GitHub Copilot should be used responsibly to accelerate work while preserving repository conventions and contracts. Clear communication, structured templates, and disciplined conflict handling further strengthen team collaboration and release reliability.

## Appendices

### Quick Command Reference
- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Lint code: `npm run lint`
- Build production bundle: `npm run build`
- Preview production build: `npm run preview`
- Run focused local API tests: `node --test tests/local-api.test.mjs`

**Section sources**
- [copilot-instructions.md:34-45](file://.github/copilot-instructions.md#L34-L45)
- [package.json:6-11](file://package.json#L6-L11)