# AI Assistant API

<cite>
**Referenced Files in This Document**   
- [assistant-response.js](file://api/assistant-response.js)
- [Assistant.jsx](file://src/views/Assistant.jsx)
- [rate-limits.md](file://rate-limits.md)
- [copilot-instructions.md](file://.github/copilot-instructions.md)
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
This document provides comprehensive API documentation for the AI assistant endpoint that powers the chatbot experience on the website. The backend endpoint proxies user messages to the Groq API, applies prompt engineering and safety constraints, and returns a safe Markdown-friendly response. The frontend composes a system prompt grounded in site content, manages conversation state, and renders assistant replies without raw HTML.

The primary integration point is:
- POST /api/assistant-response

This endpoint accepts a list of recent messages and a system prompt, validates inputs, forwards them to Groq, and returns a single reply string.

## Project Structure
The assistant feature spans three main areas:
- Backend endpoint: api/assistant-response.js
- Frontend view: src/views/Assistant.jsx
- Provider rate-limit reference: rate-limits.md
- Product behavior guidance: .github/copilot-instructions.md

```mermaid
graph TB
Client["Web Browser<br/>React UI"] --> FE["Assistant.jsx<br/>Frontend View"]
FE --> BE["assistant-response.js<br/>Server Endpoint"]
BE --> GROQ["Groq API<br/>Chat Completions"]
FE --> Content["ContentContext<br/>About + FAQs"]
```

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)
- [copilot-instructions.md:120-124](file://.github/copilot-instructions.md#L120-L124)

## Core Components
- Server endpoint (assistant-response.js): Validates requests, enforces message format, limits context window, constructs the provider payload, calls Groq, and normalizes responses.
- Frontend view (Assistant.jsx): Builds a constrained system prompt from About and FAQ data, maintains conversation history, sends requests, handles errors and rate limits, and renders Markdown safely.
- Rate-limit reference (rate-limits.md): Documents Groq’s rate-limiting model and headers for operational awareness.
- Behavior policy (copilot-instructions.md): Defines assistant scope, security boundaries, and configuration expectations.

Key responsibilities:
- Input validation and sanitization at the server
- Context management by limiting recent messages
- Prompt engineering to constrain assistant knowledge
- Safe rendering of Markdown without raw HTML
- Error handling and user-facing error messages
- Awareness of provider rate limits

**Section sources**
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)
- [Assistant.jsx:22-116](file://src/views/Assistant.jsx#L22-L116)
- [rate-limits.md:58-79](file://rate-limits.md#L58-L79)
- [copilot-instructions.md:120-124](file://.github/copilot-instructions.md#L120-L124)

## Architecture Overview
The assistant flow is a simple client-server-provider chain with strict input validation and constrained prompts.

```mermaid
sequenceDiagram
participant User as "User"
participant FE as "Assistant.jsx"
participant BE as "assistant-response.js"
participant GROQ as "Groq API"
User->>FE : Type message and press Send
FE->>FE : Append user message to conversation state
FE->>BE : POST /api/assistant-response {messages, systemPrompt}
BE->>BE : Validate method, body, roles, content
BE->>BE : Slice last 20 messages
BE->>GROQ : POST chat/completions with system + recent messages
GROQ-->>BE : JSON response or HTTP error
BE->>BE : Normalize response to {reply}
BE-->>FE : {reply} or error object
FE->>FE : Render assistant reply as Markdown
```

**Diagram sources**
- [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116)
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)

## Detailed Component Analysis

### API Endpoint: POST /api/assistant-response
Purpose:
- Accepts a validated list of messages and a system prompt.
- Limits conversation context to the most recent 20 messages.
- Calls Groq’s Chat Completions endpoint with a constrained model configuration.
- Returns a normalized reply or an error object.

Request
- Method: POST
- Path: /api/assistant-response
- Headers:
  - Content-Type: application/json
- Body:
  - messages: array of message objects
    - Each message must have:
      - role: "user" or "assistant"
      - content: non-empty string
  - systemPrompt: non-empty string

Response
- Success:
  - Status: 200
  - Body: { reply: string }
- Errors:
  - 400 Invalid assistant request: missing or invalid fields
  - 405 Method not allowed: wrong HTTP method
  - 429 Too Many Requests: provider rate limit exceeded (client-side detection)
  - 500 Server misconfiguration: missing provider key
  - 502 Invalid assistant provider response: malformed provider response or network error

Provider Configuration
- Model: openai/gpt-oss-120b
- Temperature: 0.2
- Reasoning effort: low
- Max completion tokens: 300

Input Validation Rules
- messages must be a non-empty array
- Each message must have a valid role ("user" or "assistant")
- Each message content must be a non-empty string
- systemPrompt must be a non-empty string

Context Management
- Only the last 20 messages are forwarded to the provider to control token usage and memory footprint.

Error Handling
- Non-OK provider responses are mapped to structured error objects with details when available.
- Network or parsing failures return a consistent 502 error with a descriptive message.

Streaming Capabilities
- Not implemented. The endpoint returns a single complete reply. Streaming would require server-side streaming support and a corresponding frontend implementation.

Rate Limiting
- The frontend treats HTTP 429 as a temporary usage limit and shows a user-friendly message.
- For production resilience, consider implementing exponential backoff and honoring retry-after when available.

Security and Safety
- Server-side validation prevents malformed payloads.
- The assistant is constrained by a system prompt that restricts knowledge to provided About and FAQ content.
- The frontend renders Markdown but disables raw HTML to reduce XSS risk.

Example Request
- See [Assistant.jsx:70-80](file://src/views/Assistant.jsx#L70-L80) for how the frontend constructs and sends the request.

Example Response
- See [assistant-response.js:70-75](file://api/assistant-response.js#L70-L75) for the normalized success shape.

**Section sources**
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)
- [Assistant.jsx:70-116](file://src/views/Assistant.jsx#L70-L116)

### Frontend Integration: Assistant.jsx
Responsibilities:
- Compose a system prompt grounded in About and FAQ content.
- Maintain conversation state with user and assistant messages.
- Send requests to the backend endpoint.
- Handle loading states, errors, and rate limits.
- Render assistant replies using ReactMarkdown with HTML disabled.

System Prompt Engineering
- The system prompt instructs the assistant to:
  - Use only information present in the provided About and FAQ content.
  - Refuse to answer questions outside the provided knowledge scope.
  - Avoid guessing, inventing facts, or providing general knowledge.
  - Stop immediately after stating that information is not available.
  - Keep responses natural but strictly grounded in provided data.

Conversation State
- Initial assistant greeting is included.
- New user messages are appended to the local messages array before sending.
- Assistant replies are appended upon successful response.

Error Handling
- HTTP 429 is treated as a temporary usage limit.
- Other non-OK responses display a generic failure message.
- Invalid provider responses are handled gracefully.

Rendering
- Assistant messages are rendered as Markdown.
- Links are opened in new tabs.
- Raw HTML is disabled for safety.

Integration Example
- See [Assistant.jsx:56-116](file://src/views/Assistant.jsx#L56-L116) for the send flow and error handling.

**Section sources**
- [Assistant.jsx:22-116](file://src/views/Assistant.jsx#L22-L116)
- [Assistant.jsx:118-172](file://src/views/Assistant.jsx#L118-L172)

### Rate Limits and Operational Guidance
- Groq documents RPM, RPD, TPM, TPD, and per-minute input/output token limits.
- When exceeding limits, the API returns 429 with optional retry-after.
- The frontend currently detects 429 and informs users; it does not implement automatic retries.

Recommendations
- Implement exponential backoff with jitter on the client.
- Respect retry-after when present.
- Monitor token usage and adjust max_completion_tokens or temperature if needed.
- Cache repeated queries where appropriate to reduce token consumption.

**Section sources**
- [rate-limits.md:1-79](file://rate-limits.md#L1-L79)

### Security and Safety Measures
- Server-side input validation ensures well-formed requests.
- System prompt constrains assistant behavior to provided content.
- Frontend disables raw HTML in Markdown rendering.
- Provider API key is read from environment variables and never exposed to the client.

Policy Reference
- See [copilot-instructions.md:120-124](file://.github/copilot-instructions.md#L120-L124) for assistant behavior and security expectations.

**Section sources**
- [assistant-response.js:12-32](file://api/assistant-response.js#L12-L32)
- [Assistant.jsx:127-140](file://src/views/Assistant.jsx#L127-L140)
- [copilot-instructions.md:120-124](file://.github/copilot-instructions.md#L120-L124)

## Dependency Analysis
The assistant feature has clear separation between client and server concerns:
- Assistant.jsx depends on ContentContext for About and FAQ data and calls the backend endpoint.
- assistant-response.js depends on environment variables for the provider key and calls the external Groq API.
- There are no circular dependencies within this feature.

```mermaid
graph LR
AssistantJSX["Assistant.jsx"] --> APIEndpoint["assistant-response.js"]
APIEndpoint --> GroqAPI["Groq API"]
AssistantJSX --> ContentContext["ContentContext"]
```

**Diagram sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [Assistant.jsx:1-176](file://src/views/Assistant.jsx#L1-L176)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

## Performance Considerations
- Context window: Only the last 20 messages are sent to the provider to limit token usage.
- Token budget: max_completion_tokens is set to 300 to cap response length.
- Temperature and reasoning effort: Low temperature and low reasoning effort favor concise, deterministic outputs.
- Rendering: Markdown rendering occurs on the client; avoid heavy DOM updates during rapid interactions.
- Caching: Consider caching frequent queries on the server or client to reduce provider calls and token usage.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid assistant request (400): Ensure messages is a non-empty array with valid roles and string content, and systemPrompt is a non-empty string.
- Method not allowed (405): Use POST for the endpoint.
- Server misconfiguration (500): Ensure the provider API key is configured in the environment.
- Provider request failed (502): Check network connectivity, provider availability, and payload structure.
- Rate limit exceeded (429): Wait and retry later; consider implementing exponential backoff and honoring retry-after.

Operational checks:
- Verify environment variables are set correctly.
- Inspect request payloads in browser dev tools.
- Review server logs for provider errors.
- Confirm Markdown rendering is safe and links open in new tabs.

**Section sources**
- [assistant-response.js:7-83](file://api/assistant-response.js#L7-L83)
- [Assistant.jsx:70-116](file://src/views/Assistant.jsx#L70-L116)
- [rate-limits.md:74-79](file://rate-limits.md#L74-L79)

## Conclusion
The AI Assistant API provides a secure, constrained chatbot experience grounded in site content. The server endpoint validates inputs, limits context, and proxies requests to Groq with conservative parameters. The frontend composes a strong system prompt, manages conversation state, and renders Markdown safely. While streaming is not implemented, the current design supports reliable text-based interactions. For production use, consider adding robust rate-limit handling, caching, and monitoring to improve resilience and performance.

[No sources needed since this section summarizes without analyzing specific files]