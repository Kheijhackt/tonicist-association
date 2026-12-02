# Architecture & Technology Stack

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [README.md](file://README.md)
- [vite.config.js](file://vite.config.js)
- [vercel.json](file://vercel.json)
- [local-api.mjs](file://local-api.mjs)
- [src/main.jsx](file://src/main.jsx)
- [src/App.jsx](file://src/App.jsx)
- [src/utils/ContentContext.js](file://src/utils/ContentContext.js)
- [src/utils/api.js](file://src/utils/api.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/assistant-response.js](file://api/assistant-response.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
- [src/views/Home.jsx](file://src/views/Home.jsx)
- [src/views/Admin.jsx](file://src/views/Admin.jsx)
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
This document describes the architecture and technology stack of the Tonicist Association Website. The application is a React 19.2.0 single-page application built with Vite, deployed on Vercel. It uses functional components and hooks, Material-UI and Bootstrap for UI, and serverless API functions to integrate with GitHub Gist and Groq AI. The frontend presentation layer is separated from backend API functions, which proxy requests to external services and enforce security and validation.

Key goals:
- Provide a responsive, content-driven website with an admin panel.
- Centralize state via React Context for shared content.
- Route-based organization for pages and admin sections.
- Secure, server-side integration with GitHub Gist and Groq AI.

## Project Structure
The repository follows a clear separation between client code under src and serverless API handlers under api. Build and deployment are configured by Vite and Vercel.

```mermaid
graph TB
Client["Browser"] --> SPA["React App (Vite)"]
SPA --> Routes["React Router"]
SPA --> Context["ContentContext"]
SPA --> API["/api/* Serverless Functions"]
API --> Gist["GitHub Gist API"]
API --> Groq["Groq AI API"]
Dev["Local Dev (Vite)"] --> LocalMW["localApiMiddleware"]
LocalMW --> API
```

**Diagram sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [README.md:1-21](file://README.md#L1-L21)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
- Frontend runtime: React 19.2.0 with functional components and hooks; entry point renders App inside StrictMode.
- Routing: react-router-dom provides route-based navigation for public pages and admin.
- State management: ContentContext holds site-wide content fetched at startup.
- UI libraries: @mui/material and bootstrap provide reusable components and styling utilities.
- Build tool: Vite with @vitejs/plugin-react; local development includes a middleware that proxies /api routes to serverless handlers.
- Deployment: Vercel rewrites /api/* to serverless functions and all other routes to index.html.

Technology highlights:
- React 19.2.0, React DOM 19.2.0
- Material-UI (@mui/material), Emotion (@emotion/react, @emotion/styled)
- Bootstrap and react-bootstrap
- Vite (rolldown-vite) and ESLint
- react-router-dom for routing
- node-fetch used in tests or adapters

**Section sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [package.json:12-35](file://package.json#L12-L35)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Architecture Overview
The system separates the client presentation layer from serverless API functions. The client fetches content and updates counters through /api endpoints. Admin operations authenticate against a secret and update GitHub Gist. An assistant endpoint proxies chat requests to Groq AI.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant ReactApp as "React App"
participant Router as "React Router"
participant API as "Serverless /api/*"
participant Gist as "GitHub Gist API"
participant Groq as "Groq AI API"
Browser->>ReactApp : Load SPA
ReactApp->>API : GET /api/get-gist
API-->>ReactApp : JSON content
ReactApp->>Router : Render routes
ReactApp->>API : GET /api/update-visitCount
API->>Gist : Proxy read/write (if configured)
ReactApp->>API : POST /api/admin-auth
API-->>ReactApp : Auth result
ReactApp->>API : POST /api/update-gist (with password)
API->>Gist : PATCH gist file
ReactApp->>API : POST /api/assistant-response
API->>Groq : Chat completions request
Groq-->>API : Model response
API-->>ReactApp : Assistant reply
```

**Diagram sources**
- [src/App.jsx:20-51](file://src/App.jsx#L20-L51)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Detailed Component Analysis

### Application Shell and Routing
- Entry point mounts React app in StrictMode.
- App component initializes global content via /api/get-gist, increments visit count via /api/update-visitCount, and renders routes for Home, Events, Performances, Resources, Gallery, FAQs, Assistant, About, and Admin.
- ContentContext.Provider wraps the app to share content across components.

```mermaid
flowchart TD
Start(["App mount"]) --> Fetch["Fetch /api/get-gist"]
Fetch --> SetCtx["Set ContentContext"]
SetCtx --> UpdateVisits["Call /api/update-visitCount"]
UpdateVisits --> RenderRoutes["Render React Router"]
RenderRoutes --> Pages["Home | Events | ... | Admin"]
```

**Diagram sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:20-86](file://src/App.jsx#L20-L86)

**Section sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)

### Content Context and Data Flow
- ContentContext exposes site-wide content loaded at startup.
- Views consume context to render dynamic content without prop drilling.
- A small utility helper getApi encapsulates fetch error handling for reuse.

```mermaid
classDiagram
class ContentContext {
+value : object
}
class App {
+contents : object
+loading : boolean
}
class HomeView {
+useContext(ContentContext)
}
App --> ContentContext : "Provider"
HomeView --> ContentContext : "Consumer"
```

**Diagram sources**
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [src/App.jsx:20-86](file://src/App.jsx#L20-L86)
- [src/views/Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [src/utils/api.js:1-27](file://src/utils/api.js#L1-L27)

**Section sources**
- [src/utils/ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [src/utils/api.js:1-27](file://src/utils/api.js#L1-L27)
- [src/views/Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

### Serverless API Layer
- /api/get-gist: Proxies to CONTENT_API and returns JSON content.
- /api/get-visitCount and /api/update-visitCount: Proxy to configured visit counter APIs.
- /api/admin-auth: Validates ADMIN_PASSWORD and returns authentication status.
- /api/update-gist: Requires password, validates environment variables, and patches GitHub Gist.
- /api/assistant-response: Validates messages and systemPrompt, then calls Groq AI with model configuration.

```mermaid
flowchart TD
In(["Incoming /api/*"]) --> CheckMethod["Validate HTTP method"]
CheckMethod --> ValidateEnv{"Required env vars present?"}
ValidateEnv --> |No| Err500["Return 500 misconfiguration"]
ValidateEnv --> |Yes| ValidateBody["Validate request body"]
ValidateBody --> ValidBody{"Body valid?"}
ValidBody --> |No| Err400["Return 400 invalid request"]
ValidBody --> CallExternal["Call external service"]
CallExternal --> ExternalOK{"External OK?"}
ExternalOK --> |No| ErrExt["Return provider error"]
ExternalOK --> |Yes| ReturnData["Return success payload"]
```

**Diagram sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Admin Panel and Authentication
- Admin page requires password verification via /api/admin-auth before allowing edits.
- Save operation posts updated content to /api/update-gist with the password.
- Editors manage specific sections (home, events, performances, resources, gallery, FAQs, about).

```mermaid
sequenceDiagram
participant AdminUI as "Admin Page"
participant API as "/api/admin-auth"
participant API2 as "/api/update-gist"
participant Gist as "GitHub Gist API"
AdminUI->>API : POST {password}
API-->>AdminUI : {authenticated : true/false}
AdminUI->>API2 : POST {content, password}
API2->>Gist : PATCH gist file
Gist-->>API2 : Update result
API2-->>AdminUI : Success or error
```

**Diagram sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

**Section sources**
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

### Assistant Integration with Groq AI
- Client sends messages and systemPrompt to /api/assistant-response.
- Server validates input, truncates recent messages, constructs payload, and calls Groq.
- Response is validated and returned to the client.

```mermaid
sequenceDiagram
participant Client as "Assistant View"
participant API as "/api/assistant-response"
participant Groq as "Groq AI API"
Client->>API : POST {messages, systemPrompt}
API->>API : Validate inputs
API->>Groq : POST chat completions
Groq-->>API : {choices[0].message.content}
API-->>Client : {reply}
```

**Diagram sources**
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Local Development Middleware
- Vite plugin loads environment variables and registers localApiMiddleware.
- Middleware maps /api paths to handler modules, parses JSON bodies, enforces size limits, and forwards to handlers.

```mermaid
flowchart TD
DevReq["Dev Request /api/*"] --> MW["localApiMiddleware"]
MW --> Parse["Parse JSON body"]
Parse --> LoadHandler["Dynamic import handler"]
LoadHandler --> Handler["Execute handler(req,res)"]
Handler --> Resp["Send JSON response"]
```

**Diagram sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

## Dependency Analysis
- Client dependencies include React, Material-UI, Bootstrap, and routing.
- Build-time dependency on Vite and React plugin.
- Serverless handlers depend on Node process environment variables and external APIs (GitHub, Groq).
- Local development depends on a custom middleware to emulate serverless behavior.

```mermaid
graph LR
React["react"] --> App["App.jsx"]
Router["react-router-dom"] --> App
MUI["@mui/material"] --> Views["Views"]
Bootstrap["bootstrap"] --> Views
Vite["vite"] --> Build["Build Output"]
Vercel["vercel.json"] --> Deploy["Deployment"]
Handlers["api/*"] --> GH["GitHub Gist API"]
Handlers --> Groq["Groq AI API"]
```

**Diagram sources**
- [package.json:12-35](file://package.json#L12-L35)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Performance Considerations
- Initial load optimization:
  - Fetch content once at app start and cache in ContentContext to avoid repeated network calls.
  - Use LoadingModal to improve perceived performance during data fetching.
- Network efficiency:
  - Increment visit count asynchronously without blocking rendering.
  - Cache static assets via Vite build and CDN hosting on Vercel.
- Rendering performance:
  - Keep heavy computations out of render paths; use hooks and memoization where appropriate.
- API efficiency:
  - Truncate message history to recent messages before calling Groq to reduce payload size.
  - Enforce max body size in local middleware to prevent oversized requests.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables:
  - Ensure CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, and GROQ_API_KEY are set locally and in Vercel.
- Local development not hitting handlers:
  - Verify vite.config.js loads env and registers localApiMiddleware.
  - Confirm local-api.mjs routes match requested /api paths.
- Authentication failures:
  - Check ADMIN_PASSWORD matches the value used in the admin panel.
- GitHub Gist write errors:
  - Validate GIST_ID and GITHUB_TOKEN permissions; ensure correct file path within the gist.
- Groq AI errors:
  - Validate GROQ_API_KEY and request format; check rate limits and model availability.

Operational checks:
- Run local API tests to validate adapter behavior without writing to production services.
- Inspect browser network tab for /api calls and verify responses.

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Conclusion
The Tonicist Association Website employs a clean separation between a React-based frontend and serverless API functions. Content is centrally managed via React Context and served through a minimal API layer that integrates with GitHub Gist and Groq AI. The architecture supports scalable content updates, secure admin operations, and reliable external integrations while maintaining a simple, maintainable codebase.

[No sources needed since this section summarizes without analyzing specific files]