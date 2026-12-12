import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import zhCN from "./locales/zh-CN.json";

export const SUPPORTED_LANGUAGES = ["en", "zh-CN"] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** Only a manual selection is ever written to storage. */
export const LANGUAGE_STORAGE_KEY = "opensunsama.locale";

const CHINESE_LANGUAGE_TAG = /^zh(?:-|$)/i;

export function normalizeLanguage(tag: string | null | undefined): AppLanguage {
  return tag && CHINESE_LANGUAGE_TAG.test(tag.trim()) ? "zh-CN" : "en";
}

export function getStoredLanguage(): AppLanguage | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "en" || stored === "zh-CN") return stored;
  } catch {
    // Storage can be unavailable (private mode, disabled cookies).
  }
  return null;
}

export function detectBrowserLanguage(): AppLanguage {
  if (typeof navigator === "undefined") return "en";
  const preferred =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages[0]
      : navigator.language;
  return normalizeLanguage(preferred);
}

/** Manual choice first, then the browser's preferred language. Never persisted. */
export function resolveInitialLanguage(): AppLanguage {
  return getStoredLanguage() ?? detectBrowserLanguage();
}

const initialLanguage = resolveInitialLanguage();

if (typeof document !== "undefined") {
  document.documentElement.lang = initialLanguage;
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    "zh-CN": { translation: zhCN },
  },
  lng: initialLanguage,
  fallbackLng: "en",
  supportedLngs: [...SUPPORTED_LANGUAGES],
  defaultNS: "translation",
  interpolation: {
    // React escapes rendered text; translations may contain plain quotes.
    escapeValue: false,
  },
  initAsync: false,
  returnNull: false,
});

/**
 * Switch the UI language. `persist` is only true for a manual selection, so
 * automatic browser detection never becomes a stored preference.
 */
export async function setAppLanguage(
  language: AppLanguage,
  options: { persist?: boolean } = {}
): Promise<void> {
  if (options.persist && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // The in-memory switch still works when storage is unavailable.
    }
  }

  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
  }

  await i18n.changeLanguage(language);
}

/** Native menu labels live in the desktop shell; keep them in sync. */
export async function syncDesktopLanguage(language: AppLanguage): Promise<void> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return;
  }

  try {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("set_app_language", { language });
  } catch {
    // Older desktop builds do not have the command yet.
  }
}

export { initialLanguage };
export default i18n;
