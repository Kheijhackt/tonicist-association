# Code Standards & Organization

<cite>
**Referenced Files in This Document**
- [eslint.config.js](file://eslint.config.js)
- [package.json](file://package.json)
- [README.md](file://README.md)
- [copilot-instructions.md](file://.github/copilot-instructions.md)
- [vite.config.js](file://vite.config.js)
- [main.jsx](file://src/main.jsx)
- [App.jsx](file://src/App.jsx)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [api.js](file://src/utils/api.js)
- [linksCleaner.js](file://src/utils/linksCleaner.js)
- [index.css](file://src/index.css)
- [NavigationBar.jsx](file://src/components/NavigationBar.jsx)
- [Home.jsx](file://src/views/Home.jsx)
- [RecitalCard.jsx](file://src/components/RecitalCard.jsx)
- [CollapsibleList.jsx](file://src/components/CollapsibleList.jsx)
- [EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Code Standards and ESLint Rules](#code-standards-and-eslint-rules)
4. [Naming Conventions](#naming-conventions)
5. [React Component Patterns](#react-component-patterns)
6. [State Management Approach](#state-management-approach)
7. [File Organization Strategy](#file-organization-strategy)
8. [Styling Guidelines](#styling-guidelines)
9. [JavaScript Best Practices](#javascript-best-practices)
10. [API and Data Flow Standards](#api-and-data-flow-standards)
11. [Admin and Editor Patterns](#admin-and-editor-patterns)
12. [Documentation Requirements](#documentation-requirements)
13. [Code Review Checklist](#code-review-checklist)
14. [Commit Message Conventions](#commit-message-conventions)
15. [Troubleshooting Guide](#troubleshooting-guide)
16. [Conclusion](#conclusion)

## Introduction
This document defines the code standards, project organization principles, and development workflow for the Tonicist Association website. It explains how ESLint is configured, how components and files should be named, how React components are structured, how state is managed, and how styling is organized. It also provides guidelines for JSX formatting, CSS usage, JavaScript best practices, API integration, admin editor patterns, documentation requirements, code review checklists, and commit message conventions.

The repository is a client-rendered React application built with Vite and deployed to Vercel. Public content and the admin panel share one GitHub Gist JSON document as their source of truth. The application uses functional components, hooks, React Router DOM 7, Bootstrap/React Bootstrap, MUI, Emotion, and global CSS variables.

**Section sources**
- [README.md:1-21](file://README.md#L1-L21)
- [copilot-instructions.md:1-45](file://.github/copilot-instructions.md#L1-L45)

## Project Structure
The project follows a feature-aware layout:

- `src/main.jsx` mounts the app under `React.StrictMode`.
- `src/App.jsx` loads site content, increments visit count, provides `ContentContext`, defines routes, and controls global loading and announcement UI.
- `src/views/` contains route-level pages.
- `src/components/` contains shared public-site components.
- `src/views/admin/components/` contains editors for Gist-backed content sections.
- `src/utils/` contains app-wide context and utility modules.
- `src/styles/` contains component-specific styles; `src/index.css` and `src/App.css` contain global styles.
- `api/` contains serverless endpoints.
- `local-api.mjs` and `vite.config.js` provide a development-only adapter for the same API handlers.
- `public/` holds static assets.
- `index.html` is the Vite SPA shell.
- `vercel.json` configures `/api/*` routing and SPA fallback.

```mermaid
graph TB
Entry["src/main.jsx"] --> App["src/App.jsx"]
App --> Router["React Router DOM Routes"]
App --> Context["src/utils/ContentContext.js"]
App --> NavBar["src/components/NavigationBar.jsx"]
App --> Views["src/views/*"]
Views --> Components["src/components/*"]
Views --> AdminEditors["src/views/admin/components/*"]
Utils["src/utils/*"] --> Views
Utils --> Components
Styles["src/index.css<br/>src/App.css<br/>src/styles/*"] --> App
Styles --> Components
Styles --> Views
```

**Diagram sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

**Section sources**
- [copilot-instructions.md:7-23](file://.github/copilot-instructions.md#L7-L23)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [main.jsx:1-11](file://src/main.jsx#L1-L11)

## Code Standards and ESLint Rules
ESLint is configured using the flat config format. The configuration:

- Applies to `**/*.{js,jsx}`.
- Extends recommended rules from `@eslint/js`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh`.
- Uses ECMAScript 2020 globals and enables JSX parsing through parser options.
- Overrides unused variable detection to allow uppercase or underscore-prefixed unused variables.

Recommended practices derived from this configuration:

- Write modern JavaScript (ECMAScript 2020+).
- Use ES modules.
- Follow React Hooks linting rules.
- Keep unused variables meaningful or prefix them according to the ignore pattern.
- Do not disable ESLint rules without a concrete reason.

```mermaid
flowchart TD
Start["ESLint Configuration"] --> Files["Files: js, jsx"]
Files --> Extends["Extends: js.recommended,<br/>react-hooks.recommended,<br/>react-refresh.vite"]
Extends --> Parser["Parser Options:<br/>ECMAScript latest,<br/>JSX enabled,<br/>module source type"]
Parser --> Globals["Globals: browser"]
Globals --> Rules["Rules: no-unused-vars ignores<br/>uppercase/underscore vars"]
```

**Diagram sources**
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)

**Section sources**
- [eslint.config.js:1-30](file://eslint.config.js#L1-L30)
- [copilot-instructions.md:136-146](file://.github/copilot-instructions.md#L136-L146)

## Naming Conventions
Follow these naming conventions consistently:

| Area | Convention | Examples |
| --- | --- | --- |
| React components | Default exports, PascalCase filenames | `NavigationBar.jsx`, `RecitalCard.jsx` |
| Utility modules | Descriptive lowercase filenames | `api.js`, `linksCleaner.js` |
| Variables and functions | camelCase | `visitCount`, `getVisitCount` |
| Constants | UPPER_SNAKE_CASE when appropriate | Environment variables and configuration constants |
| CSS classes | Prefer global CSS variables and Bootstrap/MUI class names; avoid ad hoc class proliferation | Use existing global styles where possible |
| Route paths | Lowercase kebab-style paths | `/events`, `/performances`, `/resources` |
| API endpoints | Relative `/api/*` paths | `/api/get-gist`, `/api/update-visitCount` |

The repository explicitly prefers default exports for React components and named exports for utilities.

**Section sources**
- [copilot-instructions.md:136-141](file://.github/copilot-instructions.md#L136-L141)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [api.js:1-27](file://src/utils/api.js#L1-L27)

## React Component Patterns
Components should follow these patterns:

- Functional components with hooks.
- Default exports for components.
- Props defined clearly and used directly in render logic.
- Avoid duplicating state that can be derived from props or context.
- Keep effects limited to synchronization and external side effects.
- Use stable list keys when rendering lists.
- Reuse shared components instead of creating new ones for small problems.

Example patterns present in the codebase:

- `RecitalCard.jsx` demonstrates a focused presentational component with props, inline styles, accessibility attributes, and event handling.
- `CollapsibleList.jsx` demonstrates a reusable list component with local state, field mapping, conditional rendering, and PDF embedding.
- `NavigationBar.jsx` demonstrates composition of third-party UI primitives with React Router links and global styles.

```mermaid
classDiagram
class RecitalCard {
+string videoId
+string title
+string date
+function onClick
+render()
}
class CollapsibleList {
+Array items
+Object fieldMap
-number openIndex
+toggleDropdown(index)
+render()
}
class NavigationBar {
+render()
}
RecitalCard <.. CollapsibleList : "reused by views"
NavigationBar <.. App : "used by root layout"
```

**Diagram sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

**Section sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [copilot-instructions.md:136-146](file://.github/copilot-instructions.md#L136-L146)

## State Management Approach
The application uses a layered approach:

- Global content is provided through `ContentContext`.
- `App.jsx` fetches content once on mount and wraps routed components with the provider.
- Views read content through `useContext(ContentContext)`.
- Local page state handles UI concerns such as loading indicators, error states, and temporary user input.
- Admin editors maintain local copies of sections and update immutable nested objects before saving.

```mermaid
sequenceDiagram
participant Main as "src/main.jsx"
participant App as "src/App.jsx"
participant Context as "src/utils/ContentContext.js"
participant View as "View Component"
Main->>App : Mount App under StrictMode
App->>App : Fetch /api/get-gist
App-->>Context : Provide contents via ContentContext.Provider
View->>Context : useContext(ContentContext)
View->>View : Manage local UI state
```

**Diagram sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)
- [App.jsx:20-86](file://src/App.jsx#L20-L86)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

**Section sources**
- [App.jsx:20-86](file://src/App.jsx#L20-L86)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [copilot-instructions.md:47-52](file://.github/copilot-instructions.md#L47-L52)

## File Organization Strategy
Use the following file organization strategy:

- Put route-level page composition in `src/views/`.
- Put reusable UI in `src/components/`.
- Put app-wide data contracts and providers in `src/utils/`.
- Put helper utilities in `src/utils/` and reuse them rather than duplicating logic.
- Put component-specific styles in `src/styles/` when needed, but prefer global CSS variables and existing global styles first.
- Keep server secrets only in `api/` and environment configuration; never put secrets in `src/`.

```mermaid
graph LR
Views["src/views/*"] --> SharedComponents["src/components/*"]
Views --> Utils["src/utils/*"]
SharedComponents --> Utils
Styles["src/styles/*"] --> SharedComponents
Styles --> Views
AppLayout["src/App.jsx"] --> Views
AppLayout --> SharedComponents
```

**Diagram sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

**Section sources**
- [copilot-instructions.md:7-23](file://.github/copilot-instructions.md#L7-L23)
- [copilot-instructions.md:136-146](file://.github/copilot-instructions.md#L136-L146)

## Styling Guidelines
The established styling approach is:

- Use global CSS variables from `src/index.css`.
- Use plain CSS and some inline styles.
- Avoid introducing CSS modules or Tailwind unless explicitly required.
- Reuse the shared palette: green primary, green secondary, green light, green dark, white, background, text colors, border color, shadow soft, and Nunito font.
- Respect global heading, button, input, textarea, image, link, and list behavior.
- Preserve responsive behavior with flex wrapping, Bootstrap breakpoints, `clamp()`, and media queries.
- Reuse shared components like `CollapsibleList`, `DisplayGallery`, `RecitalCard`, `RecitalModal`, `DisplayAlert`, and `LoadingModal` when their behavior fits.

```mermaid
flowchart TD
Design["Design Intent"] --> Palette["Global CSS Variables"]
Palette --> BaseStyles["Base Tag Styles"]
BaseStyles --> Components["Component Inline Styles"]
Components --> Responsive["Responsive Layouts"]
Responsive --> ExistingUI["Bootstrap / React Bootstrap / MUI"]
```

**Diagram sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [copilot-instructions.md:126-134](file://.github/copilot-instructions.md#L126-L134)

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [copilot-instructions.md:126-134](file://.github/copilot-instructions.md#L126-L134)

## JavaScript Best Practices
Adopt these JavaScript practices:

- Use functional components and hooks.
- Derive render-time values from props or context instead of duplicating them in state.
- Keep effects limited to synchronization and external side effects.
- Use immutable updates and stable list keys.
- Avoid index-based keys when a stable content value exists.
- Keep API and external-link behavior in focused modules.
- Reuse `src/utils/api.js` or `linksCleaner.js` when appropriate.
- Follow ESLint and do not disable rules without justification.
- Use JSDoc comments for non-obvious constraints; trivial code does not require documentation.

The existing `api.js` module shows a simple fetch wrapper with error logging and null return on failure.

**Section sources**
- [copilot-instructions.md:136-146](file://.github/copilot-instructions.md#L136-L146)
- [api.js:1-27](file://src/utils/api.js#L1-L27)

## API and Data Flow Standards
Frontend requests must use relative `/api/*` paths so Vercel rewrites work in production.

Key runtime behaviors:

- `App.jsx` fetches `/api/get-gist?timestamp=${Date.now()}` before rendering routed content.
- `App.jsx` calls `/api/update-visitCount` once on mount.
- Views may fetch additional data, such as visit counts, while respecting error states.
- Serverless handlers enforce HTTP methods, validate request data, handle upstream failures, and return JSON.
- Secrets belong only in server-side environment variables.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant App as "src/App.jsx"
participant API as "/api/*"
participant Service as "External Service"
Browser->>App : Load page
App->>API : GET /api/get-gist
API->>Service : Read content
Service-->>API : JSON content
API-->>App : JSON content
App->>API : POST /api/update-visitCount
API->>Service : Update counter
Service-->>API : Success
API-->>App : Response
```

**Diagram sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

**Section sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [copilot-instructions.md:105-118](file://.github/copilot-instructions.md#L105-L118)

## Admin and Editor Patterns
Admin editors follow these patterns:

- Hold a local copy of fetched content.
- Edit one section at a time.
- Use controlled inputs.
- Perform immutable updates, including nested object updates.
- Save the complete content object after authentication.
- Never expose secrets to client code, browser storage, or committed environment files.

`EventsEditor.jsx` demonstrates controlled inputs and immutable updates, including converting a datetime-local value into the expected timezone format.

```mermaid
flowchart TD
Start["Open Admin Section"] --> LoadLocal["Load Local Copy of Section"]
LoadLocal --> EditInput["Controlled Input Change"]
EditInput --> ImmutableUpdate["Create New Object Copy"]
ImmutableUpdate --> Validate["Validate Field Format"]
Validate --> SaveAll["Save All Changes"]
SaveAll --> Auth["Server Authentication"]
Auth --> Persist["Persist Full Content"]
```

**Diagram sources**
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [copilot-instructions.md:97-103](file://.github/copilot-instructions.md#L97-L103)

**Section sources**
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [copilot-instructions.md:97-103](file://.github/copilot-instructions.md#L97-L103)

## Documentation Requirements
New features and changes should include:

- Clear comments explaining non-obvious constraints.
- JSDoc for helpers and components where it adds clarity.
- Updates to the Copilot instructions when changes affect routes, schema, admin editors, API endpoints, environment variables, deployment architecture, build tooling, major dependencies, core UI conventions, data flow, or assistant grounding.
- Validation notes for high-risk changes, especially when there is no general test suite.
- A brief summary of what changed in the final response.

**Section sources**
- [copilot-instructions.md:146-162](file://.github/copilot-instructions.md#L146-L162)

## Code Review Checklist
Before approving a change, verify:

- Does the change follow ESLint rules?
- Are React components functional and hook-based?
- Are default exports used for components and named exports for utilities?
- Are filenames and variable names consistent with conventions?
- Is state management minimal and derived where possible?
- Are effects limited to synchronization and external side effects?
- Are immutable updates used for nested state?
- Are API calls relative and secure?
- Are secrets kept out of client code and committed files?
- Are global CSS variables reused instead of introducing conflicting styles?
- Are responsive layouts checked on desktop and mobile?
- Are affected routes, navigation, and content contracts updated together?
- Has lint and build been run for JavaScript/JSX changes?
- Has the directly affected behavior been validated?

**Section sources**
- [copilot-instructions.md:136-155](file://.github/copilot-instructions.md#L136-L155)

## Commit Message Conventions
Although explicit commit message templates are not defined in the repository, the change discipline implies:

- Make the smallest coherent change that fixes the root issue.
- Do not refactor unrelated UI or endpoint code just because it is nearby.
- Preserve user changes and untracked work.
- Treat generated or machine-managed files as such.
- Validate directly affected behavior first.
- Run lint and build for JavaScript/JSX changes.
- Summarize what changed in the final response.

A practical convention aligned with this discipline is:

- Use concise, action-oriented subject lines.
- Reference the affected area: `views`, `components`, `utils`, `api`, `styles`.
- Explain why the change was made when the intent is not obvious.
- Avoid mixing unrelated refactors with bug fixes.

**Section sources**
- [copilot-instructions.md:148-155](file://.github/copilot-instructions.md#L148-L155)

## Troubleshooting Guide
Common issues and resolutions:

- **ESLint errors**: Run `npm run lint` and fix violations instead of disabling rules.
- **Build failures**: Run `npm run build` and inspect the failing module.
- **Development API not working**: Restart Vite after changing `.env`; the dev adapter loads server environment variables without exposing them to the client.
- **Content not loading**: Check `/api/get-gist` response and ensure the timestamp query parameter bypasses stale content.
- **Visit count not updating**: Verify `/api/update-visitCount` and error handling in `App.jsx`.
- **Admin save fails**: Ensure authentication succeeds and secrets are configured server-side.
- **Styling conflicts**: Prefer global CSS variables and existing global styles before adding overrides.

Relevant commands:

- `npm install`
- `npm run dev`
- `npm run lint`
- `npm run build`
- `npm run preview`
- `node --test tests/local-api.test.mjs`

**Section sources**
- [README.md:5-21](file://README.md#L5-L21)
- [copilot-instructions.md:24-45](file://.github/copilot-instructions.md#L24-L45)
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)

## Conclusion
This project emphasizes predictable structure, clear separation between views, shared components, and utilities, and conservative styling through global CSS variables. ESLint enforces modern JavaScript and React conventions. State is centralized through `ContentContext` for content and localized for UI concerns. API calls remain relative and secure, and admin editors preserve immutability and authentication boundaries. Following these standards will keep the codebase readable, maintainable, and consistent across contributors.