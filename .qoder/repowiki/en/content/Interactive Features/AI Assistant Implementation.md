# AI Assistant Implementation

<cite>
**Referenced Files in This Document**
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [assistant-response.js](file://api/assistant-response.js)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [Assistant.css](file://src/styles/Assistant.css)
- [rate-limits.md](file://rate-limits.md)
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
This document explains the AI-powered assistant feature, covering the React chat interface, conversation state management, system prompt construction using About and FAQ content, API integration with Groq via the assistant-response endpoint, markdown rendering, security considerations, error handling, rate limiting, and customization options. The goal is to provide both a high-level understanding and detailed implementation guidance for developers integrating or extending this feature.

## Project Structure
The assistant feature spans three primary areas:
- Frontend chat UI and state management in a React component
- Backend serverless function that proxies requests to Groq
- Styling for the chat interface

```mermaid
graph TB
subgraph "Frontend"
A["Assistant.jsx<br/>Chat UI, state, prompt building"]
Ctx["ContentContext.js<br/>Provides About & FAQ data"]
CSS["Assistant.css<br/>Chat styles"]
end
subgraph "Backend"
B["assistant-response.js<br/>Groq proxy, validation, response mapping"]
end
A --> B
A --> Ctx
A --> CSS
```

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

## Core Components
- Chat UI and state: Manages conversation history, user input, loading state, and renders messages. It builds a context-aware system prompt from About and FAQ content and calls the backend endpoint.
- Backend handler: Validates incoming requests, constructs the Groq payload, enforces constraints (temperature, token limits), and returns a normalized reply.
- Content context: Provides structured About and FAQ data consumed by the frontend to build the system prompt.
- Styles: Define the visual layout and appearance of the chat interface.

Key responsibilities:
- Conversation flow: User sends message → UI updates → backend processes → assistant reply rendered as markdown.
- Context injection: System prompt includes About and FAQ content to constrain responses.
- Error handling: UI shows friendly errors; backend maps provider errors to consistent JSON.
- Rate limiting: UI handles 429 responses; rate limit policies are documented for the Groq model used.

**Section sources**
- [Assistant.jsx:6-116](file://src/views/Assistant.jsx#L6-L116)
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

## Architecture Overview
The assistant uses a client-server architecture where the React UI composes a system prompt and sends it along with recent conversation turns to a serverless endpoint. The server validates inputs, forwards them to Groq, and returns a safe, normalized response.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "React UI<br/>Assistant.jsx"
participant S as "Serverless API<br/>assistant-response.js"
participant G as "Groq API"
U->>R : Type message and press Enter
R->>R : Update messages state, set loading=true
R->>S : POST /api/assistant-response {messages, systemPrompt}
S->>S : Validate request body
S->>G : POST chat/completions with system + recent messages
G-->>S : Provider response (choices[0].message.content)
S-->>R : {reply}
R->>R : Render assistant reply as markdown
R->>R : Set loading=false
```

**Diagram sources**
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)
- [assistant-response.js:17-75](file://api/assistant-response.js#L17-L75)

## Detailed Component Analysis

### Chat Interface and State Management (Assistant.jsx)
Responsibilities:
- Maintain conversation history in local state.
- Build a system prompt from About and FAQ content using memoization.
- Handle user input, including keyboard shortcuts.
- Call the backend endpoint and update UI based on success or error.
- Render assistant replies using ReactMarkdown with security-safe configuration.

Implementation highlights:
- Conversation state: An array of messages with role and content fields.
- Input handling: Prevents sending empty messages and manages loading state.
- System prompt: Combines About and FAQ into a strict instruction set for the model.
- API call: Sends messages and systemPrompt to /api/assistant-response.
- Error handling: Distinguishes rate-limit errors and general failures, showing user-friendly messages.
- Markdown rendering: Uses ReactMarkdown with skipHtml and a custom link renderer that opens links in new tabs safely.

```mermaid
flowchart TD
Start(["sendMessage()"]) --> CheckEmpty["Check input not empty and not loading"]
CheckEmpty --> |No| End(["Return"])
CheckEmpty --> |Yes| AddUserMsg["Add user message to state"]
AddUserMsg --> ClearInput["Clear input field"]
ClearInput --> SetLoading["Set loading=true"]
SetLoading --> CallAPI["POST /api/assistant-response"]
CallAPI --> Status429{"Status 429?"}
Status429 --> |Yes| HandleRateLimit["Throw rate limit error"]
Status429 --> |No| OkCheck{"Response ok?"}
OkCheck --> |No| HandleError["Throw generic error"]
OkCheck --> |Yes| ParseReply["Extract reply"]
ParseReply --> ValidReply{"Reply exists?"}
ValidReply --> |No| ThrowInvalid["Throw invalid response error"]
ValidReply --> |Yes| AppendReply["Append assistant reply to messages"]
HandleRateLimit --> CatchBlock["Catch block"]
HandleError --> CatchBlock
ThrowInvalid --> CatchBlock
CatchBlock --> ShowError["Show error message in chat"]
AppendReply --> Finally["Finally: Set loading=false"]
ShowError --> Finally
Finally --> End
```

**Diagram sources**
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)

Security considerations:
- ReactMarkdown is configured with skipHtml to prevent arbitrary HTML execution.
- Links are opened in new tabs with rel="noreferrer" to mitigate potential tab-nabbing risks.

Customization points:
- Initial greeting and system prompt rules can be adjusted to refine behavior.
- Message rendering components can be extended to support additional markdown elements safely.

**Section sources**
- [Assistant.jsx:6-176](file://src/views/Assistant.jsx#L6-L176)

### System Prompt Construction
The system prompt is built once per About/FAQ change and includes:
- Strict instructions to restrict answers to provided knowledge.
- Explicit refusal phrases when information is missing.
- Inclusion of serialized About content and formatted FAQ entries.

Data sources:
- About content: Provided via ContentContext.
- FAQs: Provided via ContentContext as an items array with question and answer fields.

Behavior:
- Memoized computation avoids unnecessary recomputation.
- The prompt instructs the model to stop immediately after stating lack of information and to avoid external knowledge.

**Section sources**
- [Assistant.jsx:19-54](file://src/views/Assistant.jsx#L19-L54)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)

### Backend Integration (assistant-response.js)
Responsibilities:
- Enforce HTTP method restrictions.
- Validate environment configuration (Groq API key).
- Validate request schema (messages array and systemPrompt string).
- Limit conversation context to the most recent 20 messages.
- Construct the Groq payload with model, temperature, reasoning effort, and token limits.
- Forward the request to Groq and map the response to a normalized shape.
- Provide consistent error responses for invalid inputs and provider failures.

Request schema:
- messages: Array of objects with role ("user" | "assistant") and non-empty string content.
- systemPrompt: Non-empty string containing instructions and context.

Response schema:
- Success: { reply: string }
- Errors: { error: string, details?: string }

Provider integration:
- Model: openai/gpt-oss-120b
- Temperature: 0.2
- Reasoning effort: low
- Max completion tokens: 300

```mermaid
flowchart TD
Entry(["Handler(req,res)"]) --> MethodCheck{"Method is POST?"}
MethodCheck --> |No| Err405["405 Method not allowed"]
MethodCheck --> |Yes| EnvCheck{"GROQ_API_KEY present?"}
EnvCheck --> |No| Err500["500 Server misconfiguration"]
EnvCheck --> |Yes| ValidateBody["Validate messages and systemPrompt"]
ValidateBody --> |Invalid| Err400["400 Invalid assistant request"]
ValidateBody --> |Valid| SliceMessages["Take last 20 messages"]
SliceMessages --> BuildPayload["Build Groq payload"]
BuildPayload --> CallGroq["POST to Groq"]
CallGroq --> ProviderOk{"Provider response ok?"}
ProviderOk --> |No| MapErr["Map provider error"]
ProviderOk --> |Yes| ExtractReply["Extract choices[0].message.content"]
ExtractReply --> ReplyValid{"Reply is valid string?"}
ReplyValid --> |No| Err502a["502 Invalid provider response"]
ReplyValid --> |Yes| Return200["200 {reply}"]
MapErr --> ReturnErr["Return error object"]
```

**Diagram sources**
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)

Error handling:
- Client-side: Detects 429 and displays a specific message; other errors show a generic failure message.
- Server-side: Returns structured error objects with optional details for debugging.

**Section sources**
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)
- [Assistant.jsx:70-116](file://src/views/Assistant.jsx#L70-L116)

### Markdown Rendering and Security
Rendering:
- Assistant replies are rendered with ReactMarkdown.
- Custom link component ensures links open in new tabs without referrer leakage.

Security:
- skipHtml prevents raw HTML execution.
- External links use target="_blank" and rel="noreferrer".

Recommendations:
- Consider adding a content sanitizer if richer formatting is required.
- Avoid enabling unsafe features like eval or script tags.

**Section sources**
- [Assistant.jsx:127-140](file://src/views/Assistant.jsx#L127-L140)

### Conversation Flow Patterns
Patterns observed:
- Immediate optimistic UI update: User message appears before server response.
- Loading indicator: Shows typing feedback while waiting for the assistant.
- Error fallback: Errors are surfaced as assistant messages for clarity.
- Context window management: Backend truncates conversation to the latest 20 messages to control token usage.

UX enhancements:
- Keyboard shortcut: Enter submits the message; Shift+Enter allows line breaks.
- Sticky input area: Keeps the input visible at the bottom of the chat.

**Section sources**
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)
- [assistant-response.js:34-50](file://api/assistant-response.js#L34-L50)

## Dependency Analysis
The assistant feature has clear boundaries between UI and backend logic:

```mermaid
graph LR
UI["Assistant.jsx"] --> API["assistant-response.js"]
UI --> Ctx["ContentContext.js"]
UI --> Style["Assistant.css"]
API --> Groq["Groq API"]
```

Coupling and cohesion:
- Assistant.jsx depends on ContentContext for data and on assistant-response.js for inference.
- assistant-response.js encapsulates all provider-specific logic and validation.
- Assistant.css is isolated styling with no code dependencies.

Potential circular dependencies:
- None detected between these modules.

External integrations:
- Groq API via HTTPS with bearer authentication.

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [ContentContext.js:1-6](file://src/utils/ContentContext.js#L1-L6)
- [Assistant.css:1-130](file://src/styles/Assistant.css#L1-L130)

## Performance Considerations
- Token budgeting: Backend caps output tokens to 300 and uses low reasoning effort to reduce cost and latency.
- Context trimming: Only the latest 20 messages are sent to the provider to manage input token usage.
- Memoization: System prompt is computed only when About or FAQ data changes.
- UI responsiveness: Optimistic updates and loading indicators improve perceived performance.

Recommendations:
- Monitor token usage and adjust max_completion_tokens based on typical response lengths.
- Consider debouncing rapid user inputs to avoid excessive requests.
- Cache static parts of the system prompt if About/FAQ rarely change.

**Section sources**
- [assistant-response.js:34-50](file://api/assistant-response.js#L34-L50)
- [Assistant.jsx:22-54](file://src/views/Assistant.jsx#L22-L54)

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variable: If GROQ_API_KEY is not set, the backend returns a server misconfiguration error. Ensure the deployment environment provides the key.
- Invalid request: If messages is not an array or contains invalid roles/content, the backend returns a 400 error. Validate the client payload structure.
- Provider errors: Non-OK responses from Groq are mapped to structured errors with details. Inspect the details field for root cause.
- Rate limiting: A 429 status indicates temporary usage limits. The UI shows a friendly message prompting retry shortly. Consult rate limit documentation for model-specific quotas.

Operational tips:
- Log backend errors to diagnose provider connectivity or payload issues.
- Use browser dev tools to inspect network payloads and responses for the assistant endpoint.
- Review rate limit headers and quotas in your Groq console to plan capacity.

**Section sources**
- [assistant-response.js:12-32](file://api/assistant-response.js#L12-L32)
- [assistant-response.js:62-82](file://api/assistant-response.js#L62-L82)
- [Assistant.jsx:82-116](file://src/views/Assistant.jsx#L82-L116)
- [rate-limits.md:74-79](file://rate-limits.md#L74-L79)

## Conclusion
The AI assistant feature combines a React-based chat interface with a secure backend proxy to Groq. It enforces strict grounding in provided About and FAQ content, manages conversation context efficiently, and presents a polished UX with markdown rendering and robust error handling. By following the customization and security recommendations outlined here, teams can extend and maintain the assistant reliably while respecting provider rate limits and token budgets.

## Appendices

### API Reference: Assistant Response Endpoint
- Endpoint: POST /api/assistant-response
- Request body:
  - messages: Array of { role: "user" | "assistant", content: string }
  - systemPrompt: string
- Responses:
  - 200 OK: { reply: string }
  - 400 Bad Request: { error: string }
  - 405 Method Not Allowed: { error: string }
  - 429 Too Many Requests: Handled by client with user-facing message
  - 500 Server Misconfiguration: { error: string }
  - 502 Bad Gateway: { error: string, details?: string }

Notes:
- Backend trims conversation to the last 20 messages.
- Provider parameters include temperature, reasoning effort, and max completion tokens.

**Section sources**
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)
- [Assistant.jsx:70-116](file://src/views/Assistant.jsx#L70-L116)

### Rate Limits Overview
- The Groq model used is subject to RPM, RPD, TPM, TPD, and audio-related limits.
- When exceeding limits, the API returns 429 with optional retry-after header.
- Consult the provider’s limits page for exact quotas and upgrade paths.

**Section sources**
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)