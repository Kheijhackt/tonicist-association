# Interactive Features

<cite>
**Referenced Files in This Document**
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [assistant-response.js](file://api/assistant-response.js)
- [Assistant.css](file://src/styles/Assistant.css)
- [CountdownTimer.jsx](file://src/components/CountdownTimer.jsx)
- [Events.jsx](file://src/views/Events.jsx)
- [EventsEditor.jsx](file://src/views/admin/components/EventsEditor.jsx)
- [SocMedIcons.jsx](file://src/components/SocMedIcons.jsx)
- [Home.jsx](file://src/views/Home.jsx)
- [get-visitCount.js](file://api/get-visitCount.js)
- [update-visitCount.js](file://api/update-visitCount.js)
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
This document explains the interactive features implemented in the website:
- AI-powered assistant using Groq API for intelligent, context-aware responses
- Countdown timer for event promotion and deadline tracking
- Social media icon integration with customizable links and styling
- Visitor analytics via a visit counter system that tracks traffic and engagement metrics

Each section covers implementation details, configuration options, customization possibilities, integration patterns, performance considerations, error handling, and user experience best practices.

## Project Structure
The interactive features are organized across views, components, styles, and serverless API endpoints:
- Assistant UI and conversation management live in a view component with dedicated CSS
- Countdown timer is a reusable component integrated into the Events page
- Social media icons are a standalone component embedded on the Home page
- Visit counter analytics are exposed through API endpoints and consumed by the Home page

```mermaid
graph TB
subgraph "Frontend"
A["Assistant.jsx"]
B["CountdownTimer.jsx"]
C["SocMedIcons.jsx"]
D["Home.jsx"]
E["Events.jsx"]
end
subgraph "Backend APIs"
F["assistant-response.js"]
G["get-visitCount.js"]
H["update-visitCount.js"]
end
A --> F
D --> G
D --> H
E --> B
D --> C
```

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [Home.jsx:1-72](file://src/views/Home.jsx#L1-L72)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [Home.jsx:1-72](file://src/views/Home.jsx#L1-L72)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Core Components
- AI Assistant: Provides a chat interface grounded in About and FAQ content, calling a backend endpoint to obtain responses from Groq.
- Countdown Timer: Renders a countdown to a specified goal date, showing an “event started” message within two hours post-event and hiding after two hours.
- Social Media Icons: Displays responsive social icons linking to official profiles with customizable colors and sizes.
- Visit Counter Analytics: Fetches and displays total visits; updates are proxied through serverless endpoints.

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [Home.jsx:1-72](file://src/views/Home.jsx#L1-L72)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Architecture Overview
The assistant uses a client-server pattern where the frontend composes a system prompt from static content and sends recent messages to a serverless endpoint that calls Groq. The countdown timer is a self-contained React component driven by props. Social icons are rendered inline on the Home page. Visit count data flows from external services through serverless endpoints to the Home page.

```mermaid
sequenceDiagram
participant User as "User"
participant AssistantUI as "Assistant.jsx"
participant API as "assistant-response.js"
participant Groq as "Groq API"
User->>AssistantUI : Type message and press Send
AssistantUI->>AssistantUI : Compose systemPrompt + recentMessages
AssistantUI->>API : POST /api/assistant-response {messages, systemPrompt}
API->>Groq : Chat completions request (model, messages, params)
Groq-->>API : Response with reply
API-->>AssistantUI : {reply}
AssistantUI->>AssistantUI : Append assistant message to chat history
```

**Diagram sources**
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)
- [assistant-response.js:17-75](file://api/assistant-response.js#L17-L75)

## Detailed Component Analysis

### AI-Powered Assistant
The assistant provides a conversational interface grounded in the site’s About and FAQ content. It constructs a system prompt dynamically and enforces strict rules to prevent hallucinations or out-of-scope answers.

Key behaviors:
- Maintains local conversation state and renders markdown-formatted assistant replies
- Sends only the most recent messages to control payload size
- Handles rate limiting and network errors gracefully
- Uses a serverless endpoint to call Groq with a constrained model configuration

Configuration and customization:
- System prompt includes structured About and FAQ data; update these content sources to change knowledge base
- Model parameters include temperature, reasoning effort, and token limits
- Styling is controlled via a dedicated CSS file

Error handling:
- Frontend detects HTTP 429 and shows a friendly limit message
- Non-OK responses and malformed provider responses are handled with user-facing errors
- Loading state prevents duplicate submissions

Integration points:
- Consumes ContentContext for About and FAQs
- Calls /api/assistant-response for LLM inference

```mermaid
flowchart TD
Start(["User submits message"]) --> Validate["Validate input and loading state"]
Validate --> |Invalid or loading| End(["No-op"])
Validate --> BuildPayload["Build messages + systemPrompt"]
BuildPayload --> CallAPI["POST /api/assistant-response"]
CallAPI --> CheckStatus{"Response OK?"}
CheckStatus --> |No| HandleError["Show error message"]
CheckStatus --> |Yes| ParseReply["Extract reply"]
ParseReply --> AppendMessage["Append assistant message"]
AppendMessage --> End
```

**Diagram sources**
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)

Implementation highlights:
- Conversation state and rendering logic
- Markdown rendering for assistant replies with safe link behavior
- Keyboard shortcut support (Enter to send)
- Dedicated styles for chat bubbles and input area

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

### Countdown Timer
A reusable component that renders a countdown to a target date and adapts its display based on time relative to the event.

Behavior:
- Shows a title and a formatted countdown (days, hours, minutes, seconds) before the event
- Displays “The event has started!” within two hours after the event
- Hides itself more than two hours after the event

Usage:
- Integrated into the Events page when both timer text and goal date are provided
- Admin editor allows setting timer text and goal date in GMT+8

Customization:
- Title is configurable via props
- Visual style uses CSS variables and inline styles for color, font, and spacing

```mermaid
flowchart TD
Init(["Render with goalDate"]) --> Compute["Compute eventTime and twoHours window"]
Compute --> Tick["On each tick, compare now vs eventTime"]
Tick --> InWindow{"now between eventTime and eventTime+2h?"}
InWindow --> |Yes| ShowStarted["Show 'The event has started!'"]
InWindow --> |No| PastWindow{"now > eventTime+2h?"}
PastWindow --> |Yes| Hide["Return null (hide)"]
PastWindow --> |No| RenderCountdown["Render countdown with title and units"]
```

**Diagram sources**
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)

Integration:
- Events page conditionally renders the component when configured
- Admin editor ensures proper timezone formatting for the goal date

**Section sources**
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [EventsEditor.jsx:1-54](file://src/views/admin/components/EventsEditor.jsx#L1-L54)

### Social Media Icons
Displays a set of social media icons with links to official profiles.

Features:
- Responsive sizing using viewport-based dimensions with min/max constraints
- Custom background and foreground colors
- External links open in new tabs

Customization:
- Update the socialLinks array to add/remove platforms or change URLs
- Adjust container gap and icon dimensions in inline styles

Integration:
- Embedded at the bottom center of the Home page

**Section sources**
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [Home.jsx:43-68](file://src/views/Home.jsx#L43-L68)

### Visitor Analytics (Visit Counter)
Tracks and displays the number of visits to the site.

Data flow:
- Home page fetches the current visit count from /api/get-visitCount
- Serverless endpoint proxies to an external service configured via environment variables
- An update endpoint exists to increment counts, though the current usage focuses on reading

User experience:
- Shows a loading state while fetching
- Displays an error state if the API fails or returns invalid data

Configuration:
- Requires GET_VISIT_COUNT_API environment variable to be set
- Error responses are surfaced to the UI with clear messaging

```mermaid
sequenceDiagram
participant Home as "Home.jsx"
participant API as "get-visitCount.js"
participant External as "External Analytics Service"
Home->>API : GET /api/get-visitCount
API->>External : Fetch configured URL
External-->>API : JSON {value}
API-->>Home : {value}
Home->>Home : Render visit count or error state
```

**Diagram sources**
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)

Additional endpoint:
- update-visitCount.js mirrors the same proxy pattern for updating counts, requiring UPDATE_VISIT_COUNT_API

**Section sources**
- [Home.jsx:1-72](file://src/views/Home.jsx#L1-L72)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Dependency Analysis
- Assistant.jsx depends on ContentContext for knowledge base content and on the assistant-response.js endpoint for LLM inference.
- assistant-response.js depends on environment variables for the Groq API key and model configuration.
- Events.jsx consumes ContentContext and integrates CountdownTimer when configured.
- Home.jsx integrates SocMedIcons and fetches visit count data via get-visitCount.js.
- Both visit count endpoints depend on environment variables pointing to external services.

```mermaid
graph LR
Assistant["Assistant.jsx"] --> Context["ContentContext"]
Assistant --> API_A["assistant-response.js"]
Events["Events.jsx"] --> Context
Events --> Timer["CountdownTimer.jsx"]
Home["Home.jsx"] --> Icons["SocMedIcons.jsx"]
Home --> API_V["get-visitCount.js"]
API_V --> EnvV["GET_VISIT_COUNT_API"]
API_U["update-visitCount.js"] --> EnvU["UPDATE_VISIT_COUNT_API"]
```

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [Home.jsx:1-72](file://src/views/Home.jsx#L1-L72)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [Events.jsx:1-45](file://src/views/Events.jsx#L1-L45)
- [CountdownTimer.jsx:1-62](file://src/components/CountdownTimer.jsx#L1-L62)
- [Home.jsx:1-72](file://src/views/Home.jsx#L1-L72)
- [SocMedIcons.jsx:1-58](file://src/components/SocMedIcons.jsx#L1-L58)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Performance Considerations
- Assistant:
  - Limits recent messages to reduce payload size and latency
  - Uses low temperature and constrained token limits to minimize cost and response time
  - Prevents duplicate submissions with a loading guard
- Countdown Timer:
  - Relies on a lightweight library for efficient ticking and rendering
  - Avoids unnecessary DOM updates by returning null after the grace period
- Social Media Icons:
  - Uses responsive CSS properties to avoid layout thrashing
  - Minimal JavaScript overhead
- Visit Counter:
  - Single fetch on mount; consider caching or debouncing if used frequently
  - External service latency is abstracted behind serverless endpoints

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Assistant not responding:
  - Verify GROQ_API_KEY is configured in the serverless environment
  - Check for HTTP 429 responses indicating rate limits; retry after a short delay
  - Ensure messages and systemPrompt are valid and non-empty
- Invalid assistant responses:
  - Inspect provider error details returned by the endpoint
  - Confirm model output structure matches expected fields
- Countdown timer not visible:
  - Ensure timerText and timerGoal are provided in content
  - Verify goalDate is a valid ISO string with timezone
- Social icons not appearing:
  - Confirm the platform names match supported networks
  - Check that URLs are correct and accessible
- Visit count unavailable:
  - Ensure GET_VISIT_COUNT_API is set
  - Validate external service availability and response format

**Section sources**
- [assistant-response.js:12-81](file://api/assistant-response.js#L12-L81)
- [Assistant.jsx:70-116](file://src/views/Assistant.jsx#L70-L116)
- [CountdownTimer.jsx:13-58](file://src/components/CountdownTimer.jsx#L13-L58)
- [SocMedIcons.jsx:10-35](file://src/components/SocMedIcons.jsx#L10-L35)
- [Home.jsx:22-41](file://src/views/Home.jsx#L22-L41)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

## Conclusion
The interactive features provide a cohesive user experience:
- The AI assistant delivers precise, context-grounded answers with robust error handling
- The countdown timer enhances event visibility with clear status states
- Social media icons offer easy access to official channels with flexible styling
- The visit counter analytics surface engagement metrics with reliable error states

These components are modular, configurable, and integrate cleanly with the rest of the application. Proper configuration of environment variables and content sources is essential for optimal operation.

[No sources needed since this section summarizes without analyzing specific files]