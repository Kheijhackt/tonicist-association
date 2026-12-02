---
kind: external_dependency
name: GitHub Gist as content store
slug: github-gist
category: external_dependency
category_hints:
    - vendor_identity
scope:
    - '**'
source_files:
    - api/get-gist.js
    - api/update-gist.js
    - src/utils/api.js
---

Admin editors persist page content to a GitHub Gist via `CONTENT_API`. Authentication uses `ADMIN_PASSWORD`, `GIST_ID`, and `GITHUB_TOKEN` (env-driven). The frontend reads/writes through the site's own `/api/*` handlers rather than calling Gist directly, keeping credentials out of the browser bundle.