# Serverless Functions

<cite>
**Referenced Files in This Document**   
- [admin-auth.js](file://api/admin-auth.js)
- [assistant-response.js](file://api/assistant-response.js)
- [get-gist.js](file://api/get-gist.js)
- [update-gist.js](file://api/update-gist.js)
- [get-visitCount.js](file://api/get-visitCount.js)
- [update-visitCount.js](file://api/update-visitCount.js)
- [vercel.json](file://vercel.json)
- [rate-limits.md](file://rate-limits.md)
- [AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [api.js](file://src/utils/api.js)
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

## Introduction
This document explains the serverless functions architecture for the project, focusing on function structure, request/response patterns, and error handling across all API endpoints. It also documents:
- GitHub Gist integration for content persistence (authentication flow, data synchronization, conflict considerations)
- Admin authentication using environment variables and request validation
- AI assistant integration with Groq API (prompt engineering, response processing, error handling)
- Rate limiting strategies, CORS configuration, and security best practices for serverless deployments

The serverless functions are deployed as Vercel Edge/Node functions under the /api path, proxied by a rewrite rule in the deployment configuration.

## Project Structure
The serverless functions live in the api directory and are exposed via the /api prefix. The frontend calls these endpoints from React components. Deployment routing is configured to forward /api/* requests to the corresponding function files.

```mermaid
graph TB
subgraph "Frontend"
A["AdminLogin.jsx"]
B["Assistant.jsx"]
C["api.js"]
end
subgraph "Serverless Functions (/api)"
D["admin-auth.js"]
E["assistant-response.js"]
F["get-gist.js"]
G["update-gist.js"]
H["get-visitCount.js"]
I["update-visitCount.js"]
end
subgraph "External Services"
J["GitHub Gist API"]
K["Groq Chat Completions API"]
L["Upstream Content APIs"]
end
A --> D
B --> E
C --> F
C --> H
C --> I
D --> |password check| D
G --> J
E --> K
F --> L
H --> L
I --> L
```

**Diagram sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [api.js:1-27](file://src/utils/api.js#L1-L27)

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
This section summarizes each serverless function’s purpose, inputs, validation rules, and responses.

- admin-auth.js
  - Purpose: Verify admin password against an environment variable and return an authentication result.
  - Method: POST
  - Request body: { password: string }
  - Validation: Requires a non-empty string; compares against ADMIN_PASSWORD env var.
  - Responses:
    - 200 { authenticated: true }
    - 401 { authenticated: false }
    - 400 when request body cannot be parsed or is invalid
  - Security: Compares plaintext password against env var; no session/token issued.

- assistant-response.js
  - Purpose: Proxy chat messages to Groq OpenAI-compatible endpoint and return model reply.
  - Method: POST
  - Request body: { messages: [{ role: "user"|"assistant", content: string }], systemPrompt: string }
  - Validation: Ensures messages array is non-empty, contains valid roles and string content; requires non-empty systemPrompt.
  - Environment: GROQ_API_KEY required.
  - Responses:
    - 200 { reply: string }
    - 400 Invalid assistant request
    - 405 Method not allowed
    - 500 Server misconfiguration (missing key)
    - 502 Provider errors or invalid provider response

- get-gist.js
  - Purpose: Fetch content from an upstream service configured via CONTENT_API.
  - Method: GET
  - Environment: CONTENT_API required.
  - Responses:
    - 200 Upstream JSON payload
    - 405 Method not allowed
    - 500 If upstream unavailable or env missing

- update-gist.js
  - Purpose: Update GitHub Gist content after verifying admin password.
  - Method: POST
  - Request body: { content: object, password: string }
  - Validation: Requires object content; verifies password via admin-auth logic.
  - Environment: GIST_ID, GITHUB_TOKEN required.
  - Responses:
    - 200 { success: true, data: ... }
    - 400 Invalid content
    - 401 Unauthorized Access
    - 405 Method not allowed
    - 500 Server misconfiguration or server error

- get-visitCount.js
  - Purpose: Retrieve visit count from an upstream service configured via GET_VISIT_COUNT_API.
  - Method: GET
  - Environment: GET_VISIT_COUNT_API required.
  - Responses:
    - 200 Upstream JSON payload
    - 405 Method not allowed
    - 500 If upstream unavailable or env missing

- update-visitCount.js
  - Purpose: Increment visit count via an upstream service configured via UPDATE_VISIT_COUNT_API.
  - Method: GET (note: despite name, implemented as GET)
  - Environment: UPDATE_VISIT_COUNT_API required.
  - Responses:
    - 200 Upstream JSON payload
    - 405 Method not allowed
    - 500 If upstream unavailable or env missing

**Section sources**
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Architecture Overview
The serverless layer acts as a thin gateway between the frontend and external services:
- Admin authentication validates credentials against an environment variable.
- Content read/write routes proxy to either an upstream content API or GitHub Gist API.
- Visit counting proxies to an upstream analytics/counting API.
- Assistant route proxies to Groq’s OpenAI-compatible chat completions endpoint.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant SF as "Serverless Function"
participant GH as "GitHub Gist API"
participant GR as "Groq API"
participant UP as "Upstream API"
FE->>SF : POST /api/admin-auth {password}
SF-->>FE : 200 {authenticated : true/false}
FE->>SF : GET /api/get-gist
SF->>UP : GET CONTENT_API
UP-->>SF : JSON content
SF-->>FE : 200 JSON
FE->>SF : POST /api/update-gist {content,password}
SF->>GH : PATCH /gists/{GIST_ID}
GH-->>SF : 200/4xx/5xx
SF-->>FE : 200/400/401/500
FE->>SF : POST /api/assistant-response {messages,systemPrompt}
SF->>GR : POST /chat/completions
GR-->>SF : 200/4xx/5xx
SF-->>FE : 200/400/502
FE->>SF : GET /api/get-visitCount
SF->>UP : GET GET_VISIT_COUNT_API
UP-->>SF : JSON
SF-->>FE : 200 JSON
FE->>SF : GET /api/update-visitCount
SF->>UP : GET UPDATE_VISIT_COUNT_API
UP-->>SF : JSON
SF-->>FE : 200 JSON
```

**Diagram sources**
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Detailed Component Analysis

### Admin Authentication Flow
- Frontend sends a POST request with a password field.
- Backend compares against ADMIN_PASSWORD environment variable.
- Returns a simple boolean flag indicating authentication status.

```mermaid
sequenceDiagram
participant UI as "AdminLogin.jsx"
participant API as "admin-auth.js"
UI->>API : POST /api/admin-auth {password}
API->>API : verifyAdminPassword(password)
API-->>UI : 200 {authenticated : true} or 401 {authenticated : false}
```

**Diagram sources**
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

### GitHub Gist Integration
- Reading content:
  - get-gist.js fetches from CONTENT_API and returns the JSON payload.
- Writing content:
  - update-gist.js verifies admin password, validates content object, then PATCHes https://api.github.com/gists/{GIST_ID} with a file named tonicist-contents.json.
- Authentication:
  - Uses GITHUB_TOKEN bearer header.
- Data synchronization:
  - Single-file gist ensures atomic updates per write.
- Conflict resolution:
  - No client-side concurrency control; concurrent writes may overwrite each other. Consider adding versioning or optimistic locking at the application layer if needed.

```mermaid
flowchart TD
Start(["Update Gist"]) --> CheckMethod{"POST?"}
CheckMethod --> |No| Err405["405 Method Not Allowed"]
CheckMethod --> |Yes| ValidatePwd["Verify Admin Password"]
ValidatePwd --> PwdOk{"Valid?"}
PwdOk --> |No| Err401["401 Unauthorized"]
PwdOk --> |Yes| ValidateEnv["Check GIST_ID & GITHUB_TOKEN"]
ValidateEnv --> EnvOk{"Present?"}
EnvOk --> |No| Err500Cfg["500 Misconfiguration"]
EnvOk --> |Yes| ValidateContent["Validate content is object"]
ValidateContent --> ContentOk{"Object?"}
ContentOk --> |No| Err400["400 Invalid Content"]
ContentOk --> |Yes| CallGH["PATCH GitHub Gist"]
CallGH --> GHResp{"HTTP OK?"}
GHResp --> |No| ErrGH["4xx/5xx Error"]
GHResp --> |Yes| Ok["200 Success"]
```

**Diagram sources**
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)

### AI Assistant Integration with Groq
- Prompt engineering:
  - The frontend composes a system prompt that includes About and FAQ content, constraining the assistant to only answer based on provided knowledge.
- Request validation:
  - The backend enforces messages array constraints and non-empty systemPrompt.
- Response processing:
  - Extracts the first choice message content and returns it as reply.
- Error handling:
  - Maps provider HTTP errors to 4xx/5xx with details.
  - Handles malformed provider responses with 502.

```mermaid
sequenceDiagram
participant UI as "Assistant.jsx"
participant API as "assistant-response.js"
participant GR as "Groq API"
UI->>API : POST /api/assistant-response {messages, systemPrompt}
API->>API : validate messages/systemPrompt
API->>GR : POST /chat/completions
GR-->>API : 200/4xx/5xx
API-->>UI : 200 {reply} or error
```

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)

### Visit Count Endpoints
- get-visitCount.js:
  - GET only; proxies to GET_VISIT_COUNT_API.
- update-visitCount.js:
  - Implemented as GET (despite naming); proxies to UPDATE_VISIT_COUNT_API.

```mermaid
flowchart TD
Start(["Visit Count"]) --> Route{"Route"}
Route --> |GET /get-visitCount| Read["GET GET_VISIT_COUNT_API"]
Route --> |GET /update-visitCount| Inc["GET UPDATE_VISIT_COUNT_API"]
Read --> Resp["Return JSON"]
Inc --> Resp
```

**Diagram sources**
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

**Section sources**
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Dependency Analysis
- Internal dependencies:
  - update-gist.js imports verifyAdminPassword from admin-auth.js.
- External dependencies:
  - GitHub API for gist updates.
  - Groq API for chat completions.
  - Upstream APIs for content and visit counts.

```mermaid
graph LR
AG["admin-auth.js"] --> UG["update-gist.js"]
UG --> GH["GitHub API"]
AR["assistant-response.js"] --> GR["Groq API"]
GG["get-gist.js"] --> UP["Upstream Content API"]
GC["get-visitCount.js"] --> UP
UC["update-visitCount.js"] --> UP
```

**Diagram sources**
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

**Section sources**
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

## Performance Considerations
- Token and request limits:
  - Groq rate limits include RPM, RPD, TPM, TPD, and audio metrics. The assistant uses openai/gpt-oss-120b with temperature 0.2, reasoning_effort low, and max_completion_tokens 300 to constrain token usage.
- Caching:
  - Cached tokens do not count towards rate limits; consider caching frequent prompts/responses at the application layer if appropriate.
- Payload size:
  - The assistant truncates recent messages to the last 20 to reduce token consumption.
- Upstream latency:
  - All upstream calls are synchronous within the function; ensure upstream APIs are performant and consider retries/backoff where applicable.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables:
  - Ensure CONTENT_API, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, and GROQ_API_KEY are set in your deployment environment.
- Incorrect method usage:
  - get-gist expects GET; assistant-response and update-gist expect POST.
- Invalid request bodies:
  - assistant-response requires a structured messages array and a non-empty systemPrompt.
  - update-gist requires a JSON object as content.
- Provider errors:
  - assistant-response maps Groq HTTP errors to detailed responses; inspect details for troubleshooting.
- Local testing:
  - Tests demonstrate expected behavior for upstream proxies, authentication, and error cases.

**Section sources**
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [local-api.test.mjs:1-84](file://tests/local-api.test.mjs#L1-L84)

## Conclusion
The serverless functions provide a secure and minimal gateway between the frontend and external services. They enforce input validation, environment-based configuration, and consistent error responses. For production hardening, consider:
- Adding explicit CORS headers for cross-origin access.
- Implementing rate limiting at the platform level or within functions.
- Introducing idempotency and conflict resolution for gist updates.
- Using sessions or short-lived tokens instead of plaintext password checks for admin operations.
- Centralizing logging and monitoring for upstream and provider failures.

[No sources needed since this section summarizes without analyzing specific files]