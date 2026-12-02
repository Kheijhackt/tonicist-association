# Environment Setup

<cite>
**Referenced Files in This Document**
- [.env](file://.env)
- [.gitignore](file://.gitignore)
- [package.json](file://package.json)
- [eslint.config.js](file://eslint.config.js)
- [vite.config.js](file://vite.config.js)
- [vercel.json](file://vercel.json)
- [local-api.mjs](file://local-api.mjs)
- [api/admin-auth.js](file://api/admin-auth.js)
- [api/get-gist.js](file://api/get-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [api/update-visitCount.js](file://api/update-visitCount.js)
- [src/utils/api.js](file://src/utils/api.js)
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
This document explains how environment configuration and setup work in this project. It covers:
- Where and how environment variables are defined and consumed
- Local development vs production secrets management
- Deployment-specific configuration for Vercel
- ESLint configuration for consistent code quality across environments
- Development workflows and team collaboration guidelines

The goal is to help you set up a secure, reproducible local environment and understand how variables flow into the build and runtime.

## Project Structure
Environment-related files live at the repository root and within API handlers:
- .env defines runtime variables used by Node-side API handlers during development and serverless execution
- vite.config.js loads these variables during development and injects them into process.env for the local API middleware
- api/*.js handlers read process.env to call external services or validate credentials
- vercel.json configures deployment-time URL rewrites
- eslint.config.js enforces code quality rules consistently across environments

```mermaid
graph TB
A[".env"] --> B["vite.config.js"]
B --> C["local-api.mjs"]
C --> D["api/* handlers"]
D --> E["External APIs via process.env"]
F["vercel.json"] --> G["Vercel Runtime"]
H["eslint.config.js"] --> I["ESLint CLI"]
J["package.json scripts"] --> I
```

**Diagram sources**
- [.env:1-7](file://.env#L1-L7)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [package.json:1-41](file://package.json#L1-L41)

**Section sources**
- [.env:1-7](file://.env#L1-L7)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [package.json:1-41](file://package.json#L1-L41)

## Core Components
- Environment variables:
  - Defined in .env
  - Loaded by Vite during development and injected into process.env for the local API middleware
  - Consumed by Node-side API handlers
- Local API middleware:
  - Routes /api/* requests to handler modules
  - Enforces content-type, body size limits, and method checks
- ESLint:
  - Flat config with recommended rules, React hooks, and refresh plugin
  - Ignores dist and allows uppercase/underscore unused vars pattern
- Deployment:
  - vercel.json rewrites /api/* to serverless functions and routes all other paths to index.html

Key responsibilities:
- .env: Store service URLs, tokens, and secrets
- vite.config.js: Load env and expose variables to local API handlers
- local-api.mjs: Provide a dev-only API gateway
- api/*: Read process.env and call external services or validate credentials
- eslint.config.js: Enforce consistent code style and safety rules
- package.json: Provide scripts for dev, build, lint, preview

**Section sources**
- [.env:1-7](file://.env#L1-L7)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [package.json:1-41](file://package.json#L1-L41)

## Architecture Overview
The environment configuration flows from .env into the Vite dev server, then into the local API middleware and handlers. In production on Vercel, environment variables are provided through the platform’s secret management and consumed directly by serverless functions.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Vite as "Vite Dev Server"
participant Env as ".env"
participant MW as "local-api.mjs"
participant Handler as "api/* handlers"
participant Ext as "External Services"
Dev->>Vite : npm run dev
Vite->>Env : loadEnv(mode, envDir, "")
Vite->>Vite : Inject selected keys into process.env
Dev->>MW : GET/POST /api/*
MW->>Handler : Route request to handler module
Handler->>Ext : fetch(process.env.*URL*)
Ext-->>Handler : Response
Handler-->>MW : JSON result
MW-->>Dev : HTTP response
```

**Diagram sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [.env:1-7](file://.env#L1-L7)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Detailed Component Analysis

### Environment Variables and Security
- Variable definitions:
  - Service endpoints for visit count and content
  - Admin password for authentication
  - GitHub token and Gist ID for content operations
  - Groq API key for assistant responses
- Security practices:
  - .env is ignored by Git to prevent accidental leaks
  - Secrets should be provided per environment (local, CI, production)
  - Avoid logging sensitive values; use error messages that do not include secrets
  - Rotate tokens regularly and restrict access to repositories containing .env

Variable usage in handlers:
- Content API URL is read by the gist handler
- Visit count endpoints read their respective URLs
- Admin password is validated server-side

Best practices:
- Keep .env out of version control
- Use environment-specific files like .env.local for developer overrides
- On Vercel, add secrets in the dashboard or CI pipeline
- Validate presence of required variables before calling external services

**Section sources**
- [.env:1-7](file://.env#L1-L7)
- [.gitignore:1-29](file://.gitignore#L1-L29)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### Vite Configuration and Local API Middleware
- Vite loads environment variables during development and injects a curated list into process.env for the local API middleware
- The local API middleware:
  - Accepts only /api/* routes
  - Validates content type and body size for POST requests
  - Dynamically imports handler modules
  - Returns standardized error responses for missing routes, wrong methods, invalid JSON, and oversized bodies

```mermaid
flowchart TD
Start(["Request to /api/*"]) --> CheckPath["Check path starts with /api/"]
CheckPath --> |No| Next["Pass to next middleware"]
CheckPath --> |Yes| FindRoute["Find route definition"]
FindRoute --> Found{"Route found?"}
Found --> |No| NotFound["Return 404"]
Found --> |Yes| MethodCheck{"Method matches?"}
MethodCheck --> |No| MethodNotAllowed["Return 405"]
MethodCheck --> |Yes| PostCheck{"Is POST?"}
PostCheck --> |Yes| BodyParse["Validate content-type and parse JSON"]
BodyParse --> ParseOk{"Valid JSON object?"}
ParseOk --> |No| BadRequest["Return 400 or 415"]
ParseOk --> |Yes| InvokeHandler["Invoke handler module"]
PostCheck --> |No| InvokeHandler
InvokeHandler --> Done(["Response"])
```

**Diagram sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### API Handlers and Environment Consumption
- get-gist.js reads CONTENT_API and proxies the gist content
- get-visitCount.js and update-visitCount.js read their respective visit count URLs
- admin-auth.js validates ADMIN_PASSWORD against the incoming request body

Error handling patterns:
- Missing environment variables return explicit errors
- Network failures return status codes and messages
- Invalid input returns appropriate HTTP status codes

```mermaid
sequenceDiagram
participant Client as "Client"
participant MW as "local-api.mjs"
participant Handler as "api/get-gist.js"
participant Ext as "CONTENT_API"
Client->>MW : GET /api/get-gist
MW->>Handler : Invoke handler
Handler->>Ext : fetch(CONTENT_API)
Ext-->>Handler : JSON data
Handler-->>MW : 200 OK
MW-->>Client : JSON data
```

**Diagram sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)

**Section sources**
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

### ESLint Configuration for Code Quality
- Uses flat config format
- Extends recommended rules for JavaScript, React Hooks, and Vite Refresh
- Configures browser globals and JSX support
- Allows unused variables matching an uppercase/underscore pattern to reduce noise for constants
- Ignores generated output directories

Team guidelines:
- Run linting locally before committing
- Fix warnings and errors reported by ESLint
- Do not disable rules without justification

**Section sources**
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)

### Deployment Configuration (Vercel)
- Rewrites /api/* to corresponding serverless functions
- All other routes fall back to index.html for client-side routing
- Environment variables must be configured in the Vercel dashboard or CI pipeline

Collaboration tips:
- Document required secrets in the repository README or internal wiki
- Add CI steps to validate that required variables exist before deploy
- Use Vercel environments (development, preview, production) to isolate secrets

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Dependency Analysis
Environment variables are consumed by Node-side API handlers. The Vite dev server injects a subset of variables into process.env for the local API middleware. Frontend utilities can call the local API endpoints, which then proxy to external services using environment-provided URLs.

```mermaid
graph LR
Env[".env"] --> Vite["vite.config.js"]
Vite --> MW["local-api.mjs"]
MW --> H1["api/get-gist.js"]
MW --> H2["api/get-visitCount.js"]
MW --> H3["api/update-visitCount.js"]
MW --> H4["api/admin-auth.js"]
H1 --> Ext1["CONTENT_API"]
H2 --> Ext2["GET_VISIT_COUNT_API"]
H3 --> Ext3["UPDATE_VISIT_COUNT_API"]
H4 --> Sec["ADMIN_PASSWORD"]
```

**Diagram sources**
- [.env:1-7](file://.env#L1-L7)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

**Section sources**
- [.env:1-7](file://.env#L1-L7)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

## Performance Considerations
- Keep environment variable lookups minimal in hot paths; they are cheap but avoid unnecessary repeated parsing
- Validate required variables early to fail fast with clear errors
- Limit request body sizes in the local API middleware to protect resources
- Cache external responses where appropriate at the API layer to reduce latency

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables:
  - Ensure .env contains required keys
  - Confirm Vite injects variables into process.env during development
  - Verify Vercel has secrets configured for production
- API endpoint errors:
  - Check that CONTENT_API, GET_VISIT_COUNT_API, UPDATE_VISIT_COUNT_API are valid URLs
  - Inspect network logs for failed fetches and status codes
- Authentication failures:
  - Confirm ADMIN_PASSWORD is set and matches the client request
- Linting errors:
  - Run npm run lint and fix reported issues
  - Adjust ignore patterns only when justified

Operational checks:
- Use npm run dev to start the local server
- Use npm run build to produce optimized assets
- Use npm run preview to test the built output locally
- Use npm run lint to enforce code quality

**Section sources**
- [.env:1-7](file://.env#L1-L7)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [api/update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [api/admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [package.json:1-41](file://package.json#L1-L41)

## Conclusion
This project uses a straightforward environment configuration model:
- .env holds secrets and service URLs
- Vite injects selected variables into process.env for the local API middleware
- API handlers consume process.env to interact with external services
- ESLint ensures consistent code quality across environments
- Vercel handles deployment-time secrets and URL rewrites

Follow the security best practices outlined here to keep secrets safe and ensure reliable behavior across local, CI, and production environments.

[No sources needed since this section summarizes without analyzing specific files]