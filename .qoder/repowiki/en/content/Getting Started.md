# Getting Started

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [vite.config.js](file://vite.config.js)
- [local-api.mjs](file://local-api.mjs)
- [server.cjs](file://server.cjs)
- [.gitignore](file://.gitignore)
- [src/main.jsx](file://src/main.jsx)
- [src/App.jsx](file://src/App.jsx)
- [src/views/Admin.jsx](file://src/views/Admin.jsx)
- [src/views/admin/AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/update-gist.js](file://api/update-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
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
This guide helps you set up, run, and use the Tonicist Association Website locally. You will install dependencies, configure environment variables, start the development server, access the admin panel, and understand how the app loads content and updates it via GitHub Gist. The instructions are beginner-friendly while providing enough detail for experienced developers to move quickly.

## Project Structure
The project is a React + Vite application with a local API middleware that proxies requests to external services (GitHub Gist, visit counter, assistant). Key areas:
- src: React application code (components, views, utilities)
- api: Local API handlers for admin authentication, gist read/write, and visit count
- vite.config.js: Vite configuration that injects environment variables and mounts the local API middleware
- package.json: Scripts and dependencies
- .env: Environment variables (not committed; see .gitignore)

```mermaid
graph TB
subgraph "Frontend"
A["src/main.jsx"] --> B["src/App.jsx"]
B --> C["Views<br/>Home, Events, Performances, Resources, Gallery, FAQs, Assistant, About, Admin"]
end
subgraph "Dev Server"
D["Vite Dev Server<br/>vite.config.js"]
E["Local API Middleware<br/>local-api.mjs"]
end
subgraph "API Handlers"
F["/api/get-gist"]
G["/api/update-gist"]
H["/api/admin-auth"]
I["/api/get-visitCount"]
J["/api/update-visitCount"]
end
subgraph "External Services"
K["GitHub Gist API"]
L["Visit Count Service"]
M["Assistant Service"]
end
B --> |fetch| F
B --> |fetch| I
C --> |fetch| J
C --> |fetch| H
C --> |fetch| G
D --> E
E --> F
E --> G
E --> H
E --> I
E --> J
F --> K
G --> K
I --> L
J --> L
```

**Diagram sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [package.json:1-41](file://package.json#L1-L41)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

## Core Components
- Development server and API proxy: Vite runs the dev server and mounts a local API middleware that forwards /api/* calls to handler modules under api/.
- Content loading: The app fetches site content from a configured CONTENT_API endpoint through /api/get-gist.
- Visit counting: On load, the app increments a visitor counter via /api/update-visitCount.
- Admin authentication and saving: The admin panel authenticates via /api/admin-auth and saves content to GitHub Gist via /api/update-gist.

Environment variables used by the dev server:
- CONTENT_API
- ADMIN_PASSWORD
- GIST_ID
- GITHUB_TOKEN
- GET_VISIT_COUNT_API
- UPDATE_VISIT_COUNT_API
- GROQ_API_KEY

These are loaded into process.env during development and passed to the API handlers.

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Architecture Overview
At runtime in development:
- Vite serves the React app and injects environment variables into process.env.
- The local API middleware intercepts /api/* routes and delegates to handler modules.
- The frontend uses fetch to call these endpoints, which then call external services (GitHub Gist, visit counter, assistant).

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant MW as "Local API Middleware"
participant Handler as "API Handler"
participant External as "External Service"
Browser->>Vite : Load page
Vite-->>Browser : HTML/CSS/JS
Browser->>Vite : GET /api/get-gist
Vite->>MW : Route /api/*
MW->>Handler : get-gist(req,res)
Handler->>External : Fetch CONTENT_API
External-->>Handler : JSON content
Handler-->>MW : JSON response
MW-->>Browser : JSON content
Browser->>Vite : GET /api/update-visitCount
Vite->>MW : Route /api/*
MW->>Handler : update-visitCount(req,res)
Handler->>External : Call UPDATE_VISIT_COUNT_API
External-->>Handler : OK
Handler-->>MW : JSON response
MW-->>Browser : JSON response
```

**Diagram sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Detailed Component Analysis

### Prerequisites
- Node.js: Use a recent LTS version compatible with Vite and React 19.
- npm or yarn: Either package manager works; scripts use npm by default.
- Git: For cloning and managing environment files.
- GitHub account and token: Required for updating Gist content.
- Access to external services: Ensure CONTENT_API, GET_VISIT_COUNT_API, and UPDATE_VISIT_COUNT_API endpoints are reachable.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [README.md:1-21](file://README.md#L1-L21)

### Installation Steps
1. Clone the repository.
2. Install dependencies:
   - npm install
3. Create an environment file:
   - Create .env at the project root (it is ignored by git).
   - Add required variables:
     - CONTENT_API
     - ADMIN_PASSWORD
     - GIST_ID
     - GITHUB_TOKEN
     - GET_VISIT_COUNT_API
     - UPDATE_VISIT_COUNT_API
     - GROQ_API_KEY (if using assistant features)
4. Verify installation:
   - Run the local API test to ensure the adapter works without writing to production data:
     - node --test tests/local-api.test.mjs

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [.gitignore:1-29](file://.gitignore#L1-L29)

### Environment Setup
- The dev server reads .env and copies selected keys into process.env before starting.
- Keys injected include: CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GROQ_API_KEY.
- After editing .env, restart the dev server so changes take effect.

**Section sources**
- [vite.config.js:1-30](file://vite.config.js#L1-L30)
- [README.md:1-21](file://README.md#L1-L21)

### First-Time Run Guide
1. Start the development server:
   - npm run dev
2. Open your browser and navigate to the local URL shown in the terminal.
3. The app will:
   - Fetch site content via /api/get-gist
   - Increment the visit counter via /api/update-visitCount
4. To access the admin panel:
   - Navigate to /admin
   - Enter the password set in ADMIN_PASSWORD when prompted

Notes:
- In development, React StrictMode may run effects more than once; this can cause multiple visit count increments.
- The local API mirrors production behavior for /api/* endpoints.

**Section sources**
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [README.md:1-21](file://README.md#L1-L21)

### Development Workflow
- Start the server: npm run dev
- Build for production: npm run build
- Preview production build locally: npm run preview
- Lint the codebase: npm run lint

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

### Navigating the Codebase
- Entry point: src/main.jsx renders the App component inside React StrictMode.
- Routing and layout: src/App.jsx sets up routes for Home, Events, Performances, Resources, Gallery, FAQs, Assistant, About, and Admin.
- Admin panel: src/views/Admin.jsx provides editors for sections like Home, Events, Performances, Resources, Gallery, FAQs, About, and Announcements. It prompts for a password via src/views/admin/AdminLogin.jsx and saves changes through /api/update-gist.

```mermaid
flowchart TD
Start(["App Mount"]) --> LoadContent["Fetch /api/get-gist"]
LoadContent --> UpdateCount["Call /api/update-visitCount"]
UpdateCount --> RenderRoutes{"Route Match?"}
RenderRoutes --> |Public Pages| PublicPages["Home, Events, Performances, Resources, Gallery, FAQs, Assistant, About"]
RenderRoutes --> |Admin Page| AdminPanel["Admin Panel"]
AdminPanel --> AuthCheck{"Authenticated?"}
AuthCheck --> |No| PromptPassword["Prompt Password via AdminLogin"]
AuthCheck --> |Yes| Editors["Editors per Section"]
Editors --> SaveChanges["POST /api/update-gist"]
SaveChanges --> Done(["Save Complete"])
```

**Diagram sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

### Quick Start Examples

For Developers
- Install dependencies and start the dev server:
  - npm install
  - npm run dev
- Configure .env with required variables and restart the server after changes.
- Test local API adapter without writing to production:
  - node --test tests/local-api.test.mjs

For Content Administrators
- Open the site in your browser and navigate to /admin.
- Enter the password configured in ADMIN_PASSWORD.
- Use the dropdown to select a section (Announcements, Home, Events, Performances, Resources, Gallery - Group Photos, Gallery - Funny Moments, FAQs, About).
- Edit content and click Save All to update the Gist.

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [src/views/Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [src/views/admin/AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)

## Dependency Analysis
Key runtime dependencies:
- React and ReactDOM for UI rendering
- React Router for routing
- Material UI and Bootstrap for styling components
- React Markdown for rendering markdown content
- React Countdown for timers
- React Social Icons for social links
- Node Fetch for HTTP requests

Development dependencies:
- Vite (via rolldown-vite override)
- ESLint and React plugins for linting
- TypeScript types for React

```mermaid
graph LR
A["React & ReactDOM"] --> B["App UI"]
C["React Router"] --> B
D["@mui/material"] --> B
E["Bootstrap"] --> B
F["react-markdown"] --> B
G["react-countdown"] --> B
H["react-social-icons"] --> B
I["node-fetch"] --> J["API Calls"]
K["Vite"] --> L["Build & Dev Server"]
M["ESLint"] --> N["Code Quality"]
```

**Diagram sources**
- [package.json:1-41](file://package.json#L1-L41)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

## Performance Considerations
- Avoid unnecessary re-renders in the admin panel by keeping editor state minimal and avoiding deep object clones where possible.
- Batch content updates: save all changes at once rather than on every keystroke.
- Use efficient image handling in galleries and lazy-load heavy assets if needed.
- Keep environment variables correct to prevent repeated failed network calls.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

Common issues and resolutions:
- Port conflicts:
  - If another process uses the default port, stop the conflicting process or change the port in your environment/server configuration.
  - Note: There is also a standalone server script that listens on port 9999; ensure it does not conflict with your dev server.

- Dependency installation problems:
  - Clear the cache and reinstall:
    - Remove node_modules and lock files if necessary, then run npm install again.
  - Ensure Node.js version matches the project’s expectations.

- Browser compatibility:
  - Use a modern browser that supports ES modules and fetch.
  - If encountering issues with strict mode in development, be aware that effects may run twice; this is expected and should not affect production.

- API errors:
  - Missing environment variables:
    - Ensure CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, and GROQ_API_KEY are set in .env.
  - Authentication failures:
    - Confirm ADMIN_PASSWORD matches what you enter in the admin login modal.
  - Gist update failures:
    - Verify GIST_ID and GITHUB_TOKEN are valid and have permissions to edit the target gist.

- Visit count not incrementing:
  - Check that UPDATE_VISIT_COUNT_API is correctly configured and reachable.
  - Remember that React StrictMode in development may increment counts more than once.

- Local API adapter tests:
  - Run the provided test to validate the local adapter without writing to production data:
    - node --test tests/local-api.test.mjs

**Section sources**
- [server.cjs:1-57](file://server.cjs#L1-L57)
- [README.md:1-21](file://README.md#L1-L21)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Conclusion
You now have everything needed to set up, run, and manage the Tonicist Association Website locally. Use the environment variables to connect to external services, start the dev server, and navigate to the admin panel to update content. For ongoing development, follow the workflow steps and consult the troubleshooting guide for common issues.

[No sources needed since this section summarizes without analyzing specific files]