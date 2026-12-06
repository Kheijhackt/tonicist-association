# Component Styling Guidelines

<cite>
**Referenced Files in This Document**
- [AboutStaff.css](file://src/styles/AboutStaff.css)
- [Assistant.css](file://src/styles/Assistant.css)
- [Background.css](file://src/styles/Background.css)
- [LoadingModal.css](file://src/styles/LoadingModal.css)
- [AboutStaff.jsx](file://src/components/AboutStaff.jsx)
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [Background.jsx](file://src/components/Background.jsx)
- [LoadingModal.jsx](file://src/components/LoadingModal.jsx)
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
This document defines comprehensive styling guidelines for React components in the project, focusing on a component-scoped CSS approach where each component has its own CSS file. It documents the patterns used across AboutStaff, Assistant, Background, and LoadingModal, including BEM-like naming conventions, class organization, state management via CSS classes, animations, transitions, accessibility considerations, and performance optimization techniques such as minification, critical CSS extraction, and avoiding style recalculation.

## Project Structure
The project organizes styles alongside their corresponding components:
- Component files live under src/components or src/views.
- Each component imports a dedicated CSS file from src/styles.
- The CSS files use descriptive, scoped class names to avoid global collisions.

```mermaid
graph TB
subgraph "Components"
A["AboutStaff.jsx"]
B["Assistant.jsx"]
C["Background.jsx"]
D["LoadingModal.jsx"]
end
subgraph "Styles"
S1["AboutStaff.css"]
S2["Assistant.css"]
S3["Background.css"]
S4["LoadingModal.css"]
end
A --> S1
B --> S2
C --> S3
D --> S4
```

**Diagram sources**
- [AboutStaff.jsx:1](file://src/components/AboutStaff.jsx#L1-L1)
- [Assistant.jsx:4](file://src/views/Assistant.jsx#L4-L4)
- [Background.jsx:2](file://src/components/Background.jsx#L2-L2)
- [LoadingModal.jsx:3](file://src/components/LoadingModal.jsx#L3-L3)

**Section sources**
- [AboutStaff.jsx:1](file://src/components/AboutStaff.jsx#L1-L1)
- [Assistant.jsx:4](file://src/views/Assistant.jsx#L4-L4)
- [Background.jsx:2](file://src/components/Background.jsx#L2-L2)
- [LoadingModal.jsx:3](file://src/components/LoadingModal.jsx#L3-L3)

## Core Components
This section outlines the shared styling principles observed across the four example components.

- Component-scoped CSS per component:
  - Each component imports its own CSS file, ensuring isolation and predictability.
  - Example imports:
    - [AboutStaff.jsx:1](file://src/components/AboutStaff.jsx#L1-L1)
    - [Assistant.jsx:4](file://src/views/Assistant.jsx#L4-L4)
    - [Background.jsx:2](file://src/components/Background.jsx#L2-L2)
    - [LoadingModal.jsx:3](file://src/components/LoadingModal.jsx#L3-L3)

- BEM-like naming conventions:
  - Use a clear block name (component root), followed by element and modifier semantics.
  - Examples:
    - Block: .assistant-container
    - Elements: .chat-history, .chat-message, .chat-input-area
    - Modifiers: .chat-message.user, .chat-message.assistant
  - See [Assistant.css:1-129](file://src/styles/Assistant.css#L1-L129)

- State management through CSS classes:
  - Toggle visibility with an additional modifier class controlled by props.
  - Example:
    - Base class: .loading-modal
    - Modifier: .loading-modal.visible
  - See [LoadingModal.jsx:13](file://src/components/LoadingModal.jsx#L13-L13) and [LoadingModal.css:1-21](file://src/styles/LoadingModal.css#L1-L21)

- Responsive design:
  - Use clamp() and viewport units for fluid spacing and sizing.
  - Example:
    - Adaptive padding with clamp()
    - Media query adjustments for mobile
  - See [AboutStaff.css:9-10](file://src/styles/AboutStaff.css#L9-L10) and [AboutStaff.css:26-30](file://src/styles/AboutStaff.css#L26-L30)

- Animations and transitions:
  - Define keyframes in CSS and apply them via classes.
  - Use transitions for smooth state changes (e.g., opacity).
  - Examples:
    - Keyframe animation for falling notes
    - Transition for modal visibility
  - See [Background.css:12-27](file://src/styles/Background.css#L12-L27) and [LoadingModal.css:13-20](file://src/styles/LoadingModal.css#L13-L20)

- Accessibility considerations:
  - Provide meaningful alt text for images.
  - Ensure interactive elements are keyboard accessible and have visible focus states.
  - Avoid relying solely on color to convey meaning; use contrast and labels.
  - Example:
    - Image alt attribute usage
  - See [AboutStaff.jsx:18](file://src/components/AboutStaff.jsx#L18-L18)

**Section sources**
- [AboutStaff.css:1-30](file://src/styles/AboutStaff.css#L1-L30)
- [Assistant.css:1-129](file://src/styles/Assistant.css#L1-L129)
- [Background.css:1-27](file://src/styles/Background.css#L1-L27)
- [LoadingModal.css:1-21](file://src/styles/LoadingModal.css#L1-L21)
- [AboutStaff.jsx:18](file://src/components/AboutStaff.jsx#L18-L18)
- [LoadingModal.jsx:13](file://src/components/LoadingModal.jsx#L13-L13)

## Architecture Overview
The styling architecture follows a one-to-one mapping between components and CSS modules:
- Components render DOM nodes with semantic class names.
- CSS files define layout, typography, colors, states, and animations.
- State is represented by adding/removing modifier classes based on component props or runtime conditions.

```mermaid
graph LR
CompA["AboutStaff.jsx"] --> StyleA["AboutStaff.css"]
CompB["Assistant.jsx"] --> StyleB["Assistant.css"]
CompC["Background.jsx"] --> StyleC["Background.css"]
CompD["LoadingModal.jsx"] --> StyleD["LoadingModal.css"]
```

**Diagram sources**
- [AboutStaff.jsx:1](file://src/components/AboutStaff.jsx#L1-L1)
- [Assistant.jsx:4](file://src/views/Assistant.jsx#L4-L4)
- [Background.jsx:2](file://src/components/Background.jsx#L2-L2)
- [LoadingModal.jsx:3](file://src/components/LoadingModal.jsx#L3-L3)

## Detailed Component Analysis

### AboutStaff Component
- Purpose: Renders a staff card with image, role, and name.
- Styling highlights:
  - Container uses inline-block and vertical alignment for flexible grid-like behavior.
  - Internal stack uses flexbox for centering content.
  - Description element is hidden via CSS.
  - Responsive padding uses clamp().
- Class structure:
  - .about-staff-container (block)
  - .about-staff-info (element)
  - .about-staff-desc (element, hidden)
- Accessibility:
  - Images include alt attributes for screen readers.

```mermaid
flowchart TD
Start(["Render AboutStaff"]) --> RenderContainer["Render container with 'about-staff-container'"]
RenderContainer --> RenderInfo["Render info stack 'about-staff-info'"]
RenderInfo --> RenderImage["Render image with alt text"]
RenderInfo --> RenderRole["Render role heading"]
RenderInfo --> RenderName["Render name paragraph"]
RenderName --> End(["Done"])
```

**Diagram sources**
- [AboutStaff.jsx:14-44](file://src/components/AboutStaff.jsx#L14-L44)
- [AboutStaff.css:2-23](file://src/styles/AboutStaff.css#L2-L23)

**Section sources**
- [AboutStaff.jsx:10-46](file://src/components/AboutStaff.jsx#L10-L46)
- [AboutStaff.css:1-30](file://src/styles/AboutStaff.css#L1-L30)

### Assistant Component
- Purpose: Chat interface that displays messages and accepts user input.
- Styling highlights:
  - Layout uses flexbox for chat history and input area.
  - Message bubbles differentiate roles using modifiers (.user, .assistant).
  - Markdown content is styled for readability and code blocks.
  - Input area is sticky at the bottom.
- Class structure:
  - .assistant-container (block)
  - .chat-history (element)
  - .chat-message (element)
  - .chat-message.user / .chat-message.assistant (modifiers)
  - .message-markdown (element)
  - .chat-input-area (element)
- State management:
  - Role-based styling via className interpolation.
  - Conditional rendering for loading indicator.

```mermaid
sequenceDiagram
participant User as "User"
participant View as "Assistant.jsx"
participant API as "/api/assistant-response"
participant Styles as "Assistant.css"
User->>View : Type message and press Enter
View->>View : Update messages state
View->>API : POST {messages, systemPrompt}
API-->>View : Reply or error
View->>View : Append assistant reply or error
View->>Styles : Apply role-based classes (.chat-message.user/.assistant)
```

**Diagram sources**
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)
- [Assistant.jsx:122-169](file://src/views/Assistant.jsx#L122-L169)
- [Assistant.css:1-129](file://src/styles/Assistant.css#L1-L129)

**Section sources**
- [Assistant.jsx:6-176](file://src/views/Assistant.jsx#L6-L176)
- [Assistant.css:1-129](file://src/styles/Assistant.css#L1-L129)

### Background Component
- Purpose: Decorative background with falling musical notes.
- Styling highlights:
  - Fixed positioning behind content with pointer-events disabled.
  - Animation defined via @keyframes and applied to .musical-note.
  - Randomized properties (position, delay, duration, size) set inline for variety.
- Class structure:
  - .background-container (block)
  - .musical-note (element)
- Performance note:
  - Inline dynamic values reduce CSS churn while keeping core styles in CSS.

```mermaid
flowchart TD
Init(["Mount Background"]) --> GenerateParticles["Generate particles array"]
GenerateParticles --> RenderContainer["Render container 'background-container'"]
RenderContainer --> MapNotes["Map particles to spans with 'musical-note'"]
MapNotes --> ApplyInline["Apply inline left/delay/duration/size"]
ApplyNotes --> Animate["CSS keyframes animate fall"]
Animate --> End(["Loop"])
```

**Diagram sources**
- [Background.jsx:14-47](file://src/components/Background.jsx#L14-L47)
- [Background.css:1-27](file://src/styles/Background.css#L1-L27)

**Section sources**
- [Background.jsx:1-52](file://src/components/Background.jsx#L1-L52)
- [Background.css:1-27](file://src/styles/Background.css#L1-L27)

### LoadingModal Component
- Purpose: Overlay modal indicating loading state.
- Styling highlights:
  - Full-screen overlay with high z-index.
  - Visibility toggled via modifier class .visible.
  - Smooth fade-in/out using transition on opacity.
- Class structure:
  - .loading-modal (block)
  - .loading-modal.visible (modifier)
- State management:
  - Props control the presence of the modifier class.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Visible : "visible=true"
Visible --> Hidden : "visible=false"
```

**Diagram sources**
- [LoadingModal.jsx:11-22](file://src/components/LoadingModal.jsx#L11-L22)
- [LoadingModal.css:1-21](file://src/styles/LoadingModal.css#L1-L21)

**Section sources**
- [LoadingModal.jsx:1-25](file://src/components/LoadingModal.jsx#L1-L25)
- [LoadingModal.css:1-21](file://src/styles/LoadingModal.css#L1-L21)

## Dependency Analysis
The following diagram shows how components depend on their respective CSS files and how state is reflected through class names.

```mermaid
graph TB
AS["AboutStaff.jsx"] --> ASCSS["AboutStaff.css"]
AST["Assistant.jsx"] --> ACSS["Assistant.css"]
BG["Background.jsx"] --> BGCSS["Background.css"]
LM["LoadingModal.jsx"] --> LMCSS["LoadingModal.css"]
subgraph "State via Classes"
LMClass["loading-modal + visible"]
ASTClass["chat-message.user / .assistant"]
end
LM --> LMClass
AST --> ASTClass
```

**Diagram sources**
- [AboutStaff.jsx:1](file://src/components/AboutStaff.jsx#L1-L1)
- [Assistant.jsx:4](file://src/views/Assistant.jsx#L4-L4)
- [Background.jsx:2](file://src/components/Background.jsx#L2-L2)
- [LoadingModal.jsx:3](file://src/components/LoadingModal.jsx#L3-L3)
- [LoadingModal.jsx:13](file://src/components/LoadingModal.jsx#L13-L13)
- [Assistant.jsx:125](file://src/views/Assistant.jsx#L125-L125)

**Section sources**
- [AboutStaff.jsx:1](file://src/components/AboutStaff.jsx#L1-L1)
- [Assistant.jsx:4](file://src/views/Assistant.jsx#L4-L4)
- [Background.jsx:2](file://src/components/Background.jsx#L2-L2)
- [LoadingModal.jsx:3](file://src/components/LoadingModal.jsx#L3-L3)
- [LoadingModal.jsx:13](file://src/components/LoadingModal.jsx#L13-L13)
- [Assistant.jsx:125](file://src/views/Assistant.jsx#L125-L125)

## Performance Considerations
- CSS Minification:
  - Configure your build toolchain to minify CSS during production builds to reduce payload size.
- Critical CSS Extraction:
  - Extract and inline critical CSS for above-the-fold content to improve initial paint time.
  - Defer non-critical styles to load asynchronously.
- Avoid Style Recalculation:
  - Prefer CSS classes over inline styles for layout and visual properties.
  - Keep frequently changing values (like position, delay, duration) inline when necessary to avoid reflow thrash from class toggling.
  - Use transform and opacity for animations to leverage GPU acceleration.
- Efficient Selectors:
  - Use simple selectors and avoid deep nesting to minimize selector matching cost.
- Reduce Paints:
  - Batch DOM updates and avoid unnecessary re-renders.
  - Use will-change sparingly for elements that will be animated frequently.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Modal not appearing:
  - Verify the modifier class is added conditionally based on the visible prop.
  - Check that the base class sets opacity and pointer-events correctly.
  - References:
    - [LoadingModal.jsx:13](file://src/components/LoadingModal.jsx#L13-L13)
    - [LoadingModal.css:13-20](file://src/styles/LoadingModal.css#L13-L20)
- Chat messages not styled by role:
  - Ensure className interpolation includes the role value.
  - Confirm CSS rules exist for .chat-message.user and .chat-message.assistant.
  - References:
    - [Assistant.jsx:125](file://src/views/Assistant.jsx#L125-L125)
    - [Assistant.css:29-44](file://src/styles/Assistant.css#L29-L44)
- Background animation not running:
  - Confirm the .musical-note class applies the keyframe animation.
  - Check that inline animationDelay and animationDuration are set.
  - References:
    - [Background.jsx:36-40](file://src/components/Background.jsx#L36-L40)
    - [Background.css:12-27](file://src/styles/Background.css#L12-L27)
- Image alt missing:
  - Ensure every img has an alt attribute for accessibility.
  - Reference:
    - [AboutStaff.jsx:18](file://src/components/AboutStaff.jsx#L18-L18)

**Section sources**
- [LoadingModal.jsx:13](file://src/components/LoadingModal.jsx#L13-L13)
- [LoadingModal.css:13-20](file://src/styles/LoadingModal.css#L13-L20)
- [Assistant.jsx:125](file://src/views/Assistant.jsx#L125-L125)
- [Assistant.css:29-44](file://src/styles/Assistant.css#L29-L44)
- [Background.jsx:36-40](file://src/components/Background.jsx#L36-L40)
- [Background.css:12-27](file://src/styles/Background.css#L12-L27)
- [AboutStaff.jsx:18](file://src/components/AboutStaff.jsx#L18-L18)

## Conclusion
Adopting a component-scoped CSS approach with BEM-like naming, clear class organization, and state-driven modifiers yields maintainable and predictable styles. The examples demonstrate responsive layouts, animations, and accessibility best practices. For optimal performance, combine minification, critical CSS extraction, and careful use of inline styles for dynamic values to minimize recalculation and repaint costs.

[No sources needed since this section summarizes without analyzing specific files]