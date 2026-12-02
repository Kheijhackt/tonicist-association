# Operational Considerations

<cite>
**Referenced Files in This Document**
- [.gitignore](file://.gitignore)
- [README.md](file://README.md)
- [package.json](file://package.json)
- [vercel.json](file://vercel.json)
- [vite.config.js](file://vite.config.js)
- [local-api.mjs](file://local-api.mjs)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/assistant-response.js](file://api/assistant-response.js)
- [.github/copilot-instructions.md](file://.github/copilot-instructions.md)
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

This document describes the operational aspects of the Tonicist Association website. It focuses on version control hygiene, branch and review practices, maintenance tasks, scaling considerations, caching behavior, backup procedures, and operational runbooks for error recovery, performance tuning, and capacity planning.

The application is a client-rendered React site built with Vite and deployed to Vercel. Public content and the admin panel share one GitHub Gist JSON document as their source of truth. Serverless API handlers proxy external services such as the content repository, visit counter, and Groq assistant provider. Environment variables hold secrets and remote service URLs.

## Project Structure

The repository separates public React code, serverless API handlers, build configuration, deployment configuration, documentation, and tests. The most operationally relevant files are:

- `.gitignore` controls what must not be committed.
- `package.json` defines scripts, dependencies, and dependency overrides.
- `vercel.json` configures production routing and SPA fallback.
- `vite.config.js` loads environment variables and mounts the local API middleware during development.
- `local-api.mjs` provides a development-only adapter that routes `/api/*` requests to the same handlers used by Vercel.
- `api/*.js` contains serverless endpoints for content, authentication, visit counting, Gist updates, and assistant responses.
- `.github/copilot-instructions.md` documents project conventions, runtime architecture, environment variables, and change discipline.
- `rate-limits.md` documents Groq rate-limit concepts and headers relevant to assistant usage.

```mermaid
graph TB
Client["Browser"] --> Vercel["Vercel Deployment"]
Vercel --> Routes["vercel.json Rewrites"]
Routes --> App["React SPA"]
Routes --> Api["Serverless API Handlers"]
Api --> Content["Content Service<br/>CONTENT_API"]
Api --> Counter["Visit Count Service<br/>GET_VISIT_COUNT_API / UPDATE_VISIT_COUNT_API"]
Api --> GitHub["GitHub Gist API<br/>GIST_ID + GITHUB_TOKEN"]
Api --> Groq["Groq Chat Completions<br/>GROQ_API_KEY"]
Dev["Local Development"] --> Vite["Vite Dev Server"]
Vite --> LocalApi["local-api.mjs Middleware"]
LocalApi --> Api
```

**Diagram sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [api/update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)
- [api/update-gist.js:1-48](file://api/update-gist.js#L1-L48)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [.gitignore:1-29](file://.gitignore#L1-L29)
- [README.md:1-21](file://README.md#L1-L21)
- [package.json:1-41](file://package.json#L1-L41)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [.github/copilot-instructions.md:1-162](file://.github/copilot-instructions.md#L1-L162)

## Core Components

### Version Control Hygiene

`.gitignore` prevents sensitive or generated artifacts from being committed. The repository ignores:

- Log files and debug logs.
- Dependency trees and build outputs.
- Editor-specific directories except shared extension configuration.
- Environment files and Vercel metadata.
- Local environment overrides.

Operational rule: never commit `.env`, `.vercel`, `node_modules`, or `dist`. Secrets belong only in the deployment platform’s secret store or in protected environment variables.

**Section sources**
- [.gitignore:1-29](file://.gitignore#L1-L29)
- [.github/copilot-instructions.md:118-118](file://.github/copilot-instructions.md#L118-L118)

### Branch Management Strategy

The repository does not define an explicit branching policy. For this project, use a conservative approach:

- Use short-lived feature branches named after the task.
- Keep main stable enough to deploy at any time.
- Require a pull request before merging changes that affect:
  - API contracts.
  - Environment variables.
  - Admin authentication or persistence.
  - Gist schema.
  - Build or deployment configuration.
  - Assistant grounding or provider integration.

Reviewers should verify linting, building, route navigation, content rendering, admin save flow, and upstream error handling.

### Code Review Process

Use the following checklist during reviews:

- Does the change preserve existing API method, body, and response shapes?
- Are environment variables validated before use?
- Are secrets never printed, stored in the browser, or committed?
- Do UI changes keep loading gates intact?
- Do Gist schema changes update every reader and editor?
- Do new routes update navigation, routing declarations, and deployment behavior where needed?
- Do changes pass `npm run lint` and `npm run build` when possible?
- Are focused tests added for high-risk logic?

**Section sources**
- [.github/copilot-instructions.md:136-162](file://.github/copilot-instructions.md#L136-L162)

## Architecture Overview

The runtime has three layers:

1. **Client layer:** React components load content through `ContentContext` and call relative `/api/*` endpoints.
2. **Deployment layer:** Vercel rewrites `/api/*` to serverless functions and falls back to `index.html` for other routes.
3. **External layer:** The API handlers call the content service, visit counter, GitHub Gist API, and Groq assistant endpoint.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vercel as "Vercel Router"
participant Handler as "API Handler"
participant External as "External Service"
Browser->>Vercel : GET /api/get-gist
Vercel->>Handler : Route to get-gist handler
Handler->>External : Fetch CONTENT_API
External-->>Handler : Content JSON
Handler-->>Browser : 200 OK with content
Browser->>Vercel : POST /api/update-gist
Vercel->>Handler : Route to update-gist handler
Handler->>Handler : Verify password and validate content
Handler->>External : PATCH GitHub Gist
External-->>Handler : Save result
Handler-->>Browser : Success or error response
```

**Diagram sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-48](file://api/update-gist.js#L1-L48)

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [.github/copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)
- [.github/copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

## Detailed Component Analysis

### Version Control Configuration

`.gitignore` protects secrets, logs, dependency trees, and build output. It also excludes `.vercel`, which can contain deployment metadata.

Operational guidance:

- Store `.env` in your deployment platform’s environment settings.
- Never add `.env`, `.env*.local`, or `.vercel` to version control.
- Treat `dist` and `node_modules` as generated.
- Keep editor configuration minimal and shared.

**Section sources**
- [.gitignore:1-29](file://.gitignore#L1-L29)

### Build and Dependency Management

`package.json` defines development, build, lint, and preview scripts. Dependencies include React, React Router DOM, Bootstrap-based libraries, Markdown rendering, and utility packages. A Vite override maps `vite` to a Rolldown-based implementation.

Maintenance tasks:

- Run `npm install` to regenerate lockfiles after dependency changes.
- Run `npm run lint` before committing JavaScript or JSX changes.
- Run `npm run build` to validate production bundling.
- Review dependency updates for breaking changes, especially React, React Router DOM, Vite plugin, and UI libraries.
- Keep the `overrides` block intentional; changing it may alter build tooling behavior.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [.github/copilot-instructions.md:24-45](file://.github/copilot-instructions.md#L24-L45)

### Deployment Routing

`vercel.json` rewrites `/api/(.*)` to the matching serverless function and redirects all other routes to `index.html`. This supports both API calls and single-page application routing.

Operational notes:

- Add new API routes under `api/` without editing `vercel.json` unless rewrite rules change.
- Add new client routes in the React app and navigation components.
- Confirm that production routing still serves static assets correctly.

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [.github/copilot-instructions.md:47-65](file://.github/copilot-instructions.md#L47-L65)

### Development API Adapter

`local-api.mjs` provides a development-only middleware that:

- Matches `/api/*` paths.
- Validates HTTP methods.
- Enforces JSON request bodies.
- Limits request size.
- Parses JSON safely.
- Dynamically imports the matching handler.
- Returns consistent JSON errors.

`vite.config.js` loads environment variables into Node’s process environment during development and mounts the middleware.

Operational implications:

- Restart Vite after changing `.env`.
- Local requests use real configured services unless mocked by tests.
- Production uses Vercel serverless functions instead of the local adapter.

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [README.md:5-17](file://README.md#L5-L17)

### Content Retrieval

`api/get-gist.js` fetches content from `CONTENT_API` and returns it as JSON. If the variable is missing, it returns a server error. If the upstream response is not successful, it forwards the upstream status. Network failures return a generic server error.

Operational guidance:

- Monitor `CONTENT_API` availability.
- Inspect upstream status codes when debugging failed content loads.
- Avoid exposing raw error details to users in production if they reveal internal URLs.

**Section sources**
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)

### Visit Count Proxies

`api/get-visitCount.js` and `api/update-visitCount.js` proxy read and write operations to `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`. Both validate HTTP methods, check required environment variables, forward upstream status codes on failure, and wrap network errors in a JSON response.

Operational guidance:

- Track upstream latency and error rates.
- Treat missing counters as non-fatal for core page rendering when appropriate.
- Avoid retry storms on transient failures.

**Section sources**
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [api/update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)

### Admin Authentication and Gist Updates

`api/admin-auth.js` verifies the submitted password against `ADMIN_PASSWORD`. `api/update-gist.js` verifies the password again, validates `GIST_ID` and `GITHUB_TOKEN`, validates the content object, and patches `tonicist-contents.json` in the specified GitHub Gist.

Operational guidance:

- Rotate `ADMIN_PASSWORD` regularly.
- Restrict `GITHUB_TOKEN` permissions to the target Gist.
- Validate content shape before writing to avoid corrupting the shared data contract.
- Preserve full-document writes unless a concurrency-safe partial-update design is implemented.

```mermaid
flowchart TD
Start(["Admin Save Request"]) --> MethodCheck{"POST?"}
MethodCheck --> |No| MethodError["Return 405 Method Not Allowed"]
MethodCheck --> |Yes| PasswordCheck["Verify ADMIN_PASSWORD"]
PasswordCheck --> AuthOK{"Authenticated?"}
AuthOK --> |No| Unauthorized["Return 401 Unauthorized"]
AuthOK --> ConfigCheck["Validate GIST_ID and GITHUB_TOKEN"]
ConfigCheck --> ConfigOK{"Configured?"}
ConfigOK --> |No| ServerError["Return 500 Server Misconfiguration"]
ConfigOK --> ContentCheck["Validate content object"]
ContentCheck --> ContentOK{"Valid?"}
ContentOK --> |No| BadRequest["Return 400 Invalid Content"]
ContentOK --> PatchGist["PATCH GitHub Gist"]
PatchGist --> UpstreamOK{"Upstream Success?"}
UpstreamOK --> |No| UpstreamError["Return Upstream Error"]
UpstreamOK --> |Yes| Success["Return Save Result"]
```

**Diagram sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-48](file://api/update-gist.js#L1-L48)

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-48](file://api/update-gist.js#L1-L48)
- [.github/copilot-instructions.md:97-104](file://.github/copilot-instructions.md#L97-L104)

### Assistant Provider Integration

`api/assistant-response.js` validates the request, truncates conversation history to the latest 20 messages, builds a payload, and calls Groq’s OpenAI-compatible chat-completions endpoint using `GROQ_API_KEY`. It validates the provider response and returns structured errors for invalid input, provider failures, and malformed replies.

Operational guidance:

- Treat model selection and provider URL as configurable integration details.
- Monitor token usage, latency, and provider error rates.
- Respect rate limits and implement retries with backoff at the application level if needed.
- Keep system prompt and knowledge scope narrow.

**Section sources**
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [.github/copilot-instructions.md:120-125](file://.github/copilot-instructions.md#L120-L125)

## Dependency Analysis

The application depends on:

- React and React Router DOM for client routing and rendering.
- Bootstrap and MUI packages, though existing components primarily use React Bootstrap and plain CSS.
- Vite with a Rolldown-based override.
- ESLint for linting.
- External services configured through environment variables.

```mermaid
graph LR
PackageJson["package.json"] --> React["React and ReactDOM"]
PackageJson --> Router["React Router DOM"]
PackageJson --> Bootstrap["Bootstrap and React Bootstrap"]
PackageJson --> MUI["@mui/material"]
PackageJson --> Vite["@vitejs/plugin-react and rolldown-vite override"]
PackageJson --> Lint["ESLint and plugins"]
App["React App"] --> ApiHandlers["Serverless API Handlers"]
ApiHandlers --> ContentService["Content Service"]
ApiHandlers --> CounterService["Visit Count Service"]
ApiHandlers --> GitHub["GitHub Gist API"]
ApiHandlers --> Groq["Groq Chat Completions"]
```

**Diagram sources**
- [package.json:1-41](file://package.json#L1-L41)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [api/update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)
- [api/update-gist.js:1-48](file://api/update-gist.js#L1-L48)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [.github/copilot-instructions.md:24-33](file://.github/copilot-instructions.md#L24-L33)

## Performance Considerations

### Caching Behavior

The current client fetches content with a timestamp query parameter to bypass stale content. This reduces cache hits but improves freshness. There is no explicit server-side cache header strategy visible in the analyzed handlers.

Recommendations:

- Introduce controlled caching headers for content that rarely changes.
- Use cache-busting only for content that must stay fresh.
- Consider a CDN or edge cache for static assets.
- Avoid aggressive caching for assistant responses unless provider pricing and privacy allow it.

### Rate Limiting and Backoff

Assistant usage depends on Groq rate limits. The repository includes documentation describing RPM, RPD, TPM, TPD, audio seconds, and related headers. When limits are exceeded, the provider returns `429 Too Many Requests`.

Operational guidance:

- Implement exponential backoff with jitter for assistant retries.
- Honor `retry-after` when present.
- Track remaining tokens and requests if headers are available.
- Cap concurrent assistant requests per user session.
- Monitor token consumption and adjust model parameters or message length.

**Section sources**
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Scaling Considerations

The site is a static React application served by Vercel with serverless API functions. Scaling concerns include:

- Cold start latency for serverless functions.
- Upstream service availability and latency.
- Token and request quotas for the assistant provider.
- GitHub API rate limits for Gist updates.
- Visit counter throughput.

Recommendations:

- Keep payloads small.
- Avoid synchronous blocking calls in handlers.
- Fail fast with clear JSON errors.
- Add request logging and metrics at the deployment platform level.
- Plan capacity around peak assistant usage and event-driven traffic spikes.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Missing Environment Variables

Symptoms:

- Content fails to load.
- Admin save returns server misconfiguration.
- Visit count endpoints fail.
- Assistant returns server misconfiguration.

Resolution:

- Verify `CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, and `GROQ_API_KEY` in the deployment environment.
- Restart Vite after changing `.env` during development.
- Check handler error responses for missing variable messages.

**Section sources**
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/update-gist.js:1-48](file://api/update-gist.js#L1-L48)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [api/update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)

### Authentication Failures

Symptoms:

- Admin login returns unauthorized.
- Gist save returns unauthorized.

Resolution:

- Confirm `ADMIN_PASSWORD` matches the value sent by the admin interface.
- Ensure the password is not exposed in client code, logs, or commits.
- Reauthenticate after rotating the password.

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-48](file://api/update-gist.js#L1-L48)

### Upstream Service Errors

Symptoms:

- Content fetch fails.
- Visit count read or write fails.
- Assistant returns provider error.

Resolution:

- Inspect upstream HTTP status codes returned by the handlers.
- Retry transient failures with backoff.
- For assistant errors, inspect provider error messages and token usage.
- For Gist updates, verify token permissions and Gist ID.

**Section sources**
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [api/update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Rate Limit Exceeded

Symptoms:

- Assistant returns `429 Too Many Requests`.
- User sees repeated failures during rapid conversations.

Resolution:

- Implement retry with exponential backoff.
- Respect `retry-after`.
- Reduce message length or request frequency.
- Monitor token quotas and consider upgrading provider limits if justified.

**Section sources**
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Build or Lint Failures

Symptoms:

- Pull request checks fail.
- Local build fails.

Resolution:

- Run `npm run lint`.
- Run `npm run build`.
- Fix reported issues rather than silencing rules.
- Validate affected routes, content consumers, and API contracts.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [.github/copilot-instructions.md:34-45](file://.github/copilot-instructions.md#L34-L45)

## Conclusion

Operational stability depends on strict version control hygiene, careful environment management, predictable API contracts, and resilient external integrations. The repository already enforces important boundaries: secrets live in environment variables, serverless handlers validate inputs, and deployment routing separates API and SPA behavior. Future improvements should add explicit caching, structured monitoring, retry policies, and automated validation for the shared Gist content contract.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Operational Runbooks

#### Error Recovery Runbook

1. Identify the failing endpoint from browser network logs or deployment logs.
2. Check whether the error originates from client routing, Vercel routing, or the API handler.
3. Verify required environment variables.
4. Test the upstream service directly if safe.
5. Apply a targeted fix and run lint and build.
6. Deploy and verify the affected route, admin flow, or assistant interaction.

#### Performance Tuning Runbook

1. Measure page load, API latency, and assistant response time.
2. Identify slow upstream calls.
3. Add controlled caching for stable content.
4. Reduce assistant payload size.
5. Implement backoff for rate-limited providers.
6. Re-measure after each change.

#### Capacity Planning Runbook

1. Estimate daily visitors and assistant conversations.
2. Map expected requests to content, counter, Gist, and Groq endpoints.
3. Review provider rate limits and token budgets.
4. Set alerts for error rates, latency, and quota usage.
5. Plan upgrades or throttling strategies before reaching limits.

[No sources needed since this section provides general guidance]