# Backend Architecture

<cite>
**Referenced Files in This Document**
- [local-api.mjs](file://local-api.mjs)
- [vite.config.js](file://vite.config.js)
- [vercel.json](file://vercel.json)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/assistant-response.js](file://api/assistant-response.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
- [src/utils/api.js](file://src/utils/api.js)
- [rate-limits.md](file://rate-limits.md)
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

## Introduction
This document explains the backend architecture for a React website that uses serverless functions to manage content, authentication, analytics, and an AI assistant. The system supports:

- Local development with a Vite-based middleware that routes `/api/*` requests to Node-compatible serverless handlers.
- Production deployment on Vercel using rewrites to route API paths to serverless functions.
- Content persistence through GitHub Gists via authenticated API calls.
- Admin authentication backed by environment variables.
- An AI assistant integration with Groq’s OpenAI-compatible chat-completions endpoint.
- Consistent error handling, input validation, and logging patterns across all endpoints.

The design keeps frontend requests relative (`/api/...`) so both local development and production deployments share the same contract.

## Project Structure
The backend is organized as small, single-purpose serverless functions under `api/`. A local development middleware in `local-api.mjs` dynamically imports and executes these handlers during development. In production, Vercel serves the same handlers directly.

```mermaid
graph TB
Client["Frontend App"] --> Vite["Vite Dev Server<br/>vite.config.js"]
Vite --> Middleware["Local API Middleware<br/>local-api.mjs"]
Middleware --> Handlers["Serverless Handlers<br/>api/*.js"]
Handlers --> GitHub["GitHub Gist API"]
Handlers --> Groq["Groq Chat Completions API"]
Vercel["Vercel Runtime"] --> ProdHandlers["Serverless Handlers<br/>api/*.js"]
ProdHandlers --> GitHub
ProdHandlers --> Groq
```

**Diagram sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-92](file://local-api.mjs#L1-L92)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
- Local API middleware: Routes `/api/*` requests, validates HTTP methods and JSON bodies, enforces body size limits, and dynamically loads handler modules.
- Serverless handlers: Each file under `api/` implements a `(req, res)` function following the Vercel-style contract.
- Environment-driven configuration: All external dependencies (GitHub, Groq, upstream APIs) are configured via environment variables.
- Frontend API client: A shared utility wraps fetch calls and centralizes error handling for the UI.

Key responsibilities:
- Input validation at the server boundary.
- Secure access control for admin operations.
- Proxying to external services with robust error handling.
- Returning consistent JSON responses.

**Section sources**
- [local-api.mjs:1-92](file://local-api.mjs#L1-L92)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [src/utils/api.js:1-26](file://src/utils/api.js#L1-L26)

## Architecture Overview
The runtime path differs between local development and production, but the API contract remains identical.

- Local development:
  - Vite loads environment variables from `.env*` files.
  - A custom plugin injects `localApiMiddleware` into the dev server.
  - Requests to `/api/*` are intercepted, validated, and routed to the corresponding handler module.

- Production (Vercel):
  - `vercel.json` rewrites `/api/(.*)` to `/api/$1`, allowing Vercel to serve each handler as a serverless function.
  - Environment variables are provided through the Vercel dashboard or CI/CD secrets.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant Vite as "Vite Dev Server"
participant MW as "Local API Middleware"
participant H as "Handler Module"
participant Ext as "External Service"
FE->>Vite : GET /api/get-gist
Vite->>MW : Intercept /api/*
MW->>MW : Validate method, body, size
MW->>H : Load and call handler(req,res)
H->>Ext : Fetch CONTENT_API
Ext-->>H : JSON content
H-->>FE : 200 JSON content
```

**Diagram sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-92](file://local-api.mjs#L1-L92)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Detailed Component Analysis

### Local Development Server and Routing
The middleware performs:
- Path matching for `/api/*`.
- Method enforcement per route.
- POST body parsing with strict JSON validation and a 4 MB size limit.
- Dynamic import of handler modules.
- Global error handling returning a safe 500 response when headers have not been sent.

```mermaid
flowchart TD
Start(["Request Received"]) --> CheckPath["Is path '/api' or starts with '/api/'?"]
CheckPath --> |No| Next["Pass to next middleware"]
CheckPath --> |Yes| MatchRoute["Match route and method"]
MatchRoute --> |Not found| NotFound["404 Not Found"]
MatchRoute --> |Method mismatch| MethodNotAllowed["405 Method Not Allowed"]
MatchRoute --> |Valid| ParseBody{"POST?"}
ParseBody --> |Yes| ValidateJSON["Validate Content-Type and parse JSON"]
ValidateJSON --> BodySize["Enforce max body size"]
BodySize --> Handler["Load handler and execute"]
ParseBody --> |No| Handler
Handler --> Done(["Response Sent"])
```

**Diagram sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

**Section sources**
- [local-api.mjs:1-92](file://local-api.mjs#L1-L92)

### Serverless Function Contracts
All handlers follow the Vercel-style `(req, res)` contract. They must:
- Enforce the expected HTTP method.
- Validate request data.
- Handle upstream failures.
- Return JSON responses.

Environment variables used:
- `CONTENT_API`: Upstream content source for reading content.
- `ADMIN_PASSWORD`: Secret used to authenticate admin actions.
- `GIST_ID` and `GITHUB_TOKEN`: Credentials to update content in GitHub Gists.
- `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`: Upstream analytics endpoints.
- `GROQ_API_KEY`: Key for the Groq AI assistant.

**Section sources**
- [.github/copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

### Authentication System
Purpose:
- Protect administrative operations by validating a password against `ADMIN_PASSWORD`.

Behavior:
- `POST /api/admin-auth` accepts `{ password }`.
- Returns `{ authenticated: true }` on success.
- Returns `401 { authenticated: false }` otherwise.

Security notes:
- Password comparison is performed server-side.
- Secrets are never logged or exposed in responses.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant Auth as "admin-auth handler"
FE->>Auth : POST { password }
Auth->>Auth : Compare with ADMIN_PASSWORD
Auth-->>FE : 200 { authenticated : true }
Note over Auth : On mismatch -> 401 { authenticated : false }
```

**Diagram sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### GitHub Gist Integration
Read content:
- `GET /api/get-gist` proxies to `CONTENT_API`.
- Returns the complete content JSON on success.
- Propagates upstream status codes on failure.

Update content:
- `POST /api/update-gist` requires `{ content, password }`.
- Validates password via `verifyAdminPassword`.
- Requires `GIST_ID` and `GITHUB_TOKEN`.
- Patches `tonicist-contents.json` in the specified GitHub Gist.
- Returns `{ success: true, data }` on success.

Data synchronization pattern:
- Read operations are read-through proxies to the configured content source.
- Write operations require admin authentication and persist changes to GitHub Gists.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant Update as "update-gist handler"
participant GH as "GitHub Gist API"
FE->>Update : POST { content, password }
Update->>Update : Verify password
Update->>GH : PATCH gists/{GIST_ID}
GH-->>Update : Response
Update-->>FE : 200 { success : true, data }
Note over Update : On auth failure -> 401
Note over Update : On config missing -> 500
```

**Diagram sources**
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

### Visit Count Endpoints
These endpoints proxy analytics operations to configured upstream APIs.

- `GET /api/get-visitCount`:
  - Proxies to `GET_VISIT_COUNT_API`.
  - Returns the upstream JSON payload.

- `GET /api/update-visitCount`:
  - Proxies to `UPDATE_VISIT_COUNT_API`.
  - Returns the upstream JSON payload.

Error handling:
- Missing environment variables return `500`.
- Non-OK upstream responses propagate status and a generic error message.

**Section sources**
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

### AI Assistant Integration with Groq
Purpose:
- Provide an AI-powered assistant using Groq’s OpenAI-compatible chat-completions endpoint.

Input parameters:
- `messages`: Array of message objects with `role` and `content`.
- `systemPrompt`: String defining system behavior.

Validation rules:
- `messages` must be a non-empty array.
- Each message must have a valid role (`user` or `assistant`) and non-empty string content.
- `systemPrompt` must be a non-empty string.

Processing logic:
- Only the latest 20 messages are forwarded to reduce token usage.
- A system message is prepended with `systemPrompt`.
- Request parameters include model selection, temperature, reasoning effort, and token limits.

Response handling:
- Extracts the first choice’s message content.
- Returns `{ reply }` on success.
- Maps provider errors to appropriate status codes and includes safe details.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant Assist as "assistant-response handler"
participant Groq as "Groq API"
FE->>Assist : POST { messages, systemPrompt }
Assist->>Assist : Validate inputs
Assist->>Groq : POST chat/completions
Groq-->>Assist : choices[0].message.content
Assist-->>FE : 200 { reply }
Note over Assist : Invalid input -> 400
Note over Assist : Provider error -> 502
```

**Diagram sources**
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Frontend API Client
The frontend uses a shared utility to fetch data from the backend. It:
- Wraps `fetch` calls.
- Throws on non-OK responses.
- Logs errors and returns `null` on failure.

Best practices:
- Keep API calls relative (`/api/...`) to work with Vercel rewrites.
- Centralize error handling in the UI layer.

**Section sources**
- [src/utils/api.js:1-26](file://src/utils/api.js#L1-L26)

## Dependency Analysis
The backend has clear separation of concerns:

- Middleware depends only on routing and request parsing.
- Handlers depend on environment variables and external services.
- Authentication logic is reusable across protected endpoints.
- External integrations (GitHub, Groq, upstream analytics) are isolated within handlers.

```mermaid
graph LR
MW["local-api.mjs"] --> AUTH["api/admin-auth.js"]
MW --> ASSIST["api/assistant-response.js"]
MW --> GIST_READ["api/get-gist.js"]
MW --> GIST_WRITE["api/update-gist.js"]
MW --> VISIT_GET["api/get-visitCount.js"]
MW --> VISIT_UPD["api/update-visitCount.js"]
GIST_WRITE --> AUTH
ASSIST --> GROQ["Groq API"]
GIST_READ --> CONTENT["CONTENT_API"]
GIST_WRITE --> GITHUB["GitHub Gist API"]
VISIT_GET --> UPSTREAM_GET["GET_VISIT_COUNT_API"]
VISIT_UPD --> UPSTREAM_UPD["UPDATE_VISIT_COUNT_API"]
```

**Diagram sources**
- [local-api.mjs:1-92](file://local-api.mjs#L1-L92)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

**Section sources**
- [local-api.mjs:1-92](file://local-api.mjs#L1-L92)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

## Performance Considerations
- Body size limit: The local middleware caps POST payloads at 4 MB to prevent resource exhaustion.
- Message windowing: The assistant handler forwards only the latest 20 messages to reduce token consumption.
- Token limits: The assistant request sets `max_completion_tokens` to constrain output size.
- Rate limiting:
  - Groq rate limits are documented and should be monitored.
  - Implement retry logic with exponential backoff when encountering `429 Too Many Requests`.
  - Respect `retry-after` and rate-limit headers returned by the provider.

Operational recommendations:
- Add server-side caching for frequently accessed content if upstream latency is high.
- Consider request deduplication for write-heavy operations.
- Monitor upstream response times and set timeouts to fail fast.

**Section sources**
- [local-api.mjs:21-77](file://local-api.mjs#L21-L77)
- [api/assistant-response.js:34-50](file://api/assistant-response.js#L34-L50)
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)

## Troubleshooting Guide
Common issues and resolutions:

- Endpoint not found:
  - Ensure the request path matches a defined route.
  - Check Vercel rewrites and local middleware routing.

- Method not allowed:
  - Confirm the HTTP method matches the handler’s expectation.

- Invalid JSON or unexpected body shape:
  - Verify `Content-Type: application/json`.
  - Ensure the body is a JSON object, not an array.

- Unauthorized Access:
  - For admin operations, confirm `ADMIN_PASSWORD` is set and matches the request.

- Server misconfiguration:
  - Missing environment variables such as `CONTENT_API`, `GIST_ID`, `GITHUB_TOKEN`, or `GROQ_API_KEY`.

- Upstream failures:
  - Inspect the error details returned by handlers.
  - Check network connectivity and credentials for GitHub and Groq.

Logging and debugging:
- The local middleware logs failed requests and returns a safe 500 response when headers are not yet sent.
- The assistant handler logs provider request failures.
- Avoid printing secrets; use structured logs with sanitized fields.

```mermaid
flowchart TD
ErrorStart["Error Occurs"] --> Classify["Classify Error Type"]
Classify --> |Config| EnvCheck["Check Environment Variables"]
Classify --> |Auth| AuthCheck["Verify Admin Password"]
Classify --> |Upstream| UpstreamCheck["Inspect Upstream Status and Details"]
Classify --> |RateLimit| RateCheck["Handle 429 and Retry Strategy"]
EnvCheck --> Fix["Set Required Variables"]
AuthCheck --> Fix
UpstreamCheck --> Fix
RateCheck --> Fix
Fix --> Resolve["Resolve and Retest"]
```

**Diagram sources**
- [local-api.mjs:84-91](file://local-api.mjs#L84-L91)
- [api/assistant-response.js:76-82](file://api/assistant-response.js#L76-L82)

**Section sources**
- [local-api.mjs:84-91](file://local-api.mjs#L84-L91)
- [api/assistant-response.js:76-82](file://api/assistant-response.js#L76-L82)

## Conclusion
The backend combines a lightweight local development server with serverless functions that enforce strict contracts, validate inputs, and securely integrate with GitHub and Groq. The architecture prioritizes clarity, security, and maintainability:

- Clear separation between routing, validation, and business logic.
- Environment-driven configuration for secrets and upstream endpoints.
- Consistent error handling and logging patterns.
- Guidance for rate limiting and performance tuning.

Adhering to these patterns ensures reliable operation in both local development and production environments while keeping the codebase approachable for contributors.