# Authentication APIs

<cite>
**Referenced Files in This Document**
- [api/admin-auth.js](file://api/admin-auth.js)
- [src/views/admin/AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [tests/local-api.test.mjs](file://tests/local-api.test.mjs)
- [.github/copilot-instructions.md](file://.github/copilot-instructions.md)
- [README.md](file://README.md)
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
This document provides detailed API documentation for the admin authentication endpoint used to verify an administrator password and gate access to the admin panel. It explains the request format, response structure, security measures, authentication flow, session handling, and best practices for protecting admin endpoints.

## Project Structure
The admin authentication feature spans a small set of files:
- The serverless-style handler that verifies the password resides under the api directory.
- The React login UI that calls the endpoint and manages local state.
- Tests that validate behavior and error responses.
- Documentation notes describing environment variables and security expectations.

```mermaid
graph TB
Client["Browser (Admin Login UI)"] --> Endpoint["/api/admin-auth<br/>POST"]
Endpoint --> Verify["verifyAdminPassword()"]
Verify --> Env["process.env.ADMIN_PASSWORD"]
Endpoint --> Response["JSON Response"]
```

**Diagram sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [tests/local-api.test.mjs:1-84](file://tests/local-api.test.mjs#L1-L84)
- [.github/copilot-instructions.md:101-118](file://.github/copilot-instructions.md#L101-L118)
- [README.md:13](file://README.md#L13)

## Core Components
- POST /api/admin-auth
  - Purpose: Verify the administrator password and return an authentication result.
  - Request body: JSON object with a single field `password`.
  - Success response: HTTP 200 with `{ authenticated: true }`.
  - Failure response: HTTP 401 with `{ authenticated: false }`.
  - Input validation and size limits are enforced by the hosting runtime; malformed or oversized payloads can return 400 or 413 as validated by tests.

- AdminLogin component
  - Renders a password input form and sends a POST request to `/api/admin-auth`.
  - On success, it invokes a callback to mark the user as authenticated within the React application.
  - On failure, it displays an error message.

- Security configuration
  - The secret is read from the environment variable `ADMIN_PASSWORD` and never exposed to the client.
  - The same verification function is reused by other protected endpoints to ensure consistent checks.

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [tests/local-api.test.mjs:52-83](file://tests/local-api.test.mjs#L52-L83)
- [.github/copilot-instructions.md:101-118](file://.github/copilot-instructions.md#L101-L118)
- [README.md:13](file://README.md#L13)

## Architecture Overview
The authentication flow is straightforward:
1. The admin panel renders a login form.
2. The client submits the password to `/api/admin-auth`.
3. The server compares the submitted password against `ADMIN_PASSWORD`.
4. A JSON response indicates whether authentication succeeded.
5. The client updates its local state to allow access to admin features.

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "AdminLogin.jsx"
participant API as "/api/admin-auth"
participant V as "verifyAdminPassword()"
participant ENV as "process.env.ADMIN_PASSWORD"
U->>UI : Enter password and submit
UI->>API : POST { password }
API->>V : verifyAdminPassword(password)
V->>ENV : Read ADMIN_PASSWORD
ENV-->>V : Secret value
V-->>API : boolean result
API-->>UI : { authenticated : true|false }
UI->>UI : Update local auth state on success
```

**Diagram sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

## Detailed Component Analysis

### API: POST /api/admin-auth
- Method: POST
- Path: /api/admin-auth
- Content-Type: application/json
- Request body schema:
  - password: string (required)
- Responses:
  - 200 OK: { authenticated: true }
  - 401 Unauthorized: { authenticated: false }
  - 400 Bad Request: Malformed JSON payload
  - 413 Payload Too Large: Oversized body
- Behavior:
  - Reads `password` from the request body.
  - Compares against `ADMIN_PASSWORD` using a strict equality check.
  - Returns a simple boolean flag indicating authentication status.

```mermaid
flowchart TD
Start(["Request received"]) --> Parse["Parse JSON body"]
Parse --> Valid{"Valid JSON?"}
Valid --> |No| Err400["Return 400"]
Valid --> |Yes| Extract["Extract 'password'"]
Extract --> CheckEnv{"ADMIN_PASSWORD set?"}
CheckEnv --> |No| Err401["Return 401"]
CheckEnv --> |Yes| Compare{"password === ADMIN_PASSWORD?"}
Compare --> |Yes| Ok200["Return 200 { authenticated: true }"]
Compare --> |No| Err401b["Return 401 { authenticated: false }"]
```

**Diagram sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [tests/local-api.test.mjs:52-83](file://tests/local-api.test.mjs#L52-L83)

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [tests/local-api.test.mjs:52-83](file://tests/local-api.test.mjs#L52-L83)

### Frontend: AdminLogin.jsx
- Responsibilities:
  - Collects the password from the user.
  - Sends a POST request to `/api/admin-auth` with `Content-Type: application/json`.
  - Handles success by invoking a parent-provided callback to mark the user as authenticated.
  - Displays errors for invalid credentials or network/server issues.
- State management:
  - Uses local React state for password, error messages, and loading indicators.
  - Does not persist secrets in browser storage.

```mermaid
sequenceDiagram
participant User as "User"
participant Form as "AdminLogin.jsx"
participant API as "/api/admin-auth"
User->>Form : Type password and click Enter
Form->>API : POST { password }
API-->>Form : { authenticated : true|false }
alt Authenticated
Form->>Form : Call onAuthenticated(password)
else Not authenticated
Form->>Form : Show error message
end
```

**Diagram sources**
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

**Section sources**
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

### Security Measures
- Secret management:
  - The admin password is stored in the environment variable `ADMIN_PASSWORD` and compared server-side.
  - Secrets are not printed in logs or errors and must not be committed to version control.
- Input validation and size limits:
  - The runtime enforces JSON parsing and payload size limits, returning appropriate status codes when violated.
- Reuse of verification logic:
  - The same verification function is used by other protected endpoints to ensure consistent checks.

Best practices observed and recommended:
- Always require HTTPS in production.
- Keep `ADMIN_PASSWORD` out of client code and environment files tracked by Git.
- Validate and sanitize inputs on the server.
- Avoid storing sensitive tokens in localStorage or cookies without proper safeguards.
- Implement rate limiting at the gateway or CDN layer to mitigate brute-force attempts.
- Consider adding IP-based restrictions at the platform level if supported.

**Section sources**
- [.github/copilot-instructions.md:101-118](file://.github/copilot-instructions.md#L101-L118)
- [README.md:13](file://README.md#L13)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [tests/local-api.test.mjs:52-83](file://tests/local-api.test.mjs#L52-L83)

## Dependency Analysis
- The admin authentication handler depends on:
  - Environment variable `ADMIN_PASSWORD`.
  - The shared verification function used across protected endpoints.
- The frontend depends on:
  - The `/api/admin-auth` endpoint contract.
  - A parent-provided callback to update authentication state.

```mermaid
graph LR
AdminAuth["api/admin-auth.js"] --> Env["process.env.ADMIN_PASSWORD"]
AdminAuth --> Verify["verifyAdminPassword()"]
AdminLogin["src/views/admin/AdminLogin.jsx"] --> AdminAuth
UpdateGist["api/update-gist.js"] --> Verify
```

**Diagram sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

## Performance Considerations
- The endpoint performs a simple string comparison and returns immediately, so it is lightweight.
- Ensure the hosting environment applies request size limits and timeouts to protect resources.
- Use caching or CDN-level protections where applicable to reduce load on the backend.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- 401 Unauthorized:
  - Cause: Missing or incorrect `password`, or `ADMIN_PASSWORD` not set.
  - Action: Verify the request body contains a valid `password` and that `ADMIN_PASSWORD` is configured in the deployment environment.
- 400 Bad Request:
  - Cause: Malformed JSON payload.
  - Action: Ensure the request body is valid JSON with a `password` field.
- 413 Payload Too Large:
  - Cause: Body exceeds the allowed size.
  - Action: Reduce payload size or adjust platform limits.
- Network errors:
  - Cause: Connectivity or CORS issues.
  - Action: Confirm the endpoint is reachable and properly proxied by the hosting platform.

Validation references:
- Tests assert correct behavior for successful authentication, missing fields, malformed JSON, oversized payloads, and method mismatches.

**Section sources**
- [tests/local-api.test.mjs:52-83](file://tests/local-api.test.mjs#L52-L83)

## Conclusion
The admin authentication endpoint provides a minimal, secure mechanism to verify an administrator password using an environment variable. The frontend integrates seamlessly by sending a JSON request and updating local state upon success. For production deployments, enforce HTTPS, keep secrets out of version control, apply input validation and size limits, and consider additional protections such as rate limiting and IP restrictions at the platform level.

[No sources needed since this section summarizes without analyzing specific files]