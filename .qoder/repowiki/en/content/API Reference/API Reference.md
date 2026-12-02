# API Reference

<cite>
**Referenced Files in This Document**
- [get-gist.js](file://api/get-gist.js)
- [update-gist.js](file://api/update-gist.js)
- [get-visitCount.js](file://api/get-visitCount.js)
- [update-visitCount.js](file://api/update-visitCount.js)
- [admin-auth.js](file://api/admin-auth.js)
- [assistant-response.js](file://api/assistant-response.js)
- [local-api.mjs](file://local-api.mjs)
- [rate-limits.md](file://rate-limits.md)
- [local-api.test.mjs](file://tests/local-api.test.mjs)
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
This document provides comprehensive API documentation for the serverless function endpoints exposed by the project. It covers:
- Content retrieval from external services via GET /api/get-gist
- Updating GitHub Gist content via POST /api/update-gist
- Analytics tracking via GET /api/get-visitCount and POST /api/update-visitCount
- Admin authentication via POST /api/admin-auth
- AI assistant chatbot functionality via POST /api/assistant-response
- Local development middleware behavior, error formats, rate limiting considerations, security notes, and client implementation examples

## Project Structure
The API is implemented as a set of serverless functions under the api directory. A local development middleware routes requests to these handlers and enforces common behaviors such as JSON body parsing, method checks, and size limits.

```mermaid
graph TB
Client["Client"] --> Middleware["Local API Middleware<br/>local-api.mjs"]
Middleware --> GetGist["GET /api/get-gist<br/>api/get-gist.js"]
Middleware --> UpdateGist["POST /api/update-gist<br/>api/update-gist.js"]
Middleware --> GetVisit["GET /api/get-visitCount<br/>api/get-visitCount.js"]
Middleware --> UpdateVisit["GET /api/update-visitCount<br/>api/update-visitCount.js"]
Middleware --> AdminAuth["POST /api/admin-auth<br/>api/admin-auth.js"]
Middleware --> Assistant["POST /api/assistant-response<br/>api/assistant-response.js"]
```

**Diagram sources**
- [local-api.mjs:3-18](file://local-api.mjs#L3-L18)

**Section sources**
- [local-api.mjs:3-18](file://local-api.mjs#L3-L18)

## Core Components
- GET /api/get-gist: Proxies to an external service configured via CONTENT_API environment variable and returns its JSON response.
- POST /api/update-gist: Validates admin password, then updates a GitHub Gist file using the GitHub REST API with a Bearer token.
- GET /api/get-visitCount: Proxies to an analytics endpoint configured via GET_VISIT_COUNT_API.
- GET /api/update-visitCount: Intended to increment visit count; currently implemented as GET (see note below).
- POST /api/admin-auth: Verifies a password against ADMIN_PASSWORD and returns an authentication result.
- POST /api/assistant-response: Forwards messages to Groq’s OpenAI-compatible chat completions endpoint and returns a reply.

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Architecture Overview
The following diagram shows how each endpoint interacts with external services and internal logic.

```mermaid
sequenceDiagram
participant C as "Client"
participant M as "Middleware<br/>local-api.mjs"
participant GG as "get-gist.js"
participant UG as "update-gist.js"
participant GV as "get-visitCount.js"
participant UV as "update-visitCount.js"
participant AA as "admin-auth.js"
participant AR as "assistant-response.js"
participant GH as "GitHub Gist API"
participant GR as "Groq Chat Completions"
C->>M : GET /api/get-gist
M->>GG : handler(req,res)
GG->>GG : fetch(CONTENT_API)
GG-->>C : JSON data or error
C->>M : POST /api/update-gist {content,password}
M->>UG : handler(req,res)
UG->>AA : verifyAdminPassword(password)
AA-->>UG : boolean
UG->>GH : PATCH https : //api.github.com/gists/{GIST_ID}
GH-->>UG : success/failure
UG-->>C : {success,data} or error
C->>M : GET /api/get-visitCount
M->>GV : handler(req,res)
GV->>GV : fetch(GET_VISIT_COUNT_API)
GV-->>C : JSON data or error
C->>M : GET /api/update-visitCount
M->>UV : handler(req,res)
UV->>UV : fetch(UPDATE_VISIT_COUNT_API)
UV-->>C : JSON data or error
C->>M : POST /api/admin-auth {password}
M->>AA : handler(req,res)
AA-->>C : {authenticated : true|false}
C->>M : POST /api/assistant-response {messages,systemPrompt}
M->>AR : handler(req,res)
AR->>GR : POST https : //api.groq.com/openai/v1/chat/completions
GR-->>AR : completion
AR-->>C : {reply} or error
```

**Diagram sources**
- [local-api.mjs:3-18](file://local-api.mjs#L3-L18)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Detailed Component Analysis

### GET /api/get-gist
Purpose: Fetch main content from an external service configured via CONTENT_API and return its JSON payload.

- Method: GET
- Path: /api/get-gist
- Headers: None required
- Query parameters: None defined by the endpoint
- Request body: None
- Success response: 200 OK with the proxied JSON payload
- Error responses:
  - 500 Internal Server Error when CONTENT_API is not defined
  - 500 Internal Server Error on network or JSON parse failures
  - Status code forwarded from upstream service when it fails (with a generic error message)

Environment variables:
- CONTENT_API: URL of the external service that serves the gist content

Notes:
- The endpoint forwards the upstream status code when the upstream request fails.

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)

### POST /api/update-gist
Purpose: Update a specific file within a GitHub Gist using the GitHub REST API after verifying admin credentials.

- Method: POST
- Path: /api/update-gist
- Authentication: Requires admin password verification via body field password
- Request headers:
  - Content-Type: application/json
- Request schema:
  - content: object (required) — the new content to write into the Gist file
  - password: string (required) — must match ADMIN_PASSWORD
- Success response: 200 OK with { success: true, data } where data is the GitHub API response
- Error responses:
  - 405 Method Not Allowed if not POST
  - 401 Unauthorized if password is invalid
  - 400 Bad Request if content is missing or not an object
  - 500 Internal Server Error if environment variables are missing or on server errors
  - Upstream error codes from GitHub with details included

Environment variables:
- GIST_ID: GitHub Gist identifier
- GITHUB_TOKEN: Personal access token with gist scope
- ADMIN_PASSWORD: Password used for authorization

Behavior highlights:
- Uses verifyAdminPassword helper to validate the provided password
- Patches the Gist file named tonicist-contents.json with the provided content
- Parses GitHub’s response; if not valid JSON, returns a descriptive error

Security considerations:
- Never expose ADMIN_PASSWORD or GITHUB_TOKEN to clients
- Validate and sanitize content before writing to Gist

**Section sources**
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### GET /api/get-visitCount
Purpose: Retrieve the current visit count from an analytics backend.

- Method: GET
- Path: /api/get-visitCount
- Headers: None required
- Request body: None
- Success response: 200 OK with the analytics backend’s JSON payload
- Error responses:
  - 405 Method Not Allowed if not GET
  - 500 Internal Server Error if GET_VISIT_COUNT_API is not defined or on server errors
  - Upstream error codes forwarded when the analytics backend fails

Environment variables:
- GET_VISIT_COUNT_API: URL of the analytics endpoint

**Section sources**
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)

### GET /api/update-visitCount
Important note: Despite the name suggesting an update operation, this endpoint is implemented as GET. It proxies to UPDATE_VISIT_COUNT_API and returns its JSON payload.

- Method: GET
- Path: /api/update-visitCount
- Headers: None required
- Request body: None
- Success response: 200 OK with the analytics backend’s JSON payload
- Error responses:
  - 405 Method Not Allowed if not GET
  - 500 Internal Server Error if UPDATE_VISIT_COUNT_API is not defined or on server errors
  - Upstream error codes forwarded when the analytics backend fails

Environment variables:
- UPDATE_VISIT_COUNT_API: URL of the analytics increment endpoint

Recommendation:
- If you intend to support both GET and POST for analytics operations, consider implementing separate endpoints or updating this handler to accept POST and adjust routing accordingly.

**Section sources**
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

### POST /api/admin-auth
Purpose: Verify an admin password and return an authentication result.

- Method: POST
- Path: /api/admin-auth
- Authentication: None (verifies password in request body)
- Request headers:
  - Content-Type: application/json
- Request schema:
  - password: string (required)
- Success response: 200 OK with { authenticated: true }
- Error responses:
  - 401 Unauthorized with { authenticated: false } when password is invalid or missing
  - 400 Bad Request when request body is not valid JSON or not an object (enforced by middleware)

Environment variables:
- ADMIN_PASSWORD: Expected password for authentication

Security considerations:
- Use HTTPS in production
- Consider adding rate limiting and account lockout mechanisms
- Avoid logging sensitive payloads

**Section sources**
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [local-api.mjs:51-78](file://local-api.mjs#L51-L78)

### POST /api/assistant-response
Purpose: Provide AI-powered chatbot responses by forwarding messages to Groq’s OpenAI-compatible chat completions API.

- Method: POST
- Path: /api/assistant-response
- Authentication: None (uses GROQ_API_KEY server-side)
- Request headers:
  - Content-Type: application/json
- Request schema:
  - messages: array of objects (required)
    - Each message must have role: "user" or "assistant" and content: non-empty string
  - systemPrompt: string (required) — non-empty
- Success response: 200 OK with { reply: string }
- Error responses:
  - 400 Bad Request if messages/systemPrompt are invalid
  - 500 Internal Server Error if GROQ_API_KEY is missing
  - 502 Bad Gateway if provider request fails or response is invalid

Environment variables:
- GROQ_API_KEY: Key for Groq API access

Processing details:
- Only the most recent 20 messages are sent to the provider
- Provider model: openai/gpt-oss-120b
- Response validation ensures a non-empty string reply

Rate limiting:
- Subject to Groq’s rate limits documented in rate-limits.md

**Section sources**
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)

## Dependency Analysis
The following diagram maps dependencies between serverless handlers and external services.

```mermaid
graph LR
get_gist["get-gist.js"] --> ext_content["External Service<br/>CONTENT_API"]
update_gist["update-gist.js"] --> github["GitHub Gist API"]
update_gist --> admin_auth["admin-auth.js::verifyAdminPassword"]
get_visit["get-visitCount.js"] --> analytics_get["Analytics Backend<br/>GET_VISIT_COUNT_API"]
update_visit["update-visitCount.js"] --> analytics_update["Analytics Backend<br/>UPDATE_VISIT_COUNT_API"]
assistant["assistant-response.js"] --> groq["Groq Chat Completions"]
```

**Diagram sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Performance Considerations
- External service latency: Endpoints that proxy to external APIs (get-gist, get-visitCount, update-visitCount) inherit upstream latency and reliability characteristics.
- Token usage and rate limits: The assistant endpoint consumes tokens per request. Respect Groq’s RPM, RPD, TPM, TPD, ITPM, OTPM limits and implement retry/backoff strategies when receiving 429 responses.
- Body size limits: The local middleware caps POST bodies at 4 MiB to prevent excessive memory usage.
- Message windowing: The assistant endpoint only sends the last 20 messages to reduce token consumption and improve performance.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables:
  - Ensure CONTENT_API, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GIST_ID, GITHUB_TOKEN, ADMIN_PASSWORD, and GROQ_API_KEY are set appropriately.
- Incorrect HTTP methods:
  - The middleware enforces allowed methods per route; ensure your client uses the correct method.
- Invalid JSON payloads:
  - The middleware validates JSON structure for POST requests; ensure Content-Type is application/json and the body is a JSON object.
- Large request bodies:
  - Requests exceeding 4 MiB will be rejected with a 413 error.
- Upstream failures:
  - When external services fail, the endpoint may forward their status codes; inspect the error details returned by the endpoint.

Validation references:
- Method enforcement and JSON parsing are handled by the local middleware.
- Tests demonstrate expected behaviors for successful and failing scenarios.

**Section sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)

## Conclusion
This API surface provides straightforward integrations for content retrieval, Gist updates, analytics tracking, admin authentication, and AI-assisted chat. Proper configuration of environment variables and adherence to the documented request schemas are essential for reliable operation. For AI features, respect provider rate limits and implement robust error handling and retries.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables Summary
- CONTENT_API: Base URL for fetching main content
- GET_VISIT_COUNT_API: Analytics endpoint for retrieving visit counts
- UPDATE_VISIT_COUNT_API: Analytics endpoint for incrementing visit counts
- GIST_ID: GitHub Gist identifier for content storage
- GITHUB_TOKEN: GitHub personal access token with gist scope
- ADMIN_PASSWORD: Password for admin authentication
- GROQ_API_KEY: Key for Groq API access

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Rate Limiting Notes
- Groq API rate limits include RPM, RPD, TPM, TPD, ITPM, OTPM, and audio metrics.
- On exceeding limits, a 429 Too Many Requests response is returned along with headers indicating remaining quotas and reset times.
- Implement exponential backoff and respect retry-after when applicable.

**Section sources**
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)

### Client Implementation Examples
- GET /api/get-gist:
  - Send a GET request to /api/get-gist and handle the JSON response.
- POST /api/update-gist:
  - Send a POST request with Content-Type: application/json and body containing content and password fields.
- GET /api/get-visitCount:
  - Send a GET request to /api/get-visitCount and handle the JSON response.
- GET /api/update-visitCount:
  - Send a GET request to /api/update-visitCount and handle the JSON response.
- POST /api/admin-auth:
  - Send a POST request with Content-Type: application/json and body containing password.
- POST /api/assistant-response:
  - Send a POST request with Content-Type: application/json and body containing messages array and systemPrompt string.

For robust implementations:
- Handle all documented error responses
- Implement retries with backoff for transient errors
- Respect rate limits and avoid sending more than 20 messages per assistant request

**Section sources**
- [local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)