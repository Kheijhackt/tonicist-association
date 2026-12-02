# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [main.jsx](file://src/main.jsx)
- [App.jsx](file://src/App.jsx)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [vite.config.js](file://vite.config.js)
- [package.json](file://package.json)
- [Home.jsx](file://src/views/Home.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [Performances.jsx](file://src/views/Performances.jsx)
- [Resources.jsx](file://src/views/Resources.jsx)
- [Gallery.jsx](file://src/views/Gallery.jsx)
- [Faqs.jsx](file://src/views/Faqs.jsx)
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [About.jsx](file://src/views/About.jsx)
- [Admin.jsx](file://src/views/Admin.jsx)
- [NavigationBar.jsx](file://src/components/NavigationBar.jsx)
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
This document explains the frontend architecture of the Tonicist Association Website. It is a React application built with Vite, using functional components and hooks for state and side effects. The app bootstraps via main.jsx, renders the App component, and configures routing with React Router. Global content data is provided through the Context API (ContentContext), which supplies page-specific view components with structured content. Reusable UI elements live under components/, while page-level views are organized under views/. The build tooling uses Vite with a custom development server plugin to proxy local APIs and inject environment variables.

## Project Structure
The project follows a clear separation between views (page components) and reusable components:
- src/main.jsx: Application bootstrap and root rendering
- src/App.jsx: Root layout, global context provider, routing, and initial data fetching
- src/utils/ContentContext.js: React Context definition for global content
- src/views/*: Page components that consume ContentContext and compose reusable components
- src/components/*: Reusable UI components used across pages
- vite.config.js: Vite configuration including React plugin and dev server middleware
- package.json: Scripts, dependencies, and dev dependencies

```mermaid
graph TB
A["main.jsx"] --> B["App.jsx"]
B --> C["ContentContext.js"]
B --> D["React Router Routes"]
D --> E["views/Home.jsx"]
D --> F["views/Events.jsx"]
D --> G["views/Performances.jsx"]
D --> H["views/Resources.jsx"]
D --> I["views/Gallery.jsx"]
D --> J["views/Faqs.jsx"]
D --> K["views/Assistant.jsx"]
D --> L["views/About.jsx"]
D --> M["views/Admin.jsx"]
B --> N["components/NavigationBar.jsx"]
```

**Diagram sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

**Section sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [package.json:1-41](file://package.json#L1-L41)

## Core Components
- Bootstrap and Root Rendering
  - main.jsx creates the React root and renders App inside StrictMode.
- App Shell and Routing
  - App.jsx sets up ContentContext.Provider, loads site content from an API, shows a loading modal during fetch, and defines routes for all pages.
- Global State via Context
  - ContentContext.js defines a React Context whose value holds the fetched content object.
- Navigation
  - NavigationBar.jsx provides top navigation links using react-bootstrap and react-router-dom Link components.

Key responsibilities:
- Data fetching and error handling occur at the App level before rendering routed views.
- Views consume content via useContext(ContentContext).
- Reusable components encapsulate UI logic and presentation.

**Section sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [App.jsx:20-91](file://src/App.jsx#L20-L91)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

## Architecture Overview
The application follows a unidirectional data flow:
- App fetches content once on mount and stores it in state.
- ContentContext.Provider distributes the content tree to descendants.
- View components read their section of the content tree and render UI.
- Reusable components receive props and manage small local states as needed.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Main as "main.jsx"
participant App as "App.jsx"
participant API as "Backend API"
participant Router as "React Router"
participant View as "View Component"
Dev->>Main : Start app
Main->>App : Render <App />
App->>API : GET /api/get-gist
API-->>App : JSON content
App->>App : Set contents, setLoading(false)
App->>Router : Provide routes
Dev->>Router : Navigate to a route
Router->>View : Render matched view
View->>View : Read ContentContext
View-->>Dev : UI rendered
```

**Diagram sources**
- [main.jsx:6-10](file://src/main.jsx#L6-L10)
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [App.jsx:66-84](file://src/App.jsx#L66-L84)

## Detailed Component Analysis

### Application Bootstrap and Root Layout
- main.jsx initializes the React root and mounts App within StrictMode.
- App.jsx:
  - Initializes state for contents and loading.
  - On mount, fetches content and updates visit count.
  - Wraps the app shell with ContentContext.Provider.
  - Renders NavigationBar, background, and Routes for all pages.
  - Shows LoadingModal until content is ready.

```mermaid
flowchart TD
Start(["App Mount"]) --> Fetch["Fetch content from /api/get-gist"]
Fetch --> Success{"Response OK?"}
Success --> |Yes| SetContents["Set contents and setLoading(false)"]
Success --> |No| LogError["Log error and keep loading false"]
SetContents --> Render["Render Provider + Router + Views"]
LogError --> Render
Render --> End(["UI Ready"])
```

**Diagram sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [App.jsx:53-88](file://src/App.jsx#L53-L88)

**Section sources**
- [main.jsx:1-10](file://src/main.jsx#L1-L10)
- [App.jsx:20-91](file://src/App.jsx#L20-L91)

### Routing Configuration
- React Router is configured in App.jsx with BrowserRouter and Routes.
- Each path maps to a view component:
  - Home, Events, Performances, Resources, Gallery, Faqs, Assistant, About, Admin.

```mermaid
graph LR
R["Routes"] --> H["/ -> Home"]
R --> E["/events -> Events"]
R --> P["/performances -> Performances"]
R --> Res["/resources -> Resources"]
R --> G["/gallery -> Gallery"]
R --> F["/faqs -> Faqs"]
R --> A["/assistant -> Assistant"]
R --> Ab["/about -> About"]
R --> Ad["/admin -> Admin"]
```

**Diagram sources**
- [App.jsx:66-84](file://src/App.jsx#L66-L84)

**Section sources**
- [App.jsx:66-84](file://src/App.jsx#L66-L84)

### Global State Management with ContentContext
- ContentContext.js exports a React Context initialized with null.
- App.jsx provides the fetched content object as the context value.
- View components call useContext(ContentContext) to access their respective sections (e.g., home, events, performances).

```mermaid
classDiagram
class ContentContext {
+value : object|null
}
class App {
+contents : object
+loading : boolean
+Provider()
}
class ViewComponents {
+useContext(ContentContext)
}
App --> ContentContext : "Provider(value)"
ViewComponents --> ContentContext : "Consumer(useContext)"
```

**Diagram sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [App.jsx:60-85](file://src/App.jsx#L60-L85)

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [App.jsx:60-85](file://src/App.jsx#L60-L85)

### View Components and Composition Patterns
- Home.jsx
  - Reads home content from ContentContext and displays title, subtitle, optional background image, and social icons.
  - Fetches visit count independently and handles errors gracefully.
- Events.jsx
  - Displays event title and embeds a Google Calendar iframe.
  - Optionally renders a CountdownTimer based on content fields.
- Performances.jsx
  - Lists recital cards and opens a modal with details when selected.
  - Uses local state to track the selected performance.
- Resources.jsx
  - Renders a CollapsibleList with items mapped from resources.content.
- Gallery.jsx
  - Renders two galleries (group photos and funny moments) using DisplayGallery.
- Faqs.jsx
  - Renders FAQs using CollapsibleList with a field mapping for question/answer/pdf.
- Assistant.jsx
  - Builds a system prompt from about and faqs content.
  - Sends messages to /api/assistant-response and renders markdown responses.
  - Handles rate limiting and errors by updating message history.
- About.jsx
  - Displays description and staff members using AboutStaff.
- Admin.jsx
  - Provides an admin panel to edit content sections and save changes to /api/update-gist.
  - Integrates AdminLogin and DisplayAlert for authentication and feedback.

```mermaid
graph TB
subgraph "Views"
H["Home.jsx"]
EV["Events.jsx"]
PF["Performances.jsx"]
RS["Resources.jsx"]
GL["Gallery.jsx"]
FAQ["Faqs.jsx"]
AS["Assistant.jsx"]
AB["About.jsx"]
AD["Admin.jsx"]
end
CTX["ContentContext.js"] --> H
CTX --> EV
CTX --> PF
CTX --> RS
CTX --> GL
CTX --> FAQ
CTX --> AS
CTX --> AB
CTX --> AD
```

**Diagram sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

### Reusable Components
- NavigationBar.jsx
  - Uses react-bootstrap Navbar and react-router-dom Link to provide navigation.
  - Links correspond to defined routes in App.jsx.

```mermaid
graph LR
NB["NavigationBar.jsx"] --> RR["react-router-dom Link"]
NB --> RB["react-bootstrap Navbar"]
```

**Diagram sources**
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

**Section sources**
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

## Dependency Analysis
High-level dependencies:
- React and ReactDOM are core runtime libraries.
- react-router-dom provides routing.
- react-bootstrap and bootstrap provide UI primitives and styles.
- react-markdown renders assistant responses.
- Vite and @vitejs/plugin-react power the build and dev experience.

```mermaid
graph TB
AppCode["App & Views"] --> React["react"]
AppCode --> ReactDOM["react-dom"]
AppCode --> Router["react-router-dom"]
AppCode --> Bootstrap["react-bootstrap / bootstrap"]
AppCode --> Markdown["react-markdown"]
Build["Vite + Plugin React"] --> AppCode
```

**Diagram sources**
- [package.json:12-35](file://package.json#L12-L35)

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

## Performance Considerations
Current implementation characteristics:
- Single data fetch at app start; no code splitting or lazy loading of routes or components.
- All view components are imported statically in App.jsx, which bundles them together.
- No Suspense boundaries or dynamic imports are present.

Recommendations:
- Lazy load routes and heavy components:
  - Use React.lazy and Suspense around route elements and large components (e.g., Assistant, Admin panels).
- Split vendor and app bundles:
  - Configure Vite rollup options to split third-party libraries into separate chunks.
- Optimize images and assets:
  - Use responsive images and lazy-loading attributes where applicable.
- Memoize expensive computations:
  - Keep useMemo/useCallback where appropriate (already used in Assistant.jsx for systemPrompt).
- Reduce re-renders:
  - Lift minimal state and pass stable references down to avoid unnecessary updates.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and strategies:
- Content loading failures
  - App.jsx logs errors if fetching content fails; ensure the backend endpoint returns valid JSON and HTTP success status.
- Visit count errors
  - Home.jsx handles invalid responses and toggles an error state to display a user-friendly message.
- Assistant rate limits
  - Assistant.jsx detects 429 responses and informs users to retry later.
- Admin save errors
  - Admin.jsx catches network and JSON parsing errors and displays alerts with severity levels.

Operational tips:
- Verify environment variables are correctly injected during development via vite.config.js.
- Confirm API endpoints (/api/get-gist, /api/update-gist, /api/assistant-response, /api/get-visitCount, /api/update-visitCount) are reachable from the dev server.

**Section sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [Assistant.jsx:70-115](file://src/views/Assistant.jsx#L70-L115)
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

## Conclusion
The Tonicist Association Website uses a straightforward React architecture centered on functional components and hooks. App.jsx orchestrates data fetching, global context provisioning, and routing. Views consume shared content via ContentContext and compose reusable components for presentation. Vite powers development with hot module replacement and a custom middleware for local API integration. Future improvements should focus on code splitting, lazy loading, and bundle optimization to enhance performance and scalability.