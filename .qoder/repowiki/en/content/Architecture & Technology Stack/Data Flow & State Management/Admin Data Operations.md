# Admin Data Operations

<cite>
**Referenced Files in This Document**
- [admin-auth.js](file://api/admin-auth.js)
- [update-gist.js](file://api/update-gist.js)
- [get-gist.js](file://api/get-gist.js)
- [Admin.jsx](file://src/views/Admin.jsx)
- [AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [HomeEditor.jsx](file://src/views/admin/components/HomeEditor.jsx)
- [EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
- [PerformancesEditor.jsx](file://src/views/admin/components/PerformancesEditor.jsx)
- [ResourcesEditor.jsx](file://src/views/admin/components/ResourcesEditor.jsx)
- [GroupPhotosEditor.jsx](file://src/views/admin/components/GroupPhotosEditor.jsx)
- [FunnyMomentsEditor.jsx](file://src/views/admin/components/FunnyMomentsEditor.jsx)
- [FaqsEditor.jsx](file://src/views/admin/components/FaqsEditor.jsx)
- [AboutEditor.jsx](file://src/views/admin/components/AboutEditor.jsx)
- [AnnouncerEditor.jsx](file://src/views/admin/components/AnnouncerEditor.jsx)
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
This document explains the admin-specific data operations and workflows for the website’s content management system. It covers:
- Authentication flow through the admin authentication endpoint and login UI
- Session-like state management for editing sessions
- Form handling patterns across editor components, including validation, state synchronization, and submission
- Optimistic update strategy for content modifications and conflict resolution when multiple admins edit simultaneously
- Examples of CRUD operations, file path references (for images/PDFs), and real-time content preview considerations
- Security considerations, input sanitization, and permission-based access control

## Project Structure
The admin feature spans serverless API functions and React components:
- Serverless APIs handle authentication, reading content, and updating a GitHub Gist that stores site content
- The Admin view orchestrates editors, local state, and persistence
- Editor components manage per-section forms with consistent patterns

```mermaid
graph TB
subgraph "Frontend"
AdminView["Admin.jsx"]
LoginUI["AdminLogin.jsx"]
Editors["Section Editors<br/>Home/Events/Performances/Resources/Gallery/FAQs/About/Announcements"]
end
subgraph "Backend"
AuthAPI["admin-auth.js"]
GetGistAPI["get-gist.js"]
UpdateGistAPI["update-gist.js"]
end
subgraph "External"
GitHub["GitHub Gist API"]
end
LoginUI --> AuthAPI
AdminView --> GetGistAPI
AdminView --> UpdateGistAPI
UpdateGistAPI --> GitHub
```

**Diagram sources**
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)

**Section sources**
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)

## Core Components
- Admin view: Orchestrates section selection, local content state, saving workflow, and password gating
- Admin login: Authenticates via POST to /api/admin-auth and gates save operations
- Section editors: Provide consistent form patterns for each content section
- Backend APIs: Authenticate requests, read content from an external source, and write updates to a GitHub Gist

Key responsibilities:
- Admin.jsx manages the editing session state and triggers persistence
- AdminLogin.jsx handles password entry and error display
- Each editor component implements controlled inputs and immutable state updates
- update-gist.js enforces authorization and validates payload before writing to GitHub

**Section sources**
- [Admin.jsx:16-58](file://src/views/Admin.jsx#L16-L58)
- [AdminLogin.jsx:4-32](file://src/views/admin/AdminLogin.jsx#L4-L32)
- [update-gist.js:4-65](file://api/update-gist.js#L4-L65)

## Architecture Overview
The admin workflow follows this sequence:
1. Admin opens the Admin view; if not authenticated, AdminLogin is shown
2. Admin enters a password; AdminLogin posts to /api/admin-auth
3. On success, Admin view stores the password locally for subsequent saves
4. Admin edits content using section editors; changes are applied optimistically to local state
5. Admin clicks Save All; Admin.jsx POSTs the entire content object plus password to /api/update-gist
6. update-gist.js verifies the password, validates environment variables and payload, then PATCHes the GitHub Gist
7. Success or error responses are surfaced to the user via alerts

```mermaid
sequenceDiagram
participant User as "Admin User"
participant AdminView as "Admin.jsx"
participant LoginUI as "AdminLogin.jsx"
participant AuthAPI as "admin-auth.js"
participant UpdateAPI as "update-gist.js"
participant GitHub as "GitHub Gist API"
User->>LoginUI : Enter password
LoginUI->>AuthAPI : POST /api/admin-auth {password}
AuthAPI-->>LoginUI : {authenticated : true/false}
LoginUI-->>AdminView : onAuthenticated(password)
User->>AdminView : Edit sections (optimistic local updates)
User->>AdminView : Click "Save All"
AdminView->>UpdateAPI : POST /api/update-gist {content, password}
UpdateAPI->>UpdateAPI : verifyAdminPassword()
UpdateAPI->>GitHub : PATCH gist with new content
GitHub-->>UpdateAPI : Response
UpdateAPI-->>AdminView : {success|error}
AdminView-->>User : Show alert
```

**Diagram sources**
- [AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [admin-auth.js:15-21](file://api/admin-auth.js#L15-L21)
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [update-gist.js:4-65](file://api/update-gist.js#L4-L65)

## Detailed Component Analysis

### Authentication Flow and Session Management
- Password verification occurs server-side against an environment variable
- The frontend does not store tokens; instead, it keeps the entered password in local state to include with save requests
- This approach avoids persistent sessions but requires re-entering the password after page reloads

```mermaid
flowchart TD
Start(["AdminLogin submit"]) --> CallAPI["POST /api/admin-auth"]
CallAPI --> Verify["verifyAdminPassword()"]
Verify --> Valid{"Valid?"}
Valid --> |Yes| SetState["Set authenticated=true<br/>Store password locally"]
Valid --> |No| ShowError["Show 'Incorrect password'"]
SetState --> End(["Allow Save operations"])
ShowError --> End
```

**Diagram sources**
- [AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [admin-auth.js:5-11](file://api/admin-auth.js#L5-L11)

**Section sources**
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [Admin.jsx:178-187](file://src/views/Admin.jsx#L178-L187)

### Form Handling Patterns in Editor Components
All editor components follow a consistent pattern:
- Controlled inputs bound to props
- Immutable state updates via spread operators
- Parent-provided onChange handlers propagate changes upward
- For arrays, helper functions add, update, and remove items

Examples:
- HomeEditor: Simple fields like title, subtitle, background image path
- EventsEditor: Includes date formatting for timer goal
- PerformancesEditor: Manages a list of videos with add/update/remove
- ResourcesEditor: Manages a list of resources with add/update/remove
- GroupPhotosEditor and FunnyMomentsEditor: Manage lists of images with add/update/remove
- FaqsEditor: Manages FAQ items with add/update/remove
- AboutEditor: Manages staff members with add/update/remove
- AnnouncerEditor: Manages announcements with active toggle

```mermaid
classDiagram
class AdminView {
+state data
+save()
+sections map
}
class HomeEditor {
+onChange(home)
}
class EventsEditor {
+onChange(events)
}
class PerformancesEditor {
+onChange(performances)
}
class ResourcesEditor {
+onChange(resources)
}
class GroupPhotosEditor {
+onChange(groupPhotos)
}
class FunnyMomentsEditor {
+onChange(funnyMoments)
}
class FaqsEditor {
+onChange(faqs)
}
class AboutEditor {
+onChange(about)
}
class AnnouncerEditor {
+onChange(announcements)
}
AdminView --> HomeEditor : "renders"
AdminView --> EventsEditor : "renders"
AdminView --> PerformancesEditor : "renders"
AdminView --> ResourcesEditor : "renders"
AdminView --> GroupPhotosEditor : "renders"
AdminView --> FunnyMomentsEditor : "renders"
AdminView --> FaqsEditor : "renders"
AdminView --> AboutEditor : "renders"
AdminView --> AnnouncerEditor : "renders"
```

**Diagram sources**
- [Admin.jsx:60-119](file://src/views/Admin.jsx#L60-L119)
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)

**Section sources**
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)

### Optimistic Updates and Conflict Resolution
- Optimistic updates: Editors immediately reflect changes in local state via onChange handlers. No network call is made until Save All is clicked.
- Conflict resolution: There is no built-in concurrency control or versioning. If multiple admins edit simultaneously, the last successful save wins. To mitigate conflicts:
  - Add a timestamp/version field to the content model and validate on the server
  - Implement optimistic locking by comparing versions before accepting updates
  - Use a queue to serialize concurrent writes
  - Provide merge strategies for conflicting edits

```mermaid
flowchart TD
EditStart["Admin edits content"] --> LocalUpdate["Optimistic local state update"]
LocalUpdate --> SaveClick["Admin clicks Save All"]
SaveClick --> SendPayload["POST /api/update-gist {content, password}"]
SendPayload --> ServerVerify["Server verifies password and payload"]
ServerVerify --> WriteGist["PATCH GitHub Gist"]
WriteGist --> ConflictCheck{"Conflict detected?"}
ConflictCheck --> |No| Success["Return success"]
ConflictCheck --> |Yes| MergeStrategy["Apply merge strategy or reject"]
Success --> UIAlert["Show success alert"]
MergeStrategy --> UIAlert
```

[No diagram sources needed since this diagram shows conceptual workflow, not actual code structure]

### CRUD Operations, File Uploads, and Real-Time Preview
- Create: Editors provide “Add” buttons to append new items (e.g., FAQs, resources, videos, images, staff)
- Read: Content is loaded from an external source via get-gist.js and displayed in the Admin view
- Update: Editors mutate local state; Save All persists the full content object
- Delete: Editors provide “Remove” actions to delete items from arrays
- File uploads: The current implementation uses URL/path strings for images and PDFs rather than binary uploads. Paths are stored in the content JSON and later served by the site
- Real-time preview: Not implemented in the provided files. A preview could be added by rendering public-facing components with the current local state

**Section sources**
- [PerformancesEditor.jsx:8-25](file://src/views/admin/components/PerformancesEditor.jsx#L8-L25)
- [ResourcesEditor.jsx:9-24](file://src/views/admin/components/ResourcesEditor.jsx#L9-L24)
- [GroupPhotosEditor.jsx:9-24](file://src/views/admin/components/GroupPhotosEditor.jsx#L9-L24)
- [FunnyMomentsEditor.jsx:9-24](file://src/views/admin/components/FunnyMomentsEditor.jsx#L9-L24)
- [FaqsEditor.jsx:9-24](file://src/views/admin/components/FaqsEditor.jsx#L9-L24)
- [AboutEditor.jsx:9-25](file://src/views/admin/components/AboutEditor.jsx#L9-L25)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)

### Security Considerations, Input Sanitization, and Access Control
- Authentication: Password is verified server-side against an environment variable; client never receives secrets
- Authorization: Only POST to /api/update-gist is protected; GET endpoints do not require authentication
- Input validation: update-gist.js checks method, verifies password, ensures required environment variables exist, and validates that content is an object
- Sanitization: No explicit sanitization is performed on user-provided strings (titles, descriptions, URLs). Consider:
  - Escaping HTML in rich text fields
  - Validating and normalizing URLs and paths
  - Enforcing allowed characters and length limits
- Permission-based access control: Currently all admins share the same password. To support roles:
  - Introduce role claims and per-endpoint checks
  - Store hashed passwords and issue short-lived tokens
  - Restrict sensitive endpoints to specific roles

```mermaid
flowchart TD
Request["Incoming request"] --> CheckMethod{"Is method allowed?"}
CheckMethod --> |No| Deny["405 Method not allowed"]
CheckMethod --> |Yes| CheckAuth["verifyAdminPassword()"]
CheckAuth --> AuthOK{"Authorized?"}
AuthOK --> |No| Unauthorized["401 Unauthorized"]
AuthOK --> |Yes| ValidateEnv["Validate env vars"]
ValidateEnv --> EnvOK{"Configured?"}
EnvOK --> |No| Misconfig["500 Server misconfiguration"]
EnvOK --> |Yes| ValidateContent["Validate content type"]
ValidateContent --> ContentOK{"Valid object?"}
ContentOK --> |No| BadRequest["400 Invalid content"]
ContentOK --> |Yes| Proceed["Proceed to GitHub update"]
```

**Diagram sources**
- [update-gist.js:4-26](file://api/update-gist.js#L4-L26)

**Section sources**
- [admin-auth.js:5-11](file://api/admin-auth.js#L5-L11)
- [update-gist.js:4-65](file://api/update-gist.js#L4-L65)

## Dependency Analysis
The following diagram maps key dependencies between frontend components and backend APIs:

```mermaid
graph LR
AdminView["Admin.jsx"] --> GetGistAPI["get-gist.js"]
AdminView --> UpdateGistAPI["update-gist.js"]
AdminLogin["AdminLogin.jsx"] --> AuthAPI["admin-auth.js"]
UpdateGistAPI --> GitHub["GitHub Gist API"]
```

**Diagram sources**
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [AdminLogin.jsx:14-20](file://src/views/admin/AdminLogin.jsx#L14-L20)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:28-42](file://api/update-gist.js#L28-L42)

**Section sources**
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)

## Performance Considerations
- Optimistic UI updates reduce perceived latency during editing
- Saving the entire content object on each save may be inefficient for large datasets; consider:
  - Patching only changed sections
  - Debouncing auto-save
  - Compressing payloads where appropriate
- Network calls to GitHub can fail; implement retries with exponential backoff and clear error messaging

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Incorrect password: Ensure ADMIN_PASSWORD is set and matches the value used in the UI
- Server misconfiguration: Verify GIST_ID and GITHUB_TOKEN are defined for update operations
- Invalid content: Confirm the content object structure matches expectations
- GitHub API errors: Inspect response details returned by update-gist.js for status codes and messages
- Network errors: Handle fetch exceptions and show user-friendly alerts

**Section sources**
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [update-gist.js:11-65](file://api/update-gist.js#L11-L65)

## Conclusion
The admin data operations rely on a straightforward architecture:
- Client-side optimistic editing with centralized save
- Server-side password verification and payload validation
- Persistence to a GitHub Gist via a serverless API

To strengthen the system:
- Add robust input sanitization and validation
- Implement versioned content and conflict resolution
- Support role-based permissions and secure token-based sessions
- Enhance performance with selective updates and retry logic

[No sources needed since this section summarizes without analyzing specific files]