# Feedback Components

<cite>
**Referenced Files in This Document**
- [LoadingModal.jsx](file://src/components/LoadingModal.jsx)
- [DisplayAlert.jsx](file://src/components/DisplayAlert.jsx)
- [LoadingModal.css](file://src/styles/LoadingModal.css)
- [App.jsx](file://src/App.jsx)
- [Admin.jsx](file://src/views/Admin.jsx)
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
This document explains the user feedback components that provide visual responses to user interactions and system states:
- LoadingModal: a full-screen overlay used to indicate loading during asynchronous operations, with fade-in/out transitions and an animated icon.
- DisplayAlert: a modal alert for notifications, status messages, and error alerts with severity-based styling and a simple close interaction.

You will learn when to use each component, how to trigger them programmatically, customization options, and best practices for accessibility and user experience.

## Project Structure
The feedback components live under src/components and are styled via CSS modules or global styles. They are consumed by application-level views and the root App component.

```mermaid
graph TB
subgraph "Components"
LM["LoadingModal.jsx"]
DA["DisplayAlert.jsx"]
end
subgraph "Styles"
LMCSS["LoadingModal.css"]
GCSS["index.css (global theme)"]
end
subgraph "Consumers"
APP["App.jsx"]
ADMIN["Admin.jsx"]
end
LM --> LMCSS
DA --> GCSS
APP --> LM
ADMIN --> LM
ADMIN --> DA
```

**Diagram sources**
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

**Section sources**
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [index.css:1-109](file://src/index.css#L1-L109)

## Core Components
- LoadingModal
  - Purpose: Show a loading state while async operations run.
  - Behavior: Renders a full-screen overlay with a centered animated icon; visibility controlled by a boolean prop.
  - Styling: Uses a dedicated CSS file for positioning, opacity transitions, and z-index layering.
  - Animation: Integrates an external animated icon library via a custom element.

- DisplayAlert
  - Purpose: Show notifications, success, warning, or error messages as a modal dialog.
  - Behavior: Renders an overlay and a centered card with a message and an Okay button; hidden when not visible.
  - Styling: Severity determines border color and button background; uses inline styles for layout and colors.
  - Interaction: Close via clicking the overlay or the Okay button; caller controls lifecycle via props.

**Section sources**
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

## Architecture Overview
Feedback components are rendered at appropriate layers above app content:
- LoadingModal is mounted at the app root and during admin actions to block interaction while data loads.
- DisplayAlert is conditionally rendered based on local alert state in Admin, triggered after save operations.

```mermaid
sequenceDiagram
participant User as "User"
participant Admin as "Admin.jsx"
participant API as "Server API"
participant Alert as "DisplayAlert.jsx"
participant Loader as "LoadingModal.jsx"
User->>Admin : Click "Save All"
Admin->>Loader : Set visible=true
Admin->>API : POST /api/update-gist
API-->>Admin : Response (success/error)
Admin->>Alert : Set alert {severity,message,visible}
Admin->>Loader : Set visible=false
User->>Alert : Click "Okay" or overlay
Alert-->>Admin : onClose() hides alert
```

**Diagram sources**
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [Admin.jsx:121-197](file://src/views/Admin.jsx#L121-L197)
- [DisplayAlert.jsx:22-76](file://src/components/DisplayAlert.jsx#L22-L76)
- [LoadingModal.jsx:11-24](file://src/components/LoadingModal.jsx#L11-L24)

## Detailed Component Analysis

### LoadingModal
- Props
  - visible: boolean controlling display. Defaults to true if omitted.
- Rendering
  - Full-screen fixed container with flex centering.
  - Animated icon from an external CDN resource.
- Styling and Animation
  - CSS sets position, dimensions, background, z-index, and opacity transition.
  - The .visible class toggles opacity and pointer-events for smooth fade-in/out.
- Accessibility
  - Currently no ARIA attributes or focus management.
  - Recommended improvements include role="alertdialog", aria-modal, and focus trapping.

```mermaid
flowchart TD
Start(["Render"]) --> CheckVisible{"visible?"}
CheckVisible --> |No| Hide["Return null (hidden)"]
CheckVisible --> |Yes| Show["Render overlay + icon"]
Show --> Transition["Apply .visible class<br/>opacity transition"]
Transition --> End(["Active"])
```

**Diagram sources**
- [LoadingModal.jsx:11-24](file://src/components/LoadingModal.jsx#L11-L24)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)

Usage examples
- Root-level loading during initial data fetch:
  - Controlled by a state variable set before and after fetching content.
  - See usage in the root App component where it wraps the entire app shell.
- Admin panel saving flow:
  - Toggled around async save calls to prevent interaction.

Best practices
- Keep visible only while work is in progress to avoid blocking UI unnecessarily.
- Ensure the loader does not trap focus unless required; consider adding keyboard dismiss behavior for non-blocking loaders.
- Use consistent sizing and colors aligned with the design tokens defined in global styles.

**Section sources**
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [App.jsx:20-56](file://src/App.jsx#L20-L56)
- [Admin.jsx:121-124](file://src/views/Admin.jsx#L121-L124)

### DisplayAlert
- Props
  - severity: one of success, error, warning, info. Determines border and button color.
  - message: string displayed inside the modal.
  - visible: boolean controlling render.
  - onClose: function invoked on overlay click or Okay button.
- Rendering
  - Fixed overlay with semi-transparent background.
  - Centered card with message and a single action button.
- Styling
  - Border color and button background derived from severity mapping.
  - Inline styles for layout, spacing, and shadows.
- Accessibility
  - No ARIA roles or focus management currently.
  - Recommended additions: role="alertdialog", aria-modal="true", focus trap, and Escape key handling.

```mermaid
flowchart TD
Start(["Render"]) --> Visible{"visible?"}
Visible --> |No| Hidden["Return null"]
Visible --> |Yes| Render["Overlay + Card + Button"]
Render --> Action{"User clicks"}
Action --> |Overlay| Close["Call onClose()"]
Action --> |Button| Close
Close --> End(["Hidden"])
```

**Diagram sources**
- [DisplayAlert.jsx:22-76](file://src/components/DisplayAlert.jsx#L22-L76)

Usage examples
- Triggered after save operations in Admin:
  - On success: severity "success".
  - On server error: severity "error" with message from response.
  - On network exception: severity "error" with caught error message.
- Lifecycle control:
  - State holds { severity, message, visible }.
  - onClose resets visible to false.

Customization options
- Severity mapping defines colors; extend the map to add new types.
- Adjust inline styles for width, padding, border radius, and typography to match brand guidelines.
- Consider extracting styles into CSS variables for consistency with the global theme.

Accessibility recommendations
- Add role="alertdialog" and aria-modal="true" to the modal container.
- Trap focus within the modal and return focus to the trigger on close.
- Support closing with the Escape key.
- Announce messages to screen readers using aria-live regions if needed elsewhere.

**Section sources**
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [Admin.jsx:189-197](file://src/views/Admin.jsx#L189-L197)

## Dependency Analysis
- LoadingModal depends on:
  - React runtime.
  - External animated icon service via a custom element.
  - Local CSS for layout and transitions.
- DisplayAlert depends on:
  - React runtime.
  - Inline styles for layout and severity colors.
- Consumers:
  - App.jsx mounts LoadingModal at the root to show loading during initial data fetch.
  - Admin.jsx uses both components to manage async saves and present results.

```mermaid
graph LR
LM["LoadingModal.jsx"] --> LMCSS["LoadingModal.css"]
DA["DisplayAlert.jsx"] --> THEME["Global Theme (index.css)"]
APP["App.jsx"] --> LM
ADMIN["Admin.jsx"] --> LM
ADMIN --> DA
```

**Diagram sources**
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [DisplayAlert.jsx:1-77](file://src/components/DisplayAlert.jsx#L1-L77)
- [index.css:1-109](file://src/index.css#L1-L109)
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)

## Performance Considerations
- Avoid rendering heavy animations while the page is idle; keep LoadingModal visible only during actual work.
- Prefer CSS transitions over JS-driven animations for smoother performance.
- For DisplayAlert, ensure onClose is memoized or stable to prevent unnecessary re-renders.
- If many alerts are shown frequently, consider batching or queueing to reduce DOM churn.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- LoadingModal not appearing
  - Verify the visible prop is true and the parent state updates correctly.
  - Ensure the CSS class .visible is applied when visible is true.
- Overlay blocks interactions unexpectedly
  - Confirm pointer-events are toggled via .visible and that z-index is higher than underlying content.
- DisplayAlert not closing
  - Ensure onClose is passed and wired to both overlay and button handlers.
  - Check that visible state is reset to false in onClose.
- Colors do not match expectations
  - Verify severity value matches the supported keys; otherwise, the default info color applies.
  - Align colors with global theme variables if extending the design system.

**Section sources**
- [LoadingModal.jsx:11-24](file://src/components/LoadingModal.jsx#L11-L24)
- [LoadingModal.css:1-22](file://src/styles/LoadingModal.css#L1-L22)
- [DisplayAlert.jsx:22-76](file://src/components/DisplayAlert.jsx#L22-L76)
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)

## Conclusion
LoadingModal and DisplayAlert provide essential feedback for async operations and user-facing messages. Use LoadingModal to block interaction during loading and DisplayAlert to communicate outcomes clearly. Follow the recommended accessibility enhancements and style guidelines to maintain a consistent, inclusive user experience across the application.