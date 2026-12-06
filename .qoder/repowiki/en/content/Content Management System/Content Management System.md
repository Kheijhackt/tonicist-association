# Content Management System

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [src/views/Admin.jsx](file://src/views/Admin.jsx)
- [src/views/admin/AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [src/utils/ContentContext.js](file://src/utils/ContentContext.js)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/update-gist.js](file://api/update-gist.js)
- [src/views/admin/components/HomeEditor.jsx](file://src/views/admin/components/HomeEditor.jsx)
- [src/views/admin/components/EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
- [src/views/admin/components/PerformancesEditor.jsx](file://src/views/admin/components/PerformancesEditor.jsx)
- [src/views/admin/components/ResourcesEditor.jsx](file://src/views/admin/components/ResourcesEditor.jsx)
- [src/views/admin/components/FaqsEditor.jsx](file://src/views/admin/components/FaqsEditor.jsx)
- [src/views/admin/components/AboutEditor.jsx](file://src/views/admin/components/AboutEditor.jsx)
- [src/views/admin/components/AnnouncerEditor.jsx](file://src/views/admin/components/AnnouncerEditor.jsx)
- [src/views/admin/components/FunnyMomentsEditor.jsx](file://src/views/admin/components/FunnyMomentsEditor.jsx)
- [src/views/admin/components/GroupPhotosEditor.jsx](file://src/views/admin/components/GroupPhotosEditor.jsx)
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
This document explains the Content Management System (CMS) for the Tonicist Association website. It covers the admin panel architecture, password-based authentication, editor framework for non-technical users, all available content editors, data persistence via GitHub Gist API, validation rules, save operations, user workflows, security model, access control, error handling patterns, and guidance for extending the CMS with new content types and custom editors.

The CMS is a React application that provides an admin interface to edit site content. Changes are persisted to a GitHub Gist through serverless API handlers. Authentication is enforced by a backend password check before allowing writes.

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)

## Project Structure
The CMS consists of:
- Frontend React components under src/views and src/views/admin/components
- Serverless API handlers under api
- Shared utilities under src/utils
- Configuration and scripts in package.json and README

```mermaid
graph TB
subgraph "Frontend"
Admin["Admin Panel<br/>src/views/Admin.jsx"]
Login["Admin Login<br/>src/views/admin/AdminLogin.jsx"]
Editors["Editors<br/>Home, Events, Performances,<br/>Resources, FAQs, About,<br/>Announcements, Gallery"]
end
subgraph "Backend Handlers"
Auth["admin-auth.js"]
GetGist["get-gist.js"]
UpdateGist["update-gist.js"]
end
subgraph "External Services"
Gist["GitHub Gist API"]
end
Admin --> Editors
Admin --> Login
Admin --> UpdateGist
Admin --> GetGist
UpdateGist --> Auth
UpdateGist --> Gist
GetGist --> Gist
```

**Diagram sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [README.md:1-21](file://README.md#L1-L21)

## Core Components
- Admin Panel: Orchestrates editing sections, manages local state, triggers save, and shows alerts.
- Admin Login: Password entry UI that calls the authentication endpoint.
- Editors: Per-section components that render editable fields and propagate changes up to the Admin Panel.
- API Handlers: Provide secure endpoints for authentication, reading content from Gist, and writing updates to Gist.

Key responsibilities:
- Admin.jsx: Section navigation, state management, save flow, alert display.
- AdminLogin.jsx: Secure password submission and error feedback.
- Editor components: Field-level editing for each content section.
- API handlers: Enforce environment configuration, validate inputs, and interact with GitHub Gist.

**Section sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

## Architecture Overview
The CMS follows a client-server pattern where the React frontend communicates with serverless API handlers. The handlers enforce security checks and persist data to GitHub Gist.

```mermaid
sequenceDiagram
participant User as "User"
participant Admin as "Admin.jsx"
participant Login as "AdminLogin.jsx"
participant AuthAPI as "api/admin-auth.js"
participant SaveAPI as "api/update-gist.js"
participant Gist as "GitHub Gist API"
User->>Admin : Open Admin Panel
Admin->>Login : Prompt for password
Login->>AuthAPI : POST {password}
AuthAPI-->>Login : {authenticated : true/false}
Login-->>Admin : Set authenticated state
User->>Admin : Edit content in editors
User->>Admin : Click Save All
Admin->>SaveAPI : POST {content, password}
SaveAPI->>AuthAPI : verifyAdminPassword(password)
SaveAPI->>Gist : PATCH gist file
Gist-->>SaveAPI : Response
SaveAPI-->>Admin : {success/error}
Admin-->>User : Show success or error alert
```

**Diagram sources**
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [src/views/admin/AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [api/admin-auth.js:5-21](file://api/admin-auth.js#L5-L21)
- [api/update-gist.js:4-64](file://api/update-gist.js#L4-L64)

## Detailed Component Analysis

### Admin Panel (Admin.jsx)
Responsibilities:
- Renders the dropdown to switch between content sections.
- Holds the entire content object in local state.
- Passes section data and onChange handlers to specific editors.
- Calls /api/update-gist on save with the current content and entered password.
- Displays loading modal and success/error alerts.

State and behavior:
- authenticated: controls whether the login overlay is shown.
- data: holds the full content structure being edited.
- activeSection: selects which editor to render.
- enteredPassword: stores the password used for saving.
- loading: indicates ongoing save operation.
- alert: displays status messages.

Save flow:
- Sends POST /api/update-gist with { content, password }.
- Parses JSON response; sets success or error alert accordingly.
- Disables save button while loading.

```mermaid
flowchart TD
Start(["Open Admin Panel"]) --> RenderDropdown["Render section dropdown"]
RenderDropdown --> SelectSection{"Select section?"}
SelectSection --> |Yes| RenderEditor["Render selected editor"]
RenderEditor --> EditFields["Edit fields"]
EditFields --> SaveClick{"Click Save All?"}
SaveClick --> |Yes| CallSave["POST /api/update-gist"]
CallSave --> ParseResponse["Parse JSON response"]
ParseResponse --> Success{"res.ok?"}
Success --> |Yes| ShowSuccess["Show success alert"]
Success --> |No| ShowError["Show error alert"]
ShowSuccess --> End(["Done"])
ShowError --> End
```

**Diagram sources**
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [src/views/Admin.jsx:60-119](file://src/views/Admin.jsx#L60-L119)
- [src/views/Admin.jsx:121-201](file://src/views/Admin.jsx#L121-L201)

**Section sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

### Authentication Mechanism (AdminLogin.jsx + admin-auth.js)
Client-side:
- AdminLogin.jsx renders a password input and submits it to /api/admin-auth.
- On success, sets authenticated state and stores the entered password for subsequent saves.

Server-side:
- admin-auth.js verifies the provided password against ADMIN_PASSWORD environment variable.
- Returns { authenticated: true } if valid, otherwise { authenticated: false }.

Security notes:
- Password is not stored long-term in the browser beyond the session’s local state.
- All write operations require the password again at save time.

```mermaid
sequenceDiagram
participant UI as "AdminLogin.jsx"
participant API as "api/admin-auth.js"
UI->>API : POST {password}
API-->>UI : {authenticated : true/false}
alt Authenticated
UI-->>UI : Set authenticated=true
else Unauthorized
UI-->>UI : Show error message
end
```

**Diagram sources**
- [src/views/admin/AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [api/admin-auth.js:5-21](file://api/admin-auth.js#L5-L21)

**Section sources**
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### Data Persistence Strategy (GitHub Gist API)
Read path:
- get-gist.js proxies requests to CONTENT_API and returns the JSON payload.
- Errors include missing environment variables and network failures.

Write path:
- update-gist.js enforces method, validates password via admin-auth.js, checks required environment variables (GIST_ID, GITHUB_TOKEN), validates content shape, then PATCHes the GitHub Gist file tonicist-contents.json.
- Handles invalid JSON responses and non-ok HTTP statuses.

Validation rules:
- Method must be POST.
- Password must match ADMIN_PASSWORD.
- GIST_ID and GITHUB_TOKEN must be configured.
- content must be present and an object.

```mermaid
flowchart TD
Start(["POST /api/update-gist"]) --> CheckMethod{"Method is POST?"}
CheckMethod --> |No| Err405["Return 405 Method Not Allowed"]
CheckMethod --> |Yes| VerifyPwd["verifyAdminPassword(password)"]
VerifyPwd --> PwdOk{"Password valid?"}
PwdOk --> |No| Err401["Return 401 Unauthorized"]
PwdOk --> |Yes| CheckEnv["Check GIST_ID & GITHUB_TOKEN"]
CheckEnv --> EnvOk{"Env vars set?"}
EnvOk --> |No| Err500Misconfig["Return 500 Server Misconfiguration"]
EnvOk --> |Yes| ValidateContent["Validate content is object"]
ValidateContent --> CntOk{"Content valid?"}
CntOk --> |No| Err400["Return 400 Invalid Content"]
CntOk --> |Yes| PatchGist["PATCH GitHub Gist"]
PatchGist --> Ok{"response.ok?"}
Ok --> |No| ErrGist["Return 500 Failed to update gist"]
Ok --> |Yes| Return200["Return 200 {success:true}"]
```

**Diagram sources**
- [api/update-gist.js:4-64](file://api/update-gist.js#L4-L64)
- [api/admin-auth.js:5-21](file://api/admin-auth.js#L5-L21)

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

### Editor Framework and Available Editors
All editors follow a consistent pattern:
- Receive a section object and an onChange handler.
- Render form fields bound to the section’s properties.
- Propagate changes upward using onChange with a new object reflecting the updated field.

Available editors:
- HomeEditor: title, subtitle, backgroundImagePath.
- EventsEditor: title, googleCalendarUrl, timerText, timerGoal (GMT+8).
- PerformancesEditor: title, videos array (videoId, title, date, description, pdfPath).
- ResourcesEditor: title, items array (textHeader, textContent, pdfPath).
- FaqsEditor: title, items array (question, answer, pdfPath).
- AboutEditor: title, description, staff array (name, role, img).
- AnnouncerEditor: title, message, active boolean.
- GroupPhotosEditor: title, images array (img, title, description).
- FunnyMomentsEditor: title, images array (img, title, description).

Data binding pattern:
- Each editor uses controlled inputs and spreads the parent object to create a new section object on change.
- For arrays (videos, items, staff, images), editors provide add/remove/update helpers.

```mermaid
classDiagram
class AdminPanel {
+state data
+state activeSection
+save()
+sections map
}
class HomeEditor {
+props home
+onChange(home)
}
class EventsEditor {
+props events
+onChange(events)
}
class PerformancesEditor {
+props performances
+onChange(performances)
}
class ResourcesEditor {
+props resources
+onChange(resources)
}
class FaqsEditor {
+props faqs
+onChange(faqs)
}
class AboutEditor {
+props about
+onChange(about)
}
class AnnouncerEditor {
+props announcements
+onChange(announcements)
}
class GroupPhotosEditor {
+props groupPhotos
+onChange(groupPhotos)
}
class FunnyMomentsEditor {
+props funnyMoments
+onChange(funnyMoments)
}
AdminPanel --> HomeEditor : "renders"
AdminPanel --> EventsEditor : "renders"
AdminPanel --> PerformancesEditor : "renders"
AdminPanel --> ResourcesEditor : "renders"
AdminPanel --> FaqsEditor : "renders"
AdminPanel --> AboutEditor : "renders"
AdminPanel --> AnnouncerEditor : "renders"
AdminPanel --> GroupPhotosEditor : "renders"
AdminPanel --> FunnyMomentsEditor : "renders"
```

**Diagram sources**
- [src/views/Admin.jsx:60-119](file://src/views/Admin.jsx#L60-L119)
- [src/views/admin/components/HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [src/views/admin/components/EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [src/views/admin/components/PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [src/views/admin/components/ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [src/views/admin/components/FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [src/views/admin/components/AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)
- [src/views/admin/components/AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [src/views/admin/components/GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [src/views/admin/components/FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)

**Section sources**
- [src/views/admin/components/HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [src/views/admin/components/EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [src/views/admin/components/PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [src/views/admin/components/ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [src/views/admin/components/FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [src/views/admin/components/AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)
- [src/views/admin/components/AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [src/views/admin/components/GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [src/views/admin/components/FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)

### User Workflows

#### Updating Events
- Navigate to “Events” in the admin dropdown.
- Edit title, Google Calendar URL, timer text, and timer goal (GMT+8).
- Click “Save All” to persist changes.

```mermaid
flowchart TD
A["Open Admin Panel"] --> B["Select 'Events'"]
B --> C["Edit fields (title, calendar URL, timer text, timer goal)"]
C --> D["Click 'Save All'"]
D --> E["POST /api/update-gist"]
E --> F{"Success?"}
F --> |Yes| G["Show success alert"]
F --> |No| H["Show error alert"]
```

**Diagram sources**
- [src/views/Admin.jsx:73-78](file://src/views/Admin.jsx#L73-L78)
- [src/views/admin/components/EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

**Section sources**
- [src/views/admin/components/EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [src/views/Admin.jsx:73-78](file://src/views/Admin.jsx#L73-L78)

#### Managing Performances
- Navigate to “Performances”.
- Add, edit, or remove video entries (YouTube ID, title, date, description, PDF path).
- Save changes.

```mermaid
flowchart TD
A["Open Admin Panel"] --> B["Select 'Performances'"]
B --> C["Add/Edit/Remove videos"]
C --> D["Click 'Save All'"]
D --> E["POST /api/update-gist"]
E --> F{"Success?"}
F --> |Yes| G["Show success alert"]
F --> |No| H["Show error alert"]
```

**Diagram sources**
- [src/views/Admin.jsx:79-84](file://src/views/Admin.jsx#L79-L84)
- [src/views/admin/components/PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

**Section sources**
- [src/views/admin/components/PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [src/views/Admin.jsx:79-84](file://src/views/Admin.jsx#L79-L84)

#### Editing Gallery Content
- Navigate to “Gallery - Group Photos” or “Gallery - Funny Moments”.
- Add, edit, or remove image entries (image URL, title, description).
- Save changes.

```mermaid
flowchart TD
A["Open Admin Panel"] --> B["Select gallery section"]
B --> C["Add/Edit/Remove images"]
C --> D["Click 'Save All'"]
D --> E["POST /api/update-gist"]
E --> F{"Success?"}
F --> |Yes| G["Show success alert"]
F --> |No| H["Show error alert"]
```

**Diagram sources**
- [src/views/Admin.jsx:91-105](file://src/views/Admin.jsx#L91-L105)
- [src/views/admin/components/GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [src/views/admin/components/FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

**Section sources**
- [src/views/admin/components/GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [src/views/admin/components/FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [src/views/Admin.jsx:91-105](file://src/views/Admin.jsx#L91-L105)

#### Publishing Announcements
- Navigate to “Announcements”.
- Edit title, message, and toggle active status.
- Save changes.

```mermaid
flowchart TD
A["Open Admin Panel"] --> B["Select 'Announcements'"]
B --> C["Edit title/message and active flag"]
C --> D["Click 'Save All'"]
D --> E["POST /api/update-gist"]
E --> F{"Success?"}
F --> |Yes| G["Show success alert"]
F --> |No| H["Show error alert"]
```

**Diagram sources**
- [src/views/Admin.jsx:61-66](file://src/views/Admin.jsx#L61-L66)
- [src/views/admin/components/AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

**Section sources**
- [src/views/admin/components/AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [src/views/Admin.jsx:61-66](file://src/views/Admin.jsx#L61-L66)

### Security Model and Access Control
- Password protection:
  - AdminLogin.jsx sends the password to /api/admin-auth.
  - admin-auth.js compares against ADMIN_PASSWORD environment variable.
  - Successful authentication allows the admin UI to proceed; unsuccessful shows an error.
- Write authorization:
  - update-gist.js requires the same password on every save request.
  - If verification fails, returns 401 Unauthorized.
- Environment isolation:
  - Sensitive values (ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, CONTENT_API) are read from environment variables and never exposed to the client.

Access control summary:
- Read-only public pages can fetch content via get-gist.js.
- Admin panel requires successful authentication to proceed.
- All mutations require password verification and correct environment configuration.

**Section sources**
- [src/views/admin/AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [api/admin-auth.js:5-21](file://api/admin-auth.js#L5-L21)
- [api/update-gist.js:9-26](file://api/update-gist.js#L9-L26)

### Error Handling Patterns
- Client-side:
  - Admin.jsx wraps save in try/catch, parses JSON safely, and sets alert severity based on response.ok.
  - AdminLogin.jsx catches network errors and displays a descriptive message.
- Server-side:
  - get-gist.js returns 500 when CONTENT_API is undefined or fetch fails.
  - update-gist.js returns appropriate status codes for method not allowed, unauthorized, misconfiguration, invalid content, and failed gist updates.
  - Non-JSON responses from GitHub are handled gracefully.

Common error scenarios:
- Incorrect password: 401 Unauthorized.
- Missing environment variables: 500 Server Misconfiguration.
- Invalid content payload: 400 Invalid Content.
- Network or GitHub API failure: 500 with details.

**Section sources**
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [src/views/admin/AdminLogin.jsx:27-31](file://src/views/admin/AdminLogin.jsx#L27-L31)
- [api/get-gist.js:3-20](file://api/get-gist.js#L3-L20)
- [api/update-gist.js:4-64](file://api/update-gist.js#L4-L64)

## Dependency Analysis
The CMS has clear separation between frontend editors and backend handlers.

```mermaid
graph LR
AdminJS["Admin.jsx"] --> HomeEditor["HomeEditor.jsx"]
AdminJS --> EventsEditor["EventsEditor.jsx"]
AdminJS --> PerformancesEditor["PerformancesEditor.jsx"]
AdminJS --> ResourcesEditor["ResourcesEditor.jsx"]
AdminJS --> FaqsEditor["FaqsEditor.jsx"]
AdminJS --> AboutEditor["AboutEditor.jsx"]
AdminJS --> AnnouncerEditor["AnnouncerEditor.jsx"]
AdminJS --> GroupPhotosEditor["GroupPhotosEditor.jsx"]
AdminJS --> FunnyMomentsEditor["FunnyMomentsEditor.jsx"]
AdminJS --> UpdateGist["api/update-gist.js"]
AdminJS --> GetGist["api/get-gist.js"]
UpdateGist --> AdminAuth["api/admin-auth.js"]
```

**Diagram sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

Coupling and cohesion:
- High cohesion within each editor component (single responsibility per section).
- Low coupling between editors and the rest of the app via standardized props (section object and onChange).
- Backend handlers encapsulate external service interactions and security checks.

Potential circular dependencies:
- None observed; frontend imports only UI components and API routes, backend imports only utility functions and environment variables.

External dependencies:
- GitHub Gist API for persistence.
- Node environment variables for secrets and service URLs.

**Section sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

## Performance Considerations
- Local state edits avoid unnecessary network calls until save.
- Batched save reduces API calls by sending the entire content object once.
- Development mode may run effects multiple times due to React StrictMode; tests and local adapter do not write to production services.
- Avoid large payloads by keeping content concise and using external hosting for heavy assets (images, PDFs).

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Symptoms and resolutions:
- Cannot authenticate:
  - Ensure ADMIN_PASSWORD is set and matches the entered value.
  - Check /api/admin-auth response for { authenticated: false }.
- Save fails with “Server misconfiguration”:
  - Ensure GIST_ID and GITHUB_TOKEN are configured.
- Save fails with “Invalid content”:
  - Ensure content is a valid object and includes expected sections.
- GitHub update fails:
  - Inspect response details from /api/update-gist for GitHub API errors.
- Reading content fails:
  - Ensure CONTENT_API is defined and reachable.

Operational tips:
- Use the local test suite to validate adapters without modifying production data.
- Monitor alerts in the admin panel for detailed error messages.

**Section sources**
- [api/admin-auth.js:5-21](file://api/admin-auth.js#L5-L21)
- [api/update-gist.js:9-64](file://api/update-gist.js#L9-L64)
- [api/get-gist.js:3-20](file://api/get-gist.js#L3-L20)
- [README.md:19-21](file://README.md#L19-L21)

## Conclusion
The CMS provides a secure, extensible admin interface for managing website content. Its architecture separates concerns clearly: React editors handle user interaction, while serverless handlers enforce security and persistence. The system supports common editorial tasks such as updating events, managing performances, editing galleries, and publishing announcements. Extending the CMS involves adding new editor components following the established patterns and ensuring proper validation and save integration.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Extending the CMS with New Content Types and Custom Editors
Steps to add a new content type:
- Define a new editor component under src/views/admin/components with props for the section object and onChange.
- Implement controlled inputs for each field and helper functions for add/remove/update if the section contains arrays.
- Register the editor in Admin.jsx by adding a new section mapping and option in the dropdown.
- Ensure the content schema includes the new section and that save operations transmit the updated object.
- Optionally add validation in update-gist.js if the new section requires stricter rules.

Example extension outline:
- Create BlogPostsEditor.jsx with fields like title, slug, body, publishedAt.
- Add blogPosts to the content object in Admin.jsx and expose it in the dropdown.
- Persist changes via existing save flow; no additional backend changes unless you introduce new validation or storage logic.

Best practices:
- Keep editors focused and reusable.
- Use consistent prop interfaces (section object and onChange).
- Validate user inputs at the UI level and enforce strict rules on the server side.
- Handle errors gracefully and provide actionable feedback.

[No sources needed since this section provides general guidance]