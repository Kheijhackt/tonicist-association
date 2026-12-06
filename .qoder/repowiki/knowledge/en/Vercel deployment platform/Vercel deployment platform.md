---
kind: external_dependency
name: Vercel deployment platform
slug: vercel
category: external_dependency
category_hints:
    - vendor_identity
scope:
    - '**'
source_files:
    - vercel.json
---

The site is deployed on Vercel. `vercel.json` rewrites `/api/*` to the Node.js handlers and falls all other routes back to `index.html`, so the SPA shell is served from the same edge runtime as the API. The README states that production runs the handlers on Vercel while local dev proxies through Vite.