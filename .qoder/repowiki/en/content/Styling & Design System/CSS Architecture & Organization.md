# CSS Architecture & Organization

<cite>
**Referenced Files in This Document**
- [index.css](file://src/index.css)
- [App.css](file://src/App.css)
- [AboutStaff.css](file://src/styles/AboutStaff.css)
- [Assistant.css](file://src/styles/Assistant.css)
- [Background.css](file://src/styles/Background.css)
- [LoadingModal.css](file://src/styles/LoadingModal.css)
- [main.jsx](file://src/main.jsx)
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
This document explains the CSS architecture and organization for the project. It covers global styles, application-level styling, component-specific styles, naming conventions, loading order, specificity management, and best practices for scalable styling. The goal is to help you maintain consistency and predictability across the codebase while keeping styles modular and easy to extend.

## Project Structure
The CSS is organized into three layers:
- Global styles: index.css defines design tokens (CSS custom properties), base resets, and default typography and element styles.
- Application-level styles: App.css provides shared layout primitives used across views (cards, headers, tags).
- Component-specific styles: src/styles contains per-feature/component CSS files (e.g., Assistant, Background, LoadingModal, AboutStaff).

```mermaid
graph TB
A["index.css<br/>Global tokens, resets, base elements"] --> B["App.css<br/>Application primitives"]
B --> C["src/styles/*.css<br/>Component-specific styles"]
D["main.jsx<br/>Entry point"] --> A
D --> E["App.jsx<br/>Root component"]
E --> F["Views and Components"]
F --> C
```

**Diagram sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [main.jsx:1-11](file://src/main.jsx#L1-L11)

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [main.jsx:1-11](file://src/main.jsx#L1-L11)

## Core Components
- Global design tokens and base styles live in index.css. This includes a color palette, text colors, border/shadow tokens, font family, a universal reset, body defaults, and base HTML element styles (headings, paragraphs, links, buttons, inputs, lists, images).
- Application primitives in App.css provide reusable UI building blocks such as .content, .card, .header-bar, .section-title, and .tag that are composed by views and components.
- Component-specific styles under src/styles encapsulate feature or component visuals and behaviors, keeping them isolated from global and app-level rules.

Key responsibilities:
- index.css: Define tokens, normalize browser defaults, set typography baseline, and style common native elements consistently.
- App.css: Provide cross-cutting layout primitives and consistent spacing/shadow patterns used throughout the app.
- src/styles/*.css: Isolate styles for specific features/components; use class selectors scoped to those components.

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)

## Architecture Overview
The styling architecture follows a layered approach:
- Layer 1 — Global: Design tokens, resets, base typography, and default element styles.
- Layer 2 — Application: Shared layout primitives and common UI patterns.
- Layer 3 — Component: Feature-scoped styles with clear boundaries.

```mermaid
graph TB
subgraph "Layer 1: Global"
G1["index.css<br/>Tokens + Reset + Base Elements"]
end
subgraph "Layer 2: Application"
A1["App.css<br/>.content, .card, .header-bar, .section-title, .tag"]
end
subgraph "Layer 3: Component"
C1["AboutStaff.css"]
C2["Assistant.css"]
C3["Background.css"]
C4["LoadingModal.css"]
end
G1 --> A1
A1 --> C1
A1 --> C2
A1 --> C3
A1 --> C4
```

**Diagram sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

## Detailed Component Analysis

### Global Styles: index.css
- CSS Custom Properties (design tokens):
  - Colors: green palette, white, background, text-dark, text-light.
  - Borders and shadows: border-color, shadow-soft.
  - Typography: font-main.
- Base reset: Universal box-sizing and zeroed margins/padding.
- Body defaults: Font family, background color, text color, line-height.
- Base element styles: Headings, paragraphs, links, buttons, inputs/textarea, lists, images.

Guidelines derived from this file:
- Use variables for all colors, spacing, and fonts to ensure consistency.
- Keep base element styles minimal and predictable; override via classes when needed.
- Maintain a single source of truth for tokens in :root.

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)

### Application-Level Styles: App.css
- Provides reusable primitives:
  - .content: page content padding.
  - .card: card container with background, padding, radius, shadow, border, margin.
  - .header-bar: prominent header block with primary background and white text.
  - .section-title: section heading style using secondary green.
  - .tag: small inline label with light green background.

How it complements global styles:
- Uses tokens defined in index.css (colors, shadows, borders).
- Adds higher-level composition without redefining tokens.

Best practices:
- Prefer these primitives over ad-hoc styles in components.
- Keep App.css focused on cross-cutting layout and visual primitives.

**Section sources**
- [App.css:1-45](file://src/App.css#L1-L45)

### Component-Specific Styles: src/styles
- AboutStaff.css:
  - Scoped layout for staff cards with responsive padding and flex stacking.
  - Hides description by default for a compact view.
  - Includes a mobile breakpoint for adaptive padding.
- Assistant.css:
  - Chat interface layout with message bubbles, user/assistant variants, markdown formatting, and sticky input area.
  - Uses tokens for backgrounds, borders, and shadows.
- Background.css:
  - Full-screen fixed background container with animated musical notes.
  - Uses keyframes for falling animation.
- LoadingModal.css:
  - Fixed overlay modal with visibility toggling via an additional class.

Naming and scoping:
- All selectors are class-based and scoped to their respective components.
- Avoid global element selectors here; rely on index.css for base elements.

Responsive and accessibility considerations:
- Use clamp() and media queries where appropriate (see AboutStaff.css).
- Ensure sufficient contrast for text on colored backgrounds (see Assistant.css message variants).

**Section sources**
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

### Conceptual Overview
A recommended workflow for adding new styles:
- If the style affects the entire site (tokens, resets, base elements), add to index.css.
- If the style is a reusable primitive used across multiple views, add to App.css.
- If the style belongs to a specific component or feature, create a file under src/styles named after the component.

```mermaid
flowchart TD
Start(["New Style Needed"]) --> Type{"What type?"}
Type --> |Global token/reset/base| Index["Add to index.css"]
Type --> |Cross-cutting primitive| App["Add to App.css"]
Type --> |Feature/component| Comp["Create src/styles/<Component>.css"]
Index --> Apply["Use variables and base styles"]
App --> Apply
Comp --> Apply
Apply --> End(["Done"])
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

## Dependency Analysis
- main.jsx imports App.jsx and renders the React tree. Global styles should be imported at the entry point so they apply before any component renders.
- index.css is the foundation: tokens and base styles are consumed by App.css and all component styles.
- App.css depends on index.css tokens and is consumed by views/components.
- Component styles depend on both index.css and App.css primitives but remain isolated.

```mermaid
graph LR
M["main.jsx"] --> I["index.css"]
M --> A["App.css"]
A --> S1["AboutStaff.css"]
A --> S2["Assistant.css"]
A --> S3["Background.css"]
A --> S4["LoadingModal.css"]
```

**Diagram sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

**Section sources**
- [main.jsx:1-11](file://src/main.jsx#L1-L11)

## Performance Considerations
- Keep global styles minimal to reduce initial parse time.
- Use CSS variables to avoid duplication and enable fast theme changes.
- Prefer class selectors over deep descendant chains to keep specificity low and rendering efficient.
- Limit heavy animations; use transform and opacity for smooth performance.
- Scope styles to components to prevent unnecessary rule evaluation.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Styles not applying:
  - Ensure index.css is imported at the entry point so tokens and base styles load first.
  - Verify component CSS files are imported where needed.
- Specificity conflicts:
  - Prefer class selectors and avoid overly specific chains.
  - Use App.css primitives instead of overriding base element styles directly.
- Token mismatches:
  - Always reference variables from index.css rather than hardcoding values.
- Responsive issues:
  - Use clamp() and media queries sparingly and test breakpoints.
- Modal and overlay z-index:
  - Ensure overlays like LoadingModal have high z-index and proper pointer-events handling.

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

## Conclusion
Adopting a layered CSS architecture with clear separation between global, application, and component styles ensures consistency, maintainability, and scalability. Use index.css for tokens and base behavior, App.css for shared primitives, and src/styles for isolated component visuals. Follow the naming and scoping guidelines, manage specificity thoughtfully, and import styles in the correct order to build a robust and predictable styling system.