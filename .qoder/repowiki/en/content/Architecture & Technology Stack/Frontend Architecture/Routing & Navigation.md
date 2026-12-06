# Routing & Navigation

<cite>
**Referenced Files in This Document**
- [App.jsx](file://src/App.jsx)
- [NavigationBar.jsx](file://src/components/NavigationBar.jsx)
- [Admin.jsx](file://src/views/Admin.jsx)
- [AdminLogin.jsx](file://src/views/admin/AdminLogin.jsx)
- [ContentContext.js](file://src/utils/ContentContext.js)
- [Home.jsx](file://src/views/Home.jsx)
- [vite.config.js](file://vite.config.js)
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
This document explains the routing and navigation system for the Tonicist Association Website built with React Router DOM. It covers route configuration, the shared navigation bar, admin route protection, integration with global content state, and performance considerations such as code splitting and SEO implications for client-side routing.

## Project Structure
The application uses a single-page architecture with React Router DOM to manage navigation between public pages and an admin area. The root component sets up the router, provides global content via context, and renders a consistent navigation bar across all routes.

```mermaid
graph TB
A["App.jsx<br/>Router + Routes"] --> B["NavigationBar.jsx<br/>Shared Nav"]
A --> C["Views<br/>Home / Events / Performances / Resources / Gallery / Faqs / Assistant / About"]
A --> D["Admin.jsx<br/>Protected Admin Panel"]
D --> E["AdminLogin.jsx<br/>Password Gate"]
A --> F["ContentContext.js<br/>Global Content Provider"]
```

**Diagram sources**
- [App.jsx:66-84](file://src/App.jsx#L66-L84)
- [NavigationBar.jsx:22-68](file://src/components/NavigationBar.jsx#L22-L68)
- [Admin.jsx:16-200](file://src/views/Admin.jsx#L16-L200)
- [AdminLogin.jsx:4-100](file://src/views/admin/AdminLogin.jsx#L4-L100)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

## Core Components
- App.jsx: Initializes the router, defines all routes, wraps UI with global content provider, and shows a loading modal while fetching initial data.
- NavigationBar.jsx: Provides a responsive Bootstrap navbar using React Router’s Link for navigation.
- Admin.jsx: Renders the admin panel and enforces password-based authentication before allowing edits.
- AdminLogin.jsx: Handles password submission to the backend and signals successful authentication to Admin.jsx.
- ContentContext.js: Exposes a React Context used by views to access site-wide content fetched at app startup.

Key responsibilities:
- Route registration and layout composition live in App.jsx.
- Consistent navigation and mobile toggling are handled by NavigationBar.jsx.
- Admin protection is implemented in Admin.jsx with a login overlay from AdminLogin.jsx.
- Global content is provided via ContentContext.js and consumed by views like Home.jsx.

**Section sources**
- [App.jsx:20-92](file://src/App.jsx#L20-L92)
- [NavigationBar.jsx:9-70](file://src/components/NavigationBar.jsx#L9-L70)
- [Admin.jsx:16-200](file://src/views/Admin.jsx#L16-L200)
- [AdminLogin.jsx:4-100](file://src/views/admin/AdminLogin.jsx#L4-L100)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

## Architecture Overview
At runtime, App.jsx creates a BrowserRouter, renders a shared NavigationBar, and maps URL paths to page components. Public routes render standard view components; the admin route renders a protected panel that requires a password before editing content.

```mermaid
sequenceDiagram
participant User as "User"
participant Router as "React Router (App.jsx)"
participant NavBar as "NavigationBar.jsx"
participant View as "View Component"
participant Admin as "Admin.jsx"
participant Login as "AdminLogin.jsx"
User->>Router : Navigate to "/events"
Router-->>NavBar : Render Navbar
Router-->>View : Render Events page
Note over View : Uses ContentContext for data
User->>Router : Navigate to "/admin"
Router-->>Admin : Render Admin panel
Admin->>Login : Show password prompt if not authenticated
Login->>Admin : onAuthenticated(password)
Admin-->>User : Allow editing after auth
```

**Diagram sources**
- [App.jsx:66-84](file://src/App.jsx#L66-L84)
- [NavigationBar.jsx:22-68](file://src/components/NavigationBar.jsx#L22-L68)
- [Admin.jsx:16-200](file://src/views/Admin.jsx#L16-L200)
- [AdminLogin.jsx:4-100](file://src/views/admin/AdminLogin.jsx#L4-L100)

## Detailed Component Analysis

### Route Configuration in App.jsx
- Router setup: Uses BrowserRouter to enable client-side routing.
- Public routes:
  - "/" → Home
  - "/events" → Events
  - "/performances" → Performances
  - "/resources" → Resources
  - "/gallery" → Gallery
  - "/faqs" → Faqs
  - "/assistant" → Assistant
  - "/about" → About
- Protected route:
  - "/admin" → Admin (requires password via AdminLogin)

Data flow:
- On mount, App.jsx fetches site gist content and updates visit count, then renders the rest of the app inside a ContentContext.Provider.
- All views receive content through this context.

```mermaid
flowchart TD
Start(["App Mount"]) --> Fetch["Fetch gist + update visitCount"]
Fetch --> Ready{"Data loaded?"}
Ready --> |No| Loading["Show LoadingModal"]
Ready --> |Yes| Provide["Provide ContentContext"]
Provide --> Router["Render Router + Routes"]
Router --> Public["Public Pages"]
Router --> AdminRoute["/admin -> Admin.jsx"]
AdminRoute --> AuthCheck{"Authenticated?"}
AuthCheck --> |No| Prompt["AdminLogin.jsx"]
AuthCheck --> |Yes| Edit["Admin Editors"]
```

**Diagram sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)
- [Admin.jsx:16-200](file://src/views/Admin.jsx#L16-L200)
- [AdminLogin.jsx:4-100](file://src/views/admin/AdminLogin.jsx#L4-L100)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)

### NavigationBar.jsx: Shared Navigation
- Uses React Bootstrap Navbar with a collapsible menu for mobile devices.
- Links use React Router’s Link to navigate without full page reloads.
- Brand link navigates to "/", and other links point to public routes.

Behavior:
- Responsive toggle controlled by Bootstrap’s Navbar.Toggle/Collapse.
- Styling applied inline for font family and weights.

```mermaid
flowchart TD
NavBar["NavigationBar.jsx"] --> Brand["Link to /"]
NavBar --> Events["Link to /events"]
NavBar --> Performances["Link to /performances"]
NavBar --> Gallery["Link to /gallery"]
NavBar --> FAQs["Link to /faqs"]
NavBar --> About["Link to /about"]
```

**Diagram sources**
- [NavigationBar.jsx:22-68](file://src/components/NavigationBar.jsx#L22-L68)

**Section sources**
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)

### Admin Route Protection Mechanism
- Admin.jsx maintains local state for authentication and displays AdminLogin.jsx when unauthenticated.
- AdminLogin.jsx submits the password to the backend endpoint and calls onAuthenticated upon success.
- After authentication, Admin.jsx allows saving changes via a POST to the backend.

```mermaid
sequenceDiagram
participant Admin as "Admin.jsx"
participant Login as "AdminLogin.jsx"
participant API as "Backend /api/admin-auth"
Admin->>Login : Render when !authenticated
Login->>API : POST { password }
API-->>Login : { authenticated : true/false }
alt Success
Login->>Admin : onAuthenticated(password)
Admin->>Admin : setAuthenticated(true), store password
else Failure
Login->>Login : setError("Incorrect password")
end
```

**Diagram sources**
- [Admin.jsx:16-200](file://src/views/Admin.jsx#L16-L200)
- [AdminLogin.jsx:4-100](file://src/views/admin/AdminLogin.jsx#L4-L100)

**Section sources**
- [Admin.jsx:1-201](file://src/views/Admin.jsx#L1-L201)
- [AdminLogin.jsx:1-101](file://src/views/admin/AdminLogin.jsx#L1-L101)

### Integration With Global State Management
- ContentContext.js exposes a React Context for site-wide content.
- App.jsx fetches content once and provides it to all descendants.
- Views consume context to render dynamic content. Example: Home.jsx reads context.home and displays title/subtitle.

```mermaid
classDiagram
class ContentContext {
+value : object
}
class App {
+fetchData()
+render()
}
class Home {
+useContext(ContentContext)
}
App --> ContentContext : "Provider"
Home --> ContentContext : "Consumer"
```

**Diagram sources**
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)
- [App.jsx:20-92](file://src/App.jsx#L20-L92)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

**Section sources**
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)
- [App.jsx:20-92](file://src/App.jsx#L20-L92)
- [Home.jsx:1-73](file://src/views/Home.jsx#L1-L73)

### Programmatic Navigation, Route Parameters, and Nested Routing
- Programmatic navigation: The current implementation uses declarative <Link> elements in NavigationBar.jsx. To navigate programmatically, import useNavigate from react-router-dom and call navigate("/path") within event handlers or effects.
- Route parameters: Add dynamic segments to routes in App.jsx (e.g., path="/events/:id") and read them in the target view using useParams from react-router-dom.
- Nested routing: Wrap child routes under a parent route element and define nested <Route> entries to create sub-navigation within a section.

[No sources needed since this section provides general guidance]

### SEO Considerations for Client-Side Routing
- Client-side routing does not change server-rendered HTML per route. For better SEO, ensure:
  - Each route has meaningful titles and meta tags.
  - Server-side rendering or static pre-rendering is considered for critical pages.
  - Use canonical URLs and structured data where applicable.

[No sources needed since this section provides general guidance]

### Lazy Loading and Code Splitting
- Current routes are statically imported in App.jsx, meaning all view components load together.
- To optimize bundle size, replace static imports with React.lazy and wrap with Suspense for each route. Vite supports dynamic imports out of the box.

[No sources needed since this section provides general guidance]

## Dependency Analysis
Routing depends on:
- React Router DOM for BrowserRouter, Routes, Route, and Link.
- React Bootstrap for Navbar styling and responsiveness.
- ContentContext for providing site-wide content to views.

```mermaid
graph LR
RR["react-router-dom"] --> App["App.jsx"]
RR --> NavBar["NavigationBar.jsx"]
RB["react-bootstrap"] --> NavBar
CC["ContentContext.js"] --> App
CC --> Views["Views (e.g., Home.jsx)"]
```

**Diagram sources**
- [App.jsx:3-18](file://src/App.jsx#L3-L18)
- [NavigationBar.jsx:1-4](file://src/components/NavigationBar.jsx#L1-L4)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

**Section sources**
- [App.jsx:1-92](file://src/App.jsx#L1-L92)
- [NavigationBar.jsx:1-73](file://src/components/NavigationBar.jsx#L1-L73)
- [ContentContext.js:1-5](file://src/utils/ContentContext.js#L1-L5)

## Performance Considerations
- Initial data fetching: App.jsx fetches gist content and updates visit count before rendering the main UI, showing a LoadingModal during this time.
- Bundle size: Static imports mean all views are bundled together. Consider lazy loading for large views to reduce initial payload.
- Build tooling: Vite config loads environment variables and adds a local API middleware during development. Production builds benefit from Vite’s default optimizations.

Recommendations:
- Implement React.lazy and Suspense around heavy route components.
- Defer non-critical network requests until after first paint.
- Keep NavigationBar lightweight and avoid unnecessary re-renders.

**Section sources**
- [App.jsx:24-51](file://src/App.jsx#L24-L51)
- [App.jsx:53-86](file://src/App.jsx#L53-L86)
- [vite.config.js:1-30](file://vite.config.js#L1-L30)

## Troubleshooting Guide
Common issues and resolutions:
- Admin login fails:
  - Verify the backend endpoint responds with { authenticated: true } on success.
  - Ensure the password matches the configured value.
  - Check error messages displayed by AdminLogin.jsx.
- Save changes fail:
  - Confirm the save function posts updated content and password to the backend.
  - Inspect alert messages rendered by Admin.jsx after save attempts.
- Navigation not updating:
  - Ensure Link components are used for navigation.
  - Verify route paths match those defined in App.jsx.

**Section sources**
- [AdminLogin.jsx:8-32](file://src/views/admin/AdminLogin.jsx#L8-L32)
- [Admin.jsx:25-58](file://src/views/Admin.jsx#L25-L58)
- [App.jsx:71-81](file://src/App.jsx#L71-L81)

## Conclusion
The routing system centers on App.jsx, which defines public and protected routes and integrates a shared NavigationBar for consistent navigation. Admin access is gated by a simple password flow integrated into Admin.jsx and AdminLogin.jsx. Global content is provided via ContentContext and consumed by views. For improved performance and SEO, consider lazy loading route components and adding metadata for each route.