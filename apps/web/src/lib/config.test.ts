import { afterEach, describe, expect, it, vi } from "vitest";
import { getApiUrl, getWsUrl, type OpenSunsamaRuntimeConfig } from "./config";

const originalWindow = globalThis.window;

function setRuntimeConfig(config: OpenSunsamaRuntimeConfig | undefined) {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: { __OPEN_SUNSAMA_CONFIG__: config },
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  if (originalWindow === undefined) {
    delete (globalThis as { window?: unknown }).window;
  } else {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      writable: true,
      value: originalWindow,
    });
  }
});

describe("runtime web config", () => {
  it("prefers runtime window.__OPEN_SUNSAMA_CONFIG__.apiUrl over VITE_API_URL", () => {
    vi.stubEnv("VITE_API_URL", "https://baked.example.com");
    setRuntimeConfig({ apiUrl: "https://runtime.example.com/" });

    expect(getApiUrl()).toBe("https://runtime.example.com");
  });

  it("falls back to VITE_API_URL when runtime config is empty", () => {
    vi.stubEnv("VITE_API_URL", "https://baked.example.com/");
    setRuntimeConfig({});

    expect(getApiUrl()).toBe("https://baked.example.com");
  });

  it("falls back to the provided default when neither runtime nor build-time URL is set", () => {
    vi.stubEnv("VITE_API_URL", "");
    setRuntimeConfig({ apiUrl: "   " });

    expect(getApiUrl()).toBe("http://localhost:3001");
    expect(getApiUrl("https://api.opensunsama.com/")).toBe("https://api.opensunsama.com");
  });

  it("derives wsUrl from runtime apiUrl before build-time VITE_WS_URL", () => {
    vi.stubEnv("VITE_API_URL", "https://baked.example.com");
    vi.stubEnv("VITE_WS_URL", "wss://baked-ws.example.com");
    setRuntimeConfig({ apiUrl: "https://selfhosted.example.com/" });

    expect(getWsUrl()).toBe("wss://selfhosted.example.com");
  });

  it("uses explicit runtime wsUrl when provided", () => {
    setRuntimeConfig({
      apiUrl: "https://selfhosted.example.com",
      wsUrl: "wss://ws.selfhosted.example.com/",
    });

    expect(getWsUrl()).toBe("wss://ws.selfhosted.example.com");
  });

  it("falls back to VITE_WS_URL when no runtime config is set", () => {
    vi.stubEnv("VITE_API_URL", "https://baked.example.com");
    vi.stubEnv("VITE_WS_URL", "wss://baked-ws.example.com/");
    setRuntimeConfig({});

    expect(getWsUrl()).toBe("wss://baked-ws.example.com");
  });

  it("converts http fallback to ws when no ws env is configured", () => {
    vi.stubEnv("VITE_API_URL", "");
    vi.stubEnv("VITE_WS_URL", "");
    setRuntimeConfig(undefined);

    expect(getWsUrl()).toBe("ws://localhost:3001");
  });
});
