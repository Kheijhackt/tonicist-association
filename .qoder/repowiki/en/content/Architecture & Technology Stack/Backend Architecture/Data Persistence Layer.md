# Data Persistence Layer

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [.github/copilot-instructions.md](file://.github/copilot-instructions.md)
- [vite.config.js](file://vite.config.js)
- [local-api.mjs](file://local-api.mjs)
- [src/App.jsx](file://src/App.jsx)
- [src/utils/ContentContext.js](file://src/utils/ContentContext.js)
- [src/utils/api.js](file://src/utils/api.js)
- [src/views/Admin.jsx](file://src/views/Admin.jsx)
- [api/get-gist.js](file://api/get-gist.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/admin-auth.js](file://api/admin-auth.js)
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
This document explains the data persistence layer that uses GitHub Gist as the backend storage for the Tonicist Association website. It covers the content schema, API endpoints, client-side state synchronization, error handling, and operational guidance for migrations and backups. The design treats a single Gist JSON file as the source of truth for public content while keeping secrets such as `GITHUB_TOKEN` and `ADMIN_PASSWORD` on the server.

The site loads content through a serverless proxy endpoint, displays it via React context, and allows authenticated administrators to save the complete content object back to the same Gist.

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [.github/copilot-instructions.md:1-23](file://.github/copilot-instructions.md#L1-L23)

## Project Structure
The persistence layer spans three areas:

- Serverless API handlers under `api/`, which read from or write to GitHub Gist.
- Client application code under `src/`, which fetches content, renders it, and submits admin edits.
- Development tooling under `vite.config.js` and `local-api.mjs`, which expose the same API surface locally without exposing secrets to the browser.

```mermaid
graph TB
Browser["Browser App<br/>React SPA"] --> ViteDev["Vite Dev Server<br/>local-api.mjs"]
Browser --> VercelAPI["Vercel Functions<br/>/api/*"]
ViteDev --> GetGist["GET /api/get-gist"]
ViteDev --> UpdateGist["POST /api/update-gist"]
VercelAPI --> GetGist
VercelAPI --> UpdateGist
GetGist --> ContentAPI["CONTENT_API<br/>GitHub Gist JSON"]
UpdateGist --> GitHubAPI["GitHub REST API<br/>PATCH Gist"]
```

**Diagram sources**
- [local-api.mjs:1-46](file://local-api.mjs#L1-L46)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

**Section sources**
- [local-api.mjs:1-46](file://local-api.mjs#L1-L46)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)

## Core Components
The persistence layer is composed of:

- A content schema stored in a single Gist file named `tonicist-contents.json`.
- Two primary serverless endpoints:
  - `GET /api/get-gist`: returns the full content payload.
  - `POST /api/update-gist`: validates input, authenticates the administrator, and writes the full content object to the Gist.
- A React entry point that loads content into global state and exposes it through `ContentContext`.
- An admin view that edits sections locally and submits the entire content object on save.

Key responsibilities:

- **Schema contract**: top-level sections include `announcements`, `home`, `events`, `performances`, `resources`, `gallery`, `faqs`, and `about`. List item shapes are defined for each section.
- **Authentication boundary**: password verification occurs both in the admin flow and again at the server endpoint before writing to Gist.
- **Full-document persistence**: saves replace the entire `tonicist-contents.json` file rather than performing partial updates.

**Section sources**
- [.github/copilot-instructions.md:67-103](file://.github/copilot-instructions.md#L67-L103)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [src/App.jsx:20-51](file://src/App.jsx#L20-L51)
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [src/views/Admin.jsx:23-58](file://src/views/Admin.jsx#L23-L58)

## Architecture Overview
The runtime architecture separates concerns between the browser, development adapter, serverless functions, and GitHub Gist.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.jsx"
participant Context as "ContentContext"
participant API as "/api/get-gist"
participant Upstream as "CONTENT_API"
participant Admin as "Admin.jsx"
participant SaveAPI as "/api/update-gist"
participant GitHub as "GitHub Gist API"
User->>App : Open site
App->>API : GET /api/get-gist?timestamp=...
API->>Upstream : Fetch content JSON
Upstream-->>API : Content JSON
API-->>App : Content JSON
App->>Context : Provide contents
Note over App,Context : Public routes render after loading completes
User->>Admin : Edit sections and click Save All
Admin->>SaveAPI : POST { content, password }
SaveAPI->>SaveAPI : Verify ADMIN_PASSWORD
SaveAPI->>GitHub : PATCH tonicist-contents.json
GitHub-->>SaveAPI : Update result
SaveAPI-->>Admin : Success or error
```

**Diagram sources**
- [src/App.jsx:20-51](file://src/App.jsx#L20-L51)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [src/views/Admin.jsx:23-58](file://src/views/Admin.jsx#L23-L58)

## Detailed Component Analysis

### Content Schema and Gist File Organization
The persisted content lives in a single JSON file inside the configured GitHub Gist:

- File name: `tonicist-contents.json`
- Top-level sections:
  - `announcements`: `{ active, title, message }`
  - `home`: `{ title, subtitle, backgroundImagePath }`
  - `events`: `{ title, googleCalendarUrl, timerText, timerGoal }`
  - `performances`: `{ title, videos[] }`
  - `resources`: `{ title, items[] }`
  - `gallery`: `{ groupPhotos, funnyMoments }`
  - `faqs`: `{ title, items[] }`
  - `about`: `{ title, description, staff[] }`

List-item schemas:

- `performances.videos[]`: `{ videoId, title, date, description, pdfPath }`
- `resources.items[]`: `{ textHeader, textContent, pdfPath }`
- `gallery.groupPhotos` and `gallery.funnyMoments`: `{ title, images[] }`
- `gallery.*.images[]`: `{ img, title, description }`
- `faqs.items[]`: `{ question, answer, pdfPath }`
- `about.staff[]`: `{ name, role, img }`

Additional rules:

- `timerGoal` is an ISO-style datetime with a `+08:00` timezone suffix.
- YouTube performance media uses a raw `videoId`, not a full watch URL.
- Optional PDF links use `pdfPath` and should be rendered through the Google Drive conversion helper where appropriate.

When changing this schema, update all affected surfaces together: app consumers, editors, assistant grounding if applicable, and persistence assumptions. Prefer backward-compatible reads or explicit migration instead of breaking live payloads.

```mermaid
erDiagram
ANNOUNCEMENTS {
boolean active
string title
string message
}
HOME {
string title
string subtitle
string backgroundImagePath
}
EVENTS {
string title
string googleCalendarUrl
string timerText
string timerGoal
}
PERFORMANCES {
string title
}
PERFORMANCE_VIDEO {
string videoId
string title
string date
string description
string pdfPath
}
RESOURCES {
string title
}
RESOURCE_ITEM {
string textHeader
string textContent
string pdfPath
}
GALLERY {
string groupPhotos
string funnyMoments
}
GALLERY_IMAGE {
string img
string title
string description
}
FAQs {
string title
}
FAQ_ITEM {
string question
string answer
string pdfPath
}
ABOUT {
string title
string description
}
STAFF {
string name
string role
string img
}
PERFORMANCES ||--o{ PERFORMANCE_VIDEO : "contains"
RESOURCES ||--o{ RESOURCE_ITEM : "contains"
GALLERY ||--o{ GALLERY_IMAGE : "contains"
FAQs ||--o{ FAQ_ITEM : "contains"
```

**Diagram sources**
- [.github/copilot-instructions.md:67-95](file://.github/copilot-instructions.md#L67-L95)

**Section sources**
- [.github/copilot-instructions.md:67-95](file://.github/copilot-instructions.md#L67-L95)

### Read Path: GET /api/get-gist
The read path retrieves the complete content JSON from the configured upstream service.

Behavior:

- Requires `CONTENT_API`.
- Proxies the upstream response status when the upstream call fails.
- Returns the parsed JSON on success.
- Wraps network and parsing errors in a server error response.

Client behavior:

- `App.jsx` calls `/api/get-gist?timestamp=${Date.now()}` to bypass stale caches.
- On success, it stores the payload in component state and provides it through `ContentContext`.
- Public routes wait until loading completes before rendering.

```mermaid
flowchart TD
Start(["GET /api/get-gist"]) --> CheckEnv["Check CONTENT_API"]
CheckEnv --> |Missing| Return500A["Return 500 with error"]
CheckEnv --> |Present| FetchUpstream["Fetch CONTENT_API"]
FetchUpstream --> UpstreamOK{"Response OK?"}
UpstreamOK --> |No| ProxyStatus["Proxy upstream status and error"]
UpstreamOK --> |Yes| ParseJSON["Parse JSON"]
ParseJSON --> ReturnData["Return 200 with content JSON"]
Return500A --> End(["End"])
ProxyStatus --> End
ReturnData --> End
```

**Diagram sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [src/App.jsx:24-35](file://src/App.jsx#L24-L35)

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [src/App.jsx:24-35](file://src/App.jsx#L24-L35)

### Write Path: POST /api/update-gist
The write path validates input, verifies the administrator password, and replaces the entire `tonicist-contents.json` file in the configured Gist.

Validation steps:

- Only accepts `POST`.
- Verifies `password` using `verifyAdminPassword`.
- Requires `GIST_ID` and `GITHUB_TOKEN`.
- Validates that `content` is a non-null object.

Persistence step:

- Sends a `PATCH` request to the GitHub Gist API.
- Serializes the entire content object with indentation.
- Writes only the `tonicist-contents.json` file.

Error handling:

- Returns `401` for invalid passwords.
- Returns `400` for invalid content.
- Returns `500` for missing environment variables or server errors.
- Attempts to parse GitHub JSON; if invalid, returns the raw response text as details.

```mermaid
flowchart TD
Start(["POST /api/update-gist"]) --> MethodCheck{"Method is POST?"}
MethodCheck --> |No| Return405["Return 405 Method Not Allowed"]
MethodCheck --> |Yes| ParseBody["Parse { content, password }"]
ParseBody --> AuthCheck{"verifyAdminPassword"}
AuthCheck --> |False| Return401["Return 401 Unauthorized"]
AuthCheck --> |True| EnvCheck{"GIST_ID and GITHUB_TOKEN present?"}
EnvCheck --> |No| Return500A["Return 500 Server Misconfiguration"]
EnvCheck --> |Yes| ContentCheck{"content is object?"}
ContentCheck --> |No| Return400["Return 400 Invalid Content"]
ContentCheck --> |Yes| PatchGist["PATCH GitHub Gist API"]
PatchGist --> GitHubOK{"response.ok?"}
GitHubOK --> |No| ReturnGitHubError["Return 4xx/5xx with details"]
GitHubOK --> |Yes| ReturnSuccess["Return 200 success"]
Return405 --> End(["End"])
Return401 --> End
Return500A --> End
Return400 --> End
ReturnGitHubError --> End
ReturnSuccess --> End
```

**Diagram sources**
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### Client State and Synchronization
The client maintains a simple two-state model:

- `loading`: prevents rendering until content is available.
- `contents`: holds the fetched JSON and is provided through `ContentContext`.

Synchronization patterns:

- `App.jsx` fetches content once on mount and sets `loading` to false afterward.
- The timestamp query parameter helps avoid stale responses during development.
- The visit count is incremented separately and does not block content rendering.
- Admin edits modify local state first and submit the complete content object on save.

Optimistic updates:

- There is no optimistic UI update for saves. The admin view waits for the server response before showing success or error alerts.

Conflict resolution:

- The implementation performs full-document replacement. Concurrent edits can overwrite each other because there is no version token or conflict detection.

Offline support:

- The current design has no offline cache or queue. If the network fails, the app logs an error and stops loading content.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Loaded : "GET /api/get-gist succeeds"
Loading --> Error : "Network or server error"
Loaded --> Editing : "Admin edits sections"
Editing --> Saving : "Save All"
Saving --> Loaded : "POST /api/update-gist succeeds"
Saving --> Editing : "POST /api/update-gist fails"
Error --> Loading : "Retry or reload"
```

**Diagram sources**
- [src/App.jsx:20-51](file://src/App.jsx#L20-L51)
- [src/views/Admin.jsx:23-58](file://src/views/Admin.jsx#L23-L58)

**Section sources**
- [src/App.jsx:20-51](file://src/App.jsx#L20-L51)
- [src/views/Admin.jsx:23-58](file://src/views/Admin.jsx#L23-L58)

### Caching Strategy
Current caching behavior:

- The client adds a timestamp query parameter to bypass intermediate caches.
- There is no explicit HTTP cache-control strategy documented in the repository.
- No browser cache, IndexedDB, or service worker cache is implemented.
- The development adapter proxies requests directly to the configured upstream services.

Implications:

- Frequent refreshes may hit the upstream service repeatedly.
- Network failures prevent content from loading.
- Administrators must reload the page to see persisted changes unless they manually refresh.

Recommendations:

- Add explicit cache headers for read-only content.
- Introduce a short-lived client cache for successful responses.
- Implement retry logic for transient network failures.
- Consider optimistic UI updates with rollback on failure.

[No sources needed since this section provides general guidance based on observed behavior]

### Error Handling and Retry Mechanisms
Server-side error handling:

- `GET /api/get-gist` returns a 500 error when `CONTENT_API` is missing or when the upstream call fails.
- `POST /api/update-gist` returns specific statuses for method, authentication, configuration, validation, and GitHub API failures.
- GitHub JSON parsing failures return the raw response text as diagnostic details.

Client-side error handling:

- `App.jsx` catches fetch errors, logs them, and still sets `loading` to false.
- `Admin.jsx` parses the response body safely and shows success or error alerts.
- The shared utility `getApi` returns `null` on failure and logs the error.

Retries:

- There is no automatic retry mechanism in the current implementation.
- Tests verify basic routing and JSON contracts but do not simulate retries.

Recommended improvements:

- Add exponential backoff for transient errors.
- Distinguish between recoverable and unrecoverable errors.
- Surface user-friendly messages for authentication and network issues.
- Add retry limits and circuit-breaking behavior for repeated failures.

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [src/App.jsx:24-35](file://src/App.jsx#L24-L35)
- [src/views/Admin.jsx:23-58](file://src/views/Admin.jsx#L23-L58)
- [src/utils/api.js:1-27](file://src/utils/api.js#L1-L27)
- [tests/local-api.test.mjs:39-68](file://tests/local-api.test.mjs#L39-L68)

### Data Validation
Validation occurs at the server boundary:

- `POST /api/update-gist` checks that `content` is an object.
- Password verification uses `verifyAdminPassword`, which requires a non-empty string matching `ADMIN_PASSWORD`.
- Environment variables `GIST_ID` and `GITHUB_TOKEN` are required before writing to GitHub.

Client-side validation:

- The admin view sends the complete content object and the entered password.
- There is no additional schema validation beyond what the server enforces.

Recommended enhancements:

- Validate nested fields such as `videos[]`, `items[]`, `staff[]`, and `images[]`.
- Enforce required fields and types before submission.
- Normalize optional fields like `pdfPath` and `timerGoal`.

**Section sources**
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/Admin.jsx:23-58](file://src/views/Admin.jsx#L23-L58)

### Migration Strategies
Guidance for schema changes:

- Update all affected surfaces together: app consumers, views, reusable consumers, admin editors, assistant grounding, and persistence assumptions.
- Prefer backward-compatible reads or an explicit migration step.
- Avoid making the live Gist payload incompatible with existing readers.
- Preserve field names and conventions such as `videoId`, `pdfPath`, and ISO-style `timerGoal`.

Operational steps:

- Test editor components against the new schema.
- Verify every reader component and route.
- Run linting and build checks.
- Update documentation and instructions when the schema changes materially.

**Section sources**
- [.github/copilot-instructions.md:93-95](file://.github/copilot-instructions.md#L93-L95)
- [.github/copilot-instructions.md:148-159](file://.github/copilot-instructions.md#L148-L159)

### Backup Procedures
Because the source of truth is a GitHub Gist:

- Use GitHub’s built-in Gist history to restore previous versions.
- Export `tonicist-contents.json` periodically for long-term archival.
- Keep deployment configuration separate from content backups.
- Treat `GIST_ID` as part of the backup metadata so restores target the correct Gist.

Recommended practices:

- Tag releases with the corresponding content snapshot.
- Store exported JSON outside version control if it contains sensitive previews.
- Automate periodic exports using CI or scheduled tasks.
- Validate restored content against the schema before redeploying.

[No sources needed since this section provides general guidance]

## Dependency Analysis
The persistence layer depends on environment variables, serverless handlers, and GitHub APIs.

```mermaid
graph LR
App["App.jsx"] --> GetGist["/api/get-gist"]
Admin["Admin.jsx"] --> UpdateGist["/api/update-gist"]
GetGist --> EnvGet["CONTENT_API"]
UpdateGist --> EnvUpdate["GIST_ID, GITHUB_TOKEN"]
UpdateGist --> AdminAuth["admin-auth.js"]
AdminAuth --> EnvAuth["ADMIN_PASSWORD"]
GetGist --> Upstream["GitHub Gist JSON"]
UpdateGist --> GitHub["GitHub REST API"]
```

**Diagram sources**
- [src/App.jsx:20-51](file://src/App.jsx#L20-L51)
- [src/views/Admin.jsx:23-58](file://src/views/Admin.jsx#L23-L58)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-46](file://local-api.mjs#L1-L46)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

## Performance Considerations
- The read path returns the full content object on every page load.
- Adding a timestamp query parameter avoids some cached responses but increases upstream calls.
- Full-document writes replace the entire Gist file, which is efficient for consistency but does not support concurrent edits.
- No client-side caching reduces network overhead but increases latency on repeated navigation.
- Consider adding lightweight caching, pagination for large lists, and selective revalidation after successful saves.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:

- Missing `CONTENT_API`:
  - The read endpoint returns a 500 error.
  - Ensure the environment variable is set in the deployment platform.

- Unauthorized save attempts:
  - The write endpoint returns 401 when the password does not match `ADMIN_PASSWORD`.
  - Confirm the admin password is correctly configured and transmitted.

- Missing Gist credentials:
  - The write endpoint returns 500 when `GIST_ID` or `GITHUB_TOKEN` is absent.
  - Configure both variables in the serverless environment.

- Invalid content payload:
  - The write endpoint returns 400 when `content` is not an object.
  - Validate the admin form before submitting.

- GitHub API failures:
  - The write endpoint returns the upstream status and details.
  - Inspect rate limits, token permissions, and Gist ID correctness.

- Development vs production behavior:
  - Vite loads `.env` values locally and proxies `/api/*` through `local-api.mjs`.
  - Production uses Vercel serverless functions.

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-46](file://local-api.mjs#L1-L46)
- [README.md:5-21](file://README.md#L5-L21)

## Conclusion
The persistence layer uses GitHub Gist as a simple, document-oriented backend. Content is modeled as a single JSON file with well-defined top-level sections and list-item shapes. Reads go through a serverless proxy, and writes require server-side authentication and environment configuration. The current implementation favors simplicity over concurrency safety, offline support, and optimistic updates. For higher reliability, add schema validation, caching, retries, conflict detection, and automated backups.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables
- `CONTENT_API`: Upstream URL used by `GET /api/get-gist`.
- `ADMIN_PASSWORD`: Secret compared against the submitted admin password.
- `GIST_ID`: Target GitHub Gist identifier for writes.
- `GITHUB_TOKEN`: Token used to authenticate PATCH requests to GitHub.
- `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`: Counters used by the visit-count endpoints.
- `GROQ_API_KEY`: Used by the assistant endpoint.

Never print secret values in logs or errors. Do not commit `.env`, `.vercel`, `node_modules`, or `dist`.

**Section sources**
- [.github/copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)