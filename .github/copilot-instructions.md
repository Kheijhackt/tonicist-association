# Tonicist Association Website

## Project Purpose

This repository contains the official Tonicist Association website. It is a client-rendered React application served by Vite and deployed to Vercel. The public site and its content-driven admin panel share one GitHub Gist JSON document as their source of truth.

## Project Map

- `src/main.jsx`: React entry point; mounts `App` under `React.StrictMode`.
- `src/App.jsx`: loads site content, increments the visit count, provides `ContentContext`, defines all client routes, and controls the global loading and announcement UI.
- `src/views/`: route-level pages. Keep page composition here and reusable UI in `src/components/`.
- `src/components/`: shared public-site components.
- `src/views/admin/components/`: editors for the Gist-backed content sections.
- `src/utils/ContentContext.js`: the app-wide content provider contract.
- `youtube-collection.mjs`: keyless YouTube helpers shared by the refresh pipeline — description fetching, chapter-timestamp parsing, and timestamped link building. Pure ESM, no React.
- `src/utils/linksCleaner.js`: Google Drive PDF/image URL conversion. Reuse these helpers instead of duplicating Drive-link parsing.
- `src/utils/faqAssistant.js`: the assistant's retrieval engine (normalize, stem, BM25, query-side synonym and idiom expansion, negation scope, confidence tiers). Pure ESM with no React, no `fetch` and no `?raw` import, so `node --test tests/faq-assistant.test.mjs` can run it directly; callers pass the extra-context text in.
- `src/styles/`: component-specific styles; `src/index.css` and `src/App.css` contain global styles.
- `ai-resources/ai-extra-context.txt`: curated assistant memory outside the Gist. One `## ` block is one retrievable memory; edits need a rebuild and redeploy, unlike Gist content edited from `/admin`. Imported with Vite's `?raw`.
- `api/`: Vercel serverless endpoints. Server secrets belong only here, never in `src/`.
- `local-api.mjs` and `vite.config.js`: Vite development-only adapter for the same API handlers; it loads server environment variables from `.env` without exposing them to the client.
- `public/`: Vite static assets.
- `index.html`: Vite SPA shell and metadata.
- `home.html` and `server.cjs`: legacy/local utilities, not the React production entry path. Do not assume they participate in deployed routing.
- `vercel.json`: `/api/*` function routing and SPA fallback to `index.html`.

## Technology and Commands

- JavaScript and JSX, not TypeScript.
- React 19 with functional components and hooks.
- React Router DOM 7 using `BrowserRouter`, `Routes`, and `Route`.
- Vite via the `npm:rolldown-vite` override.
- React Bootstrap/Bootstrap and MUI are installed. Existing components primarily use React Bootstrap and ordinary CSS/inline styles; follow the local style of the area being changed instead of introducing another UI approach.
- Styling uses global CSS variables, plain CSS, and some inline styles. There is no CSS-module or Tailwind setup.
- The local API adapter has focused Node.js tests in `tests/local-api.test.mjs`.

Use these commands from the repository root:

```text
npm install
npm run dev
npm run lint
npm run build
npm run preview
node --test tests/local-api.test.mjs
```

For changes to JavaScript or JSX, run at least `npm run lint` and `npm run build` unless the task is explicitly documentation-only or an environment limitation prevents it. Report any pre-existing unrelated failure rather than silently changing unrelated code.

## Runtime Architecture and Routing

`App` fetches `/api/get-gist?timestamp=${Date.now()}` before rendering the routed application. The timestamp intentionally bypasses stale content. It also calls `/api/update-visitCount` once on mount in `useEffect`. Vite's development server runs the API handlers locally with server-side `.env` values; Vercel handles them in production. Restart Vite after changing `.env`. Local requests use the configured live services, including counter updates and admin saves. React StrictMode can run development effects more than once, but production behavior should remain the goal.

All content consumers read from `ContentContext`. Do not replace this with duplicate global fetches unless the task specifically changes the architecture. Preserve the current loading gate: public routes should not assume content exists before the loading phase completes.

Public routes are:

- `/`: `Home`
- `/events`: `Events`
- `/performances`: `Performances`
- `/collection`: `Collection`
- `/resources`: `Resources`
- `/gallery`: `Gallery`
- `/faqs`: `Faqs`
- `/assistant`: `Assistant`
- `/about`: `About`
- `/admin`: `Admin`

When adding or renaming a route, inspect and update navigation in `src/components/NavigationBar.jsx`, the route declaration in `src/App.jsx`, and Vercel behavior as needed.

## Content Contract

The Gist-backed JSON is the public site's data model and must be treated as a compatibility contract. Current top-level sections are:

```text
announcements: { active, title, message }
home: { title, subtitle, backgroundImagePath }
events: { title, googleCalendarUrl, timerText, timerGoal }
performances: { title, videos[] }
collection: { title, items[] }
resources: { title, items[] }
gallery: { groupPhotos, funnyMoments }
faqs: { title, items[] }
about: { title, description, staff[] }
```

List-item shapes currently are:

```text
performances.videos[]: { videoId, title, date, description, pdfPath }
collection.items[]: { videoId, title, timestamp, length?, link }
resources.items[]: { textHeader, textContent, pdfPath }
gallery.groupPhotos and gallery.funnyMoments: { title, images[] }
gallery.*.images[]: { img, title, description }
faqs.items[]: { question, answer, pdfPath }
about.staff[]: { name, role, img }
```

`timerGoal` is an ISO-style datetime with a `+08:00` timezone suffix produced by `EventsEditor`. Preserve that behavior unless the event-time model is deliberately migrated. YouTube performance media uses a raw `videoId`, not a full watch URL. Optional PDF links are stored in `pdfPath` and rendered through the Google Drive conversion helper where appropriate.

`collection.items` is built from recap video descriptions and stores only `{ videoId, title, link }`: `link` is `https://www.youtube.com/watch?v=<videoId>&t=<seconds>s`, so the chapter start lives in the link rather than in a field. The card shows the title and opens the video at that moment; no duration is stored or displayed. Order is newest video first and start time ascending inside a video. Soft refresh matches entries by `${videoId}#${startSeconds}` read back out of the link, never deletes a stored entry and never changes a stored title or link, and adds only new keys; its one edit is dropping legacy `timestamp` / `length` / `lengthSeconds` fields (reported as `collection.prunedTimes`), which also counts as a write. When it writes, it re-normalises the stored order to that same newest-video-first, start-ascending shape. Hard refresh rebuilds the list but keeps a video's existing entries (pruned the same way) when its description could not be fetched. Programme Note and Group Screenshot chapters never become cards. The collage is a free-floating layout in `src/views/Collection.jsx`: absolutely positioned cards inside `.collection-canvas`, which is a plain sibling of the page heading rather than a bordered scroll box, sized from the canvas width with a gap that scales with it, and scrolled by the page itself.

When changing this schema, update all of the affected surfaces together: `App.jsx` or the relevant view, the reusable consumer, the matching admin editor, the assistant grounding if applicable, and the API/admin persistence assumptions. Prefer backward-compatible reads or an explicit migration instead of making the live Gist payload incompatible.

## Admin Workflow

The admin route holds a local copy of the fetched content and edits one section at a time. `Save All` sends the complete content object and the entered password to `/api/update-gist`. Keep editor props controlled and preserve immutable state updates, including nested `gallery` updates in `src/views/Admin.jsx`.

The admin password is verified by `/api/admin-auth`, then retained in React state for the later Gist save. The save endpoint must independently verify the password again. Never expose `ADMIN_PASSWORD`, `GITHUB_TOKEN`, or other secrets to client code, browser storage, or committed environment files.

The Gist update endpoint writes to the `tonicist-contents.json` file in the Gist identified by `GIST_ID`. Preserve the full-document save behavior unless a concurrency-safe partial-update design is implemented deliberately.

## Serverless API Contracts

Keep frontend requests relative (`/api/...`) so Vercel rewrites work in production.

- `GET /api/get-gist`: requires `CONTENT_API`; returns the complete content JSON.
- `POST /api/admin-auth`: accepts `{ password }`; checks `ADMIN_PASSWORD`.
- `POST /api/update-gist`: accepts `{ content, password }`; checks `ADMIN_PASSWORD`, `GIST_ID`, and `GITHUB_TOKEN`, then patches `tonicist-contents.json` in GitHub.
- `POST /api/soft-refresh`: accepts `{ password }`; appends new Drive and YouTube records (including `collection.items`) without deleting stored rows; it only fills an absent collection `length`. When it writes, the stored collection order is re-normalised.
- `POST /api/hard-refresh`: accepts `{ password }`; rebuilds the Drive/YouTube-backed arrays and the collection from their live sources.
- `GET /api/get-visitCount`: proxies `GET_VISIT_COUNT_API`.
- `GET /api/update-visitCount`: proxies `UPDATE_VISIT_COUNT_API`.

Serverless handlers use the Vercel-style `(req, res)` contract. Enforce the expected HTTP method, handle upstream HTTP failures, and return JSON. Validate request data at the server boundary. Do not trust client-side validation alone.

Environment variables used by the server are `CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, `DRIVE_PROGRAMME_NOTES_FOLDER_ID`, `DRIVE_GROUP_PHOTOS_FOLDER_ID`, `DRIVE_FUNNY_MOMENTS_FOLDER_ID`, and `YOUTUBE_CHANNEL_HANDLE`. Never print secret values in logs or errors. `.env` files, `.vercel`, `node_modules`, and `dist` are ignored and must not be committed.

## Assistant Behavior

The assistant runs entirely in the browser: `src/views/Assistant.jsx` indexes content through `src/utils/faqAssistant.js` and answers from it. There is no assistant API endpoint, no model provider, and no AI key anywhere in this project; do not reintroduce one.

Grounding is limited to three sources combined into one index: `faqs.items`, the `about` section (description paragraphs plus the staff roster, chunked in code), and `ai-resources/ai-extra-context.txt`. The Gist-backed sources stay fresh through `/admin`; the text file needs a redeploy.

Every reply is verbatim source text. When the evidence is weak the engine hedges or refuses with a fixed phrase from its own arrays rather than composing an answer, so an unmatched question must never produce invented facts. Assistant replies support safe Markdown rendering (without raw HTML); user messages remain plain text. Preserve this narrow knowledge scope unless the product requirement explicitly changes it.

The FAQ list page mounts `src/components/AskAIFab.jsx`, the only assistant entry point; the nav tab for `/assistant` stays hidden.

## UI and Styling Conventions

- Reuse the shared palette in `src/index.css`: `--green-primary`, `--green-secondary`, `--green-light`, `--green-dark`, `--white`, `--background`, `--text-dark`, `--border-color`, and `--shadow-soft`.
- The established visual language is Nunito typography, dark-green headings, pale backgrounds, white content cards, green controls, soft shadows, and modest radii.
- Global heading, button, input, textarea, image, link, and list behavior is defined in `src/index.css`; account for it before adding local overrides.
- Keep `.content` spacing and fixed musical-note background layering in mind when changing page layout. Background and modal layers use high or negative `z-index` values.
- Preserve responsive behavior with flex wrapping, Bootstrap breakpoints, `clamp()`, and focused media queries. Check desktop and mobile when changing layouts, modals, galleries, the chat, or the admin controls.
- Reuse `CollapsibleList` for FAQ/resource-style disclosure content, `DisplayGallery` for galleries, `RecitalCard`/`RecitalModal` for performances, and `DisplayAlert`/`LoadingModal` for status UI when their behavior fits.
- Avoid introducing a new component or state library for a small local problem. Extend the current component boundary first.

## Coding Conventions

- Use default exports for React components and named exports for utilities, following existing examples.
- Use functional components and hooks. Keep render-time values derived from props/context rather than duplicating them in state.
- Use camel-cased, capitalized filenames for React components (`NavigationBar.jsx`) and descriptive lowercase names for utility files.
- Preserve established prop and content field names. Avoid renaming persisted keys casually.
- Keep effects limited to synchronization and external side effects; do not hide rendering logic in them.
- Use immutable updates and stable list keys. Avoid indexes as keys when a stable content value is available.
- Keep API and external-link behavior in focused modules/components. Reuse `src/utils/api.js` or `linksCleaner.js` when appropriate instead of creating parallel helpers.
- Follow ESLint; do not disable rules without a concrete reason. The repository currently permits uppercase/underscore unused variables via its `no-unused-vars` ignore pattern.
- Comments should explain non-obvious constraints, not narrate straightforward JSX. Existing JSDoc is used on several helpers/components but is not required for trivial code.

## Change Discipline

- Make the smallest coherent change that fixes the root issue. Do not refactor unrelated UI or endpoint code just because it is nearby.
- Preserve user changes and untracked work. Inspect the relevant files before editing, especially files with generated-looking output or active local modifications.
- Treat `dist/`, lockfiles, `.vercel`, and environment files as generated or machine-managed. Do not hand-edit build output; update source and regenerate artifacts only when the task requires it.
- Validate the directly affected behavior first, then run lint/build for JavaScript/JSX changes. For UI changes, inspect both desktop and mobile behavior; for Gist schema or admin changes, verify every reader and editor involved.
- Beyond the local API adapter's focused Node.js tests, there is no general test suite. For high-risk changes, add focused tests when justified or document the validation gap.
- Whenever you make changes, briefly summarize what you changed in your final response.

## Keep These Instructions Current

Whenever a change adds, removes, or materially changes routes, the Gist schema, admin editors, API endpoints, environment variables, deployment architecture, build tooling, major dependencies, core UI conventions, data flow, or assistant grounding, update this file in the same change. Also update this file when implementation behavior becomes inconsistent with any statement here. Do not leave known discrepancies for a later task; revise the instructions so future prompts receive an accurate project map.

For small bug fixes or localized styling/content changes that do not alter project-wide contracts, no instructions update is needed. When instructions change, keep them concise, verified, and tied to the repository's actual implementation rather than desired future architecture.
