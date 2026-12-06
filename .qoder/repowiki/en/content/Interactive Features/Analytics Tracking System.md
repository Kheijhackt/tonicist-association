# Analytics Tracking System

<cite>
**Referenced Files in This Document**
- [get-visitCount.js](file://api/get-visitCount.js)
- [update-visitCount.js](file://api/update-visitCount.js)
- [App.jsx](file://src/App.jsx)
- [Home.jsx](file://src/views/Home.jsx)
- [api.js](file://src/utils/api.js)
- [vercel.json](file://vercel.json)
- [local-api.mjs](file://local-api.mjs)
- [local-api.test.mjs](file://tests/local-api.test.mjs)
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
8. [Security and Privacy](#security-and-privacy)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
This document explains the visitor analytics tracking system implemented for the website. The system uses serverless functions to increment and retrieve a visit counter, integrates with frontend components to display visitor counts, and proxies requests to external services configured via environment variables. It also outlines security considerations, rate limiting strategies, data privacy compliance, performance optimization, and caching approaches suitable for high-traffic scenarios.

## Project Structure
The analytics tracking system spans three layers:
- Frontend React application that triggers visit updates and displays current counts.
- Serverless API handlers that proxy requests to external services based on environment variables.
- Build and deployment configuration that routes `/api/*` endpoints to the handlers.

```mermaid
graph TB
subgraph "Frontend"
App["App.jsx<br/>Mounts app and calls update endpoint"]
Home["Home.jsx<br/>Displays visit count"]
end
subgraph "Serverless API"
GetVC["get-visitCount.js<br/>GET /api/get-visitCount"]
UpdateVC["update-visitCount.js<br/>GET /api/update-visitCount"]
end
subgraph "Deployment"
Vercel["vercel.json<br/>Rewrites /api/* to handlers"]
end
subgraph "External Services"
UpstreamGet["GET_VISIT_COUNT_API"]
UpstreamUpdate["UPDATE_VISIT_COUNT_API"]
end
App --> UpdateVC
Home --> GetVC
GetVC --> UpstreamGet
UpdateVC --> UpstreamUpdate
Vercel --> GetVC
Vercel --> UpdateVC
```

**Diagram sources**
- [App.jsx:37-50](file://src/App.jsx#L37-L50)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [README.md:5-17](file://README.md#L5-L17)

## Core Components
- Visit Counter Retrieval Handler: Proxies GET requests to an external service configured by `GET_VISIT_COUNT_API`. Returns JSON containing a numeric or string value representing the current visit count.
- Visit Counter Update Handler: Proxies GET requests to an external service configured by `UPDATE_VISIT_COUNT_API`. Increments the counter and returns the updated value.
- Frontend Integration:
  - App component calls the update endpoint once on mount to record visits.
  - Home component fetches and displays the current visit count.
- Local Development Adapter: Provides local routing and request parsing for API handlers during development.

Key responsibilities:
- Validate HTTP methods and propagate errors from upstream services.
- Return consistent JSON responses for success and error cases.
- Expose clear status codes (e.g., 405 for unsupported methods, 500 for missing configuration).

**Section sources**
- [get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)
- [App.jsx:37-50](file://src/App.jsx#L37-L50)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)

## Architecture Overview
The analytics flow is a simple client-server-proxy pattern:
- The browser loads the React app.
- On app mount, the frontend calls the update endpoint to increment the counter.
- The frontend then fetches the current count from the retrieval endpoint to display it.
- Both serverless handlers forward requests to external services using environment variables.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant App as "App.jsx"
participant Home as "Home.jsx"
participant API_Get as "get-visitCount.js"
participant API_Update as "update-visitCount.js"
participant Upstream_Get as "GET_VISIT_COUNT_API"
participant Upstream_Update as "UPDATE_VISIT_COUNT_API"
Browser->>App : Load page
App->>API_Update : GET /api/update-visitCount
API_Update->>Upstream_Update : Increment counter
Upstream_Update-->>API_Update : {value}
API_Update-->>App : {value}
Browser->>Home : Render home view
Home->>API_Get : GET /api/get-visitCount
API_Get->>Upstream_Get : Retrieve count
Upstream_Get-->>API_Get : {value}
API_Get-->>Home : {value}
Home-->>Browser : Display visit count
```

**Diagram sources**
- [App.jsx:37-50](file://src/App.jsx#L37-L50)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)

## Detailed Component Analysis

### Visit Counter Retrieval Handler
Purpose:
- Accept GET requests at `/api/get-visitCount`.
- Validate method and required environment variable.
- Proxy to external service and return its JSON response.

Behavior:
- Returns 405 if method is not GET.
- Returns 500 if `GET_VISIT_COUNT_API` is not set.
- Propagates upstream status and JSON payload.
- Wraps exceptions in a 500 response with details.

```mermaid
flowchart TD
Start(["Request received"]) --> CheckMethod{"Method is GET?"}
CheckMethod --> |No| MethodNotAllowed["Return 405"]
CheckMethod --> |Yes| CheckEnv{"GET_VISIT_COUNT_API defined?"}
CheckEnv --> |No| MissingEnv["Return 500"]
CheckEnv --> |Yes| CallUpstream["Fetch upstream URL"]
CallUpstream --> UpstreamOK{"Response OK?"}
UpstreamOK --> |No| UpstreamError["Return upstream status + error"]
UpstreamOK --> |Yes| ParseJSON["Parse JSON"]
ParseJSON --> ReturnData["Return 200 with data"]
MethodNotAllowed --> End(["End"])
MissingEnv --> End
UpstreamError --> End
ReturnData --> End
```

**Diagram sources**
- [get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)

**Section sources**
- [get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)

### Visit Counter Update Handler
Purpose:
- Accept GET requests at `/api/update-visitCount`.
- Validate method and required environment variable.
- Proxy to external service to increment the counter and return updated value.

Behavior:
- Returns 405 if method is not GET.
- Returns 500 if `UPDATE_VISIT_COUNT_API` is not set.
- Propagates upstream status and JSON payload.
- Wraps exceptions in a 500 response with details.

```mermaid
flowchart TD
Start(["Request received"]) --> CheckMethod{"Method is GET?"}
CheckMethod --> |No| MethodNotAllowed["Return 405"]
CheckMethod --> |Yes| CheckEnv{"UPDATE_VISIT_COUNT_API defined?"}
CheckEnv --> |No| MissingEnv["Return 500"]
CheckEnv --> |Yes| CallUpstream["Fetch upstream URL"]
CallUpstream --> UpstreamOK{"Response OK?"}
UpstreamOK --> |No| UpstreamError["Return upstream status + error"]
UpstreamOK --> |Yes| ParseJSON["Parse JSON"]
ParseJSON --> ReturnData["Return 200 with data"]
MethodNotAllowed --> End(["End"])
MissingEnv --> End
UpstreamError --> End
ReturnData --> End
```

**Diagram sources**
- [update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)

**Section sources**
- [update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)

### Frontend Integration
App component:
- Calls `/api/update-visitCount` once on mount to record a visit.
- Handles errors gracefully without breaking app initialization.

Home component:
- Calls `/api/get-visitCount` to retrieve and display the current visit count.
- Shows loading state and error fallback when unavailable.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant App as "App.jsx"
participant Home as "Home.jsx"
participant API_Update as "update-visitCount.js"
participant API_Get as "get-visitCount.js"
Browser->>App : Mount
App->>API_Update : GET /api/update-visitCount
API_Update-->>App : {value}
Browser->>Home : Render
Home->>API_Get : GET /api/get-visitCount
API_Get-->>Home : {value}
Home-->>Browser : Show "X visits"
```

**Diagram sources**
- [App.jsx:37-50](file://src/App.jsx#L37-L50)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)

**Section sources**
- [App.jsx:37-50](file://src/App.jsx#L37-L50)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)

### Local Development Adapter
Purpose:
- Provide local routing for `/api/*` endpoints during development.
- Enforce content-type validation and body size limits for POST endpoints.
- Dynamically import handler modules.

Key behaviors:
- Maps route paths to handler modules.
- Validates allowed HTTP methods per route.
- Parses JSON bodies safely and rejects oversized payloads.

**Section sources**
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

### Tests and Contracts
The test suite verifies:
- Local API forwards to configured upstream URLs.
- Visit counter endpoints return expected JSON contracts.
- Authentication and input validation work correctly for other endpoints.

**Section sources**
- [local-api.test.mjs:39-50](file://tests/local-api.test.mjs#L39-L50)
- [local-api.test.mjs:52-83](file://tests/local-api.test.mjs#L52-L83)

## Dependency Analysis
The analytics system has minimal internal dependencies and relies on environment-driven external integrations:
- Frontend depends on serverless API endpoints.
- Handlers depend on environment variables pointing to external services.
- Deployment configuration maps `/api/*` to handlers.

```mermaid
graph LR
AppJSX["App.jsx"] --> UpdateHandler["update-visitCount.js"]
HomeJSX["Home.jsx"] --> GetHandler["get-visitCount.js"]
GetHandler --> EnvGet["GET_VISIT_COUNT_API"]
UpdateHandler --> EnvUpdate["UPDATE_VISIT_COUNT_API"]
VercelCfg["vercel.json"] --> GetHandler
VercelCfg --> UpdateHandler
```

**Diagram sources**
- [App.jsx:37-50](file://src/App.jsx#L37-L50)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [get-visitCount.js:7-12](file://api/get-visitCount.js#L7-L12)
- [update-visitCount.js:7-12](file://api/update-visitCount.js#L7-L12)
- [vercel.json:3-5](file://vercel.json#L3-L5)

**Section sources**
- [vercel.json:3-5](file://vercel.json#L3-L5)
- [get-visitCount.js:7-12](file://api/get-visitCount.js#L7-L12)
- [update-visitCount.js:7-12](file://api/update-visitCount.js#L7-L12)

## Performance Considerations
- Avoid redundant increments:
  - The frontend currently increments on every app mount. Consider debouncing or throttling to prevent duplicate counts within short intervals.
- Caching strategy:
  - Introduce server-side caching for read operations to reduce upstream load. For example, cache the latest count for a short TTL (e.g., 1–5 minutes) and invalidate on write.
  - Use edge caching headers where supported to serve repeated reads quickly.
- Concurrency handling:
  - Ensure the upstream service handles concurrent increments atomically. If not, implement a queue or lock mechanism at the handler level.
- Error resilience:
  - Implement retries with exponential backoff for transient upstream failures.
  - Serve stale cached values on upstream errors to keep UI responsive.
- Monitoring:
  - Add metrics for request latency, error rates, and cache hit ratios.

[No sources needed since this section provides general guidance]

## Security and Privacy
- Input validation:
  - Handlers validate HTTP methods and require environment variables before making upstream calls.
- Rate limiting:
  - Apply rate limiting at the platform level (e.g., Vercel) or via middleware to protect against abuse.
  - Consider per-IP or per-session limits for both read and write endpoints.
- Authentication and authorization:
  - The update endpoint should be protected if exposed publicly. Consider token-based authentication or IP allowlisting.
- Data minimization:
  - Only store necessary analytics data. Avoid logging sensitive information such as IPs unless required and consented.
- Compliance:
  - Follow applicable privacy regulations (e.g., GDPR, CCPA). Provide transparency about analytics collection and offer opt-out mechanisms where appropriate.
- Error handling:
  - Do not expose internal details in production error responses. Return generic messages while logging detailed diagnostics securely.

**Section sources**
- [get-visitCount.js:3-10](file://api/get-visitCount.js#L3-L10)
- [update-visitCount.js:3-10](file://api/update-visitCount.js#L3-L10)
- [rate-limits.md:74-78](file://rate-limits.md#L74-L78)

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables:
  - Ensure `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API` are set in the deployment environment.
- Incorrect HTTP method:
  - Both handlers only accept GET; verify frontend calls use GET.
- Upstream service errors:
  - Inspect upstream status codes and logs. The handlers propagate upstream errors appropriately.
- Local development mismatches:
  - Confirm local adapter routes match the expected paths and methods.
- Frontend errors:
  - Check network tab for failed requests and ensure error states are handled gracefully.

Operational checks:
- Verify `/api/get-visitCount` returns `{ value }`.
- Verify `/api/update-visitCount` returns `{ value }`.
- Confirm upstream URLs are reachable and return valid JSON.

**Section sources**
- [get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [update-visitCount.js:1-28](file://api/update-visitCount.js#L1-L28)
- [local-api.test.mjs:39-50](file://tests/local-api.test.mjs#L39-L50)

## Conclusion
The analytics tracking system provides a lightweight, serverless approach to counting and displaying visitor statistics. It integrates cleanly with the React frontend and delegates persistence to external services via environment-configured endpoints. To scale and harden the system, adopt caching, rate limiting, authentication, and robust error handling while maintaining privacy and compliance best practices.

[No sources needed since this section summarizes without analyzing specific files]