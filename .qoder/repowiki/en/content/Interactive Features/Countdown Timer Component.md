# Countdown Timer Component

<cite>
**Referenced Files in This Document**   
- [CountdownTimer.jsx](file://src/components/CountdownTimer.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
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
10. [Appendices](#appendices)

## Introduction
This document explains the countdown timer component used for event promotion and deadline tracking. It covers configuration options, display formats, styling customization, internal logic, real-time updates, props interface, lifecycle behavior, performance considerations, responsive design, accessibility, browser compatibility, and practical usage examples for upcoming events, limited-time offers, and milestone celebrations.

The implementation is a React component that wraps an external library to render a live countdown toward a target date. The Events page consumes this component using content provided through a context provider, while the admin editor allows editors to set the timer text and target datetime.

## Project Structure
The countdown timer feature spans three main files:
- A reusable component that renders the countdown UI and state transitions.
- A view that displays the timer on the public Events page.
- An admin editor that collects and formats the timer’s target datetime.

```mermaid
graph TB
subgraph "Public Pages"
EV["Events.jsx"]
end
subgraph "Admin Editor"
EE["EventsEditor.jsx"]
end
subgraph "Components"
CT["CountdownTimer.jsx"]
end
subgraph "Data Layer"
CC["ContentContext.js"]
end
EV --> CT
EV --> CC
EE --> CC
```

**Diagram sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [ContentContext.js](file://src/utils/ContentContext.js)

**Section sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [ContentContext.js](file://src/utils/ContentContext.js)

## Core Components
- CountdownTimer: Renders a countdown to a target date with special states when the event has started or passed.
- Events: Displays the public Events page and conditionally renders the timer based on available content.
- EventsEditor: Admin UI for setting the timer label and target datetime (GMT+8).

Key responsibilities:
- CountdownTimer encapsulates time calculations and rendering logic.
- Events reads shared content via ContentContext and passes timer data to CountdownTimer.
- EventsEditor formats the user-provided datetime into the expected ISO-style format with timezone.

**Section sources**
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)

## Architecture Overview
The timer flows from admin input to public display:

```mermaid
sequenceDiagram
participant Admin as "EventsEditor.jsx"
participant Context as "ContentContext.js"
participant Page as "Events.jsx"
participant Timer as "CountdownTimer.jsx"
participant Lib as "react-countdown"
Admin->>Context : Update events.timerText and events.timerGoal
Note over Admin,Context : timerGoal formatted as ISO with +08 : 00
Page->>Context : Read events content
Page->>Timer : Render with goalDate and countdownTitle
Timer->>Lib : Provide date and renderer
Lib-->>Timer : Emit days/hours/minutes/seconds/completed
Timer->>Timer : Apply start/passed/countdown logic
Timer-->>Page : Render UI
```

**Diagram sources**
- [EventsEditor.jsx:22-51](file://src/views/admin/components/EventsEditor.jsx#L22-L51)
- [Events.jsx:32-39](file://src/views/Events.jsx#L32-L39)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

## Detailed Component Analysis

### CountdownTimer Component
Purpose:
- Accepts a target date and a title.
- Shows a “started” message within two hours after the event.
- Hides itself more than two hours after the event.
- Otherwise, shows a live countdown in days, hours, minutes, seconds.

Props interface:
- goalDate: string; ISO 8601 datetime including timezone (for example, GMT+8).
- countdownTitle: string; displayed above the countdown units.

Rendering modes:
- Pre-event: Shows the title and a four-unit countdown.
- Event started window: Shows a “The event has started!” message.
- Post-event window: Returns no output.

Styling:
- Uses CSS variables for color.
- Uses inline styles for layout, font family, weight, and size.
- Units are rendered as separate spans with labels.

Time logic:
- Converts goalDate to milliseconds since epoch.
- Defines a two-hour window after the event.
- Compares current time against the event time and window boundaries.

Real-time updates:
- Delegates tick handling to react-countdown.
- Renderer receives updated time units and re-renders accordingly.

Lifecycle:
- No explicit lifecycle methods; relies on React functional component patterns and the library’s internal scheduling.

Accessibility:
- Uses semantic headings for the title.
- Does not include ARIA roles or live regions by default.

Responsiveness:
- Layout uses flexbox and relative sizing; consider adding media queries for smaller screens if needed.

Browser compatibility:
- Depends on Date parsing and standard DOM APIs supported by modern browsers.

```mermaid
flowchart TD
Start(["Renderer called"]) --> Now["Get current time"]
Now --> CheckStart{"Within 2h after event?"}
CheckStart --> |Yes| ShowStarted["Render 'event has started'"]
CheckStart --> |No| CheckPast{"More than 2h past?"}
CheckPast --> |Yes| Hide["Return null"]
CheckPast --> |No| ShowCountdown["Render title and countdown units"]
ShowStarted --> End(["Done"])
Hide --> End
ShowCountdown --> End
```

**Diagram sources**
- [CountdownTimer.jsx:18-56](file://src/components/CountdownTimer.jsx#L18-L56)

**Section sources**
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)

### Events View
Purpose:
- Reads events content from ContentContext.
- Displays the event title and embedded calendar iframe.
- Conditionally renders CountdownTimer when both timerText and timerGoal are present.

Data binding:
- Passes contents.timerGoal as goalDate.
- Passes contents.timerText as countdownTitle.

Conditional rendering:
- Only renders the timer when both fields exist.

```mermaid
sequenceDiagram
participant Page as "Events.jsx"
participant Ctx as "ContentContext.js"
participant Timer as "CountdownTimer.jsx"
Page->>Ctx : Read events
alt timerText and timerGoal exist
Page->>Timer : Render with goalDate and countdownTitle
else missing fields
Page->>Page : Skip timer
end
```

**Diagram sources**
- [Events.jsx:6-39](file://src/views/Events.jsx#L6-L39)

**Section sources**
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)

### EventsEditor (Admin)
Purpose:
- Provides inputs for the event title, Google Calendar URL, timer text, and timer goal.
- Formats the timer goal into an ISO-style datetime with a fixed GMT+8 offset.

Datetime handling:
- Uses a datetime-local input.
- Slices the value to remove seconds before storing.
- Appends “:00+08:00” to produce the expected timezone-aware string.

Validation:
- Clears timerGoal when the input is empty.

```mermaid
flowchart TD
Input["User selects datetime"] --> Slice["Slice to 'YYYY-MM-DDTHH:MM'"]
Slice --> EmptyCheck{"Value empty?"}
EmptyCheck --> |Yes| Clear["Set timerGoal to ''"]
EmptyCheck --> |No| Zone["Append ':00+08:00'"]
Zone --> Save["Update events.timerGoal"]
Clear --> Save
```

**Diagram sources**
- [EventsEditor.jsx:29-51](file://src/views/admin/components/EventsEditor.jsx#L29-L51)

**Section sources**
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)

## Dependency Analysis
External dependencies:
- react-countdown: Provides the underlying countdown engine and renderer callback.

Internal relationships:
- Events depends on ContentContext for data and on CountdownTimer for rendering.
- EventsEditor updates the same events shape consumed by Events.

```mermaid
graph LR
RC["react-countdown"] --> CT["CountdownTimer.jsx"]
CC["ContentContext.js"] --> EV["Events.jsx"]
EV --> CT
EE["EventsEditor.jsx"] --> CC
```

**Diagram sources**
- [CountdownTimer.jsx:1](file://src/components/CountdownTimer.jsx#L1)
- [Events.jsx:1-4](file://src/views/Events.jsx#L1-L4)
- [EventsEditor.jsx:1](file://src/views/admin/components/EventsEditor.jsx#L1)

**Section sources**
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)

## Performance Considerations
- Rendering frequency: Controlled by react-countdown; avoid heavy work inside the renderer.
- Time computations: Keep them minimal; precompute constants like the two-hour window outside the renderer where possible.
- Conditional rendering: Only render the timer when required fields are present to reduce unnecessary mounts.
- Styling: Prefer CSS classes and CSS variables over inline styles for better caching and maintainability.
- Memory: Ensure no long-running intervals are created outside the library; rely on its internal scheduling.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Timer does not show:
  - Verify both timerText and timerGoal are present in the events content.
  - Confirm the Events view conditionally renders the timer only when both fields exist.
- Wrong timezone:
  - Ensure timerGoal includes the correct timezone suffix (for example, +08:00).
  - The admin editor appends a fixed GMT+8 offset; adjust if your region differs.
- Unexpected “event has started” or hidden timer:
  - Review the two-hour post-event window logic.
  - Check that the goalDate parses correctly and reflects the intended local time.
- Display formatting:
  - Adjust inline styles or move them to CSS classes for consistency.
  - Use CSS variables for colors to align with the site theme.

Operational notes:
- Local development runs Vite with API handlers; restart after changing environment variables.
- StrictMode may run effects twice in development; ensure timers are idempotent.

**Section sources**
- [Events.jsx:32-39](file://src/views/Events.jsx#L32-L39)
- [EventsEditor.jsx:29-51](file://src/views/admin/components/EventsEditor.jsx#L29-L51)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)
- [README.md:5-17](file://README.md#L5-L17)

## Conclusion
The CountdownTimer component provides a simple, configurable countdown for event promotion and deadline tracking. It integrates cleanly with the Events page and admin editor, supports a clear pre-event, started, and post-event flow, and delegates timing to a well-known library. For production use, consider enhancing accessibility, improving responsiveness, and centralizing styles while preserving the existing timezone handling and conditional rendering behavior.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Props Interface Summary
- goalDate: string; ISO 8601 datetime with timezone (for example, +08:00).
- countdownTitle: string; heading displayed above the countdown units.

Behavior summary:
- Pre-event: Shows title and countdown units.
- Within two hours after event: Shows “The event has started!”.
- More than two hours after event: Hides the component.

**Section sources**
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

### Usage Examples

Upcoming event countdown:
- Set timerText to a descriptive label.
- Set timerGoal to the event start time in ISO format with the correct timezone.
- The Events page will render the countdown until the event starts.

Limited-time offer:
- Use the same pattern as an event, but treat the deadline as the offer expiration.
- After the deadline plus two hours, the timer hides automatically.

Milestone celebration:
- Configure the milestone timestamp as timerGoal.
- During the two-hour window after the milestone, the “event has started” message can be repurposed to highlight the celebration phase.

Implementation references:
- Public consumption: [Events.jsx:32-39](file://src/views/Events.jsx#L32-L39)
- Admin configuration: [EventsEditor.jsx:22-51](file://src/views/admin/components/EventsEditor.jsx#L22-L51)
- Timer logic: [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

**Section sources**
- [Events.jsx:32-39](file://src/views/Events.jsx#L32-L39)
- [EventsEditor.jsx:22-51](file://src/views/admin/components/EventsEditor.jsx#L22-L51)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

### Responsive Design Considerations
- Current layout uses flexbox and relative spacing; add media queries to adjust font sizes and gaps on small screens.
- Consider wrapping the countdown units in a container that adapts to narrow widths.
- Ensure the embedded calendar iframe remains readable on mobile devices.

[No sources needed since this section provides general guidance]

### Accessibility Features
- Semantic heading for the countdown title.
- No ARIA attributes or live regions are currently applied; consider adding aria-live="polite" to the countdown container for screen readers.
- Ensure sufficient color contrast for the countdown text and “event has started” message.

**Section sources**
- [CountdownTimer.jsx:36-54](file://src/components/CountdownTimer.jsx#L36-L54)

### Browser Compatibility
- Relies on standard Date parsing and DOM APIs supported by modern browsers.
- react-countdown handles cross-browser differences for timers and rendering.

[No sources needed since this section provides general guidance]