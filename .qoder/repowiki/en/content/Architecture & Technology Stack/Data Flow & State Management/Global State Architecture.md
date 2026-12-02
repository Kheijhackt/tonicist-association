# Global State Architecture

<cite>
**Referenced Files in This Document**
- [ContentContext.js](file://src/utils/ContentContext.js)
- [App.jsx](file://src/App.jsx)
- [main.jsx](file://src/main.jsx)
- [Home.jsx](file://src/views/Home.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [Performances.jsx](file://src/views/Performances.jsx)
- [Resources.jsx](file://src/views/Resources.jsx)
- [Faqs.jsx](file://src/views/Faqs.jsx)
- [Gallery.jsx](file://src/views/Gallery.jsx)
- [About.jsx](file://src/views/About.jsx)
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
This document explains the global state architecture implemented with React Context API for content-driven pages. The application centralizes website content using a single context provider at the root, making it available to all view components without prop drilling. It covers how the context is created, initialized, and distributed, how child components consume it, and how updates flow through the tree. It also discusses benefits for content-driven applications and performance considerations.

## Project Structure
The global state is defined in a small utility module and provided by the top-level App component. View components under src/views import the context and read their section-specific data from it.

```mermaid
graph TB
A["main.jsx<br/>Renders <App />"] --> B["App.jsx<br/>Creates state, fetches content,<br/>wraps UI in ContentContext.Provider"]
B --> C["ContentContext.js<br/>Defines createContext(null)"]
B --> D["Views (Home, Events, Performances,<br/>Resources, Faqs, Gallery, About)<br/>Consume context via useContext"]
D --> E["Reusable Components<br/>(e.g., CollapsibleList, DisplayGallery,<br/>CountdownTimer, RecitalCard)"]
```

**Diagram sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

**Section sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Core Components
- ContentContext.js: Creates a React context with a default value of null and exports it for consumption across the app.
- App.jsx: Holds the centralized contents state, fetches content on mount, sets loading state, and provides the fetched data to the entire app via ContentContext.Provider.
- Views: Each view consumes the context and reads its own section of the content object.

Key responsibilities:
- Centralized initialization and fetching of content
- Single source of truth for content across views
- Clean separation between data fetching (App) and presentation (views)

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)

## Architecture Overview
The application uses a provider/consumer pattern:
- Provider: App wraps the routed UI inside ContentContext.Provider and passes the fetched contents as the context value.
- Consumers: All view components call useContext(ContentContext) to access the shared data.

```mermaid
sequenceDiagram
participant Main as "main.jsx"
participant App as "App.jsx"
participant API as "Backend /api/get-gist"
participant Views as "View Components"
Main->>App : Render App
App->>API : Fetch contents (GET /api/get-gist)
API-->>App : JSON content object
App->>App : setContents(data), setLoading(false)
App->>Views : Provide contents via ContentContext.Provider
Views->>Views : Read sections via useContext(ContentContext)
```

**Diagram sources**
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

## Detailed Component Analysis

### ContentContext.js
- Purpose: Define a React context that holds the global content object.
- Default value: null to avoid rendering before data is ready.
- Export: Default export so consumers can import directly.

Usage pattern:
- Create context once and reuse throughout the app.
- Keep the context file minimal; logic lives in the provider.

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

### App.jsx (Provider and Initialization)
Responsibilities:
- Manage two pieces of state: contents (the global content object) and loading (boolean).
- On mount, fetch content from /api/get-gist and update contents.
- Increment visit count via /api/update-visitCount.
- Wrap the entire routed UI in ContentContext.Provider with the fetched contents as the value.
- Show a LoadingModal while loading is true.

Data distribution:
- The provider value is the full contents object returned by the API.
- Child components read only the slice they need (e.g., contents.home, contents.events).

```mermaid
flowchart TD
Start(["App mounts"]) --> Fetch["Fetch /api/get-gist"]
Fetch --> SetContents["setContents(data)"]
SetContents --> UpdateVisit["Call /api/update-visitCount"]
UpdateVisit --> Ready{"loading == false?"}
Ready --> |Yes| Provide["Render ContentContext.Provider with contents"]
Provide --> Router["Routes render views"]
Ready --> |No| ShowLoading["Show LoadingModal"]
```

**Diagram sources**
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)

### Home.jsx (Consumer Example)
- Consumes context and reads contents.home.
- Displays title, subtitle, background image path, and a separate visit count fetched locally.
- Demonstrates conditional rendering based on context data.

Access pattern:
- const rawContents = useContext(ContentContext);
- const contents = rawContents.home;

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

### Events.jsx (Consumer Example)
- Reads contents.events.
- Renders a Google Calendar iframe and an optional countdown timer when fields are present.

Access pattern:
- const rawContents = useContext(ContentContext);
- const contents = rawContents.events;

**Section sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)

### Performances.jsx (Consumer Example)
- Reads contents.performances.videos.
- Maps over recitals to render cards and manage local selection state for a modal.

Access pattern:
- const rawContents = useContext(ContentContext);
- const contents = rawContents.performances;
- const recitals = contents.videos;

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)

### Resources.jsx (Consumer Example)
- Reads contents.resources.items.
- Passes items to a reusable CollapsibleList with a field mapping.

Access pattern:
- const rawContents = useContext(ContentContext);
- const contents = rawContents.resources;
- const resources = contents.items;

**Section sources**
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)

### Faqs.jsx (Consumer Example)
- Reads contents.faqs.items.
- Uses CollapsibleList with a different field map than Resources.

Access pattern:
- const rawContents = useContext(ContentContext);
- const contents = rawContents.faqs;
- const faqs = contents.items;

**Section sources**
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)

### Gallery.jsx (Consumer Example)
- Reads contents.gallery.groupPhotos.images and contents.gallery.funnyMoments.images.
- Renders two galleries using a shared DisplayGallery component.

Access pattern:
- const rawContents = useContext(ContentContext);
- const contents = rawContents.gallery;

**Section sources**
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)

### About.jsx (Consumer Example)
- Reads contents.about.title, description, and staff list.
- Renders staff members using a reusable AboutStaff component.

Access pattern:
- const rawContents = useContext(ContentContext);
- const contents = rawContents.about;
- const staffMembers = contents.staff;

**Section sources**
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

## Dependency Analysis
- main.jsx renders App.
- App imports ContentContext and provides the fetched contents to all children.
- All view components import ContentContext and use useContext to read data.
- Reusable components receive props from views and do not depend on context directly.

```mermaid
graph LR
Main["main.jsx"] --> App["App.jsx"]
App --> Ctx["ContentContext.js"]
App --> V1["Home.jsx"]
App --> V2["Events.jsx"]
App --> V3["Performances.jsx"]
App --> V4["Resources.jsx"]
App --> V5["Faqs.jsx"]
App --> V6["Gallery.jsx"]
App --> V7["About.jsx"]
```

**Diagram sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

**Section sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Performance Considerations
- Single provider scope: Wrapping the entire routed UI in one provider ensures consistent access but causes re-renders of all descendants when the context value changes.
- Avoid unnecessary re-renders:
  - Keep the provider’s value stable or memoize derived values if you split them into multiple contexts later.
  - Prefer reading only the needed slices in each view (as done) to minimize work.
- Initial null default: Using null as the default prevents premature rendering until data is ready; ensure views guard against undefined sections.
- Network calls:
  - Fetching content once on mount reduces repeated requests.
  - Separate concerns: keep visit count updates independent from content fetching to avoid blocking UI.
- Future optimizations:
  - Split large content objects into multiple contexts if certain sections change independently.
  - Use React.memo for expensive subcomponents that receive stable props.
  - Consider caching strategies (e.g., SWR/React Query) if content updates frequently.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Context value is null:
  - Ensure App has finished fetching and set loading to false before rendering the provider.
  - Verify that the provider wraps the routes and views.
- Undefined section in a view:
  - Confirm the API returns the expected structure (e.g., contents.home, contents.events).
  - Add defensive checks in views before accessing nested properties.
- API errors:
  - Check network responses and error handling in App’s fetch logic.
  - Log errors and display user-friendly messages.
- Visit count not updating:
  - Ensure /api/update-visitCount is called after successful content fetch.
  - Validate response format and handle non-ok responses.

**Section sources**
- [App.jsx:20-51](file://src/App.jsx#L20-L51)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)

## Conclusion
The application leverages React Context to provide a single source of truth for content across all views. App initializes and distributes the content, while views consume only what they need. This approach simplifies data sharing, avoids prop drilling, and keeps presentation components focused on rendering. For larger apps, consider splitting contexts and adding caching to maintain performance as the content grows.

[No sources needed since this section summarizes without analyzing specific files]