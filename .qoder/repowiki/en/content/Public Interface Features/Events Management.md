# Events Management

<cite>
**Referenced Files in This Document**
- [App.jsx](file://src/App.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [CountdownTimer.jsx](file://src/components/CountdownTimer.jsx)
- [EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
- [ContentContext.js](file://src/utils/ContentContext.js)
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
This document explains the events management system, including how events are displayed with Google Calendar integration, how countdown timers work for event deadlines, and how scheduling information is configured and presented. It also covers the event data structure, display formatting, user interaction patterns, responsive design considerations, and accessibility guidance.

## Project Structure
The events feature spans a few focused files:
- App-level routing and content provisioning
- Public-facing Events page
- Countdown timer component
- Admin editor for configuring events
- Content context provider

```mermaid
graph TB
App["App.jsx"] --> Router["React Router"]
Router --> EventsPage["Events.jsx"]
EventsPage --> CalendarIframe["Google Calendar iframe"]
EventsPage --> Timer["CountdownTimer.jsx"]
App --> Context["ContentContext.js"]
Admin["EventsEditor.jsx"] --> |Updates| Context
```

**Diagram sources**
- [App.jsx:20-86](file://src/App.jsx#L20-L86)
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)
- [EventsEditor.jsx:1-52](file://src/views/admin/components/EventsEditor.jsx#L1-L52)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

**Section sources**
- [App.jsx:20-86](file://src/App.jsx#L20-L86)
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)
- [EventsEditor.jsx:1-52](file://src/views/admin/components/EventsEditor.jsx#L1-L52)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

## Core Components
- Events page: Renders the page title, embeds the Google Calendar via an iframe, and conditionally renders the countdown timer when both text and goal date are present.
- Countdown timer: Uses a library to compute remaining time and displays either a countdown, an “event has started” message within two hours after the event, or nothing if more than two hours have passed.
- Events editor: Provides inputs for title, Google Calendar URL, timer text, and timer goal date (GMT+8). It formats the datetime into an ISO-style string with a +08:00 timezone suffix.
- Content context: Supplies the application-wide content object that includes the events configuration.

Key responsibilities:
- Data flow: App fetches content, provides it via context, and routes to the Events page.
- Display: Events page renders calendar and optional timer.
- Configuration: Admin editor updates the events section of the content object.

**Section sources**
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)
- [EventsEditor.jsx:1-52](file://src/views/admin/components/EventsEditor.jsx#L1-L52)
- [App.jsx:20-86](file://src/App.jsx#L20-L86)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

## Architecture Overview
The events feature follows a simple React architecture:
- App bootstraps routing and loads content from an API endpoint.
- The content object is provided through a context.
- The Events page consumes the events portion of the content.
- The Events page embeds a Google Calendar iframe and optionally renders the countdown timer.
- The admin editor allows updating the events configuration.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.jsx"
participant API as "API /api/get-gist"
participant Ctx as "ContentContext"
participant Page as "Events.jsx"
participant Cal as "Google Calendar iframe"
participant Timer as "CountdownTimer.jsx"
User->>App : Navigate to /events
App->>API : Fetch contents
API-->>App : { events : {...} }
App->>Ctx : Provide contents
App->>Page : Render Events page
Page->>Cal : Embed googleCalendarUrl
Page->>Timer : Render if timerText and timerGoal exist
Timer->>Timer : Compute time remaining
Timer-->>Page : Show countdown or status
```

**Diagram sources**
- [App.jsx:24-50](file://src/App.jsx#L24-L50)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

## Detailed Component Analysis

### Events Page
Responsibilities:
- Read events configuration from context.
- Render the page title.
- Embed the Google Calendar using the configured URL.
- Conditionally render the countdown timer when both timer text and goal date are set.

Display behavior:
- Title is rendered at the top.
- Calendar iframe fills available width up to a maximum width on large screens and uses a fixed height.
- Timer appears only when both required fields are present.

User interaction:
- Users interact directly with the embedded Google Calendar (e.g., view events, add to their own calendars).
- No direct interaction with the timer beyond viewing its output.

Responsive design:
- The iframe uses full width with a max-width constraint, adapting to different screen sizes.
- Fixed height may require scrolling on smaller devices; consider adjusting height based on viewport.

Accessibility:
- The iframe should include an accessible name describing the calendar content.
- Ensure sufficient color contrast for any overlay text.

Configuration example:
- Set a valid Google Calendar embed URL in the admin editor.
- Optionally provide timer text and a goal date in GMT+8.

**Section sources**
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)

#### Events Page Flowchart
```mermaid
flowchart TD
Start(["Render Events Page"]) --> ReadConfig["Read events config from context"]
ReadConfig --> RenderTitle["Render title"]
RenderTitle --> RenderCalendar["Embed Google Calendar iframe"]
RenderCalendar --> CheckTimer{"timerText and timerGoal present?"}
CheckTimer --> |Yes| RenderTimer["Render CountdownTimer"]
CheckTimer --> |No| End(["End"])
RenderTimer --> End
```

**Diagram sources**
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)

### Countdown Timer Component
Responsibilities:
- Accept a goal date and a title.
- Calculate whether the current time is before, during, or after the event window.
- Display:
  - A countdown (“days hours minutes seconds”) before the event.
  - An “event has started!” message within two hours after the event.
  - Nothing if more than two hours have passed since the event.

Data model:
- goalDate: ISO-style datetime string with a +08:00 timezone suffix.
- countdownTitle: Text label shown above the countdown.

Rendering logic:
- If now is between event start and event start plus two hours → show “event has started!”.
- If now is after event start plus two hours → return null (no output).
- Otherwise → render countdown units.

Performance:
- Relies on the underlying library’s update cycle; ensure minimal re-renders by keeping props stable.

Accessibility:
- Use semantic headings for the title.
- Ensure color contrast meets WCAG guidelines for status messages.

Example usage:
- Pass a properly formatted goal date and a descriptive title from the events configuration.

**Section sources**
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

#### Countdown Timer Logic Flowchart
```mermaid
flowchart TD
Start(["Renderer invoked"]) --> Now["Get current time"]
Now --> CompareStart{"now >= eventTime?"}
CompareStart --> |No| CountDown["Render countdown"]
CompareStart --> |Yes| WithinWindow{"now <= eventTime + 2h?"}
WithinWindow --> |Yes| Started["Show 'event has started!'"]
WithinWindow --> |No| Hide["Return null"]
CountDown --> End(["Done"])
Started --> End
Hide --> End
```

**Diagram sources**
- [CountdownTimer.jsx:18-33](file://src/components/CountdownTimer.jsx#L18-L33)

### Events Editor (Admin)
Responsibilities:
- Provide input fields for:
  - Title
  - Google Calendar URL
  - Timer text
  - Timer goal date (GMT+8)
- Format the timer goal date into an ISO-style string with a +08:00 timezone suffix.

User interaction:
- Administrators edit values and trigger onChange handlers to update the events configuration.

Validation and constraints:
- Timer goal date must be a valid datetime-local value; empty values clear the field.
- Timezone is fixed to GMT+8 in the editor.

Integration:
- The editor updates the events section of the content object consumed by the Events page.

**Section sources**
- [EventsEditor.jsx:1-52](file://src/views/admin/components/EventsEditor.jsx#L1-L52)

### Content Context and App Integration
Responsibilities:
- App fetches content from the API and sets loading state.
- Once loaded, App provides the content object via ContentContext.
- Routes map to pages, including /events.

Data flow:
- API returns a JSON object containing the events configuration.
- Events page reads events from context and renders accordingly.

Error handling:
- Fetch errors are logged; loading state ensures UI waits for data.

**Section sources**
- [App.jsx:24-50](file://src/App.jsx#L24-L50)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

## Dependency Analysis
Component relationships:
- App depends on ContentContext and React Router.
- Events page depends on ContentContext and CountdownTimer.
- CountdownTimer depends on a third-party countdown library.
- EventsEditor updates the events configuration used by Events page.

```mermaid
graph LR
App["App.jsx"] --> Ctx["ContentContext.js"]
App --> Router["React Router"]
Router --> Events["Events.jsx"]
Events --> Timer["CountdownTimer.jsx"]
Admin["EventsEditor.jsx"] --> |updates| Ctx
```

**Diagram sources**
- [App.jsx:20-86](file://src/App.jsx#L20-L86)
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)
- [EventsEditor.jsx:1-52](file://src/views/admin/components/EventsEditor.jsx#L1-L52)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

**Section sources**
- [App.jsx:20-86](file://src/App.jsx#L20-L86)
- [Events.jsx:5-41](file://src/views/Events.jsx#L5-L41)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)
- [EventsEditor.jsx:1-52](file://src/views/admin/components/EventsEditor.jsx#L1-L52)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

## Performance Considerations
- Calendar iframe: Embedded Google Calendar can be heavy; consider lazy-loading the iframe until the Events page mounts.
- Timer updates: The countdown library drives frequent re-renders; keep the component tree shallow and avoid unnecessary prop changes.
- Content fetching: Debounce or cache content requests if appropriate to reduce network overhead.
- Responsive layout: Adjust iframe height dynamically to minimize scroll on small screens.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Calendar not displaying:
  - Verify the Google Calendar embed URL is correct and publicly accessible.
  - Ensure the iframe src is bound to the configured URL.
- Timer not showing:
  - Confirm both timer text and goal date are set in the events configuration.
  - Validate the goal date format includes the +08:00 timezone suffix.
- Timer shows “event has started!” unexpectedly:
  - Check the current time relative to the event time and the two-hour window.
- Timer disappears after event:
  - This is expected behavior when more than two hours have passed since the event.

Accessibility checks:
- Add an accessible label to the calendar iframe to describe its purpose.
- Ensure status messages meet contrast requirements.

**Section sources**
- [Events.jsx:20-39](file://src/views/Events.jsx#L20-L39)
- [CountdownTimer.jsx:18-33](file://src/components/CountdownTimer.jsx#L18-L33)
- [EventsEditor.jsx:29-50](file://src/views/admin/components/EventsEditor.jsx#L29-L50)

## Conclusion
The events management system integrates a Google Calendar embed with an optional countdown timer to enhance event visibility and urgency. The Events page renders the calendar and timer based on the events configuration provided through context. The admin editor simplifies configuration by handling timezone-aware datetime formatting. For best results, ensure proper configuration of the calendar URL and timer fields, optimize performance for the iframe and timer updates, and apply responsive and accessibility improvements for a robust user experience.

[No sources needed since this section summarizes without analyzing specific files]