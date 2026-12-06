# Styling & Design System

<cite>
**Referenced Files in This Document**
- [index.css](file://src/index.css)
- [App.css](file://src/App.css)
- [AboutStaff.css](file://src/styles/AboutStaff.css)
- [Assistant.css](file://src/styles/Assistant.css)
- [Background.css](file://src/styles/Background.css)
- [LoadingModal.css](file://src/styles/LoadingModal.css)
- [package.json](file://package.json)
- [App.jsx](file://src/App.jsx)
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
10. [Appendices](#appendices)

## Introduction
This document describes the styling architecture and design system for the project. It explains how global styles, shared utilities, and component-specific styles are organized; how the color palette, typography, spacing, and responsive breakpoints are defined; and how CSS custom properties drive theming and consistency across the app. It also covers integration with Material-UI and Bootstrap, custom overrides, naming conventions, performance considerations, and best practices for maintaining a consistent design system.

## Project Structure
The styling is organized into three layers:
- Global base styles and theme variables in index.css
- Shared layout and utility classes in App.css
- Component-scoped styles under src/styles

```mermaid
graph TB
A["index.css<br/>Global reset + theme variables"] --> B["App.css<br/>Shared layout/utilities"]
B --> C["Component styles<br/>src/styles/*"]
C --> D["React components<br/>components/* and views/*"]
E["package.json<br/>Bootstrap + MUI deps"] --> F["NavigationBar.jsx<br/>react-bootstrap usage"]
G["App.jsx<br/>imports App.css"] --> B
```

**Diagram sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [package.json:12-25](file://package.json#L12-L25)
- [App.jsx:1-2](file://src/App.jsx#L1-L2)
- [NavigationBar.jsx:1-1](file://src/components/NavigationBar.jsx#L1-L1)

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [package.json:12-25](file://package.json#L12-L25)
- [App.jsx:1-2](file://src/App.jsx#L1-L2)
- [NavigationBar.jsx:1-1](file://src/components/NavigationBar.jsx#L1-L1)

## Core Components
- Theme tokens (CSS custom properties): Colors, text colors, borders, shadows, and font family are centralized in index.css under :root. These tokens are reused throughout the app to ensure consistency.
- Base element styles: Global resets, body defaults, headings, paragraphs, links, buttons, inputs, lists, and images are defined in index.css.
- Shared utilities: Common layout and UI primitives like .content, .card, .header-bar, .section-title, and .tag live in App.css.
- Component styles: Each feature has its own stylesheet under src/styles, such as AboutStaff.css, Assistant.css, Background.css, and LoadingModal.css.

Key responsibilities:
- index.css establishes the visual baseline and theme.
- App.css provides reusable layout and UI building blocks.
- src/styles/* encapsulate per-feature styling without leaking into globals.

**Section sources**
- [index.css:4-24](file://src/index.css#L4-L24)
- [index.css:26-109](file://src/index.css#L26-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

## Architecture Overview
The styling architecture follows a layered approach:
- Layer 1: Global theme and base styles (index.css)
- Layer 2: Shared layout and utility classes (App.css)
- Layer 3: Feature/component styles (src/styles/*)
- Integration points: React components import their scoped styles; App.jsx imports App.css; NavigationBar uses react-bootstrap.

```mermaid
graph TB
subgraph "Theme & Base"
I["index.css"]
end
subgraph "Shared Utilities"
A["App.css"]
end
subgraph "Feature Styles"
S1["AboutStaff.css"]
S2["Assistant.css"]
S3["Background.css"]
S4["LoadingModal.css"]
end
subgraph "Components"
C1["App.jsx"]
C2["NavigationBar.jsx"]
end
I --> A
A --> C1
S1 --> C1
S2 --> C1
S3 --> C1
S4 --> C1
C2 --> A
```

**Diagram sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [App.jsx:1-2](file://src/App.jsx#L1-L2)
- [NavigationBar.jsx:1-1](file://src/components/NavigationBar.jsx#L1-L1)

## Detailed Component Analysis

### Global Theme and Base Styles (index.css)
- Color palette and tokens: Centralized under :root for primary, secondary, light, dark greens, white, background, text colors, border color, shadow, and font family.
- Typography: Uses Nunito via Google Fonts import; headings use a bold weight and centered alignment; paragraph default size and line-height are set globally.
- Spacing and layout: Global reset sets margin/padding to 0 and box-sizing to border-box; body applies background and text color from tokens.
- Interactive elements: Buttons and inputs inherit token-based colors, radii, and shadows; hover states provide subtle transitions.

Design implications:
- Consistency: All colors, fonts, and shadows come from tokens, reducing duplication.
- Maintainability: Changing a token updates all dependent components automatically.

**Section sources**
- [index.css:1-24](file://src/index.css#L1-L24)
- [index.css:26-109](file://src/index.css#L26-L109)

### Shared Layout and Utilities (App.css)
- .content: Provides vertical and horizontal padding for page content.
- .card: Reusable card container with background, padding, radius, shadow, and border using theme tokens.
- .header-bar: Prominent header block with primary background, white text, and shadow.
- .section-title: Section heading style using secondary green and medium weight.
- .tag: Inline tag with light green background and dark text.

Usage patterns:
- Apply .content to page wrappers.
- Use .card for grouping related content.
- Use .header-bar for section headers.
- Use .section-title for subsections.
- Use .tag for labels or metadata.

**Section sources**
- [App.css:1-45](file://src/App.css#L1-L45)

### Feature Styles

#### About Staff (AboutStaff.css)
- Container uses inline-block with vertical alignment and center text; padding adapts with clamp() for fluid spacing.
- Internal info stack uses flex column with centered alignment.
- Description element is hidden by default.
- Mobile breakpoint adjusts padding for smaller screens.

Responsive behavior:
- Fluid padding via clamp() ensures comfortable spacing on both mobile and desktop.
- Media query at max-width 768px tightens padding for mobile.

**Section sources**
- [AboutStaff.css:1-31](file://src/styles/AboutStaff.css#L1-L31)

#### Assistant Chat (Assistant.css)
- Container fills available height minus fixed offsets; chat history scrolls vertically.
- Messages styled as bubbles with user and assistant variants using theme tokens.
- Markdown content within messages is normalized for spacing, lists, code, and preformatted blocks.
- Input area is sticky at the bottom with aligned textarea and button.

Accessibility and readability:
- Strong contrast between user and assistant bubbles.
- Normalized margins and list styles improve readability.

**Section sources**
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

#### Background Animation (Background.css)
- Fixed background container sits behind content with pointer-events disabled.
- Animated musical notes fall continuously using keyframes.

Performance note:
- Animations run on transform and opacity where possible; ensure not to animate expensive properties.

**Section sources**
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)

#### Loading Modal (LoadingModal.css)
- Full-screen overlay with centered content; visibility toggled via class change.
- Smooth fade-in transition when visible.

Interaction pattern:
- Toggle .visible class to show/hide modal.

**Section sources**
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

### Integration with Material-UI and Bootstrap
- Dependencies: The project includes @mui/material, @emotion/react, @emotion/styled, bootstrap, and react-bootstrap.
- Bootstrap usage: NavigationBar imports react-bootstrap components, indicating Bootstrap’s grid and navbar utilities are used.
- Custom overrides: Global base styles in index.css and utilities in App.css can override or extend Bootstrap/Material-UI defaults. For example, global button styles apply to native <button> elements, while component-level styles can target specific class names produced by third-party libraries.

Guidelines:
- Prefer overriding via scoped selectors or utility classes rather than global changes.
- Keep theme tokens central; avoid hardcoding colors in component styles.

**Section sources**
- [package.json:12-25](file://package.json#L12-L25)
- [NavigationBar.jsx:1-1](file://src/components/NavigationBar.jsx#L1-L1)
- [index.css:70-86](file://src/index.css#L70-L86)
- [App.css:1-45](file://src/App.css#L1-L45)

### Responsive Design Approach
- Mobile-first methodology: Base styles define defaults; media queries adjust for larger screens where needed.
- Breakpoints: A single explicit breakpoint exists at 768px in AboutStaff.css for mobile adjustments.
- Fluid spacing: clamp() is used to scale padding smoothly across viewport sizes.

Recommendations:
- Add additional breakpoints in a dedicated responsive layer if more granularity is required.
- Use relative units (rem, em, vw/vh) for scalable layouts.

**Section sources**
- [AboutStaff.css:26-31](file://src/styles/AboutStaff.css#L26-L31)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

### Cross-Browser Compatibility Strategies
- Modern CSS features used: CSS custom properties, clamp(), flexbox, transforms, animations.
- Font loading: Google Fonts imported via @import with display=swap for improved perceived performance.
- Best practices:
  - Avoid vendor prefixes unless necessary; modern browsers support these features.
  - Test on major browsers; fallbacks can be added if needed for older environments.

**Section sources**
- [index.css:1-2](file://src/index.css#L1-L2)
- [index.css:4-24](file://src/index.css#L4-L24)
- [Background.css:12-28](file://src/styles/Background.css#L12-L28)

## Dependency Analysis
Styling dependencies flow from global theme to shared utilities to component styles. React components import their scoped styles; App.jsx imports App.css which provides shared layout classes.

```mermaid
graph LR
Index["index.css"] --> AppCSS["App.css"]
AppCSS --> Components["Components"]
Features["src/styles/*"] --> Components
Package["package.json"] --> Nav["NavigationBar.jsx"]
AppJS["App.jsx"] --> AppCSS
```

**Diagram sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [package.json:12-25](file://package.json#L12-L25)
- [App.jsx:1-2](file://src/App.jsx#L1-L2)
- [NavigationBar.jsx:1-1](file://src/components/NavigationBar.jsx#L1-L1)

**Section sources**
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.css:1-45](file://src/App.css#L1-L45)
- [package.json:12-25](file://package.json#L12-L25)
- [App.jsx:1-2](file://src/App.jsx#L1-L2)
- [NavigationBar.jsx:1-1](file://src/components/NavigationBar.jsx#L1-L1)

## Performance Considerations
- CSS loading:
  - Keep global styles minimal and focused on tokens and base elements.
  - Split component styles into separate files to reduce initial payload.
  - Use Vite build pipeline to optimize and minify CSS.
- Rendering performance:
  - Prefer transform and opacity for animations (as seen in Background.css).
  - Avoid heavy box-shadows on large areas; use soft shadows sparingly.
- Font loading:
  - Google Fonts with display=swap improves first paint; consider self-hosting fonts for production control.
- Bundle size:
  - Only import Bootstrap and MUI packages that are used; tree-shake unused components.
  - Leverage Vite’s optimization to remove unused CSS.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Styles not applying:
  - Ensure the component’s CSS file is imported in the corresponding JSX.
  - Verify specificity; scoped class names should not be overridden unintentionally by global styles.
- Theme inconsistencies:
  - Update tokens in index.css instead of hardcoding values in components.
- Responsive misalignment:
  - Check media queries and clamp() usage; confirm breakpoints match design intent.
- Third-party library conflicts:
  - Override Bootstrap/MUI styles with targeted selectors; avoid broad global overrides.
- Performance regressions:
  - Inspect animation-heavy elements; prefer transform/opacity and limit shadow usage.

**Section sources**
- [index.css:4-24](file://src/index.css#L4-L24)
- [App.css:1-45](file://src/App.css#L1-L45)
- [Background.css:12-28](file://src/styles/Background.css#L12-L28)

## Conclusion
The styling system centers around a clear separation of concerns: global theme and base styles, shared utilities, and component-scoped styles. CSS custom properties enforce consistency across colors, typography, and spacing. Integration with Bootstrap and Material-UI is achieved through targeted overrides and utility classes. The approach supports responsive design with mobile-first principles and offers performance-conscious patterns for animations and asset loading. Following the naming conventions and guidelines outlined here will help maintain a cohesive and scalable design system.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Naming Conventions and Guidelines
- Use descriptive, kebab-case class names for components and utilities (e.g., .chat-message, .message-markdown).
- Group related styles together; keep component files small and focused.
- Prefer tokens over hardcoded values; reference theme variables for colors, shadows, and fonts.
- Keep media queries close to the relevant component styles.

[No sources needed since this section provides general guidance]

### Adding New Styles
- Create a new CSS file under src/styles for the component.
- Import the file in the component’s JSX.
- Define tokens in index.css if introducing new theme values.
- Use App.css for shared utilities only; avoid duplicating common patterns.

[No sources needed since this section provides general guidance]