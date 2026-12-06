# Build Configuration & Development Setup

<cite>
**Referenced Files in This Document**
- [vite.config.js](file://vite.config.js)
- [package.json](file://package.json)
- [eslint.config.js](file://eslint.config.js)
- [local-api.mjs](file://local-api.mjs)
- [server.cjs](file://server.cjs)
- [vercel.json](file://vercel.json)
- [README.md](file://README.md)
- [tests/local-api.test.mjs](file://tests/local-api.test.mjs)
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
This document explains the build configuration and development environment setup for the Tonicist Association Website using Vite. It covers the Vite configuration, local API middleware, development server behavior, ESLint rules, scripts, testing integration, production build behavior, deployment configuration on Vercel, environment variables, and troubleshooting guidance.

## Project Structure
The project is a React application built with Vite. The key files for build and development are:
- vite.config.js: Vite configuration and plugin setup
- package.json: Scripts and dependencies
- eslint.config.js: Code quality rules
- local-api.mjs: Local API middleware used during development
- server.cjs: Standalone lightweight HTTP server (legacy or alternative)
- vercel.json: Deployment routing for Vercel
- README.md: Local development notes
- tests/local-api.test.mjs: Tests for the local API adapter

```mermaid
graph TB
A["Developer"] --> B["Vite Dev Server<br/>vite.config.js"]
B --> C["React Plugin<br/>@vitejs/plugin-react"]
B --> D["Local API Middleware<br/>local-api.mjs"]
D --> E["API Handlers<br/>api/*.js"]
B --> F["Browser App<br/>src/*"]
G["Vercel Runtime"] --> H["Rewrites<br/>vercel.json"]
H --> I["Serverless API Handlers<br/>api/*.js"]
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [vercel.json:3-6](file://vercel.json#L3-L6)

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)

## Core Components
- Vite configuration: Defines plugins, environment loading, and a custom middleware to serve local API endpoints during development.
- Local API middleware: Routes /api/* requests to handler modules under api/, validates request bodies, and returns standardized JSON responses.
- Package scripts: Provide commands for development, building, linting, and previewing the production build.
- ESLint configuration: Enforces recommended rules, React Hooks best practices, and Vite refresh compatibility.
- Testing: Uses Node’s test runner to spin up a Vite server and validate local API behavior against mock upstream services.

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [package.json:6-11](file://package.json#L6-L11)
- [eslint.config.js:1-29](file://eslint.config.js#L1-L29)
- [tests/local-api.test.mjs:1-84](file://tests/local-api.test.mjs#L1-L84)

## Architecture Overview
The development workflow uses Vite as the dev server. A custom Vite plugin loads environment variables and mounts the local API middleware. During development, client-side code calls /api/* endpoints, which are handled locally by the middleware that delegates to handler modules. In production, Vercel rewrites /api/* to serverless functions defined in the api/ directory.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant MW as "Local API Middleware"
participant Handler as "API Handler Module"
participant Upstream as "External Services"
Browser->>Vite : GET /api/get-gist
Vite->>MW : Route match /api/*
MW->>Handler : Load and call handler(req, res)
Handler->>Upstream : Fetch content via CONTENT_API
Upstream-->>Handler : JSON payload
Handler-->>MW : Response object
MW-->>Browser : JSON response
```

**Diagram sources**
- [vite.config.js:9-27](file://vite.config.js#L9-L27)
- [local-api.mjs:23-91](file://local-api.mjs#L23-L91)

## Detailed Component Analysis

### Vite Configuration
- Plugins:
  - React plugin for JSX support and fast refresh.
  - Custom plugin named local-api that runs only during development (apply: "serve").
- Environment variables:
  - Loads env variables from the configured envDir and injects them into process.env for the middleware and handlers.
  - Keys include CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GROQ_API_KEY.
- Development server:
  - Mounts localApiMiddleware to handle /api/* routes.
  - No explicit proxy configuration; instead, local API endpoints are served directly by the middleware.

```mermaid
flowchart TD
Start(["Vite start"]) --> LoadEnv["Load .env variables"]
LoadEnv --> ApplyPlugin["Apply 'local-api' plugin"]
ApplyPlugin --> MountMW["Mount localApiMiddleware"]
MountMW --> ServeRoutes["Serve /api/* via handlers"]
ServeRoutes --> End(["Dev server running"])
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)

### Local API Middleware
- Routing:
  - Maps specific /api/* paths to handler modules under api/.
  - Supports GET and POST methods per route.
- Request validation:
  - POST requires Content-Type: application/json.
  - Limits body size to 4 MB.
  - Parses JSON safely and validates structure.
- Error handling:
  - Returns 404 for unknown routes.
  - Returns 405 for wrong HTTP method.
  - Returns 415 for unsupported media type.
  - Returns 413 for oversized payloads.
  - Returns 400 for invalid JSON or non-object payloads.
  - Catches handler errors and returns 500 if headers not yet sent.
- Response helpers:
  - Adds status() and json() helpers to Node’s res object for Express-like usage.

```mermaid
flowchart TD
Req["Incoming /api/* request"] --> CheckPath{"Path matches route?"}
CheckPath --> |No| NotFound["404 Not Found"]
CheckPath --> |Yes| CheckMethod{"Method allowed?"}
CheckMethod --> |No| MethodNotAllowed["405 Method Not Allowed"]
CheckMethod --> |Yes| IsPost{"POST request?"}
IsPost --> |No| CallHandler["Call handler(req,res)"]
IsPost --> |Yes| ValidateBody["Validate Content-Type and parse JSON"]
ValidateBody --> BodyValid{"Body valid?"}
BodyValid --> |No| BadRequest["400 Bad Request"]
BodyValid --> |Yes| SizeCheck{"Size <= 4MB?"}
SizeCheck --> |No| PayloadTooLarge["413 Payload Too Large"]
SizeCheck --> |Yes| CallHandler
CallHandler --> Done["Response sent"]
```

**Diagram sources**
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [local-api.mjs:23-91](file://local-api.mjs#L23-L91)

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### Package Scripts and Tooling
- Scripts:
  - dev: Starts Vite dev server.
  - build: Builds the app for production.
  - lint: Runs ESLint across the project.
  - preview: Serves the built output locally.
- Dependencies:
  - React ecosystem and UI libraries.
  - Vite with rolldown-vite override.
  - ESLint with React hooks and refresh plugins.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

### ESLint Configuration
- Extends:
  - @eslint/js recommended rules.
  - react-hooks recommended rules.
  - react-refresh rules for Vite.
- Language options:
  - ECMAScript 2020 globals for browser.
  - JSX enabled with module source type.
- Rules:
  - no-unused-vars ignores constants following UPPER_SNAKE_CASE pattern.

**Section sources**
- [eslint.config.js:1-29](file://eslint.config.js#L1-L29)

### Testing Integration
- Test runner:
  - Uses Node’s built-in test runner.
- Test scope:
  - Spins up a real Vite server with the project’s config.
  - Mocks external services to validate local API behavior.
- Assertions:
  - Verifies successful responses for content and visit count endpoints.
  - Validates authentication flows and error cases (invalid JSON, too large body, wrong method).
- Execution:
  - Run via node --test tests/local-api.test.mjs.

```mermaid
sequenceDiagram
participant Runner as "Node Test Runner"
participant ViteTest as "Vite Server (test)"
participant Client as "Test Client"
participant Upstream as "Mock Upstream"
Runner->>ViteTest : createViteServer(configFile)
ViteTest-->>Runner : listening
Client->>ViteTest : GET /api/get-gist
ViteTest->>Upstream : Forward to CONTENT_API
Upstream-->>Client : { home : { title : "Test" } }
Client->>ViteTest : POST /api/admin-auth
ViteTest-->>Client : { authenticated : true }
Client->>ViteTest : Invalid requests
ViteTest-->>Client : 4xx/5xx responses
```

**Diagram sources**
- [tests/local-api.test.mjs:12-31](file://tests/local-api.test.mjs#L12-L31)
- [tests/local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)

**Section sources**
- [tests/local-api.test.mjs:1-84](file://tests/local-api.test.mjs#L1-L84)

### Production Build and Deployment
- Build:
  - npm run build invokes Vite to produce optimized static assets.
- Preview:
  - npm run preview serves the built output locally.
- Deployment:
  - vercel.json defines rewrites:
    - /api/(.*) -> /api/$1 to route API requests to serverless functions.
    - All other routes -> /index.html for SPA routing.
- Note:
  - The README indicates that Vercel continues to run the handlers in production.

```mermaid
graph LR
Dev["npm run build"] --> Dist["dist/"]
Dist --> Vercel["Vercel Deploy"]
Vercel --> Rewrite["Rewrite /api/* to serverless handlers"]
Vercel --> SPA["Rewrite /* to index.html"]
```

**Diagram sources**
- [vercel.json:3-6](file://vercel.json#L3-L6)

**Section sources**
- [package.json:6-11](file://package.json#L6-L11)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [README.md:5-10](file://README.md#L5-L10)

### Legacy Server Alternative
- server.cjs provides a minimal HTTP server with a visitor count endpoint and static file serving.
- It is separate from the Vite-based development flow but demonstrates a simple Node server approach.

**Section sources**
- [server.cjs:1-57](file://server.cjs#L1-L57)

## Dependency Analysis
- Vite depends on:
  - @vitejs/plugin-react for React support.
  - local-api.mjs for development-time API handling.
- The local API middleware depends on:
  - Handler modules under api/*.js.
- ESLint depends on:
  - @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals.

```mermaid
graph TB
Vite["vite.config.js"] --> ReactPlugin["@vitejs/plugin-react"]
Vite --> LocalMW["local-api.mjs"]
LocalMW --> ApiHandlers["api/*.js"]
Lint["eslint.config.js"] --> JsRules["@eslint/js"]
Lint --> ReactHooks["react-hooks plugin"]
Lint --> Refresh["react-refresh plugin"]
```

**Diagram sources**
- [vite.config.js:1-4](file://vite.config.js#L1-L4)
- [local-api.mjs:3-19](file://local-api.mjs#L3-L19)
- [eslint.config.js:1-5](file://eslint.config.js#L1-L5)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [eslint.config.js:1-29](file://eslint.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

## Performance Considerations
- Development performance:
  - Fast refresh is enabled via the React plugin and ESLint refresh rules.
  - Local API middleware avoids network overhead by serving handlers locally.
- Build optimizations:
  - Vite produces optimized production bundles automatically.
  - Consider enabling bundle analysis by adding a dedicated analyzer plugin if needed.
- Asset optimization:
  - Vite handles minification and asset hashing out of the box.
- Memory and body limits:
  - Local API enforces a 4 MB body limit to prevent excessive memory usage.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Environment variables not loaded:
  - Ensure .env contains required keys and restart Vite after changes.
  - Keys include CONTENT_API, ADMIN_PASSWORD, GIST_ID, GITHUB_TOKEN, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API, GROQ_API_KEY.
- Local API returning 404:
  - Verify the path starts with /api/ and matches a registered route.
- Local API returning 405:
  - Use the correct HTTP method for the endpoint.
- Local API returning 415:
  - Set Content-Type: application/json for POST requests.
- Local API returning 400:
  - Ensure the request body is valid JSON and an object.
- Local API returning 413:
  - Reduce request body size below 4 MB.
- Authentication failures:
  - Confirm ADMIN_PASSWORD is set and matches the expected value.
- External service connectivity:
  - Verify CONTENT_API, GET_VISIT_COUNT_API, and UPDATE_VISIT_COUNT_API point to reachable services.
- Running tests:
  - Execute node --test tests/local-api.test.mjs to validate local API behavior with mocked upstreams.

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [local-api.mjs:23-91](file://local-api.mjs#L23-L91)
- [tests/local-api.test.mjs:39-83](file://tests/local-api.test.mjs#L39-L83)

## Conclusion
The project uses Vite with a React plugin and a custom local API middleware to provide a seamless development experience. Environment variables are injected at runtime, and the local API mirrors production behavior for endpoints under /api/*. ESLint ensures code quality, while Node’s test runner validates the local API contract. For production, Vercel rewrites API routes to serverless functions and serves the SPA via index.html. Following the troubleshooting steps and adhering to the documented environment and script conventions will help maintain a smooth development workflow.