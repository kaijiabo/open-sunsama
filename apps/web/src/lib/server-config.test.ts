import { describe, expect, it } from "vitest";
import {
  buildRuntimeConfig,
  hasRuntimeConfig,
  injectConfigScript,
  renderConfigScript,
} from "./server-config";

describe("server runtime config", () => {
  it("builds an empty config when env vars are unset or blank", () => {
    const config = buildRuntimeConfig({ API_URL: "  ", WS_URL: "" });
    expect(config).toEqual({});
    expect(hasRuntimeConfig(config)).toBe(false);
    expect(renderConfigScript(config)).toBe("window.__OPEN_SUNSAMA_CONFIG__={};\n");
  });

  it("strips trailing slashes from API_URL and WS_URL", () => {
    const config = buildRuntimeConfig({
      API_URL: " https://api.tasks.example.com/// ",
      WS_URL: "wss://ws.tasks.example.com/",
    });
    expect(config).toEqual({
      apiUrl: "https://api.tasks.example.com",
      wsUrl: "wss://ws.tasks.example.com",
    });
    expect(hasRuntimeConfig(config)).toBe(true);
    expect(renderConfigScript(config)).toBe(
      'window.__OPEN_SUNSAMA_CONFIG__={"apiUrl":"https://api.tasks.example.com","wsUrl":"wss://ws.tasks.example.com"};\n'
    );
  });

  it("escapes HTML-sensitive characters in serialized config", () => {
    const script = renderConfigScript({
      apiUrl: "https://example.com/</script><script>alert(1)</script>&x",
    });
    expect(script).not.toContain("</script>");
    expect(script).toContain("\\u003c/script\\u003e");
    expect(script).toContain("\\u0026x");
  });

  it("injects the /config.js script tag before </head> without duplicating it", () => {
    const html = "<html><head><title>App</title></head><body><div id=\"root\"></div></body></html>";
    const injected = injectConfigScript(html);
    expect(injected).toContain('<script src="/config.js"></script>\n  </head>');
    expect(injectConfigScript(injected)).toBe(injected);
  });
});
