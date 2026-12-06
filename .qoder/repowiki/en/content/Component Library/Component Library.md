# Component Library

<cite>
**Referenced Files in This Document**
- [App.jsx](file://src/App.jsx)
- [NavigationBar.jsx](file://src/components/NavigationBar.jsx)
- [Footer.jsx](file://src/components/Footer.jsx)
- [Background.jsx](file://src/components/Background.jsx)
- [BackgroundImage.jsx](file://src/components/BackgroundImage.jsx)
- [LoadingModal.jsx](file://src/components/LoadingModal.jsx)
- [DisplayAlert.jsx](file://src/components/DisplayAlert.jsx)
- [RecitalCard.jsx](file://src/components/RecitalCard.jsx)
- [Background.css](file://src/styles/Background.css)
- [LoadingModal.css](file://src/styles/LoadingModal.css)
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
This document describes the reusable UI components used throughout the application, focusing on their purpose, props, styling customization, accessibility, and integration patterns. It covers NavigationBar (routing and responsive behavior), Footer (copyright), Background (visual effects), LoadingModal (async feedback), DisplayAlert (notifications), and RecitalCard (performance listings). It also explains how these components compose together within the app shell and provides guidance for extending the component library.

## Project Structure
The relevant components live under src/components with associated styles under src/styles. The application shell in App.jsx composes the Router, Background, NavigationBar, and LoadingModal to provide a consistent layout and user experience.

```mermaid
graph TB
App["App.jsx"] --> Router["react-router-dom Router"]
App --> Background["Background.jsx"]
App --> Nav["NavigationBar.jsx"]
App --> Modal["LoadingModal.jsx"]
Nav --> Links["React Router Links"]
Background --> CSS["Background.css"]
Modal --> CSSM["LoadingModal.css"]
```

**Diagram sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [Background.jsx:1-52](file://src/components/Background.jsx#L1-L52)
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)

## Core Components
- NavigationBar: Top navigation with Bootstrap Navbar and React Router links; sticky header; responsive collapse.
- Footer: Copyright footer (currently not used in the app shell).
- Background: Animated musical notes background using CSS animations.
- BackgroundImage: Alternative background with an image and overlay (useful when images are needed instead of animated notes).
- LoadingModal: Full-screen loading overlay with a looping animation; controlled by a visible prop.
- DisplayAlert: Accessible alert modal with severity-based colors and an overlay.
- RecitalCard: Clickable card displaying a YouTube thumbnail, title, and date with keyboard support.

**Section sources**
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [Footer.jsx:1-26](file://src/components/Footer.jsx#L1-L26)
- [Background.jsx:1-52](file://src/components/Background.jsx#L1-L52)
- [BackgroundImage.jsx:1-54](file://src/components/BackgroundImage.jsx#L1-L54)
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)

## Architecture Overview
At runtime, App.jsx initializes data fetching and shows LoadingModal while content is loading. Once loaded, it renders the Router that contains Background and NavigationBar above the page content. NavigationBar uses react-router-dom Link components to navigate between routes. Background renders falling notes via CSS keyframes. DisplayAlert can be rendered anywhere to show notifications. RecitalCard is used in performance-related views to display recitals.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.jsx"
participant Router as "Router"
participant Nav as "NavigationBar.jsx"
participant BG as "Background.jsx"
participant LM as "LoadingModal.jsx"
User->>App : Load page
App->>LM : Show while loading
App->>App : Fetch content
App-->>LM : Hide when loaded
App->>Router : Render Routes
Router->>BG : Render background
Router->>Nav : Render navigation
User->>Nav : Click link
Nav->>Router : Navigate to route
```

**Diagram sources**
- [App.jsx:20-92](file://src/App.jsx#L20-L92)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [Background.jsx:1-52](file://src/components/Background.jsx#L1-L52)
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)

## Detailed Component Analysis

### NavigationBar
Purpose: Provides top navigation with brand logo and links to main sections. Integrates with React Router and uses Bootstrap’s responsive navbar.

Props: None (internalized styles and links).

Usage example path:
- See usage in the app shell where NavigationBar is rendered inside the Router.

Styling customization:
- Brand and nav link fonts, weights, and sizes are set inline. To customize globally, update the inline style objects or move styles to CSS variables/classes.

Accessibility:
- Uses aria-controls on the toggle for screen readers.
- Links use semantic anchor elements via react-router-dom Link.

Integration pattern:
- Place NavigationBar at the top of your page layout, inside the Router so that Link components work correctly.

Responsive behavior:
- expand="lg" collapses into a hamburger menu on smaller screens.

Best practices:
- Keep link order aligned with site information architecture.
- If adding new pages, add corresponding Route entries in App.jsx.

**Section sources**
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [App.jsx:66-84](file://src/App.jsx#L66-L84)

### Footer
Purpose: Displays copyright text centered at the bottom of the page.

Props: None.

Usage example path:
- Currently marked as not in use; you can render it at the bottom of any view or in a layout wrapper.

Styling customization:
- Font family, color, alignment, weight, size, and padding are defined inline. Move to CSS classes for theming.

Accessibility:
- Semantic <footer> element is used.

Integration pattern:
- Add to global layout if you want a consistent footer across all pages.

Notes:
- Social media links are not currently implemented; extend by adding icon components and links.

**Section sources**
- [Footer.jsx:1-26](file://src/components/Footer.jsx#L1-L26)

### Background
Purpose: Renders a full-viewport background with randomly generated, falling musical notes using CSS animations.

Props: None.

Usage example path:
- Rendered once in App.jsx before the rest of the content.

Styling customization:
- Animation timing, duration, opacity, and positioning are controlled via inline styles per particle and CSS keyframes in Background.css. Adjust note count, speed, and size ranges in the component logic.

Accessibility:
- Decorative animation; pointer-events disabled so it does not interfere with interactions.

Integration pattern:
- Place Background at the root of your app shell, behind other content. Use z-index layering to ensure content remains interactive.

Alternative:
- For static backgrounds, consider BackgroundImage which supports an image URL and overlay.

**Section sources**
- [Background.jsx:1-52](file://src/components/Background.jsx#L1-L52)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [BackgroundImage.jsx:1-54](file://src/components/BackgroundImage.jsx#L1-L54)
- [App.jsx:67-69](file://src/App.jsx#L67-L69)

### LoadingModal
Purpose: Shows a full-screen loading overlay with a looping animation during async operations.

Props:
- visible: boolean (default true). Controls visibility.

Usage example path:
- Controlled by App.jsx’s loading state; shown while fetching content.

Styling customization:
- Overlay appearance and transition are defined in LoadingModal.css. You can adjust colors, size, and transition timing.

Accessibility:
- ARIA attributes are not explicitly set; consider adding role="status" and aria-live="polite" for better screen reader support.

Integration pattern:
- Wrap async flows with a visible flag; hide when data is ready.

**Section sources**
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [App.jsx:20-56](file://src/App.jsx#L20-L56)

### DisplayAlert
Purpose: Displays a modal alert with severity-based border and button colors, plus an overlay.

Props:
- severity: string — one of success, error, warning, info. Defaults to info if unrecognized.
- message: string — alert message.
- visible: boolean — controls visibility.
- onClose: function — called when clicking overlay or the Okay button.

Usage example path:
- Render conditionally based on state; call onClose to dismiss.

Styling customization:
- Colors are mapped via severityColors; override by passing custom styles or refactoring to CSS variables.

Accessibility:
- Overlay and modal are positioned absolutely/fixed; consider adding role="dialog", aria-modal="true", and focus management for full accessibility compliance.

Integration pattern:
- Use for notifications and status messages. Ensure only one instance is visible at a time.

**Section sources**
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)

### RecitalCard
Purpose: Displays a clickable card with a YouTube thumbnail, title, and date. Supports hover scaling and keyboard activation.

Props:
- videoId: string — YouTube video ID used to build the thumbnail URL.
- title: string — displayed title.
- date: string — displayed date.
- onClick: function — invoked on click or Enter key press.

Usage example path:
- Used in performance-related views to list recitals.

Styling customization:
- Inline styles define card dimensions, radius, shadow, font, and transitions. Move to CSS classes for consistency.

Accessibility:
- Uses role="button", tabIndex={0}, and onKeyDown for Enter key support. Provide meaningful alt text for the thumbnail image.

Integration pattern:
- Wrap cards in a grid/list container. Handle onClick to navigate or open details.

**Section sources**
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)

## Dependency Analysis
- NavigationBar depends on react-bootstrap and react-router-dom.
- Background depends on CSS animations defined in Background.css.
- LoadingModal depends on LoadingModal.css and an external LordIcon asset.
- App.jsx composes Router, Background, NavigationBar, and LoadingModal.

```mermaid
graph LR
App["App.jsx"] --> Nav["NavigationBar.jsx"]
App --> BG["Background.jsx"]
App --> LM["LoadingModal.jsx"]
Nav --> RR["react-router-dom"]
Nav --> RB["react-bootstrap"]
BG --> BGCSS["Background.css"]
LM --> LMCSS["LoadingModal.css"]
```

**Diagram sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [Background.jsx:1-52](file://src/components/Background.jsx#L1-L52)
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)

## Performance Considerations
- Background particles: Number of particles and animation durations affect CPU usage. Tune initial count and duration ranges to balance visual appeal and performance.
- LoadingModal: Avoid unnecessary re-renders by memoizing parent components or minimizing state updates around the modal.
- RecitalCard thumbnails: Lazy-load images if many cards are rendered to reduce initial payload.
- NavigationBar: Keep link lists concise; avoid heavy components inside Nav.Link.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- NavigationBar links not working:
  - Ensure NavigationBar is rendered inside the Router context.
  - Verify routes are defined in App.jsx.
- Background animation not visible:
  - Confirm Background.css is imported and keyframes are present.
  - Check z-index layering so content remains above the background.
- LoadingModal not hiding:
  - Ensure visible prop is tied to a loading state that becomes false after data fetch completes.
- DisplayAlert not dismissing:
  - Make sure onClose is passed and clears the visible state.
- RecitalCard not responding to keyboard:
  - Ensure role="button", tabIndex={0}, and onKeyDown are present.

**Section sources**
- [App.jsx:20-56](file://src/App.jsx#L20-L56)
- [Background.jsx:1-52](file://src/components/Background.jsx#L1-L52)
- [Background.css:1-28](file://src/styles/Background.css#L1-L28)
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)
- [RecitalCard.jsx:1-63](file://src/components/RecitalCard.jsx#L1-L63)

## Conclusion
These components form a cohesive, extensible UI library for the application. NavigationBar integrates routing and responsiveness, Background and BackgroundImage handle visual layers, LoadingModal provides clear async feedback, DisplayAlert offers accessible notifications, and RecitalCard presents performance listings with interaction support. By following the integration patterns and best practices outlined here, you can consistently extend and theme the component library across the application.

[No sources needed since this section summarizes without analyzing specific files]