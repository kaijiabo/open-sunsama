/**
 * Runtime configuration helpers for the production static server (`server.ts`).
 *
 * Self-hosted containers pass `API_URL` (and optionally `WS_URL`) at container
 * start instead of rebuilding the frontend. `server.ts` exposes those values
 * via `/config.js` and injects `<script src="/config.js"></script>` into HTML
 * responses only when at least one runtime setting is configured, so the
 * hosted site (which bakes `VITE_API_URL` at build time) pays no extra request.
 */

export interface RuntimeConfig {
  apiUrl?: string;
  wsUrl?: string;
}

const CONFIG_SCRIPT_TAG = '<script src="/config.js"></script>';

function normalizeUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/\/+$/, "");
}

export function buildRuntimeConfig(
  env: Record<string, string | undefined>
): RuntimeConfig {
  const config: RuntimeConfig = {};
  const apiUrl = normalizeUrl(env.API_URL);
  const wsUrl = normalizeUrl(env.WS_URL);
  if (apiUrl) config.apiUrl = apiUrl;
  if (wsUrl) config.wsUrl = wsUrl;
  return config;
}

export function hasRuntimeConfig(config: RuntimeConfig): boolean {
  return Boolean(config.apiUrl || config.wsUrl);
}

export function renderConfigScript(config: RuntimeConfig): string {
  const json = JSON.stringify(config)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return `window.__OPEN_SUNSAMA_CONFIG__=${json};\n`;
}

export function injectConfigScript(html: string): string {
  if (html.includes(CONFIG_SCRIPT_TAG)) return html;
  return html.replace(/<\/head>/i, () => `    ${CONFIG_SCRIPT_TAG}\n  </head>`);
}
