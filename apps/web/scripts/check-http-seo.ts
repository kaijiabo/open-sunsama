import assert from "node:assert/strict";
import path from "node:path";

const child = Bun.spawn([process.execPath, "server.ts"], {
  cwd: path.resolve(import.meta.dir, ".."),
  env: { ...process.env, PORT: "0", API_URL: "", WS_URL: "" },
  stdout: "pipe",
  stderr: "inherit",
});
try {
  const reader = child.stdout.getReader();
  const first = await reader.read();
  const port = new TextDecoder().decode(first.value).match(/on port (\d+)/)?.[1];
  assert.ok(port, "Server must start and report its port");
  reader.releaseLock();
  const origin = `http://localhost:${port}`;
  const get = (url: string, headers?: HeadersInit) => fetch(origin + url, { redirect: "manual", ...(headers ? { headers } : {}) });
  const health = await get("/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
  assert.match(health.headers.get("x-robots-tag") ?? "", /noindex/);
  for (const pathname of ["/", "/docs", "/docs/mcp/overview", "/alternative/sunsama", "/download"]) {
    const response = await get(pathname);
    assert.equal(response.status, 200, pathname);
    assert.equal(response.headers.get("x-robots-tag"), null, pathname);
    assert.match(await response.text(), /<div id="root"><div data-prerendered>[\s\S]*<h1/);
  }
  for (const pathname of ["/missing-seo-test", "/docs/missing-seo-test", "/blog/missing-seo-test", "/missing.js", "/landing/missing.webp", "/blog-media/missing.mp4"]) {
    const response = await get(pathname);
    assert.equal(response.status, 404, pathname);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/, pathname);
  }
  for (const pathname of ["/app", "/app/calendar", "/login", "/register", "/oauth/consent", "/reset-password?token=test"]) {
    const response = await get(pathname);
    assert.equal(response.status, 200, pathname);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/, pathname);
  }
  for (const [pathname, location, status] of [
    ["/docs/", "/docs", 308],
    ["/docs/mcp/overview.html?source=test", "/docs/mcp/overview?source=test", 308],
    ["/index.html", "/", 308],
    ["/free-time-blocking-app?source=test", "/features/time-blocking?source=test", 301],
    ["/blog/best-free-sunsama-alternatives", "/blog/best-sunsama-alternatives", 301],
    ["/blog/best-free-daily-planner-apps/", "/blog/best-daily-planner-apps", 301],
  ] as const) {
    const response = await get(pathname);
    assert.equal(response.status, status, pathname);
    assert.equal(response.headers.get("location"), location, pathname);
  }
  // Safari media seeking and compressed HTML must retain their HTTP behavior.
  const partial = await get("/robots.txt", { Range: "bytes=0-9", "Accept-Encoding": "identity" });
  assert.equal(partial.status, 206);
  assert.equal((await partial.arrayBuffer()).byteLength, 10);
  const missingRange = await get("/missing-seo-test", { Range: "bytes=0-9", "Accept-Encoding": "identity" });
  assert.equal(missingRange.status, 404);
  const compressed = await get("/docs", { "Accept-Encoding": "gzip" });
  assert.equal(compressed.headers.get("content-encoding"), "gzip");
  assert.equal(compressed.headers.get("vary"), "Accept-Encoding");
  assert.match(await compressed.text(), /Open Sunsama Documentation/);
  const font = await get("/fonts/geist-regular.woff2");
  assert.equal(font.status, 200);
  assert.equal(new TextDecoder().decode((await font.arrayBuffer()).slice(0, 4)), "wOF2");

  // Default server (no runtime API_URL): /config.js returns {} and HTML stays free of extra script tags.
  const emptyConfig = await get("/config.js");
  assert.equal(emptyConfig.status, 200);
  assert.match(emptyConfig.headers.get("content-type") ?? "", /javascript/);
  assert.equal(emptyConfig.headers.get("cache-control"), "no-store");
  assert.match(emptyConfig.headers.get("x-robots-tag") ?? "", /noindex/);
  assert.equal(await emptyConfig.text(), "window.__OPEN_SUNSAMA_CONFIG__={};\n");
  assert.doesNotMatch(await (await get("/")).text(), /\/config\.js/);

  // Self-hosted server (runtime API_URL set): /config.js exposes it and HTML loads it before app scripts.
  const runtimeServer = Bun.spawn([process.execPath, "server.ts"], {
    cwd: path.resolve(import.meta.dir, ".."),
    env: { ...process.env, PORT: "0", API_URL: "https://api.selfhosted.example/", WS_URL: "" },
    stdout: "pipe",
    stderr: "inherit",
  });
  try {
    const runtimeReader = runtimeServer.stdout.getReader();
    const runtimeFirst = await runtimeReader.read();
    const runtimePort = new TextDecoder().decode(runtimeFirst.value).match(/on port (\d+)/)?.[1];
    assert.ok(runtimePort, "Runtime-configured server must start and report its port");
    runtimeReader.releaseLock();
    const runtimeOrigin = `http://localhost:${runtimePort}`;
    const runtimeConfig = await fetch(`${runtimeOrigin}/config.js`);
    assert.equal(runtimeConfig.status, 200);
    assert.equal(runtimeConfig.headers.get("cache-control"), "no-store");
    assert.equal(
      await runtimeConfig.text(),
      'window.__OPEN_SUNSAMA_CONFIG__={"apiUrl":"https://api.selfhosted.example"};\n'
    );
    const runtimeApp = await fetch(`${runtimeOrigin}/app`);
    assert.equal(runtimeApp.status, 200);
    assert.match(await runtimeApp.text(), /<script src="\/config\.js"><\/script>\s*<\/head>/);
  } finally {
    runtimeServer.kill();
    await runtimeServer.exited;
  }

  console.log("HTTP SEO checks passed: public pages, 404s, private routes, redirects, ranges, gzip and runtime config");
} finally {
  child.kill();
  await child.exited;
}
