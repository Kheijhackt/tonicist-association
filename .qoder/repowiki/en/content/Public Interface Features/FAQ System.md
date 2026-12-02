# FAQ System

<cite>
**Referenced Files in This Document**
- [CollapsibleList.jsx](file://src/components/CollapsibleList.jsx)
- [Faqs.jsx](file://src/views/Faqs.jsx)
- [FaqsEditor.jsx](file://src/views/admin/components/FaqsEditor.jsx)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [App.jsx](file://src/App.jsx)
- [Resources.jsx](file://src/views/Resources.jsx)
- [Assistant.jsx](file://src/views/Assistant.jsx)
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
This document explains the FAQ accordion system used across the website. It covers how questions and answers are displayed as a collapsible list, how open/closed state is managed, how PDF attachments are embedded, and how content is organized and edited. It also includes guidance on styling customization and accessibility considerations for screen readers and keyboard navigation.

## Project Structure
The FAQ feature spans a few key files:
- A reusable CollapsibleList component renders an accordion with expand/collapse behavior.
- The Faqs view consumes content from a global context and passes it to CollapsibleList.
- An admin editor allows adding, editing, and removing FAQ items.
- The app wires up routing and provides content via a React Context.

```mermaid
graph TB
App["App.jsx"] --> Router["Routes"]
Router --> FaqsView["views/Faqs.jsx"]
FaqsView --> Collapsible["components/CollapsibleList.jsx"]
App --> ContentCtx["utils/ContentContext.js"]
Admin["Admin UI"] --> Editor["admin/components/FaqsEditor.jsx"]
Resources["views/Resources.jsx"] --> Collapsible
Assistant["views/Assistant.jsx"] --> |Uses FAQ text| LLM["External Assistant"]
```

**Diagram sources**
- [App.jsx:1-39](file://src/App.jsx#L1-L39)
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)
- [CollapsibleList.jsx:1-97](file://src/components/CollapsibleList.jsx#L1-L97)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [Resources.jsx:1-26](file://src/views/Resources.jsx#L1-L26)
- [Assistant.jsx:1-38](file://src/views/Assistant.jsx#L1-L38)

**Section sources**
- [App.jsx:1-39](file://src/App.jsx#L1-L39)
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)
- [CollapsibleList.jsx:1-97](file://src/components/CollapsibleList.jsx#L1-L97)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [Resources.jsx:1-26](file://src/views/Resources.jsx#L1-L26)
- [Assistant.jsx:1-38](file://src/views/Assistant.jsx#L1-L38)

## Core Components
- CollapsibleList: Renders a list of items where each item can be expanded or collapsed. It manages its own open index and conditionally renders content. It supports optional PDF embedding by converting a path into an embed link.
- Faqs view: Reads FAQ data from the global ContentContext and passes it to CollapsibleList with a field mapping that maps generic keys (heading, content, pdf) to the FAQ schema fields (question, answer, pdfPath).
- FaqsEditor: Provides an admin interface to manage FAQ items, including adding, updating, and removing entries.

Key responsibilities:
- State management for open/closed states lives inside CollapsibleList using local state.
- Data flow: App fetches content and provides it via ContentContext; Faqs reads faqs.items; CollapsibleList renders them.
- Optional PDFs: If a PDF path is provided, CollapsibleList embeds it via an iframe after URL conversion.

**Section sources**
- [CollapsibleList.jsx:1-97](file://src/components/CollapsibleList.jsx#L1-L97)
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)

## Architecture Overview
The FAQ system follows a simple React pattern:
- Global content is fetched once at app startup and exposed through a React Context.
- The Faqs page consumes this context and delegates rendering to CollapsibleList.
- CollapsibleList handles per-item toggle state and renders either the heading or the expanded content.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.jsx"
participant Ctx as "ContentContext.js"
participant Faqs as "views/Faqs.jsx"
participant List as "components/CollapsibleList.jsx"
User->>App : Navigate to /faqs
App->>App : Fetch content (get-gist)
App-->>Ctx : Provide contents via Context
Faqs->>Ctx : Read rawContents.faqs
Faqs->>List : Render with items and fieldMap
User->>List : Click heading
List->>List : Toggle openIndex
List-->>User : Show/hide content and optional PDF
```

**Diagram sources**
- [App.jsx:1-39](file://src/App.jsx#L1-L39)
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)
- [CollapsibleList.jsx:1-97](file://src/components/CollapsibleList.jsx#L1-L97)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Detailed Component Analysis

### CollapsibleList Component
CollapsibleList is a presentational component that:
- Accepts items and a fieldMap to map generic keys to actual data fields.
- Maintains openIndex state to control which item is expanded.
- Renders a clickable heading for each item and conditionally shows content when expanded.
- Optionally embeds a PDF if a pdfPath is provided, converting it to an embed link.

State and interaction:
- openIndex is null by default (all closed).
- Clicking a heading toggles between null and the clicked index.
- Content is rendered only when openIndex matches the item index.

Styling:
- Inline styles define container padding, heading appearance, content spacing, and PDF iframe dimensions.

Accessibility notes:
- Headings are currently plain divs with onClick handlers. For better accessibility, consider using semantic elements like button or details/summary and adding aria attributes.
- Keyboard navigation is not implemented; focus management and Enter/Space activation should be added for full keyboard support.

PDF handling:
- Uses a utility to convert a drive PDF path to an embed link before setting the iframe src.

```mermaid
flowchart TD
Start(["Render items"]) --> Map["For each item<br/>read heading, content, pdfPath"]
Map --> Heading["Render heading with +/- indicator"]
Heading --> Click{"User clicks heading?"}
Click --> |Yes| Toggle["Toggle openIndex"]
Toggle --> CheckOpen{"openIndex === item.index?"}
CheckOpen --> |Yes| ShowContent["Render content paragraph"]
CheckOpen --> |No| HideContent["Do not render content"]
ShowContent --> HasPdf{"pdfPath present?"}
HasPdf --> |Yes| EmbedPdf["Render iframe with converted URL"]
HasPdf --> |No| End(["Done"])
HideContent --> End
EmbedPdf --> End
```

**Diagram sources**
- [CollapsibleList.jsx:18-64](file://src/components/CollapsibleList.jsx#L18-L64)
- [CollapsibleList.jsx:66-95](file://src/components/CollapsibleList.jsx#L66-L95)

**Section sources**
- [CollapsibleList.jsx:1-97](file://src/components/CollapsibleList.jsx#L1-L97)

### Faqs View
The Faqs view:
- Reads the global content via ContentContext.
- Extracts faqs.title and faqs.items.
- Passes items and a fieldMap to CollapsibleList mapping question -> heading, answer -> content, pdfPath -> pdf.

Data structure expectations:
- rawContents.faqs = { title: string, items: Array<{ question: string, answer: string, pdfPath?: string }> }

Routing:
- The route /faqs is defined in the app’s router.

**Section sources**
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)
- [App.jsx:1-39](file://src/App.jsx#L1-L39)

### FaqsEditor (Admin)
The FaqsEditor component:
- Allows editing the section title.
- Supports adding new FAQ items with empty defaults.
- Supports updating individual items (question, answer, pdfPath).
- Supports removing items by index.

Data shape:
- faqs = { title: string, items: Array<{ question: string, answer: string, pdfPath: string }> }

Changes propagate via onChange to the parent (Admin), which persists content.

**Section sources**
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)

### Reuse Across Pages
CollapsibleList is reused beyond FAQs:
- Resources view uses the same component with a different fieldMap (textHeader, textContent, pdfPath).

This demonstrates the flexibility of the fieldMap abstraction.

**Section sources**
- [Resources.jsx:1-26](file://src/views/Resources.jsx#L1-L26)

### Assistant Integration
The Assistant view builds a system prompt that includes all FAQ Q&A pairs, constraining the assistant to respond only based on provided About and FAQ content.

This shows how FAQ data can be consumed outside the UI for AI-driven responses.

**Section sources**
- [Assistant.jsx:1-38](file://src/views/Assistant.jsx#L1-L38)

## Dependency Analysis
CollapsibleList depends on:
- React useState for local state.
- linksCleaner.convertDrivePdfToEmbedLink for PDF URL transformation.

Faqs depends on:
- ContentContext for data.
- CollapsibleList for rendering.

Admin FaqsEditor depends on:
- Parent-provided faqs object and onChange callback.

```mermaid
graph LR
CollapsibleList["CollapsibleList.jsx"] --> LinksCleaner["linksCleaner.convertDrivePdfToEmbedLink"]
Faqs["views/Faqs.jsx"] --> ContentCtx["utils/ContentContext.js"]
Faqs --> CollapsibleList
AdminEditor["admin/components/FaqsEditor.jsx"] --> Parent["Admin (parent)"]
Resources["views/Resources.jsx"] --> CollapsibleList
Assistant["views/Assistant.jsx"] --> |Reads faqs.items| ContentCtx
```

**Diagram sources**
- [CollapsibleList.jsx:1-97](file://src/components/CollapsibleList.jsx#L1-L97)
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [Resources.jsx:1-26](file://src/views/Resources.jsx#L1-L26)
- [Assistant.jsx:1-38](file://src/views/Assistant.jsx#L1-L38)

**Section sources**
- [CollapsibleList.jsx:1-97](file://src/components/CollapsibleList.jsx#L1-L97)
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [Resources.jsx:1-26](file://src/views/Resources.jsx#L1-L26)
- [Assistant.jsx:1-38](file://src/views/Assistant.jsx#L1-L38)

## Performance Considerations
- Rendering: CollapsibleList renders all headings always and conditionally renders content blocks. For very large lists, consider virtualization or lazy rendering to reduce DOM size.
- PDF embedding: Each open item with a PDF creates an iframe. Limit concurrent visible PDFs or defer loading until explicitly requested to avoid heavy resource usage.
- State updates: Toggling openIndex triggers re-render of the whole list. If performance becomes an issue, isolate each item into its own component with memoization.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- PDF not showing:
  - Ensure pdfPath is non-empty and points to a valid Google Drive file with sharing enabled.
  - CollapsibleList converts the path to an embed URL; verify the conversion utility returns a valid embed link.
- Content not expanding:
  - Confirm fieldMap keys match the data shape (question, answer, pdfPath).
  - Verify onClick handler is attached to the heading element.
- Accessibility gaps:
  - Add semantic roles and keyboard support to headings (e.g., role="button", tabIndex, onKeyDown).
  - Use aria-expanded on interactive elements to communicate state to assistive technologies.
- Data mismatch:
  - Ensure rawContents.faqs exists and contains items array.
  - Validate that each item has required fields (question, answer).

**Section sources**
- [CollapsibleList.jsx:18-64](file://src/components/CollapsibleList.jsx#L18-L64)
- [Faqs.jsx:1-22](file://src/views/Faqs.jsx#L1-L22)

## Conclusion
The FAQ system provides a flexible, reusable accordion component driven by a simple data contract. CollapsibleList encapsulates open/closed state and optional PDF embedding, while the Faqs view and admin editor manage content lifecycle. The design is extensible and can be adapted for other sections (like Resources) by changing the fieldMap. To improve user experience, consider enhancing accessibility and animations, and optimizing performance for large datasets or many embedded PDFs.

[No sources needed since this section summarizes without analyzing specific files]