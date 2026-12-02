# Performances Showcase

<cite>
**Referenced Files in This Document**
- [Performances.jsx](file://src/views/Performances.jsx)
- [RecitalCard.jsx](file://src/components/RecitalCard.jsx)
- [RecitalModal.jsx](file://src/components/RecitalModal.jsx)
- [linksCleaner.js](file://src/utils/linksCleaner.js)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [PerformancesEditor.jsx](file://src/views/admin/components/PerformancesEditor.jsx)
- [App.css](file://src/App.css)
- [index.css](file://src/index.css)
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
This document explains the Performances showcase feature, which presents a gallery of recital videos with card previews and a modal viewer. The system organizes performance data, renders responsive cards, and opens a modal to embed YouTube videos and optional PDFs. It also covers how content is edited via the admin editor and how URLs are handled for thumbnails, video embedding, and PDF preview.

## Project Structure
The performances feature spans views, components, utilities, and styles:
- View: Displays the list of recitals and manages selected item state.
- Components: RecitalCard (thumbnail + metadata), RecitalModal (video + description + PDF).
- Utilities: URL conversion for Google Drive PDFs.
- Admin Editor: Adds, updates, and removes performance entries.
- Styles: Global design tokens and shared UI patterns.

```mermaid
graph TB
subgraph "Views"
P["Performances.jsx"]
end
subgraph "Components"
RC["RecitalCard.jsx"]
RM["RecitalModal.jsx"]
end
subgraph "Utilities"
LC["linksCleaner.js"]
CC["ContentContext.js"]
end
subgraph "Admin"
PE["PerformancesEditor.jsx"]
end
subgraph "Styles"
IC["index.css"]
AC["App.css"]
end
P --> RC
P --> RM
RM --> LC
P --> CC
PE --> P
RC --> IC
RM --> IC
P --> AC
```

**Diagram sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)

## Core Components
- Performances view: Reads performance data from context, maps over videos, renders RecitalCard items, and controls RecitalModal visibility via selected state.
- RecitalCard: Renders a thumbnail image built from the YouTube video ID, title, and date; supports hover scaling and keyboard accessibility.
- RecitalModal: Embeds a YouTube video using an iframe, shows title/date/description, optionally embeds a PDF converted from a Google Drive link, and handles close behavior.
- linksCleaner utility: Converts Google Drive links into embed-friendly URLs for PDF preview.
- ContentContext: Provides global content access used by the Performances view.

Key responsibilities:
- Data organization: A single object contains a title and a videos array; each video has fields like videoId, title, date, description, pdfPath.
- Display: Cards show thumbnails and basic info; modal provides full viewing experience.
- Interaction: Clicking or pressing Enter on a card selects it and opens the modal; clicking outside or pressing Close closes the modal.

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Architecture Overview
The Performances page composes a responsive grid of cards and a modal overlay. The flow begins when a user clicks a card, which sets selected state and triggers the modal. The modal constructs the YouTube embed URL and converts any provided Google Drive PDF path before rendering iframes.

```mermaid
sequenceDiagram
participant U as "User"
participant V as "Performances.jsx"
participant C as "RecitalCard.jsx"
participant M as "RecitalModal.jsx"
participant L as "linksCleaner.js"
U->>C : Click card / press Enter
C-->>V : onClick()
V->>V : setSelected(video)
V->>M : Render with selected props
M->>L : convertDrivePdfToEmbedLink(pdfPath)
L-->>M : embedUrl
M->>M : Build YouTube embed URL
M-->>U : Show modal with video + PDF
U->>M : Click outside / Close button
M-->>V : onClose()
V->>V : setSelected(null)
```

**Diagram sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

## Detailed Component Analysis

### Performances View
Responsibilities:
- Accesses performance data from ContentContext.
- Extracts the videos array and renders a flex-wrap container of RecitalCard elements.
- Manages selected item state to control RecitalModal visibility.

Data structure usage:
- Title comes from contents.title.
- Each video entry includes at least videoId, title, date, description, and pdfPath.

Interaction:
- onClick on a card sets selected to that video.
- RecitalModal receives selected props and calls onClose to reset selection.

Responsive layout:
- Uses inline flexbox with wrap and center alignment for a simple responsive grid.

Accessibility:
- Cards use role="button", tabIndex, and onKeyDown for keyboard support.

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)

### RecitalCard Component
Responsibilities:
- Builds a YouTube thumbnail URL from videoId.
- Displays title and date within a styled card.
- Supports hover scale effect and keyboard activation.

Structure:
- Container div with hover transform transitions.
- img element for thumbnail with alt text set to title.
- Text blocks for title and date.

Accessibility:
- role="button", tabIndex={0}, and onKeyDown handler for Enter key.

Styling:
- Inline styles define width, border radius, shadow, and transition.
- Uses CSS variables from index.css for colors and fonts.

**Section sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [index.css:1-109](file://src/index.css#L1-L109)

### RecitalModal Component
Responsibilities:
- Renders a fixed overlay with a centered content box.
- Embeds a YouTube video via iframe using the videoId.
- Shows title, date, and description.
- Optionally embeds a PDF after converting its Google Drive link.
- Handles closing via backdrop click and Close button.

Video embedding strategy:
- Constructs an embed URL from videoId and uses a responsive aspect-ratio wrapper around the iframe.

PDF handling:
- Calls convertDrivePdfToEmbedLink to transform Google Drive links into embed-friendly URLs.
- If pdfPath is present and non-empty, renders an iframe with a fixed height.

Accessibility:
- Modal overlay uses z-index to stay above content.
- Close button is a standard button element.

Behavior:
- Returns null if no videoId is provided.
- Stops propagation on inner content click to avoid immediate close.

**Section sources**
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

### PerformancesEditor (Admin)
Responsibilities:
- Provides a form to edit the section title and manage the videos array.
- Adds new video entries with default fields.
- Updates individual video objects by index.
- Removes videos from the array.

Data model enforced by editor:
- Each video object includes videoId, title, date, description, pdfPath.

Operations:
- updateVideo(index, newVideo): replaces the item at index.
- addVideo(): prepends a new empty video object.
- removeVideo(index): filters out the item at index.

**Section sources**
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)

### Utility: linksCleaner
Responsibilities:
- convertDrivePdfToEmbedLink(driveLink):
  - Validates input.
  - Detects Google Drive links.
  - Extracts file ID using regex.
  - Returns a preview URL suitable for iframe embedding.

Usage:
- Called by RecitalModal to ensure PDFs can be embedded safely.

Edge cases:
- Non-Drive links are returned unchanged.
- Invalid or missing IDs return original input.

**Section sources**
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

### Styling and Responsive Patterns
Global tokens:
- Colors, shadows, typography, and base tag styles are defined in index.css.
- Shared classes like .content, .card, .header-bar, .section-title, and .tag live in App.css.

Responsive behavior:
- Performances view uses flexbox wrapping for cards.
- Modal uses percentage widths and max-height for vertical scrolling.
- Video iframe uses a relative wrapper with padding-top to maintain 16:9 aspect ratio.

Accessibility considerations:
- Cards expose interactive roles and keyboard events.
- Images include alt text.
- Buttons are native elements with clear labels.

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)

## Dependency Analysis
High-level dependencies:
- Performances depends on ContentContext for data and composes RecitalCard and RecitalModal.
- RecitalModal depends on linksCleaner for PDF URL conversion.
- All components inherit global styles from index.css and App.css.

```mermaid
graph LR
CC["ContentContext.js"] --> P["Performances.jsx"]
P --> RC["RecitalCard.jsx"]
P --> RM["RecitalModal.jsx"]
RM --> LC["linksCleaner.js"]
RC --> ST["index.css"]
RM --> ST
P --> ST
ST --> UI["UI Tokens & Base Styles"]
```

**Diagram sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [index.css:1-109](file://src/index.css#L1-L109)

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [index.css:1-109](file://src/index.css#L1-L109)

## Performance Considerations
- Thumbnail images are loaded from YouTube’s public endpoint; they are small and cached by browsers.
- YouTube iframe is only rendered when the modal is open, reducing initial page load.
- PDF iframe is conditionally rendered only when a valid pdfPath exists.
- Flexbox wrapping avoids heavy media queries; consider adding CSS media queries for finer control on very small screens.
- Avoid unnecessary re-renders by keeping selected state minimal and passing only required props to components.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Modal does not open:
  - Ensure a video object is selected and passed to RecitalModal.
  - Verify that Performances sets selected state on card click.
- YouTube video not playing:
  - Confirm videoId is correct and the video is publicly accessible.
  - Check that the embed URL is constructed correctly in the modal.
- PDF not showing:
  - Ensure pdfPath points to a Google Drive file and is readable.
  - Verify convertDrivePdfToEmbedLink returns a valid preview URL.
- Keyboard navigation not working:
  - Confirm RecitalCard has role="button", tabIndex, and onKeyDown handler.
- Layout issues on mobile:
  - Review flex-wrap behavior and modal max-width/max-height.
  - Ensure iframe aspect-ratio wrapper maintains 16:9 on all screen sizes.

**Section sources**
- [Performances.jsx:1-50](file://src/views/Performances.jsx#L1-L50)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)
- [RecitalModal.jsx:1-126](file://src/components/RecitalModal.jsx#L1-L126)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

## Conclusion
The Performances showcase provides a clean, accessible gallery of recital videos with a responsive card layout and a modal viewer that embeds YouTube videos and optional PDFs. The admin editor simplifies content management by enforcing a consistent data structure. With careful attention to URL handling, responsive design, and accessibility, the feature delivers a smooth multimedia experience across devices.

[No sources needed since this section summarizes without analyzing specific files]