export interface OpenSunsamaRuntimeConfig {
  apiUrl?: string;
  wsUrl?: string;
}

declare global {
  interface Window {
    __OPEN_SUNSAMA_CONFIG__?: OpenSunsamaRuntimeConfig;
  }
}

const DEFAULT_API_URL = "http://localhost:3001";

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function readRuntimeConfig(): OpenSunsamaRuntimeConfig | undefined {
  if (typeof window === "undefined") return undefined;
  return window.__OPEN_SUNSAMA_CONFIG__;
}

/**
 * Resolve the API base URL.
 * Precedence: runtime `/config.js` (`window.__OPEN_SUNSAMA_CONFIG__.apiUrl`) ->
 * build-time `VITE_API_URL` -> `fallback` (default `http://localhost:3001`).
 */
export function getApiUrl(fallback = DEFAULT_API_URL): string {
  const runtime = readRuntimeConfig()?.apiUrl?.trim();
  if (runtime) return trimTrailingSlash(runtime);
  const buildTime = import.meta.env.VITE_API_URL?.trim();
  if (buildTime) return trimTrailingSlash(buildTime);
  return trimTrailingSlash(fallback);
}

/**
 * Resolve the WebSocket base URL.
 * Precedence: runtime `wsUrl` -> runtime `apiUrl` (http->ws, https->wss) ->
 * build-time `VITE_WS_URL` -> `getApiUrl()` (http->ws, https->wss).
 */
export function getWsUrl(): string {
  const runtime = readRuntimeConfig();
  const runtimeWs = runtime?.wsUrl?.trim();
  if (runtimeWs) return trimTrailingSlash(runtimeWs);
  const runtimeApi = runtime?.apiUrl?.trim();
  if (runtimeApi) return trimTrailingSlash(runtimeApi).replace(/^http/, "ws");
  const buildTimeWs = import.meta.env.VITE_WS_URL?.trim();
  if (buildTimeWs) return trimTrailingSlash(buildTimeWs);
  return getApiUrl().replace(/^http/, "ws");
}
