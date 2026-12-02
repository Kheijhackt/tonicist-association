# User Workflows

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [Admin.jsx](file://src/views/Admin.jsx)
- [AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [HomeEditor.jsx](file://src/views/admin/components/HomeEditor.jsx)
- [EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
- [PerformancesEditor.jsx](file://src/views/admin/components/PerformancesEditor.jsx)
- [GroupPhotosEditor.jsx](file://src/views/admin/components/GroupPhotosEditor.jsx)
- [ResourcesEditor.jsx](file://src/views/admin/components/ResourcesEditor.jsx)
- [FaqsEditor.jsx](file://src/views/admin/components/FaqsEditor.jsx)
- [AnnouncerEditor.jsx](file://src/views/admin/components/AnnouncerEditor.jsx)
- [PopupAnnouncer.jsx](file://src/views/admin/components/PopupAnnouncer.jsx)
- [admin-auth.js](file://api/admin-auth.js)
- [ContentContext.js](file://src/utils/ContentContext.js)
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
This document explains common user workflows for the CMS admin panel. It covers logging into the admin panel, updating home page content, managing events and performances, editing gallery photos, updating resources, modifying FAQs, creating announcements, and understanding the save and publish process. It also documents the popup announcer functionality and how it integrates with the overall content management experience.

The CMS stores site content in a remote Gist and uses environment variables for authentication and API endpoints. Local development mirrors production behavior by proxying API calls through Vite.

**Section sources**
- [README.md:5-17](file://README.md#L5-L17)

## Project Structure
The admin UI is centered around a single Admin view that renders section-specific editors. Each editor updates a local state tree that represents the entire site content. When you click Save All, the Admin view posts the full content to an update endpoint. Authentication is enforced via a password check against a backend handler.

```mermaid
graph TB
Admin["Admin.jsx<br/>Main admin shell"] --> HomeEditor["HomeEditor.jsx"]
Admin --> EventsEditor["EventsEditor.jsx"]
Admin --> PerformancesEditor["PerformancesEditor.jsx"]
Admin --> GroupPhotosEditor["GroupPhotosEditor.jsx"]
Admin --> ResourcesEditor["ResourcesEditor.jsx"]
Admin --> FaqsEditor["FaqsEditor.jsx"]
Admin --> AnnouncerEditor["AnnouncerEditor.jsx"]
Admin --> AdminLogin["AdminLogin.jsx"]
AdminLogin --> AuthAPI["admin-auth.js"]
Admin --> UpdateAPI["/api/update-gist"]
```

**Diagram sources**
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

## Core Components
- Admin shell: Orchestrates sections, manages local content state, handles saving, and shows alerts.
- Section editors: Lightweight forms for each content area (home, events, performances, gallery, resources, FAQs, announcements).
- Authentication: Password-based login modal that validates against the backend.
- Popup announcer: Modal overlay that displays active announcements with fade-in/out transitions.

Key responsibilities:
- Editors mutate only their own slice of the content tree via onChange callbacks.
- Admin aggregates changes and posts the complete content object on Save.
- AdminLogin verifies credentials before allowing saves.

**Section sources**
- [Admin.jsx:16-58](file://src/views/Admin.jsx#L16-L58)
- [Admin.jsx:60-119](file://src/views/Admin.jsx#L60-L119)
- [Admin.jsx:121-201](file://src/views/Admin.jsx#L121-L201)
- [AdminLogin.jsx:4-32](file://src/views/admin/AdminLogin.jsx#L4-L32)
- [admin-auth.js:5-21](file://api/admin-auth.js#L5-L21)

## Architecture Overview
The CMS follows a simple client-side editing model backed by serverless handlers. The Admin view holds the canonical content state and persists it to a remote service when saved.

```mermaid
sequenceDiagram
participant User as "User"
participant Admin as "Admin.jsx"
participant Login as "AdminLogin.jsx"
participant AuthAPI as "admin-auth.js"
participant UpdateAPI as "/api/update-gist"
User->>Admin : Open Admin Panel
Admin->>Login : Show login modal if not authenticated
Login->>AuthAPI : POST {password}
AuthAPI-->>Login : {authenticated : true/false}
Login-->>Admin : Set enteredPassword and authenticated
User->>Admin : Edit content in section editors
User->>Admin : Click "Save All"
Admin->>UpdateAPI : POST {content, password}
UpdateAPI-->>Admin : Success or error response
Admin-->>User : Show success/error alert
```

**Diagram sources**
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [Admin.jsx:178-187](file://src/views/Admin.jsx#L178-L187)
- [AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [admin-auth.js:15-21](file://api/admin-auth.js#L15-L21)

## Detailed Component Analysis

### Logging into the Admin Panel
Step-by-step workflow:
1. Navigate to the Admin Panel.
2. If not authenticated, the Admin view shows the AdminLogin modal.
3. Enter the admin password and submit.
4. AdminLogin sends a POST request to /api/admin-auth with the password.
5. The backend compares the provided password with the configured environment variable.
6. On success, the Admin view stores the password and marks the session authenticated.
7. You can now edit and save content.

```mermaid
flowchart TD
Start(["Open Admin Panel"]) --> CheckAuth{"Authenticated?"}
CheckAuth --> |No| ShowLogin["Show AdminLogin modal"]
ShowLogin --> EnterPwd["Enter password"]
EnterPwd --> Submit["POST /api/admin-auth"]
Submit --> Verify{"Backend verifies password"}
Verify --> |Success| AuthOK["Set enteredPassword and authenticated"]
Verify --> |Failure| ErrorMsg["Show 'Incorrect password'"]
CheckAuth --> |Yes| Ready["Ready to edit and save"]
AuthOK --> Ready
ErrorMsg --> ShowLogin
```

**Diagram sources**
- [Admin.jsx:178-187](file://src/views/Admin.jsx#L178-L187)
- [AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [admin-auth.js:5-21](file://api/admin-auth.js#L5-L21)

**Section sources**
- [Admin.jsx:178-187](file://src/views/Admin.jsx#L178-L187)
- [AdminLogin.jsx:4-32](file://src/views/admin/AdminLogin.jsx#L4-L32)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### Updating Home Page Content
Steps:
1. Select “Home” from the Admin dropdown.
2. Edit Title, Subtitle, and Background Image fields.
3. Changes are reflected in the local content tree immediately.
4. Click “Save All” to persist changes.

Notes:
- The Home editor binds directly to the home section of the content tree.
- Ensure the background image path is valid and accessible at runtime.

**Section sources**
- [Admin.jsx:67-72](file://src/views/Admin.jsx#L67-L72)
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)

### Managing Events
Steps:
1. Select “Events”.
2. Update Title, Google Calendar URL, Timer Text, and Timer Goal.
3. For Timer Goal, use the datetime-local input; values are converted to the required timezone format automatically.
4. Click “Save All”.

Validation tips:
- Use the correct date-time format expected by the timer component.
- Keep the Google Calendar URL valid to ensure proper embedding.

**Section sources**
- [Admin.jsx:73-78](file://src/views/Admin.jsx#L73-L78)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)

### Managing Performances
Steps:
1. Select “Performances”.
2. Update the section title.
3. Add new performance entries using “+ Add Video”.
4. For each video, set Video ID (YouTube), Title, Date, Description, and PDF Path.
5. Remove videos using the “- Remove” button per entry.
6. Click “Save All”.

Data structure highlights:
- Performances contain an array of video items.
- Each item includes metadata and optional PDF attachment path.

**Section sources**
- [Admin.jsx:79-84](file://src/views/Admin.jsx#L79-L84)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)

### Editing Gallery Photos
There are two gallery sections:
- Group Photos
- Funny Moments

For both sections:
1. Select the desired gallery section from the dropdown.
2. Update the section title.
3. Add images using “+ Add Image”.
4. For each image, set Image URL, Title, and Description.
5. Remove images using “- Remove”.
6. Click “Save All”.

Notes:
- Both editors follow the same pattern: add/update/remove list items.
- Ensure image URLs are publicly accessible.

**Section sources**
- [Admin.jsx:91-105](file://src/views/Admin.jsx#L91-L105)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)

### Updating Resources
Steps:
1. Select “Resources”.
2. Update the section title.
3. Add new resource entries using “+ Add Resource”.
4. For each resource, set Header, Content, and PDF Path.
5. Remove resources using “- Remove”.
6. Click “Save All”.

Tips:
- PDF paths should be valid and reachable by end users.
- Long descriptions benefit from concise formatting.

**Section sources**
- [Admin.jsx:85-90](file://src/views/Admin.jsx#L85-L90)
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)

### Modifying FAQs
Steps:
1. Select “FAQs”.
2. Update the section title.
3. Add new FAQ entries using “+ Add FAQ”.
4. For each FAQ, set Question, Answer, and optional PDF Path.
5. Remove FAQs using “- Remove”.
6. Click “Save All”.

Best practices:
- Keep questions clear and answers concise.
- Attach supporting PDFs where helpful.

**Section sources**
- [Admin.jsx:107-112](file://src/views/Admin.jsx#L107-L112)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)

### Creating Announcements
Steps:
1. Select “Announcements”.
2. Update Title and Message.
3. Toggle “Is this active?” to Yes to enable the announcement.
4. Click “Save All”.

Behavior:
- Active announcements are displayed via the PopupAnnouncer component.
- Inactive announcements remain stored but do not display.

**Section sources**
- [Admin.jsx:60-66](file://src/views/Admin.jsx#L60-L66)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)

### Save and Publish Process
How saving works:
- All edits are held in local state until you click “Save All”.
- The Admin view posts the entire content tree along with the stored password to the update endpoint.
- A loading indicator appears during the request.
- On success, a success alert is shown; on failure, an error alert is displayed.

Important notes:
- The password used for saving is the one entered during login.
- Environment variables control access to the update service and Gist.

```mermaid
flowchart TD
Edit["Edit content in any section"] --> SaveClick["Click 'Save All'"]
SaveClick --> Post["POST /api/update-gist with {content, password}"]
Post --> Response{"Response OK?"}
Response --> |Yes| Success["Show success alert"]
Response --> |No| Failure["Show error alert"]
```

**Diagram sources**
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [Admin.jsx:164-176](file://src/views/Admin.jsx#L164-L176)

**Section sources**
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [Admin.jsx:164-176](file://src/views/Admin.jsx#L164-L176)

### Popup Announcer Functionality
Purpose:
- Displays active announcements as a modal overlay with fade-in/out animations.

Behavior:
- When an announcement is marked active, the PopupAnnouncer waits briefly, then fades in.
- Users can close the modal by clicking the overlay or the close button.
- Closing triggers a fade-out transition before hiding the modal.

Integration:
- The announcer reads title, message, and active flag from the announcements section.
- It is part of the admin editing flow and helps preview or manage what visitors will see.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Visible : "active = true"
Visible --> FadingOut : "user closes"
FadingOut --> Hidden : "transition complete"
```

**Diagram sources**
- [PopupAnnouncer.jsx:3-23](file://src/views/admin/components/PopupAnnouncer.jsx#L3-L23)
- [PopupAnnouncer.jsx:27-105](file://src/views/admin/components/PopupAnnouncer.jsx#L27-L105)

**Section sources**
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)

## Dependency Analysis
The Admin view composes multiple editors and depends on:
- ContentContext for initial data injection.
- AdminLogin for authentication.
- Section editors for content mutation.
- Backend handlers for authentication and persistence.

```mermaid
graph LR
ContentContext["ContentContext.js"] --> Admin["Admin.jsx"]
Admin --> HomeEditor["HomeEditor.jsx"]
Admin --> EventsEditor["EventsEditor.jsx"]
Admin --> PerformancesEditor["PerformancesEditor.jsx"]
Admin --> GroupPhotosEditor["GroupPhotosEditor.jsx"]
Admin --> ResourcesEditor["ResourcesEditor.jsx"]
Admin --> FaqsEditor["FaqsEditor.jsx"]
Admin --> AnnouncerEditor["AnnouncerEditor.jsx"]
Admin --> AdminLogin["AdminLogin.jsx"]
AdminLogin --> AuthAPI["admin-auth.js"]
```

**Diagram sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

## Performance Considerations
- Batched saves: All edits are persisted in a single request, reducing network overhead.
- Local state mutations: Editors update only their slice of the state tree, minimizing re-renders.
- Development mode: React StrictMode may run effects more than once locally; this does not affect production behavior.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Incorrect password:
  - Symptom: Login fails with “Incorrect password”.
  - Resolution: Verify ADMIN_PASSWORD environment variable matches the intended secret.
- Server errors during save:
  - Symptom: Error alert after clicking “Save All”.
  - Resolution: Check network connectivity, environment variables (GIST_ID, GITHUB_TOKEN), and backend availability.
- Local development differences:
  - Symptom: Behavior differs between local and production.
  - Resolution: Ensure .env is configured and restart Vite after changes. Local dev proxies API calls to real services.

Operational checks:
- Confirm environment variables are set correctly for authentication and API endpoints.
- Validate that external resources (images, PDFs) are accessible.

**Section sources**
- [README.md:5-17](file://README.md#L5-L17)
- [AdminLogin.jsx:20-31](file://src/views/admin/AdminLogin.jsx#L20-L31)
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

## Conclusion
The CMS provides a straightforward admin interface for managing site content across multiple sections. Editors update local state, and a single save operation persists all changes. Authentication protects sensitive operations, and the popup announcer offers a user-friendly way to present active announcements. Following the step-by-step workflows and troubleshooting tips above will help maintain the site efficiently and reliably.

[No sources needed since this section summarizes without analyzing specific files]