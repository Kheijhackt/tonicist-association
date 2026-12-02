# Deployment Process

<cite>
**Referenced Files in This Document**
- [vercel.json](file://vercel.json)
- [package.json](file://package.json)
- [vite.config.js](file://vite.config.js)
- [local-api.mjs](file://local-api.mjs)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
- [api/assistant-response.js](file://api/assistant-response.js)
- [.github/copilot-instructions.md](file://.github/copilot-instructions.md)
- [README.md](file://README.md)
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
This document explains the deployment process and strategies for the Tonicist Association website. It focuses on Vercel configuration, serverless function routing, build and development behavior, environment handling, staging versus production considerations, rollback procedures, monitoring guidance, troubleshooting, and performance optimization techniques. The project is a client-rendered React application built with Vite and deployed to Vercel, with serverless functions under `api/` handling content retrieval, admin authentication, Gist updates, visit counting, and assistant responses.

## Project Structure
The repository contains:
- A React application under `src/`, built by Vite.
- Serverless API handlers under `api/`.
- Vercel routing configuration in `vercel.json`.
- Build and script definitions in `package.json`.
- Development-only API middleware integration in `vite.config.js` and `local-api.mjs`.
- Documentation and instructions in `.github/copilot-instructions.md` and `README.md`.

```mermaid
graph TB
subgraph "Client"
SPA["React SPA<br/>Built by Vite"]
end
subgraph "Vercel Runtime"
Router["Vercel Router<br/>vercel.json"]
Functions["Serverless Functions<br/>api/*"]
end
subgraph "External Services"
Gist["GitHub Gist API"]
Visit["Visit Count Service"]
Groq["Groq Chat Completions"]
end
SPA --> Router
Router --> |"/api/*"| Functions
Router --> |"SPA fallback"| SPA
Functions --> Gist
Functions --> Visit
Functions --> Groq
```

**Diagram sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)
- [package.json:1-41](file://package.json#L1-L41)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [.github/copilot-instructions.md:1-162](file://.github/copilot-instructions.md#L1-L162)
- [README.md:1-21](file://README.md#L1-L21)

## Core Components
Key deployment-related components:
- Vercel routing rules that rewrite `/api/*` to serverless functions and fall back all other routes to the SPA shell.
- Serverless functions implementing content fetching, admin authentication, Gist updates, visit count proxying, and assistant responses.
- Vite build scripts and development adapter that load environment variables locally and proxy API calls during development.
- Environment variables required by serverless functions and local development.

Environment variables used by serverless functions include:
- `CONTENT_API`
- `ADMIN_PASSWORD`
- `GIST_ID`
- `GITHUB_TOKEN`
- `GET_VISIT_COUNT_API`
- `UPDATE_VISIT_COUNT_API`
- `GROQ_API_KEY`

These must be configured in Vercel’s environment settings and are not committed to the repository.

**Section sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [README.md:1-21](file://README.md#L1-L21)

## Architecture Overview
The deployment architecture consists of:
- A static React SPA served from Vercel.
- Serverless functions at `/api/*` that proxy requests to external services and enforce security checks.
- Vercel rewrites that route API calls to functions and redirect all other paths to the SPA entry point.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vercel as "Vercel Router"
participant Function as "Serverless Function"
participant External as "External Service"
Browser->>Vercel : GET /api/get-gist?timestamp=...
Vercel->>Function : Route to api/get-gist.js
Function->>External : Fetch CONTENT_API
External-->>Function : JSON content
Function-->>Browser : 200 OK + JSON
Browser->>Vercel : POST /api/update-gist
Vercel->>Function : Route to api/update-gist.js
Function->>Function : Verify ADMIN_PASSWORD
Function->>External : PATCH GitHub Gist (GIST_ID, GITHUB_TOKEN)
External-->>Function : Update result
Function-->>Browser : 200 OK or error
Browser->>Vercel : POST /api/assistant-response
Vercel->>Function : Route to api/assistant-response.js
Function->>Function : Validate messages and systemPrompt
Function->>External : Call Groq chat completions (GROQ_API_KEY)
External-->>Function : Reply
Function-->>Browser : 200 OK + reply
```

**Diagram sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Detailed Component Analysis

### Vercel Routing and Rewrites
Vercel routing is defined by rewrites:
- Requests to `/api/(.*)` are rewritten to `/api/$1`, invoking the corresponding serverless function.
- All other requests fall back to `/index.html`, enabling client-side routing for the SPA.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckAPI{"Path starts with /api/ ?"}
CheckAPI --> |Yes| RewriteAPI["Rewrite to /api/<path><br/>Invoke serverless function"]
CheckAPI --> |No| FallbackSPA["Fallback to /index.html<br/>Serve SPA shell"]
RewriteAPI --> End(["Response"])
FallbackSPA --> End
```

**Diagram sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)

**Section sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)

### Serverless Functions
Each handler implements a Vercel-style `(req, res)` contract, validates inputs, enforces HTTP methods, and returns JSON. They interact with external services using environment variables.

- Admin authentication verifies the password against `ADMIN_PASSWORD`.
- Gist read proxies `CONTENT_API` and returns JSON.
- Gist update verifies password, validates environment variables and payload, then patches the Gist file via GitHub API.
- Visit count endpoints proxy `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`.
- Assistant response validates request shape, truncates conversation history, and calls Groq’s OpenAI-compatible endpoint.

```mermaid
classDiagram
class AdminAuth {
+verifyAdminPassword(password) bool
+handler(req, res) void
}
class GetGist {
+handler(req, res) void
}
class UpdateGist {
+handler(req, res) void
}
class GetVisitCount {
+handler(req, res) void
}
class UpdateVisitCount {
+handler(req, res) void
}
class AssistantResponse {
+handler(req, res) void
}
UpdateGist --> AdminAuth : "uses"
```

**Diagram sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Build and Development Adapter
Build and development behavior:
- Scripts: `dev`, `build`, `lint`, `preview`.
- Vite plugin loads environment variables during development and mounts a local API middleware so `/api/*` works locally without exposing secrets to the browser.
- Local tests validate the adapter with mock services.

```mermaid
flowchart TD
DevStart(["npm run dev"]) --> LoadEnv["Load .env into process.env"]
LoadEnv --> MountMiddleware["Mount local API middleware"]
MountMiddleware --> ServeSPA["Serve React SPA"]
ServeSPA --> HandleLocalAPI["Handle /api/* locally"]
HandleLocalAPI --> End(["Development Server Ready"])
```

**Diagram sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs](file://local-api.mjs)
- [package.json:1-41](file://package.json#L1-L41)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [package.json:1-41](file://package.json#L1-L41)
- [README.md:1-21](file://README.md#L1-L21)

### CI/CD Pipeline Setup
There is no GitHub Actions workflow file in this repository. Automated deployments are managed through Vercel’s integration with the repository. Configure Vercel to connect the repository, set environment variables per environment, and select the correct build command (`npm run build`) and output directory (`dist`). Use Vercel’s Preview Deployments for pull requests and Production Deployments for main branch merges.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [.github/copilot-instructions.md:1-162](file://.github/copilot-instructions.md#L1-L162)

### Staging vs Production Deployment Strategies
- Staging: Use Vercel Preview Deployments triggered by pull requests. Configure a separate Vercel project or environment group with staging-specific environment variables.
- Production: Use Vercel Production Deployments triggered by merging to the main branch. Ensure production environment variables are set securely in Vercel.
- Branch mapping: Map branches to environments in Vercel to automate preview and production builds.

[No sources needed since this section provides general guidance]

### Rollback Procedures
- Vercel retains previous deployments; revert to a prior version from the Vercel dashboard.
- For content rollbacks, restore the Gist to a previous revision via GitHub Gist history.
- For code rollbacks, use Git tags and redeploy the desired commit through Vercel.

[No sources needed since this section provides general guidance]

### Deployment Monitoring
- Monitor serverless function logs in Vercel to diagnose runtime errors and upstream failures.
- Track API rate limits and headers returned by Groq to manage throttling and retries.
- Observe visit count endpoints for proxy failures and upstream availability.

**Section sources**
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Dependency Analysis
The deployment depends on:
- Vercel router and serverless runtime.
- External services: GitHub Gist API, visit count service, and Groq chat completions.
- Environment variables for secure access to these services.

```mermaid
graph LR
Vercel["Vercel Platform"] --> Router["Routing Rules"]
Router --> Functions["Serverless Functions"]
Functions --> Gist["GitHub Gist API"]
Functions --> Visit["Visit Count Service"]
Functions --> Groq["Groq Chat Completions"]
```

**Diagram sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [vercel.json:1-7](file://vercel.json#L1-L7)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Performance Considerations
- Keep frontend requests relative (`/api/...`) to leverage Vercel rewrites efficiently.
- Use timestamp query parameters to bypass stale content when fetching content.
- Truncate conversation history to recent messages before calling the assistant provider to reduce token usage.
- Respect provider rate limits and handle `429 Too Many Requests` with retry logic and exponential backoff.
- Optimize build output by ensuring unused dependencies are tree-shaken and assets are minimized by Vite.

**Section sources**
- [.github/copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)

## Troubleshooting Guide
Common deployment issues and resolutions:
- Missing environment variables: Ensure `CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, and `GROQ_API_KEY` are set in Vercel.
- API method mismatches: Handlers enforce expected HTTP methods; verify client requests match.
- Upstream failures: Inspect serverless logs for proxy errors to GitHub, visit count service, or Groq.
- Rate limiting: Handle `429` responses from Groq using retry-after and backoff strategies.
- Local development: Restart Vite after changing `.env`; ensure local API middleware is mounted.

**Section sources**
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [README.md:1-21](file://README.md#L1-L21)
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)

## Conclusion
The deployment strategy relies on Vercel’s serverless functions and routing rules to serve a React SPA while securely proxying sensitive operations to external services. Environment variables protect secrets, and Vite’s development adapter mirrors production behavior locally. Staging and production are separated via Vercel environments, with rollbacks supported through Vercel’s deployment history and GitHub Gist revisions. Monitoring and rate limit awareness help maintain reliability and performance.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices
- Build commands: `npm install`, `npm run dev`, `npm run lint`, `npm run build`, `npm run preview`.
- Local API tests: `node --test tests/local-api.test.mjs`.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [README.md:1-21](file://README.md#L1-L21)