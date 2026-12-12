import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  normalizeLanguage,
  setAppLanguage,
  syncDesktopLanguage,
  type AppLanguage,
} from "./index";

/**
 * Reads the active UI language and switches it. A switch from the language
 * picker is a manual choice, so it is the only path that persists.
 */
export function useAppLanguage() {
  const { i18n } = useTranslation();
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

  const changeLanguage = useCallback((next: AppLanguage) => {
    void setAppLanguage(next, { persist: true }).then(() =>
      syncDesktopLanguage(next)
    );
  }, []);

  return { language, changeLanguage };
}
