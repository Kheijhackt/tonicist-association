# Resources Library

<cite>
**Referenced Files in This Document**
- [App.jsx](file://src/App.jsx)
- [Resources.jsx](file://src/views/Resources.jsx)
- [CollapsibleList.jsx](file://src/components/CollapsibleList.jsx)
- [linksCleaner.js](file://src/utils/linksCleaner.js)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [ResourcesEditor.jsx](file://src/views/admin/components/ResourcesEditor.jsx)
- [get-gist.js](file://api/get-gist.js)
- [update-gist.js](file://api/update-gist.js)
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
8. [Security Considerations](#security-considerations)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
The Resources Library feature provides a simple, content-driven way to publish educational materials, documents, and downloadable files. It displays a list of resources with headings, descriptive text, and optional PDF previews. The content is managed through an admin editor and persisted via a GitHub Gist through serverless API endpoints.

Key characteristics:
- Content-driven: the page renders from a JSON structure provided by the application’s content source.
- Lightweight display: uses a collapsible list to show resource details and embedded PDFs.
- Admin editing: administrators can add, edit, and remove resources through a dedicated editor.
- Optional PDF preview: supports Google Drive links that are converted to embeddable preview URLs.

This documentation explains how resources are organized, displayed, edited, and served, including data structures, user flows, security considerations, and performance guidance.

## Project Structure
The Resources Library spans several layers:
- Routing and context provider: App.jsx loads content and exposes it via React Context.
- Public view: Resources.jsx reads the resources section and renders them using CollapsibleList.
- Display component: CollapsibleList handles expand/collapse behavior and PDF embedding.
- Utilities: linksCleaner.js converts Google Drive links into embed-friendly URLs.
- Admin editor: ResourcesEditor.jsx allows adding, editing, and removing resources.
- Serverless APIs: get-gist.js and update-gist.js proxy content retrieval and updates to a GitHub Gist.

```mermaid
graph TB
Client["Browser"] --> App["App.jsx<br/>Loads content via /api/get-gist"]
App --> Context["ContentContext.js<br/>Provides content tree"]
App --> Router["React Router"]
Router --> ResourcesView["Resources.jsx<br/>Reads resources section"]
ResourcesView --> CollapsibleList["CollapsibleList.jsx<br/>Renders items + PDF iframe"]
CollapsibleList --> LinksCleaner["linksCleaner.js<br/>Drive link conversion"]
Admin["Admin UI"] --> ResourcesEditor["ResourcesEditor.jsx<br/>Edit resources.items[]"]
ResourcesEditor --> UpdateAPI["update-gist.js<br/>POST /api/update-gist"]
App --> GetAPI["get-gist.js<br/>GET /api/get-gist"]
```

**Diagram sources**
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [Resources.jsx:5-23](file://src/views/Resources.jsx#L5-L23)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)
- [ResourcesEditor.jsx:1-64](file://src/views/admin/components/ResourcesEditor.jsx#L1-L64)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:42-65](file://api/update-gist.js#L42-L65)

**Section sources**
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [Resources.jsx:5-23](file://src/views/Resources.jsx#L5-L23)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)
- [ResourcesEditor.jsx:1-64](file://src/views/admin/components/ResourcesEditor.jsx#L1-L64)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:42-65](file://api/update-gist.js#L42-L65)

## Core Components
- Resources view: Reads the resources section from the global content context and passes its items to CollapsibleList with a field mapping for heading, content, and pdfPath.
- CollapsibleList: Renders each item as a collapsible row. When expanded, it shows the content text and, if present, an embedded PDF via an iframe.
- linksCleaner utility: Converts Google Drive share links to embed-friendly preview URLs used by the iframe.
- ResourcesEditor: Provides an admin interface to manage the resources section, including title and an array of items with header, content, and optional PDF path.

Data model (from repository schema):
- resources.title: string
- resources.items: array of { textHeader, textContent, pdfPath }

Display mapping:
- heading -> textHeader
- content -> textContent
- pdf -> pdfPath

**Section sources**
- [Resources.jsx:5-23](file://src/views/Resources.jsx#L5-L23)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)
- [ResourcesEditor.jsx:1-64](file://src/views/admin/components/ResourcesEditor.jsx#L1-L64)
- [copilot-instructions.md:82-93](file://.github/copilot-instructions.md#L82-L93)

## Architecture Overview
The end-to-end flow for displaying resources:

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant App as "App.jsx"
participant API as "/api/get-gist"
participant Gist as "GitHub Gist"
participant View as "Resources.jsx"
participant List as "CollapsibleList.jsx"
participant Utils as "linksCleaner.js"
Browser->>App : Load app
App->>API : GET /api/get-gist
API->>Gist : Fetch CONTENT_API
Gist-->>API : JSON content
API-->>App : JSON content
App->>View : Provide content via ContentContext
View->>List : Render resources.items with fieldMap
List->>Utils : Convert pdfPath to embed URL
Utils-->>List : Embed URL
List-->>Browser : Collapsible rows + PDF iframe
```

**Diagram sources**
- [App.jsx:24-35](file://src/App.jsx#L24-L35)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [Resources.jsx:5-23](file://src/views/Resources.jsx#L5-L23)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)

## Detailed Component Analysis

### Resources View (Resources.jsx)
Responsibilities:
- Accesses the global content via ContentContext.
- Extracts the resources section and its items.
- Renders the section title and delegates rendering of items to CollapsibleList with a field map.

Behavioral notes:
- No client-side filtering or search is implemented here; all items are rendered.
- The component assumes the presence of resources.title and resources.items per the documented schema.

**Section sources**
- [Resources.jsx:5-23](file://src/views/Resources.jsx#L5-L23)

### CollapsibleList Component (CollapsibleList.jsx)
Responsibilities:
- Manages open/closed state for each item.
- Maps generic props to specific fields using fieldMap.
- Displays content text and conditionally embeds a PDF when pdfPath is present and non-empty.
- Uses linksCleaner to transform Google Drive links into embed URLs.

Rendering logic highlights:
- Each item is rendered as a clickable heading that toggles visibility of its content.
- If pdfPath exists and is not empty, an iframe is created with src set to the converted embed URL.

Complexity:
- Rendering is O(n) over the number of items.
- State is minimal (single open index), keeping memory overhead low.

**Section sources**
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [CollapsibleList.jsx:66-95](file://src/components/CollapsibleList.jsx#L66-L95)

### PDF Link Conversion (linksCleaner.js)
Responsibilities:
- Converts Google Drive links to embed-friendly preview URLs suitable for iframe embedding.
- Returns original input if it is not a Google Drive link or cannot be parsed.

Algorithm overview:
- Validates input.
- Checks for drive.google.com domain.
- Extracts file ID using regex.
- Constructs a preview URL.

Edge cases:
- Missing or invalid links return the original value or empty string where appropriate.

**Section sources**
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)

### Admin Editor (ResourcesEditor.jsx)
Responsibilities:
- Presents a form to edit the resources section title.
- Allows adding new resource items at the top of the list.
- Supports editing individual item fields: textHeader, textContent, pdfPath.
- Supports deleting items.

State management:
- Uses immutable updates to maintain arrays and objects.
- Delegates changes to parent via onChange callback.

User interaction flow:
- Add Resource button creates a new item with default empty fields.
- Each item card includes Header, Content, and PDF Path inputs.
- Remove button deletes the corresponding item.

**Section sources**
- [ResourcesEditor.jsx:1-64](file://src/views/admin/components/ResourcesEditor.jsx#L1-L64)
- [ResourcesEditor.jsx:69-116](file://src/views/admin/components/ResourcesEditor.jsx#L69-L116)

### Data Flow and Persistence
- Content loading: App.jsx fetches content from /api/get-gist and provides it via ContentContext.
- Admin saving: Changes made in the admin panel are saved via POST /api/update-gist.

API contracts:
- GET /api/get-gist: returns the complete content JSON.
- POST /api/update-gist: accepts { content, password }, verifies credentials, and writes to the Gist.

Environment variables:
- CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN are required on the server side.

**Section sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:42-65](file://api/update-gist.js#L42-L65)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

## Dependency Analysis
High-level dependencies:
- Resources.jsx depends on ContentContext and CollapsibleList.
- CollapsibleList depends on linksCleaner for PDF URL transformation.
- App.jsx depends on serverless API /api/get-gist to load content.
- Admin editor integrates with /api/update-gist for persistence.

```mermaid
graph LR
ResourcesJSX["Resources.jsx"] --> ContentContextJS["ContentContext.js"]
ResourcesJSX --> CollapsibleListJSX["CollapsibleList.jsx"]
CollapsibleListJSX --> LinksCleanerJS["linksCleaner.js"]
AppJSX["App.jsx"] --> GetGistAPI["get-gist.js"]
ResourcesEditorJSX["ResourcesEditor.jsx"] --> UpdateGistAPI["update-gist.js"]
```

**Diagram sources**
- [Resources.jsx:1-23](file://src/views/Resources.jsx#L1-L23)
- [CollapsibleList.jsx:1-63](file://src/components/CollapsibleList.jsx#L1-L63)
- [linksCleaner.js:1-22](file://src/utils/linksCleaner.js#L1-L22)
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [ResourcesEditor.jsx:1-64](file://src/views/admin/components/ResourcesEditor.jsx#L1-L64)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:42-65](file://api/update-gist.js#L42-L65)

**Section sources**
- [Resources.jsx:1-23](file://src/views/Resources.jsx#L1-L23)
- [CollapsibleList.jsx:1-63](file://src/components/CollapsibleList.jsx#L1-L63)
- [linksCleaner.js:1-22](file://src/utils/linksCleaner.js#L1-L22)
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [ResourcesEditor.jsx:1-64](file://src/views/admin/components/ResourcesEditor.jsx#L1-L64)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:42-65](file://api/update-gist.js#L42-L65)

## Performance Considerations
- Rendering cost: CollapsibleList renders all items; consider virtualization or pagination if the resources list grows significantly.
- PDF embedding: Each expanded item may load an iframe with a PDF preview. Limit simultaneous expansions to reduce network and memory pressure.
- Network requests: Content is fetched once at app startup; avoid repeated calls to /api/get-gist.
- Image/PDF optimization: Prefer appropriately sized PDFs and ensure CDN caching for external providers (e.g., Google Drive).
- Avoid unnecessary re-renders: Keep fieldMap stable and avoid recreating objects inside render loops.

[No sources needed since this section provides general guidance]

## Security Considerations
- External links: PDF paths are embedded directly in iframes. Validate and sanitize inputs to prevent injection risks. Prefer whitelisting allowed domains (e.g., drive.google.com).
- Admin authentication: Password verification occurs server-side via /api/admin-auth and /api/update-gist. Never expose secrets to the client.
- Environment variables: CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN must be kept secret and never committed.
- Error handling: API responses should be validated; do not trust client-side validation alone.

**Section sources**
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:42-65](file://api/update-gist.js#L42-L65)

## Troubleshooting Guide
Common issues and resolutions:
- Resources page blank or missing:
  - Verify that the content JSON contains resources.title and resources.items.
  - Check that App.jsx successfully fetches content from /api/get-gist and sets state.
- PDF not showing:
  - Ensure pdfPath is present and non-empty.
  - Confirm that the link is a valid Google Drive link; linksCleaner will convert only recognized formats.
  - Inspect browser console for iframe loading errors.
- Admin edits not persisting:
  - Verify /api/update-gist endpoint responds successfully and environment variables are configured.
  - Confirm admin password is correct and server-side validation passes.

Operational checks:
- Inspect network tab for GET /api/get-gist and POST /api/update-gist responses.
- Validate JSON schema matches documented shapes for resources.items[].

**Section sources**
- [Resources.jsx:5-23](file://src/views/Resources.jsx#L5-L23)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [update-gist.js:42-65](file://api/update-gist.js#L42-L65)

## Conclusion
The Resources Library offers a straightforward, content-driven approach to publishing educational materials and documents. It leverages a simple data model, a reusable collapsible list component, and a lightweight admin editor. PDF previews are supported via Google Drive link conversion. For scalability, consider implementing client-side filtering/search, pagination, and stricter input validation. Security best practices around external links and admin authentication should be enforced server-side.

[No sources needed since this section summarizes without analyzing specific files]