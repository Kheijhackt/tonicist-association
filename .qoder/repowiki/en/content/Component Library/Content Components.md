# Content Components

<cite>
**Referenced Files in This Document**
- [RecitalCard.jsx](file://src/components/RecitalCard.jsx)
- [CollapsibleList.jsx](file://src/components/CollapsibleList.jsx)
- [CountdownTimer.jsx](file://src/components/CountdownTimer.jsx)
- [SocMedIcons.jsx](file://src/components/SocMedIcons.jsx)
- [linksCleaner.js](file://src/utils/linksCleaner.js)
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
This document provides comprehensive documentation for content presentation components that display structured data and interactive elements: RecitalCard, CollapsibleList, CountdownTimer, and SocMedIcons. It covers prop specifications, styling customization, responsive behavior, and integration examples to help you use these components effectively across your application.

## Project Structure
The components are located under src/components and rely on a utility module for link conversion. The following diagram shows how the components relate to each other and their dependencies.

```mermaid
graph TB
subgraph "Components"
RC["RecitalCard.jsx"]
CL["CollapsibleList.jsx"]
CT["CountdownTimer.jsx"]
SM["SocMedIcons.jsx"]
end
subgraph "Utilities"
LC["linksCleaner.js"]
end
CL --> LC
RC -.->|"YouTube thumbnail URL"| YT["img.youtube.com"]
CT -.->|"react-countdown"| RCD["react-countdown"]
SM -.->|"react-social-icons"| RSI["react-social-icons"]
```

**Diagram sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

**Section sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

## Core Components
- RecitalCard: Displays a recital card with a YouTube thumbnail, title, and date. Supports click and keyboard activation, hover scaling, and inline styles.
- CollapsibleList: Renders an expandable/collapsible list of items with headings and content. Optionally embeds PDFs from Google Drive using a utility function.
- CountdownTimer: Shows a countdown to a target date with custom renderer logic, including special states when the event has started or passed.
- SocMedIcons: Renders social media icons with links, using react-social-icons and responsive sizing.

**Section sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)

## Architecture Overview
Each component is self-contained and can be used independently. CollapsibleList depends on a utility for converting Google Drive links into embeddable URLs. CountdownTimer relies on a third-party library for time calculations. SocMedIcons uses a social icon library for rendering consistent icons. RecitalCard constructs a YouTube thumbnail URL from a video ID.

```mermaid
sequenceDiagram
participant Parent as "Parent Component"
participant RC as "RecitalCard"
participant CL as "CollapsibleList"
participant LC as "linksCleaner"
participant CT as "CountdownTimer"
participant SM as "SocMedIcons"
Parent->>RC : render with {videoId,title,date,onClick}
Parent->>CL : render with {items,fieldMap}
CL->>LC : convertDrivePdfToEmbedLink(pdfPath)
LC-->>CL : embedUrl
Parent->>CT : render with {goalDate,countdownTitle}
Parent->>SM : render (no props)
```

**Diagram sources**
- [RecitalCard.jsx:15-60](file://src/components/RecitalCard.jsx#L15-L60)
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)
- [CountdownTimer.jsx:13-59](file://src/components/CountdownTimer.jsx#L13-L59)
- [SocMedIcons.jsx:10-35](file://src/components/SocMedIcons.jsx#L10-L35)

## Detailed Component Analysis

### RecitalCard
Purpose: Display a single recital card with a YouTube thumbnail, title, and date. Provides click and keyboard accessibility, plus hover scaling.

Props
- videoId: string — YouTube video identifier used to build the thumbnail URL.
- title: string — Title displayed below the image.
- date: string — Date text shown aligned right.
- onClick: function — Handler invoked on click or Enter key press.

Behavior
- Constructs a YouTube thumbnail URL from videoId.
- Applies hover scale transform and transitions.
- Exposes accessibility via role="button", tabIndex={0}, and onKeyDown handling for Enter.

Styling
- Inline styles define width, max-width, background, border-radius, shadow, overflow, margin, cursor, font family, and transition.
- Image fills container width; title and date have specific typography and alignment.

Responsive Behavior
- Uses percentage width and max-width constraints; scales visually on hover.

Integration Example
- Provide a videoId, title, date, and onClick handler to navigate or open a modal.

```mermaid
flowchart TD
Start(["Render RecitalCard"]) --> BuildThumb["Build YouTube thumbnail URL from videoId"]
BuildThumb --> RenderCard["Render card with image, title, date"]
RenderCard --> Interaction{"User interaction?"}
Interaction --> |Click| CallOnClick["Invoke onClick()"]
Interaction --> |Enter Key| CallOnClick
Interaction --> |Hover| ScaleUp["Apply scale(1.03)"]
ScaleUp --> End(["Idle"])
CallOnClick --> End
```

**Diagram sources**
- [RecitalCard.jsx:15-60](file://src/components/RecitalCard.jsx#L15-L60)

**Section sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)

### CollapsibleList
Purpose: Organize content into expandable/collapsible sections with optional embedded PDFs.

Props
- items: array — Array of objects representing list entries.
- fieldMap: object — Mapping of internal keys to item fields:
  - heading: string — Field name for the section heading.
  - content: string — Field name for the body content.
  - pdf: string — Optional field name for a Google Drive PDF path.

Behavior
- Maintains open state per item index.
- Toggles visibility of content when heading is clicked.
- If pdf is provided and non-empty, renders an iframe with a converted embed URL.

PDF Embedding
- Uses convertDrivePdfToEmbedLink to transform Google Drive links into preview URLs.

Styling
- Container padding, max-width, and box-sizing.
- Heading styled with pointer cursor, color, spacing, and bottom border.
- Content area with line height and color.
- PDF iframe with full width, fixed height, border, and rounded corners.

Responsive Behavior
- Container centers horizontally and constrains width.
- PDF iframe adapts to container width.

Integration Example
- Pass items with fields mapped by fieldMap; include pdf paths if needed.

```mermaid
flowchart TD
Start(["Render CollapsibleList"]) --> MapFields["Read heading/content/pdf from items[fieldMap]"]
MapFields --> RenderHeading["Render clickable heading with +/- indicator"]
RenderHeading --> Toggle{"Is item open?"}
Toggle --> |Yes| ShowContent["Render content paragraph"]
ShowContent --> HasPdf{"pdf present and not empty?"}
HasPdf --> |Yes| ConvertPdf["convertDrivePdfToEmbedLink(pdf)"]
ConvertPdf --> RenderIframe["Render iframe with embed URL"]
HasPdf --> |No| SkipPdf["Skip PDF"]
Toggle --> |No| End(["Idle"])
RenderIframe --> End
SkipPdf --> End
```

**Diagram sources**
- [CollapsibleList.jsx:18-63](file://src/components/CollapsibleList.jsx#L18-L63)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)

**Section sources**
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

### CountdownTimer
Purpose: Display a countdown to a target date with custom renderer logic for pre-, during-, and post-event states.

Props
- goalDate: string — ISO 8601 date string including timezone.
- countdownTitle: string — Title shown above the countdown values.

Behavior
- Parses goalDate to milliseconds.
- Defines a two-hour window after the event start.
- Renderer logic:
  - Within two hours after event start: displays “The event has started!” message.
  - More than two hours past: renders nothing.
  - Otherwise: displays days, hours, minutes, seconds.

Styling
- Title and countdown values styled with font family, weight, color, and size.
- Flex layout with gap between units.

Responsive Behavior
- Font size and spacing are fixed; consider wrapping or adjusting CSS at smaller viewports if needed.

Integration Example
- Provide a goalDate and optional countdownTitle; the component handles updates automatically.

```mermaid
flowchart TD
Start(["Render CountdownTimer"]) --> ParseDate["Parse goalDate to timestamp"]
ParseDate --> NowCheck["Compute now vs eventTime + 2h"]
NowCheck --> InWindow{"now >= eventTime && now <= eventTime + 2h?"}
InWindow --> |Yes| ShowStarted["Show 'The event has started!'"]
InWindow --> |No| PastCheck{"now > eventTime + 2h?"}
PastCheck --> |Yes| Hide["Render nothing"]
PastCheck --> |No| ShowCountdown["Render days/hours/minutes/seconds"]
ShowStarted --> End(["Idle"])
Hide --> End
ShowCountdown --> End
```

**Diagram sources**
- [CountdownTimer.jsx:13-59](file://src/components/CountdownTimer.jsx#L13-L59)

**Section sources**
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)

### SocMedIcons
Purpose: Render social media icons linking to organization profiles with consistent styling and responsive sizing.

Props
- None required.

Behavior
- Defines a static array of [url, network] pairs for email, YouTube, Facebook, and Instagram.
- Renders SocialIcon for each entry with target="_blank".

Styling
- Container uses flexbox with centered alignment and gap.
- Icon sizing uses viewport-based units with min/max constraints for responsiveness.

Responsive Behavior
- Icons scale with viewport width while respecting min/max dimensions.

Integration Example
- Import and render without props to show default social links.

```mermaid
flowchart TD
Start(["Render SocMedIcons"]) --> IterateLinks["Iterate socialLinks array"]
IterateLinks --> RenderIcon["Render SocialIcon with url, network, colors"]
RenderIcon --> Next{"More links?"}
Next --> |Yes| IterateLinks
Next --> |No| End(["Idle"])
```

**Diagram sources**
- [SocMedIcons.jsx:10-35](file://src/components/SocMedIcons.jsx#L10-L35)

**Section sources**
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)

## Dependency Analysis
- CollapsibleList depends on linksCleaner.convertDrivePdfToEmbedLink for embedding PDFs.
- CountdownTimer depends on react-countdown for time calculations and rendering.
- SocMedIcons depends on react-social-icons for icon rendering.
- RecitalCard constructs external URLs but does not import additional libraries.

```mermaid
graph LR
CL["CollapsibleList.jsx"] --> LC["linksCleaner.js"]
CT["CountdownTimer.jsx"] --> RCD["react-countdown"]
SM["SocMedIcons.jsx"] --> RSI["react-social-icons"]
RC["RecitalCard.jsx"] -.-> YT["img.youtube.com"]
```

**Diagram sources**
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)

**Section sources**
- [CollapsibleList.jsx:1-98](file://src/components/CollapsibleList.jsx#L1-L98)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)

## Performance Considerations
- RecitalCard: Thumbnail images load from YouTube; ensure appropriate caching and avoid excessive instances to prevent layout thrash.
- CollapsibleList: Rendering many items may increase DOM size; consider virtualization if lists grow large. PDF iframes add overhead; lazy-load or limit concurrent iframes.
- CountdownTimer: React-countdown updates frequently; keep the number of active timers reasonable to avoid unnecessary re-renders.
- SocMedIcons: Icon count is small; responsive sizing via viewport units is efficient.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- CollapsibleList PDF not showing:
  - Ensure pdfPath is a valid Google Drive link and not empty.
  - Verify convertDrivePdfToEmbedLink returns a preview URL.
  - Check browser permissions for iframes and CORS policies.
- CountdownTimer not updating:
  - Confirm goalDate is a valid ISO 8601 string with timezone.
  - Ensure the parent component’s state changes trigger re-renders.
- RecitalCard click not firing:
  - Verify onClick is provided and not overridden.
  - Check that the element is focusable and Enter key triggers onClick.
- SocMedIcons icons missing:
  - Confirm react-social-icons is installed.
  - Validate network names match supported providers.

**Section sources**
- [CollapsibleList.jsx:44-57](file://src/components/CollapsibleList.jsx#L44-L57)
- [linksCleaner.js:7-22](file://src/utils/linksCleaner.js#L7-L22)
- [CountdownTimer.jsx:13-59](file://src/components/CountdownTimer.jsx#L13-L59)
- [RecitalCard.jsx:15-60](file://src/components/RecitalCard.jsx#L15-L60)
- [SocMedIcons.jsx:10-35](file://src/components/SocMedIcons.jsx#L10-L35)

## Conclusion
These components provide modular, accessible, and customizable building blocks for presenting structured content and interactive features. By understanding their props, styling options, and dependencies, you can integrate them effectively into your application while maintaining responsive behavior and performance.

[No sources needed since this section summarizes without analyzing specific files]