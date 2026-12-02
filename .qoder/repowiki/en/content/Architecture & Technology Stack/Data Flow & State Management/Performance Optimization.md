# Performance Optimization

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [main.jsx](file://src/main.jsx)
- [App.jsx](file://src/App.jsx)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [Home.jsx](file://src/views/Home.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [Performances.jsx](file://src/views/Performances.jsx)
- [Resources.jsx](file://src/views/Resources.jsx)
- [Gallery.jsx](file://src/views/Gallery.jsx)
- [Faqs.jsx](file://src/views/Faqs.jsx)
- [About.jsx](file://src/views/About.jsx)
- [NavigationBar.jsx](file://src/components/NavigationBar.jsx)
- [LoadingModal.jsx](file://src/components/LoadingModal.jsx)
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
This document provides performance optimization strategies tailored to the project’s state management and data flow. It focuses on memoization, selective re-rendering, component composition, lazy loading for large datasets, code splitting, memory management, profiling, and scalability considerations for growing content libraries and user bases. The guidance is grounded in the current React 19 + Vite setup and the application’s global content distribution via a context provider.

## Project Structure
The application uses:
- React 19 with StrictMode for consistent rendering behavior.
- Vite as the build tool and dev server.
- react-router-dom for routing across views.
- A single global ContentContext that distributes fetched content to all views.
- Several view components that consume context and render lists or embed third-party widgets (e.g., Google Calendar iframe).

```mermaid
graph TB
main["main.jsx"] --> app["App.jsx"]
app --> router["react-router-dom Routes"]
app --> ctx["ContentContext Provider"]
ctx --> views["Views (Home, Events, Performances, Resources, Gallery, Faqs, About, Assistant)"]
views --> nav["NavigationBar.jsx"]
views --> modals["LoadingModal.jsx"]
```

**Diagram sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [LoadingModal.jsx:1-24](file://src/components/LoadingModal.jsx#L1-L24)

**Section sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [package.json:1-41](file://package.json#L1-L41)

## Core Components
- App orchestrates initial data fetching, sets a loading modal, and renders the routed UI under a ContentContext.Provider.
- ContentContext provides a single contents object to all views.
- Views read from context and render domain-specific UIs.
- NavigationBar is static and does not depend on dynamic content.
- LoadingModal is shown while initial content is being fetched.

Key responsibilities:
- Data fetching and error handling at the root level.
- Global content distribution through context.
- Routing to feature pages.
- Lightweight presentational components for navigation and loading states.

**Section sources**
- [App.jsx:20-92](file://src/App.jsx#L20-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [LoadingModal.jsx:1-24](file://src/components/LoadingModal.jsx#L1-L24)

## Architecture Overview
The runtime architecture centers around a top-level fetch that populates a global context, which then drives multiple route-based views. Some views perform additional network calls (e.g., visit count, assistant responses).

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Main as "main.jsx"
participant App as "App.jsx"
participant API as "Backend APIs"
participant Router as "Routes"
participant View as "View Components"
Browser->>Main : Load entry
Main->>App : Render App
App->>API : GET /api/get-gist
API-->>App : contents
App->>Router : Render routes with ContextProvider
Router->>View : Mount active view
View->>API : Optional calls (visit count, assistant)
API-->>View : Responses
```

**Diagram sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)

## Detailed Component Analysis

### App.jsx: Root State, Fetching, and Context Distribution
- Uses useState for contents and loading flags.
- useEffect performs two side effects: fetches content and updates visit count.
- Renders LoadingModal during loading; once loaded, wraps the app in ContentContext.Provider.
- Defines routes for all major features.

Optimization opportunities:
- Memoize stable values passed to providers if needed.
- Separate concerns by moving fetch logic into a custom hook or service layer.
- Use Suspense boundaries for progressive loading where appropriate.

```mermaid
flowchart TD
Start(["Mount App"]) --> Fetch["Fetch /api/get-gist"]
Fetch --> SetContents["Set contents state"]
Fetch --> UpdateVisit["Update visit count"]
SetContents --> Ready{"loading=false && contents?"}
Ready --> |Yes| Render["Render Router + ContextProvider"]
Ready --> |No| ShowLoader["Show LoadingModal"]
```

**Diagram sources**
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)

**Section sources**
- [App.jsx:20-92](file://src/App.jsx#L20-L92)

### ContentContext.js: Global State Container
- Provides a single contents object to descendants.
- Avoids prop drilling but can cause unnecessary re-renders if not used carefully.

Recommendations:
- Prefer selectors or split contexts to limit re-renders when only parts of contents change.
- Keep default value null to avoid accidental renders before data arrives.

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

### Assistant.jsx: Memoized Prompt Construction and Chat Flow
- Uses useMemo to construct systemPrompt based on about and faqs, reducing recomputation when those inputs are unchanged.
- Maintains local chat state and handles async requests to /api/assistant-response.
- Displays markdown using react-markdown.

Optimizations already present:
- useMemo for prompt construction.
- Conditional early return when input is empty or request is in-flight.

Additional recommendations:
- Debounce rapid message sends.
- Virtualize long chat histories if messages grow significantly.
- Consider streaming responses to improve perceived latency.

```mermaid
sequenceDiagram
participant User as "User"
participant View as "Assistant.jsx"
participant API as "/api/assistant-response"
User->>View : Type message
View->>View : Validate input & update local state
View->>API : POST {messages, systemPrompt}
API-->>View : Reply or error
View->>View : Append reply or error message
```

**Diagram sources**
- [Assistant.jsx:22-54](file://src/views/Assistant.jsx#L22-L54)
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)

### Home.jsx: Visit Count Fetching and Error States
- Fetches visit count on mount and manages error/loading states.
- Renders background image conditionally.

Optimization opportunities:
- Cache visit count locally (e.g., sessionStorage) to reduce repeated calls.
- Use AbortController to cancel stale requests if the component unmounts quickly.

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

### Events.jsx: Embedded Calendar and Conditional Timer
- Embeds a Google Calendar iframe and optionally shows a countdown timer.

Optimization opportunities:
- Lazy-load the iframe only when visible (IntersectionObserver).
- Defer heavy computations until after first paint.

**Section sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)

### Performances.jsx: List Rendering and Modal Selection
- Maps over recitals to render RecitalCard components.
- Manages selected item state for RecitalModal.

Optimization opportunities:
- Memoize list items or use keyed lists efficiently.
- Consider virtualization for very large video lists.

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)

### Resources.jsx and Faqs.jsx: Collapsible Lists
- Both render collapsible lists from context data.

Optimization opportunities:
- Ensure list keys are stable and unique.
- Consider pagination or virtualization for large item sets.

**Section sources**
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)

### Gallery.jsx: Image Galleries
- Renders two galleries from context data.

Optimization opportunities:
- Lazy-load images and use responsive formats.
- Implement virtualized galleries for large image sets.

**Section sources**
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)

### About.jsx: Staff Listing
- Maps staff members to AboutStaff components.

Optimization opportunities:
- Ensure stable keys for staff entries.
- Consider lazy-loading staff details if they are heavy.

**Section sources**
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

### NavigationBar.jsx: Static Navigation
- Purely presentational; no dynamic state.

Optimization opportunities:
- Keep it memoized implicitly by React due to lack of dynamic props/state.
- Avoid inline styles in hot paths if they become frequent.

**Section sources**
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

### LoadingModal.jsx: Loading Indicator
- Shows a looping animation while loading.

Optimization opportunities:
- Ensure animations do not run unnecessarily when hidden.
- Consider offscreen rendering controls.

**Section sources**
- [LoadingModal.jsx:1-24](file://src/components/LoadingModal.jsx#L1-L24)

## Dependency Analysis
High-level dependencies among key files:

```mermaid
graph LR
main["main.jsx"] --> app["App.jsx"]
app --> ctx["ContentContext.js"]
app --> router["react-router-dom"]
app --> views["Views"]
views --> home["Home.jsx"]
views --> events["Events.jsx"]
views --> performances["Performances.jsx"]
views --> resources["Resources.jsx"]
views --> gallery["Gallery.jsx"]
views --> faqs["Faqs.jsx"]
views --> about["About.jsx"]
views --> assistant["Assistant.jsx"]
views --> nav["NavigationBar.jsx"]
views --> loader["LoadingModal.jsx"]
```

**Diagram sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [LoadingModal.jsx:1-24](file://src/components/LoadingModal.jsx#L1-L24)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

## Performance Considerations

### Memoization Techniques
- Use useMemo for expensive computations derived from props/context (already applied in Assistant.jsx for systemPrompt).
- Use useCallback for event handlers passed to child components to prevent unnecessary re-renders.
- Avoid creating new objects/arrays inside render; lift them out or memoize them.

Selective Re-rendering
- Split large contexts into smaller ones to minimize re-renders when only subsets change.
- Use React.memo for pure presentational components that receive stable props.
- Prefer derived state over duplicating state; compute values during render or with useMemo.

Component Composition Patterns
- Compose small, focused components to isolate changes and reduce re-render scope.
- Lift minimal state up; keep UI state local to components that need it.

Lazy Loading Strategies for Large Datasets
- Virtualize long lists (chat history, galleries, recitals) to render only visible items.
- Lazy-load heavy subcomponents (e.g., modals, charts) using React.lazy and Suspense.
- Defer non-critical network calls until interaction or visibility.

Code Splitting Approaches
- Route-based code splitting with React.lazy to load page bundles on demand.
- Feature-based chunking for admin/editor modules to reduce initial payload.

Memory Management Practices
- Clean up timers, intervals, and event listeners in useEffect cleanup functions.
- Cancel in-flight requests using AbortController to avoid state updates on unmounted components.
- Avoid retaining large references in closures or module-level variables.

Preventing Memory Leaks in Long-Running Applications
- Ensure all subscriptions (context consumers, external services) are unsubscribed on unmount.
- Avoid storing large payloads in global state unless necessary; prefer streaming or pagination.
- Monitor for detached DOM nodes and ensure proper disposal of third-party widgets.

Profiling Techniques and Tools
- Use React DevTools Profiler to capture render timelines and identify bottlenecks.
- Measure Web Vitals (FCP, LCP, CLS, INP) to track real-world performance.
- Use browser Performance tab to analyze JS execution, layout thrashing, and network waterfall.

Bottleneck Identification Methods
- Profile component render costs and diff times.
- Identify heavy computations and move them out of the render path.
- Analyze network payloads and consider caching or compression.

Scalability Considerations
- For growing content libraries: implement pagination, infinite scroll, and virtualization.
- For increasing user bases: cache frequently accessed data (HTTP cache, CDN, client-side cache).
- Segment global state by feature to reduce contention and re-render storms.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

Common issues and resolutions:
- Excessive re-renders:
  - Check for unstable props or inline objects causing child re-renders.
  - Wrap components with React.memo and stabilize callbacks with useCallback.
- Stale closures:
  - Ensure effect dependencies reflect all referenced values.
  - Use functional state updates to avoid stale state reads.
- Network errors and timeouts:
  - Add retry logic with exponential backoff for transient failures.
  - Provide user-friendly error states and fallback UI.
- Memory leaks:
  - Verify cleanup functions remove event listeners, timers, and abort controllers.
  - Avoid holding references to large data structures outside component lifecycles.

**Section sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)

## Conclusion
The application benefits from clear separation of concerns and a straightforward global content model. To further optimize performance:
- Apply memoization strategically and avoid unnecessary re-renders.
- Adopt lazy loading and code splitting for heavy assets and routes.
- Implement robust memory management and cleanup practices.
- Continuously profile and monitor performance to catch regressions early.
- Plan for scalability through virtualization, caching, and modular state design.

[No sources needed since this section summarizes without analyzing specific files]