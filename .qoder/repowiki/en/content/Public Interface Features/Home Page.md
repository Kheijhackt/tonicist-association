# Home Page

<cite>
**Referenced Files in This Document**
- [Home.jsx](file://src/views/Home.jsx)
- [BackgroundImage.jsx](file://src/components/BackgroundImage.jsx)
- [SocMedIcons.jsx](file://src/components/SocMedIcons.jsx)
- [linksCleaner.js](file://src/utils/linksCleaner.js)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [get-visitCount.js](file://api/get-visitCount.js)
- [update-visitCount.js](file://api/update-visitCount.js)
- [vercel.json](file://vercel.json)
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
This document explains the home page implementation, focusing on:
- Dynamic background image system sourced from CMS data and Google Drive links
- Visitor count tracking via a serverless API with loading and error states
- Social media icon integration for quick access to profiles
- How content such as title, subtitle, and background image path is displayed
- Responsive design patterns, accessibility considerations, and component composition
- Styling approach using inline styles and CSS custom properties where applicable

## Project Structure
The home page is implemented as a React view that composes smaller components and consumes shared context for content. The relevant files are:
- View: src/views/Home.jsx
- Background rendering: src/components/BackgroundImage.jsx
- Social icons: src/components/SocMedIcons.jsx
- Link utilities: src/utils/linksCleaner.js
- Content provider: src/utils/ContentContext.js
- Serverless APIs: api/get-visitCount.js, api/update-visitCount.js
- Routing configuration: vercel.json

```mermaid
graph TB
Client["Browser"] --> Vercel["Vercel Runtime<br/>rewrites /api/*"]
Vercel --> HomeView["Home.jsx"]
HomeView --> BGComp["BackgroundImage.jsx"]
HomeView --> SocComp["SocMedIcons.jsx"]
HomeView --> API["/api/get-visitCount.js"]
API --> External["External Visit Count Service"]
BGComp --> Cleaner["linksCleaner.js"]
```

**Diagram sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
- Home view: Consumes CMS content via Context, renders title, subtitle, optional background image, visit counter, and social icons. It also fetches the current visit count from the serverless API and manages loading and error states.
- BackgroundImage: Renders a full-screen background image from a Google Drive link, applying an overlay for readability. It converts Drive links to embed-friendly URLs.
- SocMedIcons: Displays social media icons with responsive sizing and accessible target attributes.
- linksCleaner: Utility functions to convert Google Drive links into embed or image preview links.
- ContentContext: A React context used to provide site-wide content (including home section fields).
- Serverless APIs: Proxy endpoints to read (and optionally update) the visit count from an external service.

Key responsibilities:
- Data flow: CMS content flows through Context into Home; Home renders child components.
- API integration: Home calls /api/get-visitCount.js; the API proxies to an external service configured via environment variables.
- Styling: Inline styles are used for layout and responsiveness; CSS custom properties can be extended in global stylesheets if needed.

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Architecture Overview
The home page uses a simple client-side architecture with serverless API proxying:
- The browser loads the React app and renders Home.jsx.
- Home.jsx reads CMS content from ContentContext and conditionally renders BackgroundImage.
- On mount, Home.jsx fetches the visit count from /api/get-visitCount.js.
- The serverless API forwards the request to an external service defined by environment variables and returns the JSON payload.
- Social icons are rendered at the bottom center of the page.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Home as "Home.jsx"
participant API as "/api/get-visitCount.js"
participant External as "External Visit Count Service"
Browser->>Home : Render Home
Home->>Home : Read CMS content from Context
Home->>API : GET /api/get-visitCount
API->>External : Forward request
External-->>API : JSON { value }
API-->>Home : JSON { value }
Home->>Home : Update state (loading -> value or error)
Home-->>Browser : Render title, subtitle, visits, icons
```

**Diagram sources**
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)

## Detailed Component Analysis

### Home View
Responsibilities:
- Reads CMS content from ContentContext and extracts the home section fields: title, subtitle, and backgroundImagePath.
- Conditionally renders BackgroundImage when backgroundImagePath is present.
- Fetches visit count from the serverless API on mount and manages three UI states:
  - Loading: shows a placeholder message while waiting for the response.
  - Success: displays the numeric or string visit count.
  - Error: shows a user-friendly message when the API fails or returns invalid data.
- Renders social media icons anchored at the bottom center.

Styling:
- Uses inline styles for layout (flexbox, vertical/horizontal centering, viewport height).
- Subtitle supports multi-line text via white-space pre-line.

Accessibility:
- Semantic headings (h1, h4) structure content hierarchy.
- Social icons open in new tabs with target="_blank".

Responsive behavior:
- Layout centers content vertically and horizontally across screen sizes.
- Social icons scale responsively within their container.

```mermaid
flowchart TD
Start(["Mount Home"]) --> LoadCMS["Read CMS content from Context"]
LoadCMS --> HasBG{"Has backgroundImagePath?"}
HasBG --> |Yes| RenderBG["Render BackgroundImage"]
HasBG --> |No| SkipBG["Skip background"]
RenderBG --> ShowTitle["Render title and subtitle"]
SkipBG --> ShowTitle
ShowTitle --> FetchVisits["Fetch /api/get-visitCount"]
FetchVisits --> RespOK{"Response OK and valid?"}
RespOK --> |Yes| SetValue["Set visitCount = value"]
RespOK --> |No| SetError["Set visitCountError = true"]
SetValue --> RenderVisits["Render visits"]
SetError --> RenderVisits
RenderVisits --> RenderIcons["Render social icons at bottom"]
RenderIcons --> End(["Done"])
```

**Diagram sources**
- [Home.jsx:6-70](file://src/views/Home.jsx#L6-L70)

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

### BackgroundImage Component
Responsibilities:
- Accepts a photoPath prop (Google Drive link) and converts it to an embed-friendly URL using the utility function.
- Renders a fixed, full-screen background layer with cover sizing and center positioning.
- Adds a semi-transparent overlay to improve text contrast without blocking pointer events.

Styling:
- Uses inline styles for wrapper, background, and overlay layers.
- Negative z-index ensures the background stays behind all content.

```mermaid
classDiagram
class BackgroundImage {
+photoPath : string
+render() JSX
}
class LinksCleaner {
+convertDriveImageToEmbedLink(driveLink) string
}
BackgroundImage --> LinksCleaner : "uses"
```

**Diagram sources**
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [linksCleaner.js:30-45](file://src/utils/linksCleaner.js#L30-L45)

**Section sources**
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

### Social Media Icons Component
Responsibilities:
- Renders a list of social media icons linking to official profiles.
- Each icon opens in a new tab for better UX.

Styling:
- Uses inline styles for container alignment and gap.
- Icon dimensions use viewport-based units with min/max constraints for responsiveness.

Accessibility:
- target="_blank" ensures links open in new tabs.
- Network names passed to the icon library ensure appropriate branding.

```mermaid
classDiagram
class SocMedIcons {
+socialLinks : array
+render() JSX
}
```

**Diagram sources**
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)

**Section sources**
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)

### Serverless API: get-visitCount
Responsibilities:
- Validates HTTP method (GET only).
- Proxies to an external service using an environment variable.
- Returns the JSON payload containing the visit count value.
- Handles errors and non-OK responses by returning appropriate status codes and messages.

Routing:
- Vercel rewrites /api/* to the corresponding handler file.

```mermaid
sequenceDiagram
participant Client as "Home.jsx"
participant Handler as "get-visitCount.js"
participant Env as "Environment Variables"
participant Ext as "External Service"
Client->>Handler : GET /api/get-visitCount
Handler->>Env : Read GET_VISIT_COUNT_API
Handler->>Ext : Forward request
Ext-->>Handler : Response
Handler-->>Client : JSON { value }
```

**Diagram sources**
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

### Serverless API: update-visitCount
Responsibilities:
- Similar to get-visitCount but intended for updating the visit count.
- Currently validates GET method only; adjust to POST/PUT as needed for updates.

Note:
- Ensure environment variable UPDATE_VISIT_COUNT_API is set when deploying.

**Section sources**
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

### Content Context
Purpose:
- Provides site-wide content to components via React Context.
- The Home view reads the home section fields (title, subtitle, backgroundImagePath) from this context.

Usage:
- Consumers call useContext(ContentContext) to access rawContents.home.

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Home.jsx:7-8](file://src/views/Home.jsx#L7-L8)

## Dependency Analysis
- Home depends on:
  - ContentContext for CMS data
  - BackgroundImage for dynamic backgrounds
  - SocMedIcons for social links
  - /api/get-visitCount.js for visitor counts
- BackgroundImage depends on:
  - linksCleaner for Google Drive link conversion
- APIs depend on:
  - Environment variables for external service endpoints
  - Vercel routing configuration for /api/*

```mermaid
graph LR
Home["Home.jsx"] --> Context["ContentContext.js"]
Home --> BG["BackgroundImage.jsx"]
Home --> Soc["SocMedIcons.jsx"]
Home --> API["get-visitCount.js"]
BG --> Cleaner["linksCleaner.js"]
API --> Vercel["vercel.json"]
```

**Diagram sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Performance Considerations
- Avoid unnecessary re-renders by keeping the visit count fetch in a useEffect with an empty dependency array.
- Use lazy loading or intersection observers if additional heavy assets are added later.
- Prefer CSS custom properties for repeated values (e.g., colors, spacing) to reduce inline style duplication and enable consistent theming.
- Cache API responses where possible (e.g., via service workers or short-lived caches) to reduce network overhead.
- Optimize images by serving appropriately sized assets and leveraging CDN caching.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Visit count not showing:
  - Verify GET_VISIT_COUNT_API environment variable is set in the deployment environment.
  - Check network requests to /api/get-visitCount for 4xx/5xx responses.
  - Inspect console logs for thrown errors when the response is invalid.
- Background image not visible:
  - Confirm backgroundImagePath is provided in CMS content.
  - Ensure Google Drive link is publicly accessible and correctly converted by the utility function.
- Social icons not opening:
  - Verify network URLs and that target="_blank" is applied.
  - Check browser popup settings if links are blocked.

Operational checks:
- Ensure Vercel rewrites route /api/* to the correct handlers.
- Validate API responses conform to expected shape { value }.

**Section sources**
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [BackgroundImage.jsx:1-55](file://src/components/BackgroundImage.jsx#L1-L55)
- [linksCleaner.js:30-45](file://src/utils/linksCleaner.js#L30-L45)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Conclusion
The home page combines a clean, responsive layout with dynamic content from the CMS and a robust visitor count system backed by serverless APIs. The component composition keeps concerns separated:
- Home orchestrates content display and API interactions
- BackgroundImage handles visual presentation and link conversion
- SocMedIcons provides accessible social navigation
- APIs abstract external services and environment configuration

By following the patterns outlined here—inline styles for layout, clear state management for API calls, and semantic markup—you can extend the home page confidently while maintaining performance and accessibility.