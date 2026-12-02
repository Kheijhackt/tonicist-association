# Build Configuration

<cite>
**Referenced Files in This Document**
- [vite.config.js](file://vite.config.js)
- [package.json](file://package.json)
- [local-api.mjs](file://local-api.mjs)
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
This document explains the build configuration system for the project, focusing on Vite setup, development server behavior, plugin integration, environment handling, and deployment configuration. It also documents the npm scripts used for development, building, linting, and previewing, and outlines how to extend or customize the build process.

## Project Structure
The build configuration is centered around a small set of files:
- Vite configuration defines plugins, environment loading, and dev server middleware.
- Package scripts define commands for development, building, linting, and preview.
- A local API middleware integrates with the dev server to proxy internal API routes during development.
- Deployment configuration sets up rewrites for static hosting and API routing.

```mermaid
graph TB
Dev["Developer"] --> Scripts["npm scripts<br/>dev/build/preview/lint"]
Scripts --> Vite["Vite CLI"]
Vite --> Config["vite.config.js"]
Config --> ReactPlugin["@vitejs/plugin-react"]
Config --> LocalApi["local-api.mjs middleware"]
LocalApi --> ApiFiles["api/*.js handlers"]
Vite --> Output["dist (production assets)"]
Output --> Hosting["Static Host / Vercel"]
Hosting --> Rewrites["vercel.json rewrites"]
```

**Diagram sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [package.json:6-10](file://package.json#L6-L10)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [package.json:1-41](file://package.json#L1-L41)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
- Vite configuration:
  - Uses the React plugin for JSX support.
  - Loads environment variables based on the current mode.
  - Injects selected environment variables into Node’s process.env during development.
  - Registers a custom middleware that serves local API endpoints only in development.
- Package scripts:
  - dev: starts the Vite development server.
  - build: produces production assets via Vite.
  - lint: runs ESLint.
  - preview: serves the built output locally.
- Local API middleware:
  - Intercepts requests under /api during development.
  - Validates method, content type, and body size.
  - Dynamically imports route handlers from api/*.js.
- Deployment configuration:
  - Rewrites /api/* to the corresponding serverless function path.
  - Fallback rewrite to index.html for client-side routing.

**Section sources**
- [vite.config.js:6-28](file://vite.config.js#L6-L28)
- [package.json:6-10](file://package.json#L6-L10)
- [local-api.mjs:23-91](file://local-api.mjs#L23-L91)
- [vercel.json:3-6](file://vercel.json#L3-L6)

## Architecture Overview
The build and runtime architecture connects the developer workflow, Vite toolchain, local API middleware, and deployment host.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant NPM as "npm scripts"
participant Vite as "Vite"
participant Cfg as "vite.config.js"
participant MW as "local-api.mjs"
participant API as "api/*.js"
participant Host as "Host/Vercel"
Dev->>NPM : run dev/build/preview
NPM->>Vite : execute command
Vite->>Cfg : load config
Cfg->>MW : register middleware (serve only)
Note over MW : In dev, intercept /api/* requests
MW->>API : dynamic import handler
API-->>MW : response
MW-->>Dev : JSON response
Vite->>Host : serve dist (build)
Host->>Host : apply vercel.json rewrites
```

**Diagram sources**
- [package.json:6-10](file://package.json#L6-L10)
- [vite.config.js:6-28](file://vite.config.js#L6-L28)
- [local-api.mjs:23-91](file://local-api.mjs#L23-L91)
- [vercel.json:3-6](file://vercel.json#L3-L6)

## Detailed Component Analysis

### Vite Configuration
- Plugin stack:
  - React plugin enables JSX transformation and HMR.
- Environment handling:
  - Loads env variables according to the active mode.
  - Whitelists specific keys and assigns them to process.env during development.
- Development server customization:
  - Custom middleware named “local-api” is applied only in serve mode.
  - The middleware proxies /api routes to dynamically imported handlers.

Key behaviors:
- Mode-aware environment loading ensures different .env.* files can be used per environment.
- Only whitelisted environment variables are exposed to the dev server, improving security.
- Middleware registration occurs within configureServer, ensuring it runs only when serving.

Customization points:
- Add more environment variables to the whitelist if needed.
- Extend the middleware to handle additional routes or authentication.
- Introduce additional Vite plugins for optimization or asset handling.

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)

### Local API Middleware
Responsibilities:
- Route matching for /api paths.
- HTTP method enforcement.
- Content-Type validation for POST requests.
- Body size limit enforcement.
- Dynamic loading of route handlers.
- Error responses for not found, method not allowed, invalid JSON, oversized payloads, and server errors.

Development-only behavior:
- The middleware is registered with apply: "serve", so it does not affect production builds.

Error handling flow:
- 404 for unknown routes.
- 405 for unsupported methods.
- 415 for non-JSON POST bodies.
- 413 for oversized request bodies.
- 400 for malformed JSON or invalid payload shape.
- 500 fallback when handler throws.

```mermaid
flowchart TD
Start(["Request received"]) --> CheckPath["Check path starts with /api"]
CheckPath --> |No| Next["Pass to next middleware"]
CheckPath --> |Yes| MatchRoute["Match route by pathname"]
MatchRoute --> |Not found| NotFound["404 Not Found"]
MatchRoute --> |Found| MethodCheck["Validate HTTP method"]
MethodCheck --> |Mismatch| MethodNotAllowed["405 Method Not Allowed"]
MethodCheck --> |OK| PostCheck{"Is POST?"}
PostCheck --> |No| LoadHandler["Load handler module"]
PostCheck --> |Yes| ContentType["Validate Content-Type is application/json"]
ContentType --> |Invalid| UnsupportedType["415 Unsupported Media Type"]
ContentType --> |Valid| ReadBody["Read and validate body size"]
ReadBody --> |Too large| PayloadTooLarge["413 Payload Too Large"]
ReadBody --> |OK| ParseBody["Parse JSON"]
ParseBody --> |Invalid| BadRequest["400 Bad Request"]
ParseBody --> |OK| LoadHandler
LoadHandler --> Handle["Invoke handler(req,res)"]
Handle --> Done(["Response sent"])
NotFound --> Done
MethodNotAllowed --> Done
UnsupportedType --> Done
PayloadTooLarge --> Done
BadRequest --> Done
```

**Diagram sources**
- [local-api.mjs:23-91](file://local-api.mjs#L23-L91)

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### Package Scripts
Available scripts:
- dev: Starts the Vite development server with hot module replacement and the local API middleware.
- build: Compiles the app to static assets using Vite’s production pipeline.
- lint: Runs ESLint across the codebase.
- preview: Serves the built output locally to verify production behavior.

Environment-specific usage:
- Use mode flags with Vite commands to load different environment files (for example, development vs production).
- Ensure required environment variables are present in the appropriate .env.* file for each mode.

**Section sources**
- [package.json:6-10](file://package.json#L6-L10)

### Deployment Configuration (Vercel)
Rewrite rules:
- /api/(.*) -> /api/$1 forwards API calls to serverless functions.
- /* -> /index.html handles client-side routing by falling back to the SPA entry point.

Implications:
- During production, the local API middleware is not active; API routes must be served by serverless functions or an external backend.
- Client-side routing works without server configuration due to the catch-all rewrite.

**Section sources**
- [vercel.json:3-6](file://vercel.json#L3-L6)

## Dependency Analysis
Build-time dependencies relevant to configuration:
- Vite core and the React plugin drive the build and dev server.
- The local API middleware depends on Node APIs and dynamically imports API handlers at runtime during development.
- Deployment relies on Vercel’s rewrite rules to route API and SPA traffic.

```mermaid
graph LR
Pkg["package.json"] --> ViteDep["vite (rolldown-vite)"]
Pkg --> ReactPlugin["@vitejs/plugin-react"]
ViteCfg["vite.config.js"] --> ReactPlugin
ViteCfg --> LocalApi["local-api.mjs"]
LocalApi --> ApiHandlers["api/*.js"]
Deploy["vercel.json"] --> Hosting["Vercel Runtime"]
```

**Diagram sources**
- [package.json:26-39](file://package.json#L26-L39)
- [vite.config.js:1-4](file://vite.config.js#L1-L4)
- [local-api.mjs:1-18](file://local-api.mjs#L1-L18)
- [vercel.json:3-6](file://vercel.json#L3-L6)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Performance Considerations
- Production build:
  - Vite uses Rollup under the hood to optimize and minify assets.
  - Code splitting is automatic for dynamic imports (including the local API handlers during development).
- Optimization options:
  - You can enable bundle analysis by adding a dedicated plugin to the Vite configuration.
  - Adjust compression, chunk sizing, and asset hashing through Vite’s build options if needed.
- Development performance:
  - The local API middleware adds minimal overhead and is only active in serve mode.
  - Keep the list of whitelisted environment variables minimal to reduce exposure.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables:
  - Ensure the correct .env.* file is loaded for the active mode.
  - Verify that variables are included in the whitelist in the Vite configuration.
- Local API not responding:
  - Confirm the request path matches one of the defined routes.
  - Validate the HTTP method and Content-Type for POST requests.
  - Check that the request body is valid JSON and within the size limit.
- Build succeeds but API fails in production:
  - Remember that the local API middleware is development-only.
  - Configure serverless functions or an external backend for /api routes.
  - Verify Vercel rewrites are correctly forwarding /api/* to your functions.

**Section sources**
- [vite.config.js:13-25](file://vite.config.js#L13-L25)
- [local-api.mjs:23-91](file://local-api.mjs#L23-L91)
- [vercel.json:3-6](file://vercel.json#L3-L6)

## Conclusion
The build configuration leverages Vite with the React plugin, a mode-aware environment loader, and a development-only local API middleware. Package scripts provide straightforward commands for development, building, linting, and previewing. For production, API routes should be implemented as serverless functions or hosted externally, with Vercel rewrites ensuring proper routing. To tailor the build further, extend the Vite configuration with additional plugins, adjust build options, and maintain strict control over environment variable exposure.

[No sources needed since this section summarizes without analyzing specific files]