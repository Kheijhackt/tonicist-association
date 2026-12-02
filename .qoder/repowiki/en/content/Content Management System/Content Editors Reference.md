# Content Editors Reference

<cite>
**Referenced Files in This Document**
- [HomeEditor.jsx](file://src/views/admin/components/HomeEditor.jsx)
- [EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
- [PerformancesEditor.jsx](file://src/views/admin/components/PerformancesEditor.jsx)
- [ResourcesEditor.jsx](file://src/views/admin/components/ResourcesEditor.jsx)
- [FaqsEditor.jsx](file://src/views/admin/components/FaqsEditor.jsx)
- [AboutEditor.jsx](file://src/views/admin/components/AboutEditor.jsx)
- [GroupPhotosEditor.jsx](file://src/views/admin/components/GroupPhotosEditor.jsx)
- [FunnyMomentsEditor.jsx](file://src/views/admin/components/FunnyMomentsEditor.jsx)
- [AnnouncerEditor.jsx](file://src/views/admin/components/AnnouncerEditor.jsx)
- [PopupAnnouncer.jsx](file://src/views/admin/components/PopupAnnouncer.jsx)
- [AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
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
This document provides comprehensive reference documentation for all content editor components used to manage the CMS data. It covers each editor’s purpose, data structure, validation rules, user interface elements, usage examples, and customization options. It also highlights common patterns shared across editors and editor-specific features.

## Project Structure
The content editors live under the admin views’ components directory. Each editor is a React component that receives a data object via props and exposes an onChange callback to update state. The editors are designed to be uncontrolled from the parent’s perspective: they render controlled inputs bound to the provided data and emit updates through onChange.

```mermaid
graph TB
subgraph "Admin UI"
Admin["Admin Login"]
HomeEditor["Home Editor"]
EventsEditor["Events Editor"]
PerformancesEditor["Performances Editor"]
ResourcesEditor["Resources Editor"]
FaqsEditor["FAQs Editor"]
AboutEditor["About Editor"]
GroupPhotosEditor["Group Photos Editor"]
FunnyMomentsEditor["Funny Moments Editor"]
AnnouncerEditor["Announcer Editor"]
PopupAnnouncer["Popup Announcer"]
end
Admin --> HomeEditor
Admin --> EventsEditor
Admin --> PerformancesEditor
Admin --> ResourcesEditor
Admin --> FaqsEditor
Admin --> AboutEditor
Admin --> GroupPhotosEditor
Admin --> FunnyMomentsEditor
Admin --> AnnouncerEditor
AnnouncerEditor --> PopupAnnouncer
```

**Diagram sources**
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)

**Section sources**
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)

## Core Components
Each editor follows a consistent pattern:
- Props: A data object (e.g., home, events, performances, resources, faqs, about, groupPhotos, funnyMoments, announcements) and an onChange handler.
- State: Inputs are controlled by the parent-provided data; changes are emitted via onChange with a new object.
- UI: Labels, text inputs, textareas, datetime-local inputs, dropdowns, and buttons for adding/removing list items.
- Validation: Minimal built-in validation; most fields accept any string. Exceptions include date/time formatting for timerGoal and boolean toggles for active.

Common patterns:
- List management: add/remove/update item functions that create new arrays and call onChange with updated section objects.
- Subcomponents: Many editors define a small subcomponent for each list item (e.g., VideoItemEditor, ResourceItemEditor, FaqItemEditor, StaffItemEditor, ImageItemEditor).
- Styling: Inline styles for layout and spacing; no external CSS dependencies within these components.

**Section sources**
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)
- [AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)

## Architecture Overview
Editors integrate into the admin workflow:
- AdminLogin handles authentication and calls onAuthenticated upon success.
- Editors receive their respective data sections and propagate changes via onChange.
- AnnouncerEditor controls visibility of PopupAnnouncer based on the active flag.

```mermaid
sequenceDiagram
participant User as "Admin User"
participant Login as "AdminLogin"
participant API as "/api/admin-auth"
participant Parent as "Parent Admin View"
participant Editor as "Content Editor"
participant Popup as "PopupAnnouncer"
User->>Login : Enter password
Login->>API : POST {password}
API-->>Login : {authenticated}
Login->>Parent : onAuthenticated(password)
Parent->>Editor : Provide data + onChange
User->>Editor : Edit fields
Editor->>Parent : onChange(updatedData)
Parent->>Popup : Pass title/message/active
Popup-->>User : Show/hide announcement
```

**Diagram sources**
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)

## Detailed Component Analysis

### HomeEditor
Purpose:
- Manage homepage content including title, subtitle, and background image path.

Data structure:
- title: string
- subtitle: string
- backgroundImagePath: string

Validation rules:
- No explicit validation; accepts any string input.

UI elements:
- Text input for title
- Textarea for subtitle
- Text input for background image path

Usage example:
- Render <HomeEditor home={homeData} onChange={setHomeData} /> where homeData matches the above schema.

Customization options:
- Add labels or placeholders via inline styles or wrapper components.
- Integrate file upload by changing the backgroundImagePath field to a file picker and updating the value accordingly.

**Section sources**
- [HomeEditor.jsx:1-28](file://src/views/admin/components/HomeEditor.jsx#L1-L28)

### EventsEditor
Purpose:
- Manage event section settings including title, Google Calendar embed URL, countdown timer text, and target date.

Data structure:
- title: string
- googleCalendarUrl: string
- timerText: string
- timerGoal: string formatted as "YYYY-MM-DDTHH:MM:00+08:00"

Validation rules:
- timerGoal must conform to the specified format; the editor converts browser datetime-local values to the required timezone format.

UI elements:
- Text input for title
- Text input for Google Calendar URL
- Text input for timer text
- Datetime-local input for timer goal

Usage example:
- Render <EventsEditor events={eventsData} onChange={setEventsData} /> with eventsData matching the schema.

Customization options:
- Adjust timezone handling if needed by modifying the conversion logic for timerGoal.
- Add validation messages for invalid URLs or dates.

**Section sources**
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)

### PerformancesEditor
Purpose:
- Manage video scheduling for performances, including adding, editing, and removing videos.

Data structure:
- title: string
- videos: array of { videoId: string, title: string, date: string, description: string, pdfPath: string }

Validation rules:
- No explicit validation; expects strings for all fields.

UI elements:
- Text input for title
- Button to add a new video
- For each video: inputs for video ID, title, date, description, PDF path, and remove button

Usage example:
- Render <PerformancesEditor performances={performancesData} onChange={setPerformancesData} /> where performancesData has title and videos array.

Customization options:
- Enforce YouTube video ID format by adding validation in updateVideo/addVideo.
- Add reorder functionality for videos.

```mermaid
flowchart TD
Start(["Add Video"]) --> Create["Create new video object<br/>{videoId,title,date,description,pdfPath}"]
Create --> UpdateArray["Prepend to videos array"]
UpdateArray --> Emit["onChange({ ...performances, videos: updated })"]
Emit --> End(["Updated Performances Data"])
```

**Diagram sources**
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)

**Section sources**
- [PerformancesEditor.jsx:1-130](file://src/views/admin/components/PerformancesEditor.jsx#L1-L130)

### ResourcesEditor
Purpose:
- Manage downloadable resources with headers, content, and PDF paths.

Data structure:
- title: string
- items: array of { textHeader: string, textContent: string, pdfPath: string }

Validation rules:
- No explicit validation; accepts any string input.

UI elements:
- Text input for title
- Button to add a new resource
- For each resource: inputs for header, content, PDF path, and remove button

Usage example:
- Render <ResourcesEditor resources={resourcesData} onChange={setResourcesData} /> where resourcesData has title and items array.

Customization options:
- Add validation for PDF path formats.
- Support drag-and-drop reordering of items.

**Section sources**
- [ResourcesEditor.jsx:1-117](file://src/views/admin/components/ResourcesEditor.jsx#L1-L117)

### FaqsEditor
Purpose:
- Manage FAQ entries with questions, answers, and optional PDF attachments.

Data structure:
- title: string
- items: array of { question: string, answer: string, pdfPath: string }

Validation rules:
- No explicit validation; accepts any string input.

UI elements:
- Text input for title
- For each FAQ: inputs for question, answer, PDF path, and remove button
- Button to add a new FAQ at the end

Usage example:
- Render <FaqsEditor faqs={faqsData} onChange={setFaqsData} /> where faqsData has title and items array.

Customization options:
- Add rich text support for answers.
- Implement search/filter for FAQs.

**Section sources**
- [FaqsEditor.jsx:1-112](file://src/views/admin/components/FaqsEditor.jsx#L1-L112)

### AboutEditor
Purpose:
- Manage staff information and a global description for the About section.

Data structure:
- title: string
- description: string
- staff: array of { name: string, role: string, img: string }

Validation rules:
- No explicit validation; accepts any string input.

UI elements:
- Text input for title
- Textarea for global description
- For each staff member: inputs for name, role, image URL, and remove button
- Button to add a new staff member at the end

Usage example:
- Render <AboutEditor about={aboutData} onChange={setAboutData} /> where aboutData has title, description, and staff array.

Customization options:
- Add validation for image URL formats.
- Include bio/description per staff member if needed.

**Section sources**
- [AboutEditor.jsx:1-120](file://src/views/admin/components/AboutEditor.jsx#L1-L120)

### GroupPhotosEditor
Purpose:
- Manage gallery images for group photos.

Data structure:
- title: string
- images: array of { img: string, title: string, description: string }

Validation rules:
- No explicit validation; accepts any string input.

UI elements:
- Text input for title
- Button to add a new image
- For each image: inputs for image URL, title, description, and remove button

Usage example:
- Render <GroupPhotosEditor groupPhotos={groupPhotosData} onChange={setGroupPhotosData} /> where groupPhotosData has title and images array.

Customization options:
- Add image preview thumbnails.
- Validate image URL formats.

**Section sources**
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)

### FunnyMomentsEditor
Purpose:
- Manage gallery images for funny moments.

Data structure:
- title: string
- images: array of { img: string, title: string, description: string }

Validation rules:
- No explicit validation; accepts any string input.

UI elements:
- Text input for title
- Button to add a new image
- For each image: inputs for image URL, title, description, and remove button

Usage example:
- Render <FunnyMomentsEditor funnyMoments={funnyMomentsData} onChange={setFunnyMomentsData} /> where funnyMomentsData has title and images array.

Customization options:
- Add image preview thumbnails.
- Validate image URL formats.

**Section sources**
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)

### AnnouncerEditor
Purpose:
- Manage announcements displayed via PopupAnnouncer.

Data structure:
- title: string
- message: string
- active: boolean

Validation rules:
- No explicit validation; accepts any string input.
- active is toggled via a dropdown selecting "true" or "false".

UI elements:
- Text input for title
- Textarea for message
- Dropdown for active status

Usage example:
- Render <AnnouncerEditor announcements={announcementsData} onChange={setAnnouncementsData} /> where announcementsData has title, message, and active.

Customization options:
- Add scheduled display times.
- Support multiple announcements with selection.

**Section sources**
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)

### PopupAnnouncer
Purpose:
- Display announcements with fade-in/out animations when active.

Behavior:
- When active becomes true, shows overlay and modal after a short delay.
- Close action fades out and hides the modal.

Integration:
- Consumed by the parent view using title, message, and active from announcementsData.

Customization options:
- Adjust animation timings and styling.
- Add auto-dismiss timers.

**Section sources**
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)

## Dependency Analysis
Editors depend on:
- Parent state: Each editor receives its data section and emits updates via onChange.
- PopupAnnouncer: AnnouncerEditor influences popup visibility through the active flag.
- AdminLogin: Authentication precedes access to editors.

```mermaid
graph LR
AdminLogin["AdminLogin"] --> Editors["Content Editors"]
Editors --> PopupAnnouncer["PopupAnnouncer"]
Editors --> ParentState["Parent State"]
ParentState --> Editors
```

**Diagram sources**
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)

**Section sources**
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)

## Performance Considerations
- Unnecessary re-renders: Since editors use controlled inputs and pass full objects via onChange, ensure parent state updates are efficient. Avoid deep cloning large structures unless necessary.
- List rendering: Use stable keys (index is used here); consider unique IDs for better performance and correctness when items are reordered or deleted.
- Animation overhead: PopupAnnouncer uses CSS transitions; keep DOM minimal and avoid heavy computations during show/hide.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- TimerGoal not saving correctly: Ensure the datetime-local input value is converted to the expected "+08:00" format before saving. Verify the onChange handler constructs the correct string.
- Announcement not showing: Confirm the active flag is set to true and passed to PopupAnnouncer. Check that the parent renders PopupAnnouncer with the correct title, message, and active props.
- Authentication errors: AdminLogin displays server errors and incorrect password messages. Verify the backend endpoint responds with authenticated status and handle network errors gracefully.

**Section sources**
- [EventsEditor.jsx:1-55](file://src/views/admin/components/EventsEditor.jsx#L1-L55)
- [AnnouncerEditor.jsx:1-53](file://src/views/admin/components/AnnouncerEditor.jsx#L1-L53)
- [PopupAnnouncer.jsx:1-106](file://src/views/admin/components/PopupAnnouncer.jsx#L1-L106)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

## Conclusion
The content editors provide a consistent, extensible interface for managing website content. They follow predictable patterns for data binding, list management, and UI interactions. While validation is minimal, the structure supports easy enhancements such as field validation, richer media handling, and improved UX features like previews and reordering.

[No sources needed since this section summarizes without analyzing specific files]