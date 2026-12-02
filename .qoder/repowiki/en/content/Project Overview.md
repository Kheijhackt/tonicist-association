# Project Overview

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [vercel.json](file://vercel.json)
- [src/App.jsx](file://src/App.jsx)
- [src/utils/ContentContext.js](file://src/utils/ContentContext.js)
- [src/components/NavigationBar.jsx](file://src/components/NavigationBar.jsx)
- [src/views/Home.jsx](file://src/views/Home.jsx)
- [src/views/Events.jsx](file://src/views/Events.jsx)
- [src/views/Performances.jsx](file://src/views/Performances.jsx)
- [src/views/Assistant.jsx](file://src/views/Assistant.jsx)
- [src/views/Admin.jsx](file://src/views/Admin.jsx)
- [api/get-gist.js](file://api/get-gist.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/assistant-response.js](file://api/assistant-response.js)
</cite>

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Dependency Analysis
7. Performance Considerations
8. Troubleshooting Guide
9. Conclusion

## Introduction
Tonicist Association Website is the official website for Tonicist Association, founded by Acemca Lam. It serves as a modern, responsive platform to promote musical education and community engagement. The site provides:
- A content management system (CMS) for administrators to update site content via a secure admin panel
- A performance showcase to highlight recitals and recordings
- An events calendar integrated with Google Calendar
- An interactive assistant that answers questions grounded in the association’s About and FAQ content
- Public pages for home, gallery, FAQs, resources, and about information

Target audiences:
- Association members: discover events, view performances, access resources, and interact with the assistant
- Visitors: learn about the association, explore gallery and FAQs, and engage with announcements
- Administrators: manage content securely through the admin panel

Primary use cases:
- Publishing and updating event details and performance videos
- Sharing announcements and educational resources
- Providing an AI-powered assistant constrained to the association’s knowledge base
- Tracking basic visit metrics and presenting them on the home page

The project uses a modern React-based frontend with Vite, deployed on Vercel. Serverless API functions handle content persistence to a GitHub Gist, authentication, and integration with an external AI provider.

**Section sources**
- [README.md:1-20](file://README.md#L1-L20)

## Project Structure
High-level organization:
- Frontend: React application with views for each section and reusable components
- API functions: serverless endpoints for content retrieval, updates, authentication, and assistant responses
- Configuration: deployment routing and build scripts

```mermaid
graph TB
subgraph "Frontend (React + Vite)"
App["App.jsx"]
Nav["NavigationBar.jsx"]
Home["Home.jsx"]
Events["Events.jsx"]
Performances["Performances.jsx"]
Assistant["Assistant.jsx"]
Admin["Admin.jsx"]
ContentCtx["ContentContext.js"]
end
subgraph "API Functions (Vercel)"
GetGist["get-gist.js"]
UpdateGist["update-gist.js"]
AdminAuth["admin-auth.js"]
AssistantResp["assistant-response.js"]
end
subgraph "External Services"
Gist["GitHub Gist"]
Groq["Groq AI Provider"]
GoogleCalendar["Google Calendar"]
end
App --> Nav
App --> Home
App --> Events
App --> Performances
App --> Assistant
App --> Admin
App --> ContentCtx
App --> GetGist
Admin --> UpdateGist
Admin --> AdminAuth
Assistant --> AssistantResp
GetGist --> Gist
UpdateGist --> Gist
AssistantResp --> Groq
Events --> GoogleCalendar
```

**Diagram sources**
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/components/NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [src/views/Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [src/views/Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [src/views/Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [src/views/Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
- Application shell and routing:
  - Loads global content from the CMS and exposes it via a context provider
  - Renders navigation, background, and route-based views
  - Updates visit count on app load
- Navigation bar:
  - Responsive Bootstrap-based navbar with links to key sections
- Content context:
  - Provides shared content across views without prop drilling
- Views:
  - Home: displays title, subtitle, optional background image, social icons, and visit count
  - Events: embeds Google Calendar and shows a countdown timer when configured
  - Performances: lists recital cards and opens a modal with video and PDF materials
  - Assistant: chat interface that sends messages to the backend and renders markdown replies
  - Admin: password-protected panel to edit all content sections and persist changes

Key responsibilities:
- Data fetching and error handling for content and visit counts
- Secure admin authentication flow
- Integration with external services (GitHub Gist, Groq AI, Google Calendar)

**Section sources**
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/components/NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [src/views/Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [src/views/Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [src/views/Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [src/views/Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

## Architecture Overview
The website follows a client-serverless architecture:
- Frontend: React application built with Vite, served statically on Vercel
- API layer: Vercel serverless functions proxying requests to external services
- Persistence: GitHub Gist stores the site’s JSON content
- AI assistant: Backend proxies prompts to Groq OpenAI-compatible API
- Events: Embedded Google Calendar iframe driven by configuration

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vercel as "Vercel Runtime"
participant API as "Serverless APIs"
participant Gist as "GitHub Gist"
participant Groq as "Groq AI"
participant GC as "Google Calendar"
Browser->>Vercel : GET /
Vercel-->>Browser : index.html (React app)
Browser->>API : GET /api/get-gist
API->>Gist : Fetch content JSON
Gist-->>API : Content JSON
API-->>Browser : Content JSON
Browser->>API : POST /api/update-gist (Admin)
API->>API : Verify admin password
API->>Gist : PATCH gist with new content
Gist-->>API : Success
API-->>Browser : { success : true }
Browser->>API : POST /api/assistant-response
API->>Groq : Chat completions request
Groq-->>API : Reply text
API-->>Browser : { reply }
Browser->>GC : Embed calendar iframe
GC-->>Browser : Calendar UI
```

**Diagram sources**
- [src/App.jsx:24-50](file://src/App.jsx#L24-L50)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [src/views/Events.jsx:20-29](file://src/views/Events.jsx#L20-L29)

## Detailed Component Analysis

### Content Management System (CMS)
Purpose:
- Centralize site content in a single JSON file stored in a GitHub Gist
- Provide read/write endpoints for the frontend to fetch and update content
- Enforce admin authentication before allowing writes

Data flow:
- Read: Frontend calls /api/get-gist; API fetches from CONTENT_API and returns JSON
- Write: Admin panel calls /api/update-gist with content and password; API verifies password and patches the Gist

Security:
- Password verification via /api/admin-auth logic
- Environment variables protect sensitive credentials (CONTENT_API, GIST_ID, GITHUB_TOKEN, ADMIN_PASSWORD)

Error handling:
- Validates environment variables and payload shape
- Returns descriptive errors for misconfiguration or invalid content

```mermaid
flowchart TD
Start(["Admin Save"]) --> Auth["Verify Admin Password"]
Auth --> |Invalid| ErrAuth["Return 401 Unauthorized"]
Auth --> |Valid| ValidateEnv["Validate GIST_ID and GITHUB_TOKEN"]
ValidateEnv --> |Missing| ErrConfig["Return 500 Misconfiguration"]
ValidateEnv --> ValidatePayload["Validate content object"]
ValidatePayload --> |Invalid| ErrPayload["Return 400 Invalid content"]
ValidatePayload --> PatchGist["PATCH GitHub Gist"]
PatchGist --> GistOK{"Gist response OK?"}
GistOK --> |No| ErrGist["Return provider error"]
GistOK --> |Yes| Ok["Return success"]
```

**Diagram sources**
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [src/views/Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

### Performance Showcase
Features:
- Displays a grid of recital cards with titles, dates, and thumbnails
- Opens a modal to play the video and optionally download related PDFs
- Uses content-driven data from the CMS

User experience:
- Click-to-open modal with smooth interaction
- Responsive layout using flexbox wrapping

**Section sources**
- [src/views/Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)

### Events Calendar
Features:
- Embeds Google Calendar via iframe using a configured URL
- Optional countdown timer to a target date

Accessibility and responsiveness:
- Iframe sized to fit container width up to a maximum
- Clean layout with centered alignment

**Section sources**
- [src/views/Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)

### Interactive Assistant
Capabilities:
- Chat interface with message history and markdown rendering
- Sends recent conversation history and a system prompt to the backend
- Constrains assistant responses to the provided About and FAQ content

Backend behavior:
- Validates request structure and required fields
- Proxies to Groq OpenAI-compatible API with model and token limits
- Handles rate limiting and provider errors gracefully

```mermaid
sequenceDiagram
participant User as "User"
participant AssistantView as "Assistant.jsx"
participant API as "/api/assistant-response"
participant Groq as "Groq AI"
User->>AssistantView : Type message and send
AssistantView->>AssistantView : Build messages + systemPrompt
AssistantView->>API : POST { messages, systemPrompt }
API->>Groq : Chat completions request
Groq-->>API : Reply text
API-->>AssistantView : { reply }
AssistantView->>AssistantView : Append assistant message
```

**Diagram sources**
- [src/views/Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [src/views/Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Administration Panel
Responsibilities:
- Authenticate administrators using a password
- Edit multiple content sections (announcements, home, events, performances, resources, gallery, FAQs, about)
- Persist changes to the CMS via the update endpoint

UX considerations:
- Loading modal during save operations
- Alerts for success or error feedback
- Section selector dropdown for focused editing

**Section sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

### Application Shell and Routing
Responsibilities:
- Load initial content and expose it via ContentContext
- Render global UI elements (background, navigation)
- Route to page-specific views
- Increment visit count on app initialization

Routing map:
- / → Home
- /events → Events
- /performances → Performances
- /resources → Resources
- /gallery → Gallery
- /faqs → Faqs
- /assistant → Assistant
- /about → About
- /admin → Admin

**Section sources**
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/components/NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Dependency Analysis
Frontend dependencies:
- React ecosystem (react, react-dom, react-router-dom)
- UI libraries (Bootstrap, MUI, react-bootstrap)
- Utilities (react-markdown, react-countdown, react-social-icons)
- Development tooling (Vite, ESLint)

Deployment and runtime:
- Vercel serverless functions for API routes
- Rewrites configured to serve static files and forward /api/* to handlers

External integrations:
- GitHub Gist for content storage
- Groq AI for assistant responses
- Google Calendar for events display

```mermaid
graph LR
React["React + Router"] --> UI["Bootstrap/MUI"]
React --> Utils["react-markdown<br/>react-countdown"]
App["App.jsx"] --> Views["Views (Home, Events, Performances, Assistant, Admin)"]
Views --> API["Serverless APIs"]
API --> Gist["GitHub Gist"]
API --> Groq["Groq AI"]
Views --> External["Google Calendar (iframe)"]
```

**Diagram sources**
- [package.json:12-35](file://package.json#L12-L35)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Performance Considerations
- Initial content loading:
  - Single fetch for content at app start; consider caching strategies if content grows
- Visit count updates:
  - Fire-and-forget update on app load; errors are logged and do not block UI
- Assistant interactions:
  - Limits recent messages to reduce payload size
  - Uses low reasoning effort and token limits to control cost and latency
- Static assets:
  - Vite builds optimized bundles; ensure images and media are appropriately sized
- Third-party services:
  - Rate limits may apply to AI provider; handle 429 responses gracefully

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables:
  - Ensure CONTENT_API, GIST_ID, GITHUB_TOKEN, ADMIN_PASSWORD, and GROQ_API_KEY are set in production
- Authentication failures:
  - Verify ADMIN_PASSWORD matches the one used in the admin panel
- Gist update errors:
  - Check GitHub token permissions and GIST_ID correctness
- Assistant provider errors:
  - Inspect network status codes and error messages returned by the provider
- Local development:
  - Use local adapter tests to validate API behavior without writing to production services

Operational notes:
- Local development runs Vite with the same /api/* handlers; restart after changing .env
- Tests can run against mock services to avoid unintended writes

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Conclusion
The Tonicist Association Website delivers a modern, maintainable platform for sharing music education resources, showcasing performances, organizing events, and engaging visitors through an AI assistant. Its serverless architecture simplifies deployment and scaling while keeping content centralized and secure. With clear separation between frontend views, API functions, and external services, the project is well-positioned for continued growth and feature enhancements aligned with the association’s mission.

[No sources needed since this section summarizes without analyzing specific files]