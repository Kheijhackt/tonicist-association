# Troubleshooting & FAQ

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [vite.config.js](file://vite.config.js)
- [local-api.mjs](file://local-api.mjs)
- [server.cjs](file://server.cjs)
- [vercel.json](file://vercel.json)
- [src/App.jsx](file://src/App.jsx)
- [src/utils/api.js](file://src/utils/api.js)
- [src/views/admin/AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
- [api/assistant-response.js](file://api/assistant-response.js)
- [rate-limits.md](file://rate-limits.md)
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
This document provides a comprehensive troubleshooting and FAQ guide for the Tonicist Association website. It covers common setup problems, runtime errors, performance issues, debugging techniques, rate limiting, CORS considerations, deployment challenges, and step-by-step diagnostic procedures with escalation paths. The guidance is grounded in the project’s local development server, Vite middleware, API handlers, and environment configuration.

## Project Structure
The application uses:
- Vite for development and preview
- A local API middleware that proxies /api/* routes to Node handlers
- External services via environment variables (Gist, visit counters, Groq AI)
- Optional static server for simple hosting scenarios
- Vercel rewrites for production routing

```mermaid
graph TB
Client["Browser"] --> Vite["Vite Dev Server<br/>vite.config.js"]
Vite --> LocalAPI["Local API Middleware<br/>local-api.mjs"]
LocalAPI --> Handlers["API Handlers<br/>api/*.js"]
Handlers --> Gist["GitHub Gist<br/>CONTENT_API, GIST_ID, GITHUB_TOKEN"]
Handlers --> Visit["Visit Counters<br/>GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API"]
Handlers --> Groq["Groq API<br/>GROQ_API_KEY"]
Vite --> Static["Static Assets"]
subgraph "Production"
Vercel["Vercel Runtime"]
Vercel --> Handlers
end
```

**Diagram sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [package.json:1-41](file://package.json#L1-L41)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
- Development server and environment injection: Vite loads .env variables and registers the local API middleware during serve mode.
- Local API middleware: Routes /api/* requests to handler modules, validates JSON payloads, enforces method constraints, and returns standardized error responses.
- API handlers:
  - Content retrieval from Gist
  - Admin authentication against ADMIN_PASSWORD
  - Updating Gist content with authorization checks
  - Visit count read/write through external APIs
  - Assistant chat completion via Groq with input validation and error mapping
- Frontend integration: App fetches content and updates visit counts; Admin login posts credentials to admin-auth.

Key responsibilities and failure points are mapped below to help diagnose issues quickly.

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

## Architecture Overview
The request flow from browser to external services involves several layers. Understanding this helps isolate where failures occur.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant LocalAPI as "Local API Middleware"
participant Handler as "API Handler"
participant Upstream as "External Service"
Browser->>Vite : GET /api/get-gist?timestamp=...
Vite->>LocalAPI : Route to /api/*
LocalAPI->>Handler : Load get-gist handler
Handler->>Upstream : Fetch CONTENT_API
Upstream-->>Handler : JSON content
Handler-->>LocalAPI : 200 JSON
LocalAPI-->>Browser : 200 JSON
Browser->>Vite : POST /api/admin-auth
Vite->>LocalAPI : Route to /api/*
LocalAPI->>Handler : Load admin-auth handler
Handler-->>LocalAPI : 200 or 401 JSON
LocalAPI-->>Browser : Response
```

**Diagram sources**
- [src/App.jsx:24-51](file://src/App.jsx#L24-L51)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

## Detailed Component Analysis

### Setup and Environment Configuration
Common issues:
- Node.js version conflicts: Ensure your Node.js version supports ESM and modern features used by Vite and the handlers.
- Dependency installation failures: Use npm install; verify network access and registry availability. If using overrides, ensure rolldown-vite resolves correctly.
- Port binding issues: Default dev server may conflict with other processes. Change port in Vite config if needed.
- Environment variables not loaded: Confirm .env contains required keys and restart Vite after changes.

Checklist:
- Verify NODE_ENV and VITE_MODE behavior when loading env.
- Confirm all required variables exist: CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GROQ_API_KEY.
- Restart Vite after editing .env.

**Section sources**
- [README.md:5-21](file://README.md#L5-L21)
- [package.json:1-41](file://package.json#L1-L41)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)

### Local API Middleware Validation and Errors
Symptoms:
- 404 for unknown endpoints
- 405 when wrong HTTP method is used
- 415 when Content-Type is not application/json
- 413 when request body exceeds size limit
- 400 when JSON is invalid or not an object

Diagnostics:
- Inspect response headers Allow for allowed methods on 405.
- Check Content-Type header for 415.
- Validate payload size before sending large bodies.
- Ensure JSON structure matches expected schema.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckPath["Path starts with /api/?"]
CheckPath --> |No| Next["Pass to next middleware"]
CheckPath --> |Yes| FindRoute["Find route by pathname"]
FindRoute --> Found{"Route found?"}
Found --> |No| NotFound["Return 404 JSON"]
Found --> |Yes| MethodCheck{"Method matches?"}
MethodCheck --> |No| MethodNotAllowed["Return 405 JSON + Allow header"]
MethodCheck --> |Yes| PostCheck{"POST?"}
PostCheck --> |No| InvokeHandler["Invoke handler"]
PostCheck --> |Yes| ContentType["Validate Content-Type"]
ContentType --> ValidCT{"application/json?"}
ValidCT --> |No| UnsupportedType["Return 415 JSON"]
ValidCT --> |Yes| BodySize["Accumulate chunks and check size"]
BodySize --> TooLarge{"size > maxBodyBytes?"}
TooLarge --> |Yes| PayloadTooLarge["Return 413 JSON"]
TooLarge --> |No| ParseJSON["Parse JSON"]
ParseJSON --> ValidJSON{"Valid object?"}
ValidJSON --> |No| BadRequest["Return 400 JSON"]
ValidJSON --> |Yes| InvokeHandler
InvokeHandler --> ErrorCatch{"Handler throws?"}
ErrorCatch --> |Yes| InternalError["Return 500 JSON"]
ErrorCatch --> |No| Done(["Response sent"])
```

**Diagram sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### Content Loading Issues (Gist)
Symptoms:
- Blank page or loading modal stuck
- Error logs indicating failed fetch
- 500 responses from /api/get-gist

Root causes:
- CONTENT_API not defined
- Upstream service unreachable or returning non-OK status
- Network timeouts or DNS resolution failures

Resolution steps:
- Verify CONTENT_API is set and reachable.
- Inspect upstream response status and body.
- Add cache-busting timestamp parameter (already present in App).
- Retry logic can be added at the client layer if needed.

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [src/App.jsx:24-51](file://src/App.jsx#L24-L51)

### Authentication Failures (Admin Login)
Symptoms:
- “Incorrect password” message
- 401 responses from /api/admin-auth
- 401 when updating gist due to missing or wrong password

Root causes:
- ADMIN_PASSWORD not set or mismatched
- Missing password field in request body
- Invalid JSON body causing 400 before auth check

Resolution steps:
- Ensure ADMIN_PASSWORD is set in environment.
- Send valid JSON with password field.
- Review error messages returned by handler.

**Section sources**
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### Update Gist Failures
Symptoms:
- 401 Unauthorized Access
- 500 Server misconfiguration
- 400 Invalid content
- GitHub API errors reflected in details

Root causes:
- Missing or incorrect GIST_ID or GITHUB_TOKEN
- Password verification failure
- Malformed content object
- GitHub API rate limits or permissions

Resolution steps:
- Verify GIST_ID and GITHUB_TOKEN are set.
- Ensure password matches ADMIN_PASSWORD.
- Validate content shape before sending.
- Inspect details field for GitHub error codes.

**Section sources**
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

### Visit Count Problems
Symptoms:
- Count not incrementing
- 500 API is not defined
- Failed to get/update visit count

Root causes:
- GET_VISIT_COUNT_API or UPDATE_VISIT_COUNT_API not configured
- Upstream counter service unavailable or non-OK response

Resolution steps:
- Set both visit count URLs in environment.
- Test upstream endpoints directly.
- Inspect response status and body.

**Section sources**
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [src/App.jsx:37-51](file://src/App.jsx#L37-L51)

### Assistant Provider Errors (Groq)
Symptoms:
- 500 Server misconfiguration
- 400 Invalid assistant request
- 502 Invalid assistant provider response
- 502 Assistant provider request failed

Root causes:
- GROQ_API_KEY missing
- Invalid messages or systemPrompt
- Groq API errors or malformed response
- Rate limiting from provider (see rate limits section)

Resolution steps:
- Ensure GROQ_API_KEY is set.
- Validate messages array and systemPrompt string.
- Inspect details field for provider error messages.
- Implement retry/backoff for transient errors.

**Section sources**
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Deployment Routing (Vercel)
Symptoms:
- SPA routes returning 404
- API routes not resolving

Root causes:
- Missing rewrite rules for /api/* and fallback to index.html

Resolution steps:
- Ensure vercel.json includes rewrites for API and SPA fallback.
- Confirm environment variables are set in Vercel dashboard.

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)

### Static Server Alternative
Useful for quick local testing without Vite.

Notes:
- Listens on port 9999 bound to localhost
- Serves static files and a simple /api/visit endpoint
- Not intended for full feature parity with Vite middleware

**Section sources**
- [server.cjs:1-57](file://server.cjs#L1-L57)

## Dependency Analysis
Key dependencies and their roles:
- React ecosystem for UI components and routing
- MUI and Bootstrap for styling
- node-fetch for HTTP calls in handlers
- Vite plugin-react for JSX transformation
- ESLint for code quality

Potential issues:
- Version mismatches between React and plugins
- Overrides for vite affecting build toolchain
- Large dependency tree increasing install time

Recommendations:
- Pin compatible versions across packages
- Use lockfiles and consistent CI environments
- Monitor bundle size and lazy-load heavy components

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

## Performance Considerations
- Avoid unnecessary re-renders by memoizing expensive computations and stabilizing props.
- Limit assistant context window to recent messages to reduce token usage and latency.
- Cache stable data where appropriate (e.g., announcements) to reduce repeated fetches.
- Use efficient image formats and consider lazy loading for galleries.
- Profile memory usage in long sessions; avoid retaining large objects in state.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Frequent Setup Problems

#### Node.js Version Conflicts
- Symptom: Build fails with syntax errors or unsupported features.
- Action: Upgrade Node.js to a version compatible with Vite and React 19.
- Verification: Run node --version and compare with package requirements.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

#### Dependency Installation Failures
- Symptom: npm install errors or unresolved modules.
- Action: Clear cache, verify network, and reinstall.
- Verification: Run npm run lint and npm run build to validate.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

#### Port Binding Issues
- Symptom: EADDRINUSE when starting dev server.
- Action: Change port in Vite config or stop conflicting process.
- Verification: Confirm server listens on desired host and port.

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)

### Runtime Errors

#### API Connection Problems
- Symptom: 500 or network errors from /api/* endpoints.
- Action: Check environment variables and upstream service health.
- Verification: Call endpoints directly and inspect status codes.

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

#### Authentication Failures
- Symptom: 401 Unauthorized Access or Incorrect password.
- Action: Verify ADMIN_PASSWORD and request payload.
- Verification: Test /api/admin-auth with correct password.

**Section sources**
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

#### Content Loading Issues
- Symptom: Loading modal never disappears.
- Action: Ensure CONTENT_API is reachable and returns valid JSON.
- Verification: Inspect console errors and network tab.

**Section sources**
- [src/App.jsx:24-51](file://src/App.jsx#L24-L51)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)

### Performance Bottlenecks
- Symptoms: Slow page load, high CPU, jank.
- Actions:
  - Reduce assistant message history length.
  - Debounce frequent API calls.
  - Optimize images and assets.
  - Profile React component render cycles.

[No sources needed since this section provides general guidance]

### Memory Leaks
- Symptoms: Increasing memory usage over time.
- Actions:
  - Avoid storing large payloads in global state.
  - Clean up event listeners and timers.
  - Reuse handlers and avoid creating closures around large objects.

[No sources needed since this section provides general guidance]

### Browser Compatibility Problems
- Symptoms: Polyfills missing, ES features unsupported.
- Actions:
  - Target modern browsers supported by React 19.
  - Use Vite’s built-in compatibility settings.
  - Test on multiple browsers and devices.

[No sources needed since this section provides general guidance]

### Debugging Techniques

#### Browser Developer Tools
- Network tab: Inspect request/response payloads, status codes, and timing.
- Console: View error stacks and custom logs.
- Sources: Pause execution and inspect state.

[No sources needed since this section provides general guidance]

#### Logging Strategies
- Centralize error logging in API handlers.
- Include contextual fields like endpoint, status, and timestamps.
- Avoid logging sensitive data such as passwords or tokens.

**Section sources**
- [api/assistant-response.js:76-83](file://api/assistant-response.js#L76-L83)
- [local-api.mjs:84-92](file://local-api.mjs#L84-L92)

#### Error Tracking Methods
- Capture unhandled promise rejections.
- Track user actions leading to errors.
- Correlate frontend errors with backend logs.

**Section sources**
- [src/utils/api.js:1-27](file://src/utils/api.js#L1-L27)

### Rate Limiting Issues with External APIs
- Symptoms: 429 Too Many Requests from provider.
- Actions:
  - Respect retry-after header.
  - Implement exponential backoff.
  - Monitor RPM, RPD, TPM, TPD limits.

**Section sources**
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)

### CORS Configuration Problems
- Symptoms: Blocked requests due to cross-origin policies.
- Actions:
  - Configure CORS on upstream services.
  - Use same-origin proxy via Vite middleware for development.
  - Ensure production gateway handles CORS correctly.

[No sources needed since this section provides general guidance]

### Deployment-Related Challenges
- Symptoms: SPA routes 404, API routes not resolved.
- Actions:
  - Verify vercel.json rewrites.
  - Ensure environment variables are set in platform dashboard.
  - Test production build locally with npm run build and npm run preview.

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [package.json:1-41](file://package.json#L1-L41)

### Step-by-Step Diagnostic Procedures

1. Reproduce the issue in development with Vite.
2. Open Network tab and capture failing requests.
3. Check response status and body for error details.
4. Validate environment variables in .env and runtime.
5. Test upstream services independently.
6. Review handler logs and middleware errors.
7. Apply fixes and retest.

**Section sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Escalation Paths for Complex Issues
- If local tests pass but production fails, compare environment configurations.
- For provider errors, collect detailed error messages and headers.
- For persistent rate limits, adjust request patterns or upgrade plan.
- Engage platform support with logs and reproduction steps.

[No sources needed since this section provides general guidance]

## Conclusion
This guide consolidates common pitfalls and resolutions across setup, runtime, performance, and deployment phases. By following the diagnostic procedures and leveraging the provided diagrams and references, you can efficiently identify root causes and apply targeted fixes.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Frequently Asked Questions

- What environment variables are required?
  - CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GROQ_API_KEY.

- Why does the app show a loading modal indefinitely?
  - Likely a failed /api/get-gist call due to missing or unreachable CONTENT_API.

- How do I fix “Server misconfiguration” errors?
  - Ensure required environment variables are set for each handler.

- How can I handle provider rate limits?
  - Implement retry with backoff and respect retry-after headers.

- Why are my SPA routes returning 404 in production?
  - Verify Vercel rewrites and ensure index.html fallback is configured.

**Section sources**
- [README.md:5-21](file://README.md#L5-L21)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [vercel.json:1-8](file://vercel.json#L1-L8)

### Testing Local API Behavior
- Use the provided test suite to validate local adapter behavior with mock services.
- Tests cover successful flows, authentication, invalid inputs, and method constraints.

**Section sources**
- [tests/local-api.test.mjs:1-84](file://tests/local-api.test.mjs#L1-L84)