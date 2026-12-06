# Design Tokens & Theming

<cite>
**Referenced Files in This Document**   
- [index.css](file://src/index.css)
- [App.css](file://src/App.css)
- [Assistant.css](file://src/styles/Assistant.css)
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
This document explains the design tokens and theming approach used across the application. It focuses on the CSS custom properties defined in :root, the semantic naming conventions, the WhatsApp-inspired green color system, typography variables, spacing, shadows, and border colors. It also provides guidelines for extending or modifying the theme and creating alternative themes while maintaining brand consistency.

## Project Structure
The design tokens are centralized in a single global stylesheet and consumed by component styles:
- Global tokens and base styles are defined in index.css under :root.
- Shared UI primitives (cards, headers, tags) are styled in App.css using those tokens.
- Feature-specific styles (e.g., chat assistant) consume tokens to maintain visual consistency.

```mermaid
graph TB
A["index.css<br/>Defines :root tokens"] --> B["App.css<br/>Uses tokens for shared components"]
A --> C["styles/Assistant.css<br/>Uses tokens for chat UI"]
```

**Diagram sources**
- [index.css:4-24](file://src/index.css#L4-L24)
- [App.css:8-44](file://src/App.css#L8-L44)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

**Section sources**
- [index.css:4-24](file://src/index.css#L4-L24)
- [App.css:8-44](file://src/App.css#L8-L44)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

## Core Components
The core design token set is defined in :root and includes:
- Color palette:
  - --green-primary
  - --green-secondary
  - --green-light
  - --green-dark
  - --white
  - --background
  - --text-dark
  - --text-light
- Borders and shadows:
  - --border-color
  - --shadow-soft
- Typography:
  - --font-main

These tokens provide a consistent visual language across the app. They are referenced throughout component styles to ensure uniformity.

**Section sources**
- [index.css:4-24](file://src/index.css#L4-L24)

## Architecture Overview
The theming architecture follows a simple, scalable pattern:
- Centralized tokens in :root define brand values.
- Base element styles apply tokens globally.
- Component styles reference tokens instead of hard-coded values.
- Theme overrides can be applied by redefining tokens at a higher specificity or within a scoped theme class.

```mermaid
flowchart TD
Root[":root tokens"] --> Base["Base elements<br/>(body, h*, p, a, button, input)"]
Root --> Shared["Shared components<br/>(.card, .header-bar, .tag)"]
Root --> Feature["Feature modules<br/>(chat messages, inputs)"]
Base --> Consistency["Consistent look and feel"]
Shared --> Consistency
Feature --> Consistency
```

**Diagram sources**
- [index.css:33-108](file://src/index.css#L33-L108)
- [App.css:8-44](file://src/App.css#L8-L44)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

## Detailed Component Analysis

### Token Definitions and Semantic Naming
Tokens are grouped by purpose with descriptive names that reflect their role rather than exact values:
- Colors:
  - --green-primary: Main brand green used for primary actions and highlights.
  - --green-secondary: Secondary green for links and accents.
  - --green-light: Light tint for backgrounds and tags.
  - --green-dark: Darker green for headings and strong emphasis.
  - --white: Pure white for text on dark backgrounds and card surfaces.
  - --background: Soft off-white background for the page.
  - --text-dark: Primary text color for readability.
  - --text-light: Text color for light-on-dark contexts.
- Borders and Shadows:
  - --border-color: Subtle border tone matching the green palette.
  - --shadow-soft: Soft shadow for elevation and depth.
- Typography:
  - --font-main: Primary font stack for the application.

Semantic naming promotes clarity and maintainability. For example, --green-primary communicates intent better than a raw hex value.

**Section sources**
- [index.css:4-24](file://src/index.css#L4-L24)

### Color System (WhatsApp-Inspired Greens)
The palette mirrors WhatsApp’s green tones:
- --green-primary aligns with the main brand color.
- --green-secondary complements it for interactive states and links.
- --green-light provides subtle highlights and tag backgrounds.
- --green-dark ensures sufficient contrast for headings and emphasis.

Usage examples:
- Buttons use --green-primary as background and switch to --green-secondary on hover.
- Links use --green-secondary for a cohesive accent.
- Tags use --green-light with --green-dark text for readable labels.

**Section sources**
- [index.css:70-86](file://src/index.css#L70-L86)
- [index.css:61-68](file://src/index.css#L61-L68)
- [App.css:36-44](file://src/App.css#L36-L44)

### Typography Variables
- --font-main defines the primary font family.
- Body text applies this font globally.
- Headings use a bold weight and the dark green color.
- Paragraphs use a neutral weight and the dark text color.

This ensures typographic consistency across all pages and components.

**Section sources**
- [index.css:33-38](file://src/index.css#L33-L38)
- [index.css:42-59](file://src/index.css#L42-L59)

### Spacing Values
Spacing is primarily expressed via padding and margins in component styles:
- Content containers use top/bottom and left/right paddings.
- Cards include internal padding and bottom margin.
- Chat message lists use gap and padding for comfortable spacing.

While there is no dedicated spacing token set, these patterns establish a consistent rhythm.

**Section sources**
- [App.css:1-15](file://src/App.css#L1-L15)
- [Assistant.css:10-17](file://src/styles/Assistant.css#L10-L17)

### Shadows and Border Colors
- --shadow-soft is applied to buttons, cards, images, and chat messages for consistent elevation.
- --border-color is used for inputs and cards to create subtle outlines.

These tokens unify the visual depth and edge treatment across the interface.

**Section sources**
- [index.css:18-20](file://src/index.css#L18-L20)
- [index.css:70-80](file://src/index.css#L70-L80)
- [index.css:88-97](file://src/index.css#L88-L97)
- [App.css:8-15](file://src/App.css#L8-L15)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

### Usage Across Components
- Shared components (.card, .header-bar, .tag) in App.css rely on tokens for background, borders, shadows, and text colors.
- The chat assistant module uses tokens for user and assistant message bubbles, ensuring alignment with the overall theme.

```mermaid
classDiagram
class Tokens {
"--green-primary"
"--green-secondary"
"--green-light"
"--green-dark"
"--white"
"--background"
"--text-dark"
"--text-light"
"--border-color"
"--shadow-soft"
"--font-main"
}
class SharedComponents {
".card"
".header-bar"
".tag"
}
class ChatUI {
".chat-message.user"
".chat-message.assistant"
}
Tokens --> SharedComponents : "consumed by"
Tokens --> ChatUI : "consumed by"
```

**Diagram sources**
- [index.css:4-24](file://src/index.css#L4-L24)
- [App.css:8-44](file://src/App.css#L8-L44)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

**Section sources**
- [App.css:8-44](file://src/App.css#L8-L44)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

## Dependency Analysis
Token consumption relationships:
- index.css defines tokens and applies them to base elements.
- App.css consumes tokens for shared UI primitives.
- Assistant.css consumes tokens for feature-specific UI.

```mermaid
graph LR
IndexCSS["index.css"] --> AppCSS["App.css"]
IndexCSS --> AssistantCSS["styles/Assistant.css"]
```

**Diagram sources**
- [index.css:4-24](file://src/index.css#L4-L24)
- [App.css:8-44](file://src/App.css#L8-L44)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

**Section sources**
- [index.css:4-24](file://src/index.css#L4-L24)
- [App.css:8-44](file://src/App.css#L8-L44)
- [Assistant.css:19-44](file://src/styles/Assistant.css#L19-L44)

## Performance Considerations
- Using CSS custom properties centralizes values, reducing duplication and improving maintainability.
- Minimal token set keeps the stylesheet small and easy to manage.
- Avoid excessive nesting; keep token usage straightforward for faster rendering.

## Troubleshooting Guide
Common issues and resolutions:
- Inconsistent colors: Ensure components reference tokens instead of hard-coded values.
- Low contrast: Verify that text colors (--text-dark, --text-light) are paired appropriately with backgrounds.
- Missing shadows or borders: Confirm that --shadow-soft and --border-color are applied where needed.
- Font not loading: Check that --font-main points to a valid font stack and that the font import is present.

**Section sources**
- [index.css:33-38](file://src/index.css#L33-L38)
- [index.css:70-97](file://src/index.css#L70-L97)

## Conclusion
The design tokens system establishes a clear, consistent visual language through semantic CSS custom properties. By centralizing colors, typography, spacing, shadows, and borders, the application maintains brand coherence and simplifies future enhancements. Following the guidelines below will help you extend the theme safely and create alternative themes when necessary.

## Appendices

### Guidelines for Adding New Design Tokens
- Use semantic names that describe purpose (e.g., --color-surface, --color-text-muted).
- Group related tokens logically in :root with comments.
- Prefer tokens over hard-coded values in component styles.
- Maintain accessibility by testing contrast ratios for new color combinations.

### Maintaining Brand Consistency
- Stick to the established green palette for primary and secondary accents.
- Reuse existing tokens for common UI patterns (buttons, links, tags, cards).
- Validate new tokens against brand guidelines before adoption.

### Creating Alternative Themes
- Define an alternate theme scope (e.g., a data-theme attribute or a wrapper class).
- Override :root tokens within that scope to change colors, fonts, and shadows.
- Test all components to ensure readability and contrast remain acceptable.
- Keep the original tokens intact to preserve the default theme.