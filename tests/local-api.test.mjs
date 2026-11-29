import assert from "node:assert/strict";
import { createServer as createHttpServer } from "node:http";
import process from "node:process";
import { after, before, test } from "node:test";
import { createServer as createViteServer } from "vite";

let upstream;
let vite;
let baseUrl;
const upstreamPaths = [];

before(async () => {
  upstream = createHttpServer((req, res) => {
    upstreamPaths.push(req.url);
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(req.url === "/content" ? { home: { title: "Test" } } : { value: 7 }));
  });
  await new Promise((resolve) => upstream.listen(0, "127.0.0.1", resolve));
  const upstreamUrl = `http://127.0.0.1:${upstream.address().port}`;
  process.env.CONTENT_API = `${upstreamUrl}/content`;
  process.env.GET_VISIT_COUNT_API = `${upstreamUrl}/count`;
  process.env.UPDATE_VISIT_COUNT_API = `${upstreamUrl}/increment`;
  process.env.ADMIN_PASSWORD = "test-password";

  vite = await createViteServer({
    configFile: "vite.config.js",
    logLevel: "silent",
    server: { host: "127.0.0.1", port: 0 },
  });
  await vite.listen();
  baseUrl = `http://127.0.0.1:${vite.httpServer.address().port}`;
});

after(async () => {
  if (vite) await vite.close();
  if (upstream) await new Promise((resolve) => upstream.close(resolve));
});

test("local API uses configured upstreams and preserves JSON contracts", async () => {
  const content = await fetch(`${baseUrl}/api/get-gist?timestamp=123`);
  assert.equal(content.status, 200);
  assert.deepEqual(await content.json(), { home: { title: "Test" } });

  for (const route of ["get-visitCount", "update-visitCount"]) {
    const response = await fetch(`${baseUrl}/api/${route}`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { value: 7 });
  }
  assert.deepEqual(upstreamPaths, ["/content", "/count", "/increment"]);
});

test("local API handles authenticated and invalid requests safely", async () => {
  const post = (path, body) =>
    fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });

  let response = await post("/api/admin-auth", JSON.stringify({ password: "test-password" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { authenticated: true });

  response = await post("/api/admin-auth", "{}");
  assert.equal(response.status, 401);
  delete process.env.ADMIN_PASSWORD;
  response = await post("/api/admin-auth", "{}");
  assert.equal(response.status, 401);
  process.env.ADMIN_PASSWORD = "test-password";
  response = await post("/api/update-gist", JSON.stringify({ password: "wrong", content: {} }));
  assert.equal(response.status, 401);
  response = await post("/api/admin-auth", "{");
  assert.equal(response.status, 400);
  response = await post("/api/admin-auth", "null");
  assert.equal(response.status, 400);
  response = await post("/api/admin-auth", JSON.stringify({ value: "x".repeat(4 * 1024 * 1024) }));
  assert.equal(response.status, 413);
  response = await fetch(`${baseUrl}/api/get-gist`, { method: "POST" });
  assert.equal(response.status, 405);
  response = await fetch(`${baseUrl}/api/get-gist.js`);
  assert.equal(response.status, 404);
  assert.match(response.headers.get("content-type"), /application\/json/);
});
