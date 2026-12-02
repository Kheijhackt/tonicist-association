# Local Development Server

<cite>
**Referenced Files in This Document**
- [local-api.mjs](file://local-api.mjs)
- [vite.config.js](file://vite.config.js)
- [package.json](file://package.json)
- [README.md](file://README.md)
- [api/get-gist.js](file://api/get-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/assistant-response.js](file://api/assistant-response.js)
- [tests/local-api.test.mjs](file://tests/local-api.test.mjs)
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
This document explains how the local development server works in this project. It focuses on the middleware that intercepts requests, routes them to API handlers, and integrates with Vite so you can develop locally without a separate backend. It also covers environment variable handling, request transformation, error responses, and safe testing practices.

The local server is intentionally thin: it does not implement business logic itself. Instead, it validates incoming requests, loads the appropriate handler dynamically, and forwards data to external services such as GitHub Gists and an AI provider.

## Project Structure
The local development setup centers around three files:
- The Vite configuration that registers the middleware during development.
- The middleware that handles routing, validation, and response formatting.
- The API handlers that perform actual work by calling external services.

```mermaid
graph TB
Client["Browser or Test Client"] --> Vite["Vite Dev Server"]
Vite --> Middleware["Local API Middleware<br/>local-api.mjs"]
Middleware --> HandlerGetGist["Handler: get-gist.js"]
Middleware --> HandlerVisitRead["Handler: get-visitCount.js"]
Middleware --> HandlerVisitUpdate["Handler: update-visitCount.js"]
Middleware --> HandlerAdminAuth["Handler: admin-auth.js"]
Middleware --> HandlerUpdateGist["Handler: update-gist.js"]
Middleware --> HandlerAssistant["Handler: assistant-response.js"]
HandlerGetGist --> ExternalContent["External Content Service"]
HandlerVisitRead --> VisitService["Visit Count Service"]
HandlerVisitUpdate --> VisitService
HandlerUpdateGist --> GitHubAPI["GitHub Gist API"]
HandlerAssistant --> GroqAPI["Groq Chat Completions API"]
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [README.md:5-20](file://README.md#L5-L20)

## Core Components
- Vite integration: A custom plugin runs only during development, loads environment variables, and attaches the local API middleware.
- Local API middleware: Intercepts `/api/*` requests, validates methods and bodies, transforms Node.js request/response objects into a simple interface, and delegates to route handlers.
- API handlers: Each endpoint lives in its own file under `api/`. Handlers read environment variables and call external APIs. They return JSON responses using a small `res.status()` and `res.json()` shim provided by the middleware.

Key responsibilities:
- Routing: Match exact paths from the route table.
- Method enforcement: Reject unsupported HTTP methods.
- Body parsing: Parse JSON for POST requests with size limits.
- Error shaping: Return consistent JSON errors for missing endpoints, wrong methods, invalid input, oversized payloads, and internal failures.
- Environment loading: Make required secrets available to handlers through `process.env`.

**Section sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

## Architecture Overview
The development flow is straightforward:
1. Vite starts the dev server.
2. The custom plugin injects the local API middleware.
3. Incoming requests to `/api/*` are intercepted.
4. The middleware validates the path, method, and body.
5. The matching handler is imported and executed.
6. The handler calls external services and returns JSON.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant MW as "Local API Middleware"
participant Handler as "Route Handler"
participant Upstream as "External Service"
Browser->>Vite : GET /api/get-gist
Vite->>MW : Intercept /api/*
MW->>MW : Validate path and method
MW->>MW : Parse and validate JSON body if POST
MW->>Handler : Load and invoke handler(req, res)
Handler->>Upstream : Fetch configured service URL
Upstream-->>Handler : Response data
Handler-->>MW : JSON result
MW-->>Browser : application/json response
```

**Diagram sources**
- [vite.config.js:12-25](file://vite.config.js#L12-L25)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)

## Detailed Component Analysis

### Vite Configuration Integration
The Vite configuration defines a custom plugin named `local-api`. During development (`apply: "serve"`), it:
- Loads environment variables from `.env` files based on the current mode.
- Copies selected keys into `process.env`, including content API URLs, admin credentials, GitHub settings, visit count endpoints, and the AI provider key.
- Registers the local API middleware with Vite’s middleware stack.

Important behavior:
- Only the listed environment variables are copied to `process.env`. If a variable is missing, handlers should treat it as misconfiguration.
- The plugin runs only when Vite serves the app, so production builds do not expose this middleware.

```mermaid
flowchart TD
Start(["Vite start"]) --> Plugin["Custom plugin 'local-api'"]
Plugin --> LoadEnv["Load .env variables"]
LoadEnv --> CopyEnv["Copy allowed keys to process.env"]
CopyEnv --> UseMiddleware["Register localApiMiddleware"]
UseMiddleware --> Serve["Serve app and handle /api/*"]
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)

### Local API Middleware
The middleware performs these steps:
- Path filtering: Only requests starting with `/api/` or exactly `/api` are handled. Other requests pass through to Vite.
- Response helpers: It adds `res.status(code)` and `res.json(value)` to the Node.js response object.
- Route lookup: It checks an internal route table for an exact match.
- Method check: It ensures the request method matches the route definition.
- Body parsing: For POST requests, it requires `application/json`, reads chunks up to a maximum size, parses JSON, and validates that the body is an object.
- Handler invocation: It dynamically imports the handler module and calls it with `req` and `res`.
- Error handling: It catches unhandled errors and returns a generic failure response.

Response contract:
- Success responses use `res.status(200).json(...)`.
- Errors use consistent JSON shapes like `{ error: "..." }`, sometimes with additional fields such as `details`.

```mermaid
flowchart TD
Entry(["Request received"]) --> CheckPath["Is path '/api' or '/api/*'?"]
CheckPath --> |No| Next["Pass to next middleware"]
CheckPath --> |Yes| AddHelpers["Add res.status() and res.json()"]
AddHelpers --> FindRoute["Find route by exact path"]
FindRoute --> Found{"Route found?"}
Found --> |No| NotFound["Return 404 JSON error"]
Found --> |Yes| CheckMethod["Check HTTP method"]
CheckMethod --> Allowed{"Method allowed?"}
Allowed --> |No| MethodNotAllowed["Return 405 JSON error"]
Allowed --> |Yes| IsPost{"Is POST?"}
IsPost --> |No| InvokeHandler["Import and call handler(req, res)"]
IsPost --> |Yes| ValidateContentType["Validate Content-Type is JSON"]
ValidateContentType --> ValidType{"Valid type?"}
ValidType --> |No| UnsupportedMediaType["Return 415 JSON error"]
ValidType --> |Yes| ReadBody["Read and limit body size"]
ReadBody --> SizeOK{"Size within limit?"}
SizeOK --> |No| PayloadTooLarge["Return 413 JSON error"]
SizeOK --> |Yes| ParseJSON["Parse JSON and validate object"]
ParseJSON --> Parsed{"Parsed successfully?"}
Parsed --> |No| BadRequest["Return 400 JSON error"]
Parsed --> |Yes| InvokeHandler
InvokeHandler --> Done(["Response sent"])
```

**Diagram sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### API Handlers

#### Get Gist
- Purpose: Retrieve content from a configured external content service.
- Requirements: `CONTENT_API` must be set.
- Behavior: Calls the configured URL and returns its JSON payload. On failure, it forwards the upstream status and wraps errors in JSON.

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)

#### Get Visit Count
- Purpose: Read the current visit count from a configured service.
- Requirements: `GET_VISIT_COUNT_API` must be set.
- Behavior: Calls the configured URL and returns its JSON payload.

**Section sources**
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)

#### Update Visit Count
- Purpose: Increment or update the visit count via a configured service.
- Requirements: `UPDATE_VISIT_COUNT_API` must be set.
- Behavior: Calls the configured URL and returns its JSON payload.

**Section sources**
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

#### Admin Authentication
- Purpose: Verify an admin password against `ADMIN_PASSWORD`.
- Behavior: Returns `{ authenticated: true }` when valid; otherwise returns `{ authenticated: false }`.
- Security note: Password comparison happens server-side. Do not expose secrets to the browser.

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

#### Update Gist
- Purpose: Update a GitHub Gist with new content after verifying admin access.
- Requirements: `ADMIN_PASSWORD`, `GIST_ID`, and `GITHUB_TOKEN` must be set.
- Behavior: Validates the password, validates the content object, then sends a PATCH request to the GitHub Gist API. Returns success or detailed error information.

**Section sources**
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

#### Assistant Response
- Purpose: Forward chat messages to an AI provider and return a reply.
- Requirements: `GROQ_API_KEY` must be set.
- Behavior: Validates the request shape, trims recent messages, constructs a payload, and calls the provider. It normalizes provider errors and returns structured JSON.

**Section sources**
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Request Transformation and Validation
The middleware transforms raw Node.js requests into a simpler contract:
- Adds `res.status(code)` and `res.json(value)`.
- Ensures POST requests have `Content-Type: application/json`.
- Limits request body size to prevent memory issues.
- Parses JSON safely and rejects non-object bodies.

This allows handlers to focus on business logic rather than low-level request plumbing.

**Section sources**
- [local-api.mjs:30-78](file://local-api.mjs#L30-L78)

### Environment Variable Handling
The Vite plugin copies these variables into `process.env` during development:
- `CONTENT_API`
- `ADMIN_PASSWORD`
- `GIST_ID`
- `GITHUB_TOKEN`
- `GET_VISIT_COUNT_API`
- `UPDATE_VISIT_COUNT_API`
- `GROQ_API_KEY`

Handlers read these values directly. Missing variables typically result in explicit error responses indicating misconfiguration.

**Section sources**
- [vite.config.js:13-24](file://vite.config.js#L13-L24)
- [api/get-gist.js:4-7](file://api/get-gist.js#L4-L7)
- [api/get-visitCount.js:7-10](file://api/get-visitCount.js#L7-L10)
- [api/update-visitCount.js:7-10](file://api/update-visitCount.js#L7-L10)
- [api/admin-auth.js:5-11](file://api/admin-auth.js#L5-L11)
- [api/update-gist.js:17-21](file://api/update-gist.js#L17-L21)
- [api/assistant-response.js:12-15](file://api/assistant-response.js#L12-L15)

### Mock Data Support for Development
The test suite demonstrates how to mock upstream services:
- It creates a small HTTP server that returns predictable JSON for specific paths.
- It sets environment variables to point to the mock server.
- It starts Vite programmatically and tests the local API endpoints.
- It asserts status codes and JSON contracts without writing to real services.

This pattern is useful for validating local routing and error handling without affecting production data.

**Section sources**
- [tests/local-api.test.mjs:12-32](file://tests/local-api.test.mjs#L12-L32)
- [tests/local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)

## Dependency Analysis
The following diagram shows how the middleware depends on the route table and how each handler depends on environment variables and external services.

```mermaid
graph LR
ViteCfg["vite.config.js"] --> MW["local-api.mjs"]
MW --> Routes["Route table"]
Routes --> H1["api/get-gist.js"]
Routes --> H2["api/get-visitCount.js"]
Routes --> H3["api/update-visitCount.js"]
Routes --> H4["api/admin-auth.js"]
Routes --> H5["api/update-gist.js"]
Routes --> H6["api/assistant-response.js"]
H1 --> Env1["CONTENT_API"]
H2 --> Env2["GET_VISIT_COUNT_API"]
H3 --> Env3["UPDATE_VISIT_COUNT_API"]
H4 --> Env4["ADMIN_PASSWORD"]
H5 --> Env5["GIST_ID"]
H5 --> Env6["GITHUB_TOKEN"]
H6 --> Env7["GROQ_API_KEY"]
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [api/get-gist.js:4-7](file://api/get-gist.js#L4-L7)
- [api/get-visitCount.js:7-10](file://api/get-visitCount.js#L7-L10)
- [api/update-visitCount.js:7-10](file://api/update-visitCount.js#L7-L10)
- [api/admin-auth.js:5-11](file://api/admin-auth.js#L5-L11)
- [api/update-gist.js:17-21](file://api/update-gist.js#L17-L21)
- [api/assistant-response.js:12-15](file://api/assistant-response.js#L12-L15)

**Section sources**
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [vite.config.js:13-24](file://vite.config.js#L13-L24)

## Performance Considerations
- Dynamic imports: Handlers are loaded on demand, which reduces startup cost but introduces a one-time import delay per route.
- Body size limit: The middleware caps request bodies to prevent excessive memory usage.
- Streaming body reading: POST bodies are streamed and concatenated before parsing, which avoids loading arbitrary large payloads into memory at once.
- External service latency: Handlers call remote APIs; slow upstreams will increase response times.
- StrictMode effects: React StrictMode may run side effects twice in development, potentially causing duplicate requests. The README notes this behavior.

Recommendations:
- Keep request payloads small.
- Avoid unnecessary logging in hot paths.
- Cache stable data where possible at the handler layer if appropriate.
- Monitor upstream service availability and consider timeouts or retries for critical flows.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

Common issues and resolutions:

- CORS errors in development:
  - Cause: Browsers block cross-origin requests when the frontend and backend are considered separate origins.
  - Resolution: Ensure your frontend requests target the same origin as the Vite dev server. The local API middleware is attached to the Vite server, so requests to `/api/*` on the dev server are served by the same origin.

- Port conflicts:
  - Cause: Another process is already using the default development port.
  - Resolution: Change the port in your Vite configuration or stop the conflicting process. The test suite uses a random port to avoid conflicts.

- Missing environment variables:
  - Symptom: Handlers return errors indicating misconfiguration or undefined services.
  - Resolution: Add the required variables to `.env` and restart Vite. The README confirms that changing `.env` requires restarting Vite.

- Wrong HTTP method:
  - Symptom: 405 Method Not Allowed.
  - Resolution: Use the method defined in the route table. For example, `/api/get-gist` expects GET, while `/api/admin-auth` and `/api/update-gist` expect POST.

- Invalid JSON or oversized body:
  - Symptom: 400 Bad Request or 413 Payload Too Large.
  - Resolution: Send valid JSON with `Content-Type: application/json` and keep the payload under the configured limit.

- Endpoint not found:
  - Symptom: 404 with a JSON error.
  - Resolution: Verify the exact path. The route table uses exact matches; adding `.js` to the path will not resolve to the handler.

- External service failures:
  - Symptom: 5xx errors or provider-specific error details.
  - Resolution: Check network connectivity, credentials, and upstream service status. Inspect the `details` field when present.

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [local-api.mjs:40-49](file://local-api.mjs#L40-L49)
- [local-api.mjs:52-78](file://local-api.mjs#L52-L78)
- [tests/local-api.test.mjs:72-82](file://tests/local-api.test.mjs#L72-L82)

## Conclusion
The local development server uses a lightweight middleware integrated into Vite to provide a unified development experience. It validates requests, enforces contracts, and delegates to focused handlers that interact with external services. By configuring environment variables and relying on the existing route table, developers can test features locally without maintaining a separate backend. The included tests demonstrate how to mock upstream services and verify the local API behavior safely.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Setup Instructions for Developers
1. Install dependencies:
   - Run `npm install`.
2. Configure environment variables:
   - Create or edit `.env` with the required variables documented in the README and Vite configuration.
3. Start the development server:
   - Run `npm run dev`.
4. Verify local API endpoints:
   - Use your browser or a tool like curl to call `/api/*` endpoints.
5. Run tests:
   - Execute `node --test tests/local-api.test.mjs` to validate the local adapter with mocked services.

**Section sources**
- [package.json:6-10](file://package.json#L6-L10)
- [README.md:5-20](file://README.md#L5-L20)
- [tests/local-api.test.mjs:19-20](file://tests/local-api.test.mjs#L19-L20)