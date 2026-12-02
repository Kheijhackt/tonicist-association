# Public Interface Features

<cite>
**Referenced Files in This Document**
- [App.jsx](file://src/App.jsx)
- [Home.jsx](file://src/views/Home.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [Performances.jsx](file://src/views/Performances.jsx)
- [Resources.jsx](file://src/views/Resources.jsx)
- [Gallery.jsx](file://src/views/Gallery.jsx)
- [Faqs.jsx](file://src/views/Faqs.jsx)
- [About.jsx](file://src/views/About.jsx)
- [CountdownTimer.jsx](file://src/components/CountdownTimer.jsx)
- [DisplayGallery.jsx](file://src/components/DisplayGallery.jsx)
- [CollapsibleList.jsx](file://src/components/CollapsibleList.jsx)
- [RecitalCard.jsx](file://src/components/RecitalCard.jsx)
- [RecitalModal.jsx](file://src/components/RecitalModal.jsx)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [README.md](file://README.md)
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
This document describes the public interface features of the Tonicist Association Website, focusing on how content from the CMS is fetched and displayed across pages such as Home, Events, Performances, Resources, Gallery, FAQs, and About. It explains responsive design patterns, accessibility considerations, user interaction flows, and integration points with Google Calendar and YouTube.

## Project Structure
The application is a React SPA built with Vite. The root App component initializes global state for CMS content, loads it via an API endpoint, and renders routes for each public page. Each view consumes a shared ContentContext to access CMS data.

```mermaid
graph TB
A["App.jsx<br/>Fetches CMS content"] --> B["Router<br/>Routes to views"]
B --> C["Home.jsx"]
B --> D["Events.jsx"]
B --> E["Performances.jsx"]
B --> F["Resources.jsx"]
B --> G["Gallery.jsx"]
B --> H["Faqs.jsx"]
B --> I["About.jsx"]
A --> J["ContentContext.js<br/>Global CMS data"]
```

**Diagram sources**
- [App.jsx:20-88](file://src/App.jsx#L20-L88)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Core Components
- ContentContext: Provides CMS content globally to all views.
- CollapsibleList: Reusable accordion for FAQs and resources with optional PDF embedding.
- DisplayGallery: Image gallery with modal viewing, keyboard navigation, and counter.
- RecitalCard and RecitalModal: Video cards and modal player for performances.
- CountdownTimer: Event countdown with “event started” messaging.

These components are used by the public views to render dynamic content sourced from the CMS.

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [DisplayGallery.jsx:1-203](file://src/components/DisplayGallery.jsx#L1-L203)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)

## Architecture Overview
At app startup, the root component fetches CMS content from a Gist-backed API and exposes it through ContentContext. Views read this context to render their sections. External integrations include:
- Google Calendar embedded via iframe in Events.
- YouTube thumbnails and embeds in Performances.
- Optional PDF embedding in Resources and Performances.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant App as "App.jsx"
participant API as "/api/get-gist"
participant Context as "ContentContext"
participant View as "Views (Home/Events/...)"
Browser->>App : Load SPA
App->>API : GET /api/get-gist?timestamp=...
API-->>App : JSON { home, events, performances, ... }
App->>Context : Provide contents
App->>View : Render Routes
View->>Context : Read contents.*
View-->>Browser : UI with CMS data
```

**Diagram sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [App.jsx:53-88](file://src/App.jsx#L53-L88)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Detailed Component Analysis

### Home Page
- Displays background image, title, subtitle, and visit count.
- Background image path comes from CMS; social icons are rendered at the bottom.
- Visit count is fetched from a separate API and shown with error/loading states.

```mermaid
flowchart TD
Start(["Home mount"]) --> Fetch["Fetch visit count"]
Fetch --> OK{"Response OK?"}
OK --> |Yes| ShowCount["Show visit count"]
OK --> |No| ShowError["Show 'Visit count unavailable'"]
ShowCount --> Render["Render title/subtitle/background"]
ShowError --> Render
Render --> End(["Home ready"])
```

**Diagram sources**
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [Home.jsx:43-69](file://src/views/Home.jsx#L43-L69)

**Section sources**
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

### Events Management
- Embeds a Google Calendar iframe using a URL from CMS.
- Shows a countdown timer if goal date and text are provided.

```mermaid
flowchart TD
Mount(["Events mount"]) --> Check["Check timerText & timerGoal"]
Check --> |Both present| Timer["Render CountdownTimer"]
Check --> |Missing| NoTimer["Skip timer"]
Timer --> Render["Render calendar iframe + timer"]
NoTimer --> Render
Render --> End(["Events ready"])
```

**Diagram sources**
- [Events.jsx:5-42](file://src/views/Events.jsx#L5-L42)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

**Section sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)

### Performances Showcase
- Renders a grid of recital cards with YouTube thumbnails.
- Clicking a card opens a modal with video embed, description, and optional PDF viewer.

```mermaid
sequenceDiagram
participant User as "User"
participant Performances as "Performances.jsx"
participant Card as "RecitalCard"
participant Modal as "RecitalModal"
User->>Performances : Open page
Performances->>Card : Render list of videos
User->>Card : Click card
Card-->>Performances : setSelected(video)
Performances->>Modal : Pass selected video props
Modal-->>User : Show video + description + PDF
```

**Diagram sources**
- [Performances.jsx:7-47](file://src/views/Performances.jsx#L7-L47)
- [RecitalCard.jsx:15-62](file://src/components/RecitalCard.jsx#L15-L62)
- [RecitalModal.jsx:16-122](file://src/components/RecitalModal.jsx#L16-L122)

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)

### Resources Library
- Displays collapsible items with headings, content, and optional PDF embedding.
- Uses a field map to adapt to different CMS structures.

```mermaid
flowchart TD
Load(["Resources mount"]) --> Map["Map fields: heading/content/pdf"]
Map --> Render["Render CollapsibleList"]
Render --> Toggle["Toggle item open/close"]
Toggle --> PDF{"Has PDF?"}
PDF --> |Yes| Embed["Embed PDF iframe"]
PDF --> |No| TextOnly["Show text only"]
Embed --> Done(["Resources ready"])
TextOnly --> Done
```

**Diagram sources**
- [Resources.jsx:5-24](file://src/views/Resources.jsx#L5-L24)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)

**Section sources**
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)

### Photo Gallery System
- Two galleries: group photos and funny moments.
- Thumbnails open a modal with full-size image, title, description, and arrow navigation.
- Keyboard support: Left/Right arrows navigate images; Escape closes modal.

```mermaid
flowchart TD
Open(["Open Gallery"]) --> Thumbs["Render thumbnails"]
Thumbs --> Click["Click thumbnail"]
Click --> Modal["Open modal with image + info"]
Modal --> Nav{"Keyboard or arrows"}
Nav --> |Left/Right| NextPrev["Navigate prev/next"]
Nav --> |Escape| Close["Close modal"]
NextPrev --> Modal
Close --> Thumbs
```

**Diagram sources**
- [Gallery.jsx:5-20](file://src/views/Gallery.jsx#L5-L20)
- [DisplayGallery.jsx:14-202](file://src/components/DisplayGallery.jsx#L14-L202)

**Section sources**
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [DisplayGallery.jsx:1-203](file://src/components/DisplayGallery.jsx#L1-L203)

### FAQ Accordion System
- Renders questions and answers in a collapsible list.
- Supports optional PDF attachment per question.

```mermaid
flowchart TD
Load(["Faqs mount"]) --> List["Render CollapsibleList with fieldMap"]
List --> Expand["Expand item"]
Expand --> Content["Show answer text"]
Expand --> HasPDF{"Has PDF?"}
HasPDF --> |Yes| Embed["Embed PDF iframe"]
HasPDF --> |No| End(["FAQ ready"])
Embed --> End
```

**Diagram sources**
- [Faqs.jsx:5-20](file://src/views/Faqs.jsx#L5-L20)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)

**Section sources**
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)

### About Page with Staff Directory
- Displays a title, optional description, and a list of staff members with images, names, and roles.

```mermaid
flowchart TD
Load(["About mount"]) --> Title["Render title"]
Title --> Desc{"Has description?"}
Desc --> |Yes| ShowDesc["Render description"]
Desc --> |No| Skip["Skip description"]
ShowDesc --> Staff["Render staff cards"]
Skip --> Staff
Staff --> End(["About ready"])
```

**Diagram sources**
- [About.jsx:5-43](file://src/views/About.jsx#L5-L43)

**Section sources**
- [About.jsx:1-46](file://src/views/About.jsx#L1-L46)

## Dependency Analysis
- App initializes global CMS content and provides it via ContentContext.
- Views depend on ContentContext to read section-specific data.
- Components encapsulate reusable UI logic and external embeds (YouTube, PDF).

```mermaid
graph LR
App["App.jsx"] --> Ctx["ContentContext.js"]
App --> R["React Router"]
R --> Home["Home.jsx"]
R --> Events["Events.jsx"]
R --> Perfs["Performances.jsx"]
R --> Res["Resources.jsx"]
R --> Gal["Gallery.jsx"]
R --> Faq["Faqs.jsx"]
R --> Abt["About.jsx"]
Perfs --> RC["RecitalCard.jsx"]
Perfs --> RM["RecitalModal.jsx"]
Gal --> DG["DisplayGallery.jsx"]
Res --> CL["CollapsibleList.jsx"]
Faq --> CL
Events --> CT["CountdownTimer.jsx"]
```

**Diagram sources**
- [App.jsx:20-88](file://src/App.jsx#L20-L88)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [Gallery.jsx:1-23](file://src/views/Gallery.jsx#L1-L23)
- [Resources.jsx:1-27](file://src/views/Resources.jsx#L1-L27)
- [Faqs.jsx:1-23](file://src/views/Faqs.jsx#L1-L23)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Performance Considerations
- Lazy loading: Views are route-based, so only the active page’s components load.
- Media handling: YouTube thumbnails are lightweight; embeds are loaded on demand in modals.
- Counters and APIs: Visit count calls are isolated and fail gracefully without blocking UI.
- Avoid unnecessary re-renders: Use stable keys (e.g., videoId) and memoization where appropriate.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- CMS content not loading:
  - Verify the API call to /api/get-gist returns valid JSON and that ContentContext receives data before rendering routes.
  - Check network errors and ensure environment variables are set for local development.
- Visit count unavailable:
  - The Home page shows an error state when the API fails or returns invalid types.
- Calendar not displaying:
  - Ensure the Google Calendar URL in CMS is correct and accessible.
- PDF not embedding:
  - Confirm the PDF path is a valid Google Drive link and converted to an embeddable format by the utility.

**Section sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [README.md:5-17](file://README.md#L5-L17)

## Conclusion
The public interface leverages a clean separation between data fetching (via ContentContext), routing, and modular components. Integrations with Google Calendar, YouTube, and PDF viewers are handled within focused components. Responsive layouts and keyboard interactions improve usability, while graceful error handling ensures robustness.

[No sources needed since this section summarizes without analyzing specific files]