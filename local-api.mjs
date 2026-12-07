import { Buffer } from "node:buffer";

const routes = {
  "/api/get-gist": { method: "GET", load: () => import("./api/get-gist.js") },
  "/api/get-visitCount": {
    method: "GET",
    load: () => import("./api/get-visitCount.js"),
  },
  "/api/update-visitCount": {
    method: "GET",
    load: () => import("./api/update-visitCount.js"),
  },
  "/api/admin-auth": { method: "POST", load: () => import("./api/admin-auth.js") },
  "/api/update-gist": { method: "POST", load: () => import("./api/update-gist.js") },
  "/api/soft-refresh": { method: "POST", load: () => import("./api/soft-refresh.js") },
  "/api/hard-refresh": { method: "POST", load: () => import("./api/hard-refresh.js") },
};

const maxBodyBytes = 4 * 1024 * 1024;

export function localApiMiddleware(req, res, next) {
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (!pathname.startsWith("/api/") && pathname !== "/api") {
    next();
    return;
  }

  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (value) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(value));
    return res;
  };

  const route = Object.hasOwn(routes, pathname) ? routes[pathname] : null;
  if (!route) {
    res.status(404).json({ error: "API endpoint not found" });
    return;
  }
  if (req.method !== route.method) {
    res.setHeader("Allow", route.method);
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  async function handleRequest() {
    if (req.method === "POST") {
      if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
        res.status(415).json({ error: "Expected application/json" });
        return;
      }

      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size <= maxBodyBytes) chunks.push(chunk);
      }
      if (size > maxBodyBytes) {
        res.status(413).json({ error: "Request body is too large" });
        return;
      }
      try {
        req.body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        res.status(400).json({ error: "Invalid JSON" });
        return;
      }
      if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        res.status(400).json({ error: "Expected a JSON object" });
        return;
      }
    }

    const { default: handler } = await route.load();
    await handler(req, res);
  }

  handleRequest().catch(() => {
    console.error("Local API request failed");
    if (!res.headersSent) {
      res.status(500).json({ error: "Local API request failed" });
    } else {
      res.end();
    }
  });
}
