# Photo Gallery

<cite>
**Referenced Files in This Document**
- [DisplayGallery.jsx](file://src/components/DisplayGallery.jsx)
- [Gallery.jsx](file://src/views/Gallery.jsx)
- [GroupPhotosEditor.jsx](file://src/views/admin/components/GroupPhotosEditor.jsx)
- [FunnyMomentsEditor.jsx](file://src/views/admin/components/FunnyMomentsEditor.jsx)
- [linksCleaner.js](file://src/utils/linksCleaner.js)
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
This document explains the photo gallery system that supports two collections: Group Photos and Funny Moments. It covers how images are structured, how the DisplayGallery component renders thumbnails and a modal viewer, navigation between photos, and accessibility considerations. It also provides guidance on image optimization strategies and performance for large sets.

## Project Structure
The gallery feature is composed of:
- A view that composes two galleries (Group Photos and Funny Moments).
- A reusable DisplayGallery component that renders thumbnails and a modal viewer.
- Admin editors to manage each collection’s title and image list.
- Utilities to convert Google Drive links into embed-friendly URLs.

```mermaid
graph TB
subgraph "Views"
G["Gallery.jsx"]
end
subgraph "Components"
DG["DisplayGallery.jsx"]
end
subgraph "Admin Editors"
GP["GroupPhotosEditor.jsx"]
FM["FunnyMomentsEditor.jsx"]
end
subgraph "Utils"
LC["linksCleaner.js"]
CC["ContentContext.js"]
end
G --> DG
G --> CC
DG --> LC
GP --> G
FM --> G
```

**Diagram sources**
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

**Section sources**
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Core Components
- Gallery view: Reads content from ContentContext and renders two sections (Group Photos and Funny Moments), each with its own DisplayGallery.
- DisplayGallery: Renders a responsive grid of thumbnails and a modal viewer with keyboard navigation and counter.
- Admin editors: Provide UI to add, update, and remove images for each collection.
- Links utility: Converts Google Drive links to embed-friendly URLs for images.

Key responsibilities:
- Data flow: ContentContext → Gallery → DisplayGallery → linksCleaner.
- Rendering: Thumbnails use fixed-size boxes with object-fit; modal shows full-size image with constraints.
- Navigation: Left/right arrows and Escape key support in the modal.

**Section sources**
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

## Architecture Overview
The gallery uses a simple React context-driven data model. The Gallery view consumes ContentContext to get the gallery configuration and passes images to DisplayGallery. DisplayGallery handles rendering and modal interactions. Admin editors mutate the same structure via onChange callbacks.

```mermaid
sequenceDiagram
participant User as "User"
participant View as "Gallery.jsx"
participant Ctx as "ContentContext.js"
participant Comp as "DisplayGallery.jsx"
participant Util as "linksCleaner.js"
User->>View : Open Gallery page
View->>Ctx : Read rawContents.gallery
Ctx-->>View : { groupPhotos, funnyMoments }
View->>Comp : Render Group Photos (images[])
View->>Comp : Render Funny Moments (images[])
User->>Comp : Click thumbnail
Comp->>Util : ConvertDriveImageToEmbedLink(img)
Util-->>Comp : Embed URL
Comp-->>User : Show modal with image + description
User->>Comp : Press ArrowLeft/ArrowRight or Escape
Comp-->>User : Navigate or close modal
```

**Diagram sources**
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

## Detailed Component Analysis

### DisplayGallery Component
Responsibilities:
- Accepts an array of image objects and renders a responsive grid of thumbnails.
- Opens a modal when a thumbnail is clicked.
- Provides navigation between images using arrow keys and on-screen controls.
- Displays the current image’s title and description.

Data contract:
- images: Array of objects with fields img (string), title (string), description (string).

Rendering behavior:
- Thumbnails: Fixed size with object-fit cover and hover scale effect.
- Modal: Fullscreen overlay with centered image constrained by viewport width/height.
- Accessibility: alt text set to title; keyboard handlers for left/right/escape.

Navigation logic:
- prevImage wraps around to last item when at first.
- nextImage wraps around to first item when at last.
- Keyboard event listener toggles currentIndex and resets internal state on open/close.

Modal UX:
- Counter shows “current / total”.
- Click outside closes modal.
- Title and description displayed below the image.

```mermaid
flowchart TD
Start(["Render DisplayGallery"]) --> CheckImages{"images present?"}
CheckImages --> |No| EndEmpty(["Return nothing"])
CheckImages --> |Yes| Grid["Render thumbnail grid"]
Grid --> ClickThumb{"Thumbnail clicked?"}
ClickThumb --> |Yes| OpenModal["Set currentIndex = index"]
OpenModal --> ShowModal["Show overlay with image, title, description"]
ShowModal --> Nav{"User presses<br/>ArrowLeft/ArrowRight/Escape?"}
Nav --> |Left| Prev["prevImage()"]
Nav --> |Right| Next["nextImage()"]
Nav --> |Escape| Close["closeModal()"]
Prev --> ShowModal
Next --> ShowModal
Close --> Grid
ClickThumb --> |No| Grid
```

**Diagram sources**
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)

**Section sources**
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)

### Gallery View
Responsibilities:
- Consumes ContentContext to read gallery configuration.
- Renders two sections: Group Photos and Funny Moments.
- Passes each section’s images array to DisplayGallery.

Structure:
- Uses contents.groupPhotos.title and contents.funnyMoments.title for headings.
- Uses contents.groupPhotos.images and contents.funnyMoments.images for rendering.

```mermaid
classDiagram
class Gallery {
+render()
}
class DisplayGallery {
+props.images : Array<{img,title,description}>
+openModal(index)
+closeModal()
+prevImage()
+nextImage()
}
Gallery --> DisplayGallery : "renders twice"
```

**Diagram sources**
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)

**Section sources**
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)

### Admin Editors (Group Photos and Funny Moments)
Responsibilities:
- Provide UI to edit the section title and manage the images array.
- Support adding new images at the top, updating individual items, and removing items.

Data shape per editor:
- title: string
- images: Array of { img: string, title: string, description: string }

Operations:
- addImage(): Creates a new empty image object and prepends it to the array.
- updateImage(index, newImage): Replaces the item at index.
- removeImage(index): Filters out the item at index.

```mermaid
flowchart TD
A["Edit Section Title"] --> B["Add Image"]
B --> C["Update Fields (img, title, description)"]
C --> D["Remove Image"]
D --> E["onChange({ ...section, images })"]
E --> F["Parent receives updated section"]
```

**Diagram sources**
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)

**Section sources**
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)

### Image Data Structure and Configuration
- Each gallery section contains:
  - title: string used as heading.
  - images: array of objects with:
    - img: string (Google Drive link or direct URL).
    - title: string (used as alt text and modal heading).
    - description: string (shown under the modal image).

- The Gallery view reads these from ContentContext and passes images arrays to DisplayGallery.

- The linksCleaner utility converts Google Drive links to embed-friendly URLs suitable for image display.

**Section sources**
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

## Dependency Analysis
- Gallery depends on ContentContext for data and DisplayGallery for rendering.
- DisplayGallery depends on linksCleaner to normalize image URLs.
- Admin editors depend on parent components to persist changes via onChange.

```mermaid
graph LR
CC["ContentContext.js"] --> GV["Gallery.jsx"]
GV --> DG["DisplayGallery.jsx"]
DG --> LC["linksCleaner.js"]
GP["GroupPhotosEditor.jsx"] --> GV
FM["FunnyMomentsEditor.jsx"] --> GV
```

**Diagram sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)

**Section sources**
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Gallery.jsx:1-22](file://src/views/Gallery.jsx#L1-L22)
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)
- [GroupPhotosEditor.jsx:1-117](file://src/views/admin/components/GroupPhotosEditor.jsx#L1-L117)
- [FunnyMomentsEditor.jsx:1-117](file://src/views/admin/components/FunnyMomentsEditor.jsx#L1-L117)

## Performance Considerations
Current implementation notes:
- Thumbnails render all images at once with fixed dimensions. For very large sets, consider lazy loading or virtualization to reduce initial DOM and network load.
- Modal displays the full-size image without explicit lazy loading or progressive loading. Consider deferring full-resolution loads until the modal opens.
- No built-in zoom functionality exists in the modal. If needed, implement zoom via CSS transform scale and pointer events.

Recommendations:
- Lazy loading: Use IntersectionObserver to load thumbnails only when near the viewport.
- Responsive sizing: Serve appropriately sized images or use srcset/sizes for different breakpoints.
- Caching: Leverage browser caching and CDN for images.
- Debounce heavy operations: If implementing drag-to-zoom or pan, debounce or throttle updates.
- Accessibility: Ensure alt text is meaningful, provide focus management in modal, and keep keyboard navigation consistent.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Images not displaying:
  - Verify that img values are valid Google Drive links or direct URLs.
  - Confirm that linksCleaner correctly transforms Drive links to embed-friendly URLs.
- Modal does not close:
  - Ensure Escape key handler is attached and closeModal resets state.
- Navigation not working:
  - Check that keyboard event listeners are added and removed properly.
  - Verify prevImage/nextImage wrap-around logic.
- Empty gallery:
  - DisplayGallery returns early if images is null or empty; ensure ContentContext provides non-empty arrays.

**Section sources**
- [DisplayGallery.jsx:1-202](file://src/components/DisplayGallery.jsx#L1-L202)
- [linksCleaner.js:1-46](file://src/utils/linksCleaner.js#L1-L46)

## Conclusion
The photo gallery system provides a clear separation of concerns: a view composes two collections, a reusable component renders thumbnails and a modal viewer, and admin editors manage content. While the current implementation is straightforward and accessible, adopting lazy loading, responsive image strategies, and optional zoom will improve performance and user experience for large image sets.

[No sources needed since this section summarizes without analyzing specific files]