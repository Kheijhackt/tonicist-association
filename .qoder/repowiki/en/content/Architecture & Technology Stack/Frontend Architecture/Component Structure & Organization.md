# Component Structure & Organization

<cite>
**Referenced Files in This Document**
- [App.jsx](file://src/App.jsx)
- [Home.jsx](file://src/views/Home.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [Performances.jsx](file://src/views/Performances.jsx)
- [Resources.jsx](file://src/views/Resources.jsx)
- [Gallery.jsx](file://src/views/Gallery.jsx)
- [Faqs.jsx](file://src/views/Faqs.jsx)
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [About.jsx](file://src/views/About.jsx)
- [NavigationBar.jsx](file://src/components/NavigationBar.jsx)
- [Footer.jsx](file://src/components/Footer.jsx)
- [RecitalCard.jsx](file://src/components/RecitalCard.jsx)
- [RecitalModal.jsx](file://src/components/RecitalModal.jsx)
- [CollapsibleList.jsx](file://src/components/CollapsibleList.jsx)
- [DisplayGallery.jsx](file://src/components/DisplayGallery.jsx)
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
This document explains the component structure and organization patterns used in the Tonicist Association Website. It focuses on how page-level views under src/views compose reusable components under src/components, how global UI elements like NavigationBar and Footer are integrated, and how data flows from a central content context into individual pages. It also covers naming conventions, import/export strategies, lifecycle management, error handling patterns, and performance considerations for large component trees.

## Project Structure
The application follows a clear separation between:
- Views (page-level components): src/views/*
- Reusable components: src/components/*
- Global shell and routing: src/App.jsx

Key responsibilities:
- App.jsx is the root container that sets up routing, global providers, and shared UI (background, navigation).
- Each view composes one or more reusable components to render its content.
- Reusable components encapsulate specific UI behaviors (e.g., galleries, modals, collapsible lists).

```mermaid
graph TB
A["App.jsx"] --> B["NavigationBar.jsx"]
A --> C["Background (global)"]
A --> D["Routes -> Views"]
D --> E["Home.jsx"]
D --> F["Events.jsx"]
D --> G["Performances.jsx"]
D --> H["Resources.jsx"]
D --> I["Gallery.jsx"]
D --> J["Faqs.jsx"]
D --> K["Assistant.jsx"]
D --> L["About.jsx"]
E --> M["SocMedIcons / BackgroundImage"]
F --> N["CountdownTimer"]
G --> O["RecitalCard.jsx"]
G --> P["RecitalModal.jsx"]
H --> Q["CollapsibleList.jsx"]
I --> R["DisplayGallery.jsx"]
J --> Q
L --> S["AboutStaff.jsx"]
```

**Diagram sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [DisplayGallery.jsx:1-203](file://src/components/DisplayGallery.jsx#L1-L203)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)

## Core Components
- App.jsx
  - Root container that initializes global state (content fetching), provides ContentContext, renders LoadingModal, PopupAnnouncer, Router, Background, NavigationBar, and Routes for all views.
  - Fetches site-wide content and increments visit count on mount.
- NavigationBar.jsx
  - Global top navigation using React Bootstrap Navbar with links to major routes.
- Footer.jsx
  - Present but marked as not in use; demonstrates a simple footer pattern.

These components provide the global UI shell and consistent navigation across all pages.

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [Footer.jsx:1-26](file://src/components/Footer.jsx#L1-L26)

## Architecture Overview
At runtime, App.jsx bootstraps the app by:
- Fetching content once and exposing it via ContentContext.Provider.
- Rendering a fixed background and sticky NavigationBar.
- Routing to page views based on URL paths.
- Showing a loading modal while content is being fetched.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.jsx"
participant API as "Backend API"
participant Router as "React Router"
participant View as "View Component"
User->>App : Load page
App->>API : GET /api/get-gist
API-->>App : contents
App->>App : Set state (contents, loading=false)
App->>Router : Render Routes
Router->>View : Mount selected view
View->>View : Read from ContentContext
View->>View : Compose reusable components
```

**Diagram sources**
- [App.jsx:20-88](file://src/App.jsx#L20-L88)

## Detailed Component Analysis

### App.jsx — Root Container and Global Shell
- Responsibilities:
  - Initialize and manage global content state.
  - Provide ContentContext to all descendants.
  - Manage loading state and show LoadingModal during fetch.
  - Wrap UI with Router and render NavigationBar and Routes.
- Data flow:
  - Fetches gist content and updates visit count on mount.
  - Passes contents down via Context to views.
- Error handling:
  - Logs errors from fetch calls and continues rendering when possible.

```mermaid
flowchart TD
Start([Mount App]) --> FetchGist["Fetch /api/get-gist"]
FetchGist --> UpdateVisit["POST /api/update-visitCount"]
UpdateVisit --> SetState["Set contents and loading=false"]
SetState --> RenderShell["Render Background + NavigationBar + Router"]
RenderShell --> Routes["Render Route -> View"]
Routes --> End([App Ready])
```

**Diagram sources**
- [App.jsx:20-88](file://src/App.jsx#L20-L88)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)

### Home.jsx — Landing Page Composition
- Reads home-specific content from ContentContext.
- Conditionally renders a background image and social icons.
- Fetches and displays visit count with error states.

```mermaid
flowchart TD
Start([Home Mount]) --> ReadCtx["Read rawContents.home"]
ReadCtx --> OptionalBg{"Has backgroundImagePath?"}
OptionalBg --> |Yes| RenderBg["Render BackgroundImage"]
OptionalBg --> |No| SkipBg["Skip"]
RenderBg --> RenderTitle["Render title/subtitle"]
SkipBg --> RenderTitle
RenderTitle --> FetchCount["GET /api/get-visitCount"]
FetchCount --> DisplayCount["Show visits or error/loading message"]
```

**Diagram sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

### Events.jsx — Calendar Embed and Countdown
- Renders an embedded Google Calendar iframe.
- Optionally renders a countdown timer if goal date and text are provided.

```mermaid
flowchart TD
Start([Events Mount]) --> ReadCtx["Read rawContents.events"]
ReadCtx --> RenderIframe["Render Google Calendar iframe"]
RenderIframe --> CheckTimer{"timerText && timerGoal?"}
CheckTimer --> |Yes| RenderTimer["Render CountdownTimer"]
CheckTimer --> |No| End([Done])
RenderTimer --> End
```

**Diagram sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)

**Section sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)

### Performances.jsx — Recitals Grid and Modal
- Maps recitals to RecitalCard components.
- Manages selected recital state and opens RecitalModal with details.

```mermaid
classDiagram
class Performances {
+state : selected
+render()
}
class RecitalCard {
+props : videoId, title, date, onClick
+render()
}
class RecitalModal {
+props : videoId, title, description, pdfPath, onClose
+render()
}
Performances --> RecitalCard : "renders list"
Performances --> RecitalModal : "opens with selected"
```

**Diagram sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)

### Resources.jsx — Collapsible Resource List
- Uses CollapsibleList with a fieldMap to map resource fields to display keys.

```mermaid
flowchart TD
Start([Resources Mount]) --> ReadCtx["Read rawContents.resources"]
ReadCtx --> MapFields["fieldMap: heading/textHeader, content/textContent, pdf/pdfPath"]
MapFields --> RenderList["Render CollapsibleList(items)"]
```

**Diagram sources**
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)

**Section sources**
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)

### Gallery.jsx — Image Galleries
- Renders two sections (group photos and funny moments) using DisplayGallery.

```mermaid
flowchart TD
Start([Gallery Mount]) --> ReadCtx["Read rawContents.gallery"]
ReadCtx --> SectionA["Group Photos -> DisplayGallery(images)"]
ReadCtx --> SectionB["Funny Moments -> DisplayGallery(images)"]
```

**Diagram sources**
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [DisplayGallery.jsx:1-203](file://src/components/DisplayGallery.jsx#L1-L203)

**Section sources**
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [DisplayGallery.jsx:1-203](file://src/components/DisplayGallery.jsx#L1-L203)

### Faqs.jsx — FAQ Accordion
- Similar to Resources.jsx, uses CollapsibleList with a different fieldMap for FAQs.

```mermaid
flowchart TD
Start([FAQs Mount]) --> ReadCtx["Read rawContents.faqs"]
ReadCtx --> MapFields["fieldMap: heading/question, content/answer, pdf/pdfPath"]
MapFields --> RenderList["Render CollapsibleList(items)"]
```

**Diagram sources**
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)

**Section sources**
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)

### Assistant.jsx — Chat Interface with System Prompt
- Builds a system prompt from About and FAQ content using useMemo.
- Sends user messages to /api/assistant-response and handles rate limits and errors.
- Displays assistant replies using ReactMarkdown.

```mermaid
sequenceDiagram
participant User as "User"
participant Assistant as "Assistant.jsx"
participant API as "/api/assistant-response"
User->>Assistant : Type message + Send
Assistant->>Assistant : Build updatedMessages
Assistant->>API : POST {messages, systemPrompt}
API-->>Assistant : reply or error
Assistant->>Assistant : Append assistant reply or error message
```

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)

### About.jsx — Staff Directory
- Renders staff members using AboutStaff components, mapping each member’s properties.

```mermaid
flowchart TD
Start([About Mount]) --> ReadCtx["Read rawContents.about"]
ReadCtx --> RenderTitle["Render title/description"]
RenderTitle --> LoopStaff["Map staffMembers -> AboutStaff"]
```

**Diagram sources**
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

**Section sources**
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

## Dependency Analysis
- Global dependencies:
  - App.jsx depends on ContentContext, NavigationBar, Background, LoadingModal, and all view components.
- View-to-component dependencies:
  - Home.jsx -> SocMedIcons, BackgroundImage
  - Events.jsx -> CountdownTimer
  - Performances.jsx -> RecitalCard, RecitalModal
  - Resources.jsx -> CollapsibleList
  - Gallery.jsx -> DisplayGallery
  - Faqs.jsx -> CollapsibleList
  - About.jsx -> AboutStaff
- Cross-cutting utilities:
  - linkCleaner functions are used by RecitalModal and CollapsibleList to transform external links.

```mermaid
graph LR
App["App.jsx"] --> Nav["NavigationBar.jsx"]
App --> V1["Home.jsx"]
App --> V2["Events.jsx"]
App --> V3["Performances.jsx"]
App --> V4["Resources.jsx"]
App --> V5["Gallery.jsx"]
App --> V6["Faqs.jsx"]
App --> V7["Assistant.jsx"]
App --> V8["About.jsx"]
V3 --> RC["RecitalCard.jsx"]
V3 --> RM["RecitalModal.jsx"]
V4 --> CL["CollapsibleList.jsx"]
V5 --> DG["DisplayGallery.jsx"]
V6 --> CL
```

**Diagram sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)

## Performance Considerations
- Avoid unnecessary re-renders:
  - Use memoization where appropriate (e.g., building system prompts with useMemo in Assistant.jsx).
- Keep prop drilling minimal:
  - Prefer passing only required props to components (e.g., RecitalCard receives only what it needs).
- Optimize heavy components:
  - Defer non-critical work until after initial render.
  - For large galleries, consider lazy loading images and virtualization if the list grows significantly.
- Minimize network calls:
  - Batch or cache responses where feasible (e.g., caching visit counts or gist content).
- Accessibility and interaction:
  - Ensure keyboard navigation and focus management in interactive components (modals, galleries, cards).

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Loading state and content availability:
  - If the app shows a blank screen, verify that content has been loaded and loading is false before rendering the main shell.
- API errors:
  - Network failures or invalid responses should be caught and logged; ensure fallback UI is shown (e.g., “Visit count unavailable” or “Something went wrong”).
- Rate limiting:
  - When the assistant endpoint returns a rate limit status, display a friendly message prompting users to try again later.
- Modal behavior:
  - Ensure closing logic works both by clicking outside and pressing Escape where applicable.

**Section sources**
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)

## Conclusion
The Tonicist Association Website uses a clean separation between page-level views and reusable components. App.jsx orchestrates global state, routing, and shared UI, while views compose smaller, focused components to render their content. Prop passing is explicit and minimal, and error handling is localized within components. With careful attention to memoization, lazy loading, and accessibility, the component tree can scale effectively as new features are added.