# Data Persistence & GitHub Integration

<cite>
**Referenced Files in This Document**
- [get-gist.js](file://api/get-gist.js)
- [update-gist.js](file://api/update-gist.js)
- [admin-auth.js](file://api/admin-auth.js)
- [api.js](file://src/utils/api.js)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [App.jsx](file://src/App.jsx)
- [AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [copilot-instructions.md](file://.github/copilot-instructions.md)
- [README.md](file://README.md)
- [vercel.json](file://vercel.json)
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
9. [Backup, Migration, and Recovery](#backup-migration-and-recovery)
10. [Conclusion](#conclusion)

## Introduction
This document explains the data persistence layer that stores website content in a single GitHub Gist JSON file and how the application reads, updates, and secures that content. It covers:
- The serverless API endpoints for fetching and updating Gist content
- Client-side utilities and React context usage
- The data schema stored in `tonicist-contents.json`
- Versioning, conflict handling, error handling, rate limits, and security considerations
- Backup, migration, and recovery procedures

The design treats the Gist as the single source of truth for public site content. Admins authenticate through a backend endpoint before saving changes. All secrets remain on the server.

## Project Structure
The persistence layer spans three areas:
- Serverless API handlers under `api/`
- Client utilities and React context under `src/utils/`
- Deployment routing configuration under `vercel.json`

```mermaid
graph TB
subgraph "Client"
App["App.jsx"]
UtilsApi["utils/api.js"]
Context["utils/ContentContext.js"]
AdminLogin["views/admin/AdminLogin.jsx"]
end
subgraph "Serverless API"
GetGist["api/get-gist.js"]
UpdateGist["api/update-gist.js"]
AdminAuth["api/admin-auth.js"]
end
subgraph "External Services"
ContentAPI["CONTENT_API (Gist or proxy)"]
GitHubAPI["GitHub Gist API"]
end
App --> GetGist
App --> |"POST /api/update-gist"| UpdateGist
AdminLogin --> |"POST /api/admin-auth"| AdminAuth
GetGist --> ContentAPI
UpdateGist --> GitHubAPI
UtilsApi -.->|"optional helper"| App
Context -.->|"provides content to views"| App
```

**Diagram sources**
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api.js:1-27](file://src/utils/api.js#L1-L27)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [README.md:5-21](file://README.md#L5-L21)

## Core Components
- `GET /api/get-gist`: Proxies the configured `CONTENT_API`, which points at the live Gist JSON. It validates environment variables, forwards the request, and returns the upstream JSON response.
- `POST /api/update-gist`: Validates admin password, required environment variables, and payload shape, then patches the `tonicist-contents.json` file inside the specified Gist using the GitHub token.
- `POST /api/admin-auth`: Verifies the admin password against `ADMIN_PASSWORD`.
- Client utilities:
  - `src/utils/api.js`: A small fetch wrapper used by client code.
  - `src/utils/ContentContext.js`: React context that provides loaded content to all views.
  - `src/App.jsx`: Loads content via `/api/get-gist`, sets global loading state, and exposes content through `ContentContext`.
  - `src/views/admin/AdminLogin.jsx`: Authenticates admins before allowing saves.

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api.js:1-27](file://src/utils/api.js#L1-L27)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

## Architecture Overview
The application uses a thin serverless API layer to keep secrets off the client while exposing a simple contract to the browser.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vercel as "Vercel Router"
participant GetGist as "GET /api/get-gist"
participant Upstream as "CONTENT_API"
participant UpdateGist as "POST /api/update-gist"
participant GitHub as "GitHub Gist API"
Browser->>Vercel : GET /api/get-gist?timestamp=...
Vercel->>GetGist : Route rewrite
GetGist->>Upstream : Fetch CONTENT_API
Upstream-->>GetGist : JSON content
GetGist-->>Browser : 200 + content JSON
Browser->>Vercel : POST /api/admin-auth {password}
Vercel->>UpdateGist : Route rewrite
UpdateGist->>UpdateGist : Verify ADMIN_PASSWORD
UpdateGist->>GitHub : PATCH /gists/{GIST_ID} with tonicist-contents.json
GitHub-->>UpdateGist : Update result
UpdateGist-->>Browser : 200 + success
```

**Diagram sources**
- [App.jsx:24-35](file://src/App.jsx#L24-L35)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Detailed Component Analysis

### GET /api/get-gist
Responsibilities:
- Read `CONTENT_API` from environment
- Return an error if the variable is missing
- Forward the request to the upstream service
- Propagate upstream HTTP status codes when not successful
- Parse JSON and return it to the client

Error handling:
- Missing `CONTENT_API` returns 500 with a descriptive message
- Non-OK upstream responses return the original status and a generic error
- Network or parsing errors return 500 with details

```mermaid
flowchart TD
Start(["Request received"]) --> CheckEnv{"CONTENT_API defined?"}
CheckEnv --> |No| Err500["Return 500<br/>CONTENT_API is not defined"]
CheckEnv --> |Yes| FetchUpstream["Fetch CONTENT_API"]
FetchUpstream --> Ok{"Response OK?"}
Ok --> |No| ProxyStatus["Return upstream status<br/>with error message"]
Ok --> |Yes| ParseJSON["Parse JSON body"]
ParseJSON --> Respond["Return 200 + JSON"]
Err500 --> End(["Done"])
ProxyStatus --> End
Respond --> End
```

**Diagram sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)

### POST /api/update-gist
Responsibilities:
- Enforce HTTP method
- Validate admin password via `verifyAdminPassword`
- Validate required environment variables (`GIST_ID`, `GITHUB_TOKEN`)
- Validate that `content` is an object
- Patch the Gist’s `tonicist-contents.json` file with the full content object
- Handle non-JSON GitHub responses and propagate non-OK statuses

Security:
- Password verification happens server-side
- Secrets are never exposed to the client
- Full-document save behavior is preserved unless a concurrency-safe partial update is implemented deliberately

```mermaid
flowchart TD
Start(["POST /api/update-gist"]) --> Method{"Method is POST?"}
Method --> |No| Err405["Return 405 Method not allowed"]
Method --> |Yes| ParseBody["Parse { content, password }"]
ParseBody --> Auth{"verifyAdminPassword(password)"}
Auth --> |No| Err401["Return 401 Unauthorized Access"]
Auth --> |Yes| EnvCheck{"GIST_ID and GITHUB_TOKEN present?"}
EnvCheck --> |No| Err500["Return 500 Server misconfiguration"]
EnvCheck --> |Yes| ContentCheck{"content is object?"}
ContentCheck --> |No| Err400["Return 400 Invalid content"]
ContentCheck --> |Yes| PatchGist["PATCH https://api.github.com/gists/{GIST_ID}<br/>files.tonicist-contents.json.content"]
PatchGist --> GitHubOk{"GitHub response OK?"}
GitHubOk --> |No| ErrGitHub["Return status + details"]
GitHubOk --> |Yes| Success["Return 200 { success: true, data }"]
Err405 --> End(["Done"])
Err401 --> End
Err500 --> End
Err400 --> End
ErrGitHub --> End
Success --> End
```

**Diagram sources**
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### POST /api/admin-auth
Responsibilities:
- Accept `{ password }`
- Compare against `ADMIN_PASSWORD`
- Return `{ authenticated: true }` on success, otherwise 401

Notes:
- The save endpoint independently verifies the password again; authentication here does not bypass later checks.

**Section sources**
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### Client Utilities and React Context
- `src/utils/api.js`: Provides a reusable fetch wrapper that throws on HTTP errors and logs failures.
- `src/utils/ContentContext.js`: Declares the app-wide content context.
- `src/App.jsx`:
  - Calls `GET /api/get-gist` with a cache-busting timestamp
  - Sets global loading state
  - Exposes content via `ContentContext.Provider`
  - Also increments visit count via `/api/update-visitCount`
- `src/views/admin/AdminLogin.jsx`:
  - Submits password to `/api/admin-auth`
  - On success, passes the password into React state for subsequent saves

```mermaid
sequenceDiagram
participant App as "App.jsx"
participant GetGist as "GET /api/get-gist"
participant Upstream as "CONTENT_API"
participant AdminLogin as "AdminLogin.jsx"
participant AdminAuth as "POST /api/admin-auth"
participant UpdateGist as "POST /api/update-gist"
App->>GetGist : GET /api/get-gist?timestamp=...
GetGist->>Upstream : Fetch CONTENT_API
Upstream-->>GetGist : JSON content
GetGist-->>App : 200 + content
App->>App : setContents(data), setLoading(false)
AdminLogin->>AdminAuth : POST { password }
AdminAuth-->>AdminLogin : { authenticated : true }
AdminLogin->>UpdateGist : POST { content, password }
UpdateGist-->>AdminLogin : 200 + success
```

**Diagram sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)

**Section sources**
- [api.js:1-27](file://src/utils/api.js#L1-L27)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

## Dependency Analysis
- Routing:
  - `vercel.json` rewrites `/api/*` to the corresponding handler file.
- Environment variables:
  - `CONTENT_API` is required by `get-gist.js`
  - `ADMIN_PASSWORD`, `GIST_ID`, and `GITHUB_TOKEN` are required by `update-gist.js`
  - Local development also supports `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`
- Tests:
  - `tests/local-api.test.mjs` validates proxied routes, JSON contracts, auth behavior, and method enforcement.

```mermaid
graph LR
Vercel["vercel.json"] --> GetGist["api/get-gist.js"]
Vercel --> UpdateGist["api/update-gist.js"]
Vercel --> AdminAuth["api/admin-auth.js"]
GetGist --> Env1["CONTENT_API"]
UpdateGist --> Env2["ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN"]
AdminAuth --> Env2
Tests["tests/local-api.test.mjs"] --> GetGist
Tests --> UpdateGist
Tests --> AdminAuth
```

**Diagram sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)

## Performance Considerations
- Cache busting:
  - The client app appends a timestamp query parameter to avoid stale cached responses during development and deployments.
- Minimal server logic:
  - Handlers perform only validation and proxying, reducing cold-start overhead.
- Single-file Gist writes:
  - Full-document saves simplify consistency but can be affected by concurrent edits.
- Visit counting:
  - Increment calls are fire-and-forget after content load to avoid blocking UI rendering.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:

- Missing environment variables:
  - `get-gist.js` returns 500 when `CONTENT_API` is undefined.
  - `update-gist.js` returns 500 when `GIST_ID` or `GITHUB_TOKEN` is missing.
- Authentication failures:
  - `update-gist.js` returns 401 when `verifyAdminPassword` fails.
  - `admin-auth.js` returns 401 when the password does not match `ADMIN_PASSWORD`.
- Invalid payloads:
  - `update-gist.js` returns 400 when `content` is not an object.
  - `admin-auth.js` returns 400 for malformed JSON bodies.
- GitHub API errors:
  - Non-OK responses from GitHub are returned with status and details.
  - If GitHub returns non-JSON, the handler attempts to read text and includes it in the error response.
- Rate limits and throttling:
  - GitHub Gist API has rate limits. Implement retries with exponential backoff and respect retry-after headers when integrating directly.
- Development vs production:
  - In local development, Vite proxies `/api/*` to the same handlers without exposing secrets.
  - In production, Vercel runs the handlers as serverless functions.

Operational tips:
- Always validate requests at the server boundary.
- Never log secret values such as tokens or passwords.
- Use relative paths like `/api/get-gist` so Vercel rewrites work.

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)
- [README.md:5-21](file://README.md#L5-L21)

## Backup, Migration, and Recovery
Data model:
- The Gist contains a single file named `tonicist-contents.json`.
- Top-level sections include:
  - `announcements`, `home`, `events`, `performances`, `resources`, `gallery`, `faqs`, `about`
- List item shapes include:
  - `performances.videos[]`, `resources.items[]`, `gallery.groupPhotos`, `gallery.funnyMoments`, `faqs.items[]`, `about.staff[]`

Versioning strategy:
- The current implementation performs full-document writes to `tonicist-contents.json`.
- There is no explicit version field in the persisted payload. Treat each write as the latest revision.
- For future improvements, consider adding a `version` field and a migration path to preserve backward compatibility.

Conflict resolution:
- Concurrent edits can overwrite each other because there is no optimistic locking or ETag-based conditional update.
- Recommended approach:
  - Add a `version` field to the payload
  - Include an `If-Match` header with the last known version when patching
  - Detect conflicts and prompt users to refresh and retry

Backup strategies:
- Export the Gist JSON periodically to a secure location (e.g., private repository, object storage).
- Maintain a snapshot history with timestamps and author metadata outside GitHub.
- Automate backups on a schedule and verify integrity.

Migration process:
- When changing the schema:
  - Preserve backward-compatible reads where possible
  - Provide a migration step that transforms older payloads to the new shape
  - Update all consumers: readers, editors, assistant grounding, and API assumptions
- Test migrations locally using mock services before deploying.

Recovery procedures:
- Restore from the most recent backup snapshot
- Validate the restored JSON structure against the expected schema
- Re-run tests to ensure readers and editors still function
- Communicate downtime and rollback plan if necessary

**Section sources**
- [copilot-instructions.md:67-95](file://.github/copilot-instructions.md#L67-L95)
- [copilot-instructions.md:97-116](file://.github/copilot-instructions.md#L97-L116)
- [update-gist.js:28-42](file://api/update-gist.js#L28-L42)

## Conclusion
The persistence layer centers on a single GitHub Gist JSON file accessed through minimal serverless handlers. The design keeps secrets server-side, enforces strict validation, and exposes a stable contract to the client. To improve resilience, add versioned writes with conditional updates, implement robust retry and rate-limit handling, and establish automated backups and migration procedures.

[No sources needed since this section summarizes without analyzing specific files]