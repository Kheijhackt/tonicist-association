# Development Workflow

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [vite.config.js](file://vite.config.js)
- [eslint.config.js](file://eslint.config.js)
- [local-api.mjs](file://local-api.mjs)
- [tests/local-api.test.mjs](file://tests/local-api.test.mjs)
- [vercel.json](file://vercel.json)
- [.gitignore](file://.gitignore)
- [.github/copilot-instructions.md](file://.github/copilot-instructions.md)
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
This document explains the development workflow and coding standards for the Tonicist Association website. It covers code organization, naming conventions, ESLint configuration, testing strategy, Vite build and development server behavior, Git workflow, debugging techniques, performance profiling, environment configuration, deployment practices, and collaboration guidelines. The goal is to help contributors write consistent, maintainable code while keeping local development safe from leaking secrets and ensuring production behavior matches expectations.

## Project Structure
The project is a React application built with Vite and deployed to Vercel. Public pages and the admin panel share one GitHub Gist JSON document as their source of truth. Serverless API handlers live under `api/`, while the client code lives under `src/`. A development-only adapter routes `/api/*` requests through Node middleware so the same handlers can be tested locally without exposing secrets to the browser.

```mermaid
graph TB
Client["Browser<br/>React App"] --> Vite["Vite Dev Server<br/>vite.config.js"]
Vite --> LocalAPI["Local API Middleware<br/>local-api.mjs"]
LocalAPI --> Handlers["Serverless Handlers<br/>api/*.js"]
Handlers --> Upstream["External Services<br/>Gist, Visit Count, Groq"]
Vite --> Build["Build Output<br/>dist/"]
Build --> Vercel["Vercel Deployment<br/>vercel.json"]
```

**Diagram sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vercel.json:1-8](file://vercel.json#L1-L8)

Key directories and files:
- `src/`: React application code, components, views, styles, and utilities.
- `api/`: Vercel serverless endpoints for content, authentication, visit counts, and assistant responses.
- `tests/local-api.test.mjs`: Focused Node.js tests for the local API adapter.
- `vite.config.js`: Vite configuration that injects environment variables and mounts the local API middleware during development.
- `local-api.mjs`: Development-only request router and body parser for `/api/*`.
- `vercel.json`: Production routing rules for API functions and SPA fallback.
- `.gitignore`: Excludes generated artifacts, editor state, and environment files.

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [.github/copilot-instructions.md:7-23](file://.github/copilot-instructions.md#L7-L23)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
This section summarizes the main development tools and how they interact.

- Vite development server: Starts the React app and mounts the local API middleware. It loads environment variables from `.env` into `process.env` before serving requests.
- Local API middleware: Routes `/api/*` requests to the corresponding handler modules, validates HTTP methods, parses JSON bodies safely, enforces size limits, and returns standardized error responses.
- ESLint: Enforces recommended JavaScript rules, React Hooks rules, and React Refresh compatibility. It ignores unused variables matching an uppercase or underscore pattern.
- Tests: The local API test suite starts a real Vite server, mocks upstream services, and asserts response codes and payloads.
- Build and preview: Scripts provide standard commands for linting, building, and previewing the production bundle.

**Section sources**
- [package.json:6-11](file://package.json#L6-L11)
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [tests/local-api.test.mjs:12-84](file://tests/local-api.test.mjs#L12-L84)

## Architecture Overview
The runtime architecture separates client-side rendering from server-side data access. The client fetches content and updates counters through relative `/api/*` paths. In development, Vite intercepts these requests and forwards them to Node handlers. In production, Vercel routes `/api/*` to serverless functions and rewrites all other routes to the SPA shell.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant Adapter as "Local API Middleware"
participant Handler as "API Handler Module"
participant Upstream as "Upstream Service"
Browser->>Vite : GET /api/get-gist?timestamp=...
Vite->>Adapter : Route request
Adapter->>Handler : Load and call handler(req, res)
Handler->>Upstream : Fetch content via CONTENT_API
Upstream-->>Handler : Content JSON
Handler-->>Adapter : Response object
Adapter-->>Browser : JSON response
```

**Diagram sources**
- [vite.config.js:12-26](file://vite.config.js#L12-L26)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

## Detailed Component Analysis

### Vite Configuration and Environment Loading
Vite configures the React plugin and adds a development-only plugin that:
- Loads environment variables from `.env` into `process.env`.
- Whitelists required keys such as `CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, visit count APIs, and `GROQ_API_KEY`.
- Mounts the local API middleware only during development.

This ensures the browser never receives secret values and that local requests use the configured live services.

```mermaid
flowchart TD
Start(["Vite start"]) --> LoadEnv["Load .env into process.env"]
LoadEnv --> MountMiddleware["Mount localApiMiddleware"]
MountMiddleware --> Serve["Serve React App"]
Serve --> Request{"Request path"}
Request --> |"/api/*"| HandleAPI["Route to local API middleware"]
Request --> |Other| StaticAssets["Static assets and HTML"]
```

**Diagram sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)

**Section sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [README.md:5-17](file://README.md#L5-L17)

### Local API Middleware
The middleware provides a focused contract for development-time API handling:
- Validates that the path starts with `/api/`.
- Matches the expected HTTP method and returns 405 when incorrect.
- Parses JSON bodies up to a maximum size and rejects invalid or non-object payloads.
- Dynamically imports the correct handler module and invokes it with `(req, res)`.
- Returns standardized JSON errors for missing endpoints, unsupported methods, invalid input, oversized bodies, and unhandled exceptions.

```mermaid
flowchart TD
Entry(["Incoming /api/* request"]) --> CheckPath["Validate path prefix"]
CheckPath --> MatchRoute{"Route exists?"}
MatchRoute --> |No| NotFound["Return 404 JSON"]
MatchRoute --> |Yes| CheckMethod{"Method matches?"}
CheckMethod --> |No| MethodNotAllowed["Return 405 JSON"]
CheckMethod --> |Yes| IsPost{"Is POST?"}
IsPost --> |Yes| ParseBody["Parse JSON and validate size/type"]
ParseBody --> BodyValid{"Body valid?"}
BodyValid --> |No| BadRequest["Return 400 or 413 JSON"]
BodyValid --> |Yes| LoadHandler["Dynamic import handler"]
IsPost --> |No| LoadHandler
LoadHandler --> InvokeHandler["Call handler(req, res)"]
InvokeHandler --> Success["Return handler response"]
InvokeHandler --> Error["Catch error and return 500 JSON if headers not sent"]
```

**Diagram sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### Testing Strategy
The local API test suite uses Node’s built-in test runner and Vite’s programmatic API to validate the adapter:
- Spins up a mock upstream server returning controlled payloads.
- Sets required environment variables for the test run.
- Creates a Vite server using the repository’s configuration.
- Asserts successful responses for content retrieval and visit count endpoints.
- Verifies authentication flows, invalid inputs, oversized bodies, wrong methods, and unknown routes.

```mermaid
sequenceDiagram
participant Test as "Node Test Runner"
participant Upstream as "Mock Upstream"
participant Vite as "Vite Server"
participant Adapter as "Local API Middleware"
participant Handler as "API Handler"
Test->>Upstream : Start mock server
Test->>Vite : Create server with vite.config.js
Vite->>Adapter : Mount middleware
Test->>Vite : GET /api/get-gist
Vite->>Adapter : Route request
Adapter->>Handler : Call handler
Handler->>Upstream : Fetch content
Upstream-->>Handler : Mock payload
Handler-->>Adapter : JSON response
Adapter-->>Test : 200 OK
Test->>Vite : POST /api/admin-auth
Adapter->>Handler : Validate password
Handler-->>Adapter : Auth result
Adapter-->>Test : 200 or 401
```

**Diagram sources**
- [tests/local-api.test.mjs:12-84](file://tests/local-api.test.mjs#L12-L84)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

**Section sources**
- [tests/local-api.test.mjs:1-84](file://tests/local-api.test.mjs#L1-L84)
- [README.md:19-20](file://README.md#L19-L20)

### ESLint Configuration
ESLint enforces:
- Recommended JavaScript rules.
- React Hooks best practices.
- React Refresh compatibility for Vite.
- ES2020 language features and JSX support.
- Browser globals availability.
- An ignore pattern for unused variables starting with uppercase letters or underscores.

Run linting with the provided script to catch issues early.

**Section sources**
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [package.json:6-11](file://package.json#L6-L11)

### Build Process and Development Server
Scripts:
- `npm run dev`: Starts Vite with hot module replacement and the local API middleware.
- `npm run build`: Produces optimized static assets under `dist/`.
- `npm run preview`: Serves the built output locally for verification.
- `npm run lint`: Runs ESLint across the project.

Environment variables are loaded by Vite during development. Restart Vite after changing `.env`. Production builds do not include `.env`; Vercel supplies secrets at runtime.

**Section sources**
- [package.json:6-11](file://package.json#L6-L11)
- [vite.config.js:12-26](file://vite.config.js#L12-L26)
- [README.md:5-17](file://README.md#L5-L17)

### Git Workflow and Contribution Guidelines
Guidelines:
- Make small, coherent changes that fix the root issue.
- Preserve user work and avoid editing generated files like `dist/`, lockfiles, or `.vercel`.
- Run `npm run lint` and `npm run build` for JavaScript or JSX changes unless the task is documentation-only.
- For UI changes, inspect desktop and mobile behavior. For schema or admin changes, verify every reader and editor involved.
- Add focused tests for high-risk changes when justified; otherwise document the validation gap.
- Update this guidance file when routes, schemas, editors, endpoints, environment variables, deployment architecture, build tooling, major dependencies, core UI conventions, data flow, or assistant grounding change materially.

Branching and review:
- Use descriptive branch names tied to the feature or fix.
- Keep pull requests scoped to a single concern.
- Include a brief summary of what changed and why.
- Verify lint and build pass before requesting review.

**Section sources**
- [.github/copilot-instructions.md:148-161](file://.github/copilot-instructions.md#L148-L161)

### Debugging Techniques
- Inspect network requests in the browser DevTools to confirm `/api/*` calls reach the local adapter in development.
- Check console logs for “Local API request failed” when a handler throws unexpectedly.
- Validate request methods and content types; the middleware returns clear status codes for 400, 405, 413, and 415 conditions.
- Confirm environment variables are present in `process.env` during development by restarting Vite after editing `.env`.
- Use the local API test suite to isolate adapter behavior against mocked upstream services.

**Section sources**
- [local-api.mjs:84-92](file://local-api.mjs#L84-L92)
- [tests/local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)

### Performance Profiling
- Use the browser Performance tab to profile component renders and effects.
- Avoid heavy synchronous work in render paths; derive values from props and context instead of duplicating state.
- Keep effects limited to synchronization and external side effects.
- Prefer stable list keys and immutable updates to minimize re-renders.
- Profile network calls to `/api/*` to ensure upstream latency does not block UI.

[No sources needed since this section provides general guidance]

### Code Review Processes
Review checklist:
- Does the change follow existing patterns for components, utilities, and API handlers?
- Are environment variables kept out of client code and committed files?
- Do public routes still respect the loading gate and `ContentContext` contract?
- Are navigation links, route declarations, and Vercel behavior updated together when routes change?
- Have lint and build passed?
- Has the affected UI been checked on desktop and mobile?
- For schema or admin changes, have all readers and editors been verified?

**Section sources**
- [.github/copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)
- [.github/copilot-instructions.md:97-118](file://.github/copilot-instructions.md#L97-L118)

### Environment Configuration
Required variables:
- `CONTENT_API`: Base URL for the content Gist.
- `ADMIN_PASSWORD`: Password for admin authentication.
- `GIST_ID`: Identifier for the content Gist.
- `GITHUB_TOKEN`: Token for updating the Gist.
- `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`: Visit counter endpoints.
- `GROQ_API_KEY`: Key for assistant responses.

Rules:
- Never print secrets in logs or errors.
- Keep `.env` and `.env*.local` out of version control.
- Restart Vite after changing `.env`.
- Production secrets are managed by Vercel.

**Section sources**
- [README.md:12-17](file://README.md#L12-L17)
- [vite.config.js:14-24](file://vite.config.js#L14-L24)
- [.gitignore:26-29](file://.gitignore#L26-L29)

### Deployment Pipelines and CI/CD Practices
- Vercel serves the SPA and routes `/api/*` to serverless functions.
- `vercel.json` defines rewrites for API functions and SPA fallback to `index.html`.
- Build outputs go to `dist/`, which is ignored by Git.
- Secrets are supplied by the hosting platform; do not commit `.env` or `.vercel`.

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [.gitignore:10-12](file://.gitignore#L10-L12)
- [.gitignore:26-29](file://.gitignore#L26-L29)

## Dependency Analysis
The development workflow depends on:
- Vite for development and build tooling.
- ESLint for code quality.
- Node test runner for local API adapter tests.
- React ecosystem packages for UI and routing.
- Vercel for production routing and serverless execution.

```mermaid
graph LR
NPM["npm scripts<br/>package.json"] --> Vite["Vite<br/>vite.config.js"]
NPM --> ESLint["ESLint<br/>eslint.config.js"]
NPM --> Tests["Node Test Runner<br/>tests/local-api.test.mjs"]
Vite --> LocalAPI["Local API Middleware<br/>local-api.mjs"]
LocalAPI --> Handlers["API Handlers<br/>api/*.js"]
Handlers --> Vercel["Vercel Runtime<br/>vercel.json"]
```

**Diagram sources**
- [package.json:6-11](file://package.json#L6-L11)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

## Performance Considerations
- Keep effects minimal and deterministic.
- Derive values from props and context rather than duplicating state.
- Use stable keys for lists and avoid index-based keys when content identifiers exist.
- Reuse shared utilities for API calls and link processing to reduce duplication.
- Profile network calls to upstream services and consider caching strategies where appropriate.
- Avoid introducing new UI libraries for small problems; extend existing components first.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- API returns 405: The request method does not match the endpoint’s expected method.
- API returns 400: The request body is invalid JSON or not a plain object.
- API returns 413: The request body exceeds the allowed size limit.
- API returns 415: The request lacks the expected JSON content type.
- API returns 404: The path is not registered in the local API router.
- Admin authentication fails: Ensure `ADMIN_PASSWORD` is set and the submitted password matches.
- Environment variables not applied: Restart Vite after editing `.env`.
- Build failures: Run `npm run lint` and fix reported issues before rebuilding.

**Section sources**
- [local-api.mjs:40-92](file://local-api.mjs#L40-L92)
- [tests/local-api.test.mjs:52-83](file://tests/local-api.test.mjs#L52-L83)
- [README.md:5-17](file://README.md#L5-L17)

## Conclusion
This workflow emphasizes safety, consistency, and clarity. Use Vite for development with the local API adapter, enforce code quality with ESLint, validate adapter behavior with focused tests, and rely on Vercel for production routing and secrets. Follow the established conventions for components, utilities, styling, and API contracts. Keep changes small, review thoroughly, and update documentation when project-wide contracts change.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Coding Conventions Summary
- Use default exports for React components and named exports for utilities.
- Use functional components and hooks; keep derived values out of state.
- Name React components with capitalized camelCase filenames and utility files with lowercase descriptive names.
- Preserve prop and content field names to maintain compatibility with the Gist schema.
- Limit effects to synchronization and external side effects.
- Use immutable updates and stable list keys.
- Reuse `src/utils/api.js` and `linksCleaner.js` where appropriate.
- Follow ESLint rules; do not disable rules without justification.
- Write comments that explain constraints, not obvious JSX.

**Section sources**
- [.github/copilot-instructions.md:136-147](file://.github/copilot-instructions.md#L136-L147)

### Commands Reference
- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Lint code: `npm run lint`
- Build production assets: `npm run build`
- Preview production build: `npm run preview`
- Run local API tests: `node --test tests/local-api.test.mjs`

**Section sources**
- [.github/copilot-instructions.md:34-45](file://.github/copilot-instructions.md#L34-L45)
- [package.json:6-11](file://package.json#L6-L11)