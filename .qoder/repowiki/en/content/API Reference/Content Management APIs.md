# Content Management APIs

<cite>
**Referenced Files in This Document**
- [get-gist.js](file://api/get-gist.js)
- [update-gist.js](file://api/update-gist.js)
- [admin-auth.js](file://api/admin-auth.js)
- [local-api.mjs](file://local-api.mjs)
- [vite.config.js](file://vite.config.js)
- [README.md](file://README.md)
- [rate-limits.md](file://rate-limits.md)
- [copilot-instructions.md](file://.github/copilot-instructions.md)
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
This document provides detailed API documentation for the content management endpoints used by the website to fetch and update site content through external services. The primary endpoints are:

- GET /api/get-gist: Fetches main content from an external service configured via the CONTENT_API environment variable.
- POST /api/update-gist: Updates content stored in a GitHub Gist using the GitHub Gist API, protected by admin authentication.

The documentation covers request/response schemas, authentication headers, error handling patterns, rate limiting considerations, environment variables, and practical client implementation guidance.

## Project Structure
The content management endpoints are implemented as serverless-style handlers under the api directory and are routed through a local development middleware. The Vite configuration loads environment variables and mounts the local API middleware during development. Production deployment uses the same handler contract on supported platforms.

```mermaid
graph TB
Client["Client Application"] --> LocalAPI["Local API Middleware<br/>local-api.mjs"]
LocalAPI --> GetGist["GET /api/get-gist<br/>api/get-gist.js"]
LocalAPI --> UpdateGist["POST /api/update-gist<br/>api/update-gist.js"]
GetGist --> ExternalService["External Service<br/>CONTENT_API"]
UpdateGist --> AdminAuth["Admin Auth Helper<br/>api/admin-auth.js"]
UpdateGist --> GitHubGist["GitHub Gist API<br/>https://api.github.com/gists/{GIST_ID}"]
```

**Diagram sources**
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:1-65](file://api/update-gist.js#L1-L65)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [README.md:5-17](file://README.md#L5-L17)

## Core Components
- GET /api/get-gist: Proxies content retrieval to an external service defined by CONTENT_API. It validates that the environment variable is set, forwards the request, and returns the upstream JSON response or an error.
- POST /api/update-gist: Validates method, authenticates the request using an admin password, validates required environment variables (GIST_ID, GITHUB_TOKEN), validates the content payload, and updates the GitHub Gist file tonicist-contents.json.

Key responsibilities:
- Input validation at the server boundary.
- Centralized error responses with consistent structure.
- Secure handling of secrets via environment variables.
- Clear HTTP status codes for success and failure scenarios.

**Section sources**
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:1-65](file://api/update-gist.js#L1-L65)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

## Architecture Overview
The content management flow integrates three layers:
- Client layer: Browser or backend client calling relative paths (/api/...).
- Server layer: Local API middleware routes requests to handlers; handlers validate inputs and call external services.
- External services: CONTENT_API for reading content and GitHub Gist API for writing content.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Middleware as "Local API Middleware"
participant Handler as "Handler"
participant Upstream as "Upstream Service"
Note over Client,Middleware : Read Content Flow
Client->>Middleware : GET /api/get-gist
Middleware->>Handler : Route to get-gist.js
Handler->>Upstream : Fetch CONTENT_API
Upstream-->>Handler : JSON content
Handler-->>Client : 200 OK + content JSON
Note over Client,Middleware : Update Content Flow
Client->>Middleware : POST /api/update-gist {content, password}
Middleware->>Handler : Route to update-gist.js
Handler->>Handler : Verify admin password
Handler->>Handler : Validate env vars and content
Handler->>Upstream : PATCH https : //api.github.com/gists/{GIST_ID}
Upstream-->>Handler : GitHub response
Handler-->>Client : 200 OK + success or error
```

**Diagram sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:1-65](file://api/update-gist.js#L1-L65)

## Detailed Component Analysis

### GET /api/get-gist
Purpose:
- Retrieve the complete content JSON from an external service configured via CONTENT_API.

Request:
- Method: GET
- Path: /api/get-gist
- Headers: None required
- Body: None

Response:
- Success: 200 OK with the upstream JSON body.
- Error:
  - 500 Internal Server Error if CONTENT_API is not defined.
  - 500 Internal Server Error for network or parsing errors.
  - Upstream status code when the external service fails (e.g., 4xx/5xx).

Error Response Format:
- { error: string }
- { error: string, details: string }

Environment Variables:
- CONTENT_API: Required URL of the external content service.

Implementation Notes:
- If CONTENT_API is missing, the endpoint returns a 500 error indicating misconfiguration.
- Non-ok responses from the upstream service are proxied with their original status code.
- All exceptions are caught and returned as 500 errors with details.

Practical Client Example:
- Use a standard HTTP client to perform a GET request to /api/get-gist.
- Parse the JSON response to render site content.
- Handle 500 errors by checking whether CONTENT_API is configured and retrying after configuration fixes.

**Section sources**
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

### POST /api/update-gist
Purpose:
- Update the content stored in a GitHub Gist file named tonicist-contents.json.

Request:
- Method: POST
- Path: /api/update-gist
- Headers:
  - Content-Type: application/json
- Body Schema:
  - content: object (required) — The full content object to be persisted.
  - password: string (required) — Admin password matching ADMIN_PASSWORD.

Authentication:
- Password-based admin authentication using verifyAdminPassword.
- Requires ADMIN_PASSWORD environment variable to be set.

Environment Variables:
- ADMIN_PASSWORD: Required for authentication.
- GIST_ID: Required GitHub Gist identifier.
- GITHUB_TOKEN: Required bearer token for GitHub API access.

Content Update Payload:
- The handler sends a PATCH request to https://api.github.com/gists/{GIST_ID}.
- Authorization header: Bearer {GITHUB_TOKEN}.
- Request body includes files.tonicist-contents.json.content containing the stringified content object.

Response:
- Success: 200 OK with { success: true, data: <GitHub response> }.
- Errors:
  - 405 Method Not Allowed if the method is not POST.
  - 401 Unauthorized if the password is invalid or ADMIN_PASSWORD is missing.
  - 400 Bad Request if content is missing or not an object.
  - 500 Internal Server Error if environment variables are missing or GitHub API fails.
  - 500 Internal Server Error for unexpected exceptions.

Rate Limiting and Quotas:
- GitHub API enforces its own rate limits. When exceeded, the API may return 429 Too Many Requests.
- Implement retries with exponential backoff and respect Retry-After headers when present.
- Monitor GitHub API response headers for remaining quotas and reset times.

Practical Client Example:
- Authenticate by ensuring ADMIN_PASSWORD is configured securely on the server.
- Send a POST request with JSON body containing content and password.
- On success, refresh the content by calling GET /api/get-gist.
- On failure, inspect the error field and handle specific cases (authentication, validation, upstream errors).

**Section sources**
- [update-gist.js:1-65](file://api/update-gist.js#L1-L65)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

### Data Structure for Content Updates
- The content parameter must be a JSON object.
- The handler serializes this object into a formatted string and stores it in the GitHub Gist file tonicist-contents.json.
- Clients should ensure the object conforms to the expected schema used by the frontend components consuming the content.

Validation Rules:
- content must be present and of type object.
- password must match ADMIN_PASSWORD.
- GIST_ID and GITHUB_TOKEN must be configured.

**Section sources**
- [update-gist.js:23-41](file://api/update-gist.js#L23-L41)

### Error Handling Patterns
- Consistent JSON error responses with an error field.
- Detailed errors include a details field when available.
- HTTP status codes reflect the nature of the failure:
  - 400 for invalid input.
  - 401 for unauthorized access.
  - 405 for unsupported methods.
  - 413 for oversized request bodies (enforced by local middleware).
  - 500 for server misconfiguration or unexpected exceptions.

**Section sources**
- [get-gist.js:3-20](file://api/get-gist.js#L3-L20)
- [update-gist.js:4-64](file://api/update-gist.js#L4-L64)
- [local-api.mjs:51-91](file://local-api.mjs#L51-L91)

### Rate Limiting Considerations
- GitHub API rate limits apply to write operations against Gists.
- When rate limits are exceeded, expect 429 responses with optional Retry-After headers.
- Implement client-side retry logic with backoff and respect Retry-After.
- Monitor quota headers provided by the upstream service to proactively throttle requests.

Reference:
- General rate limit concepts and handling strategies are documented in the repository’s rate limits guide.

**Section sources**
- [rate-limits.md:58-79](file://rate-limits.md#L58-L79)

## Dependency Analysis
The endpoints depend on:
- Environment variables: CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN.
- External services: CONTENT_API upstream and GitHub Gist API.
- Local API middleware for routing and request parsing in development.

```mermaid
graph LR
EnvVars["Environment Variables<br/>CONTENT_API, ADMIN_PASSWORD,<br/>GIST_ID, GITHUB_TOKEN"] --> GetGist["GET /api/get-gist"]
EnvVars --> UpdateGist["POST /api/update-gist"]
GetGist --> Upstream["CONTENT_API"]
UpdateGist --> GitHub["GitHub Gist API"]
Middleware["Local API Middleware"] --> GetGist
Middleware --> UpdateGist
```

**Diagram sources**
- [vite.config.js:14-24](file://vite.config.js#L14-L24)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [get-gist.js:4-17](file://api/get-gist.js#L4-L17)
- [update-gist.js:17-42](file://api/update-gist.js#L17-L42)

**Section sources**
- [vite.config.js:14-24](file://vite.config.js#L14-L24)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)

## Performance Considerations
- Minimize redundant calls to GET /api/get-gist by caching content in the client or using appropriate cache headers where possible.
- Batch content updates to reduce GitHub API calls and avoid rate limit exhaustion.
- Avoid large payloads; enforce maximum body size at the middleware level to prevent excessive memory usage.
- Consider implementing request deduplication for concurrent updates to the same resource.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- CONTENT_API not defined:
  - Ensure CONTENT_API is set in the environment before starting the server.
  - Check the 500 error message indicating missing configuration.
- Unauthorized Access:
  - Verify ADMIN_PASSWORD is set and matches the password sent in the request.
  - Confirm the admin authentication helper is functioning correctly.
- Invalid Content:
  - Ensure the content field is a valid JSON object.
  - Validate the schema expected by your frontend components.
- GitHub API Failures:
  - Check GIST_ID and GITHUB_TOKEN configuration.
  - Inspect the details field in error responses for GitHub-specific messages.
  - Handle 429 Too Many Requests with retries and respect Retry-After.
- Method Not Allowed:
  - Ensure you use GET for /api/get-gist and POST for /api/update-gist.
- Request Body Too Large:
  - The local middleware enforces a maximum body size; reduce payload size or split updates.

**Section sources**
- [get-gist.js:4-20](file://api/get-gist.js#L4-L20)
- [update-gist.js:4-64](file://api/update-gist.js#L4-L64)
- [local-api.mjs:51-91](file://local-api.mjs#L51-L91)

## Conclusion
The content management APIs provide a secure and consistent interface for fetching and updating site content. GET /api/get-gist proxies content retrieval from an external service, while POST /api/update-gist updates a GitHub Gist with validated content and authenticated requests. Proper configuration of environment variables, robust error handling, and awareness of rate limits are essential for reliable operation. Clients should implement careful request handling, retries, and caching to optimize performance and resilience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables and Configuration Steps
- CONTENT_API: URL of the external content service used by GET /api/get-gist.
- ADMIN_PASSWORD: Secret used to authenticate POST /api/update-gist requests.
- GIST_ID: Identifier of the GitHub Gist to update.
- GITHUB_TOKEN: Personal access token with permissions to edit the target Gist.

Configuration steps:
- Create a .env file with the required variables.
- Start the development server; Vite loads these variables and exposes them to handlers.
- In production, configure the same variables in your hosting platform’s environment settings.

Notes:
- Do not commit secrets; they are ignored by version control.
- Restart the server after changing environment variables.

**Section sources**
- [README.md:5-17](file://README.md#L5-L17)
- [vite.config.js:14-24](file://vite.config.js#L14-L24)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

### Practical Client Implementation Examples

Fetching Content:
- Perform a GET request to /api/get-gist.
- Parse the JSON response and render the content in your application.
- Handle errors such as 500 Internal Server Error by verifying CONTENT_API configuration.

Updating Content:
- Prepare a JSON body with content (object) and password (string).
- Send a POST request to /api/update-gist with Content-Type: application/json.
- On success, refresh the content by calling GET /api/get-gist.
- On failure, inspect the error field and handle authentication, validation, or upstream errors accordingly.

Rate Limiting:
- Implement retries with exponential backoff for 429 responses.
- Respect Retry-After headers when present.
- Monitor upstream rate limit headers to proactively throttle requests.

[No sources needed since this section provides general guidance]