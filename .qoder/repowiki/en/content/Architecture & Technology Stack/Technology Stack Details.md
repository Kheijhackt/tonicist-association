# Technology Stack Details

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.js](file://vite.config.js)
- [vercel.json](file://vercel.json)
- [eslint.config.js](file://eslint.config.js)
- [README.md](file://README.md)
- [src/main.jsx](file://src/main.jsx)
- [src/App.jsx](file://src/App.jsx)
- [src/index.css](file://src/index.css)
- [src/App.css](file://src/App.css)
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
This document explains the technology stack and tooling decisions for the Tonicist Association Website. It covers the UI framework (React 19.2.0), component libraries (Material-UI and Bootstrap), build tooling (Vite), development dependencies (ESLint, React hooks rules, React Refresh), deployment configuration on Vercel, environment variables, code quality standards, dependency management, security auditing practices, update procedures, and browser compatibility considerations.

## Project Structure
The project is a modern React application built with Vite. The entry point mounts the React app into the DOM and configures routing and global content context. Styles are centralized in CSS files, while components and views are organized by feature.

```mermaid
graph TB
A["package.json<br/>Scripts, Dependencies"] --> B["vite.config.js<br/>Plugins, Env, Local API"]
B --> C["src/main.jsx<br/>React Root + StrictMode"]
C --> D["src/App.jsx<br/>Routing, Content Context"]
D --> E["Views<br/>(Home, Events, Performances, Resources, Gallery, Faqs, Assistant, About, Admin)"]
D --> F["Components<br/>(NavigationBar, Background, LoadingModal, etc.)"]
D --> G["Utils<br/>(ContentContext, api, linksCleaner)"]
H["vercel.json<br/>Rewrites"] --> I["Vercel Runtime"]
J["eslint.config.js<br/>Rules, Globals"] --> K["npm run lint"]
```

**Diagram sources**
- [package.json:6-10](file://package.json#L6-L10)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)

## Core Components
- UI Framework: React 19.2.0 with ReactDOM 19.2.0. The app uses React’s createRoot and StrictMode to ensure consistent behavior during development.
- Routing: react-router-dom v7 provides client-side routing for pages such as Home, Events, Performances, Resources, Gallery, Faqs, Assistant, About, and Admin.
- State and Data: Global content is provided via a custom ContentContext; data fetching occurs at app startup to load site content and increment visit counts.
- Build Tooling: Vite (via rolldown-vite) powers development server, preview, and production builds. Environment variables are loaded per mode and injected into Node process for local middleware.
- Component Libraries: Material-UI (@mui/material) and Bootstrap (react-bootstrap and bootstrap) are included for UI primitives and styling utilities. Emotion packages support styled components used by MUI.
- Utilities: node-fetch is available for Node-side usage where needed; React Markdown is included for rendering markdown content.

Key implementation anchors:
- App initialization and routing setup
- Content loading and visit count updates
- Environment variable exposure for local development

**Section sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)
- [package.json:12-25](file://package.json#L12-L25)
- [package.json:26-39](file://package.json#L26-L39)
- [vite.config.js:6-28](file://vite.config.js#L6-L28)

## Architecture Overview
The runtime architecture consists of a Vite dev server that serves the React SPA and proxies or handles API routes locally. In production, Vercel serves the static assets and rewrites /api/* to serverless functions.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant LocalAPI as "local-api.mjs Middleware"
participant Vercel as "Vercel Runtime"
participant Functions as "/api/* Handlers"
participant External as "Gist / GitHub / Groq"
Browser->>Vite : GET / (SPA)
Vite-->>Browser : index.html + JS/CSS
Browser->>Vite : GET /api/get-gist
Vite->>LocalAPI : Handle request
LocalAPI->>External : Fetch content from Gist/GitHub
External-->>LocalAPI : JSON payload
LocalAPI-->>Browser : JSON payload
Note over Vercel,Functions : Production path
Browser->>Vercel : GET /api/*
Vercel->>Functions : Route to serverless function
Functions->>External : Call external services
External-->>Functions : Response
Functions-->>Browser : JSON response
```

**Diagram sources**
- [vite.config.js:6-28](file://vite.config.js#L6-L28)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [README.md:5-10](file://README.md#L5-L10)

## Detailed Component Analysis

### Build and Development Tooling (Vite)
- Scripts: dev, build, preview, and lint are defined in package scripts.
- Plugin: @vitejs/plugin-react enables React Fast Refresh and JSX transformation.
- Environment Variables: vite.config.js loads env variables per mode and exposes them to the local API middleware. Keys include CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GROQ_API_KEY.
- Local API Middleware: During development, a custom plugin adds a middleware to handle /api/* requests locally, mirroring production behavior without exposing secrets to the browser.

```mermaid
flowchart TD
Start(["Vite Start"]) --> LoadEnv["Load .env per mode"]
LoadEnv --> InjectEnv["Inject env keys into process.env"]
InjectEnv --> UseMiddleware["Register local API middleware"]
UseMiddleware --> ServeSPA["Serve SPA and proxy /api/*"]
ServeSPA --> End(["Ready"])
```

**Diagram sources**
- [vite.config.js:6-28](file://vite.config.js#L6-L28)

**Section sources**
- [package.json:6-10](file://package.json#L6-L10)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)

### Deployment Configuration (Vercel)
- Rewrites: All /api/* routes are forwarded to corresponding serverless handlers. All other routes fall back to index.html for client-side routing.
- Build Process: Vercel uses the build script from package.json (vite build). Static assets are served directly.
- Environment Variables: Configure required variables in Vercel project settings to match those used locally.

```mermaid
graph LR
Client["Client Browser"] --> Vercel["Vercel Edge/Serverless"]
Vercel --> |Rewrite| API["/api/* -> Serverless Function"]
Vercel --> |Fallback| SPA["index.html (SPA)"]
```

**Diagram sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [package.json:6-10](file://package.json#L6-L10)

### Code Quality and Linting (ESLint)
- Base Configurations: Uses @eslint/js recommended rules, eslint-plugin-react-hooks flat config, and eslint-plugin-react-refresh for Vite integration.
- Language Options: ES modules, JSX enabled, ECMAScript 2020 globals for browser environments.
- Rules: Disallows unused variables except constants following an uppercase pattern.

```mermaid
flowchart TD
LintStart["Run npm run lint"] --> ESLint["ESLint Flat Config"]
ESLint --> Plugins["react-hooks, react-refresh"]
ESLint --> Rules["Recommended + no-unused-vars"]
Rules --> Report["Report issues"]
```

**Diagram sources**
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)

**Section sources**
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [package.json:26-35](file://package.json#L26-L35)

### Application Entry and Routing
- Entry Point: main.jsx creates the React root and wraps the app in StrictMode.
- App Shell: App.jsx sets up BrowserRouter, defines Routes for all pages, and provides global content via ContentContext. It also fetches site content and increments visit counts on mount.

```mermaid
sequenceDiagram
participant Main as "main.jsx"
participant App as "App.jsx"
participant Router as "react-router-dom"
participant API as "/api/*"
Main->>App : Render <App />
App->>API : GET /api/get-gist
API-->>App : Content JSON
App->>API : POST /api/update-visitCount
App->>Router : Define Routes
Router-->>Main : Render active page
```

**Diagram sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)

**Section sources**
- [src/main.jsx:1-11](file://src/main.jsx#L1-L11)
- [src/App.jsx:1-92](file://src/App.jsx#L1-L92)

### Styling System
- Global Styles: index.css defines CSS variables for colors, typography, and base resets. It imports Google Fonts (Nunito).
- App Styles: App.css defines utility classes for cards, headers, sections, and tags using CSS variables.
- Component Libraries: Material-UI and Bootstrap are present in dependencies. If not imported in source files, they can be leveraged for consistent UI patterns and responsive grids.

```mermaid
graph TB
CSSIndex["index.css<br/>Variables, Reset, Base"] --> AppCSS["App.css<br/>Utility Classes"]
AppCSS --> Components["Components & Views"]
Libs["Material-UI / Bootstrap"] --> Components
```

**Diagram sources**
- [src/index.css:1-109](file://src/index.css#L1-L109)
- [src/App.css:1-45](file://src/App.css#L1-L45)

**Section sources**
- [src/index.css:1-109](file://src/index.css#L1-L109)
- [src/App.css:1-45](file://src/App.css#L1-L45)

## Dependency Analysis
- Runtime Dependencies:
  - react, react-dom: UI framework and renderer.
  - react-router-dom: Client-side routing.
  - @mui/material, @emotion/react, @emotion/styled: Material-UI and styling engine.
  - bootstrap, react-bootstrap: Bootstrap grid and React components.
  - react-markdown: Rendering markdown content.
  - react-social-icons: Social media icons.
  - react-countdown: Countdown timer functionality.
  - node-fetch: Fetch API polyfill for Node environments when needed.
- Development Dependencies:
  - vite (rolldown-vite): Next-gen build tool.
  - @vitejs/plugin-react: React plugin for Vite.
  - eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals: Linting and React-specific rules.
  - TypeScript types for React and ReactDOM: Type definitions for better DX.

```mermaid
graph TB
App["App Code"] --> React["react / react-dom"]
App --> Router["react-router-dom"]
App --> MUI["@mui/material + emotion"]
App --> Bootstrap["bootstrap + react-bootstrap"]
App --> Utils["react-markdown, react-social-icons, react-countdown"]
Dev["Dev Tools"] --> Vite["vite (rolldown-vite)"]
Dev --> ESLint["eslint + plugins"]
```

**Diagram sources**
- [package.json:12-39](file://package.json#L12-L39)

**Section sources**
- [package.json:12-39](file://package.json#L12-L39)

## Performance Considerations
- Vite provides fast HMR and optimized builds. Using rolldown-vite may offer improved performance characteristics compared to classic Vite.
- Keep bundle size small by importing only necessary components from Material-UI and Bootstrap.
- Avoid heavy third-party libraries unless required; prefer lightweight alternatives where possible.
- Leverage code splitting via React.lazy and Suspense for route-level lazy loading if needed.
- Minimize initial data payloads; paginate or cache responses where applicable.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Local Development Secrets: Ensure .env contains required variables (CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GROQ_API_KEY). Restart Vite after changes.
- API Behavior: In development, Vite serves the same /api/* handlers locally so credentials do not leak to the browser. In production, Vercel runs the handlers as serverless functions.
- Testing Local Adapter: Run the provided test to validate local API adapter behavior without writing to configured services.
- Linting Issues: Run npm run lint to identify violations based on configured rules. Fix unused variables or adjust ignore patterns as needed.

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [vite.config.js:12-25](file://vite.config.js#L12-L25)
- [eslint.config.js:25-27](file://eslint.config.js#L25-L27)

## Conclusion
The Tonicist Association Website adopts a modern, efficient stack centered around React 19.2.0, Vite, and Vercel. Material-UI and Bootstrap provide flexible UI foundations, while ESLint ensures code quality. The configuration emphasizes secure handling of environment variables, clear separation between local and production API behaviors, and straightforward deployment workflows. Following the outlined update and maintenance procedures will help maintain stability, security, and performance as the project evolves.

[No sources needed since this section summarizes without analyzing specific files]