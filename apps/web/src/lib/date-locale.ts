import { enUS, zhCN, type Locale } from "date-fns/locale";
import i18n, { normalizeLanguage } from "@/i18n";

/**
 * date-fns locale for the active UI language. Read at call time (not module
 * load) so switching languages re-renders dates immediately.
 */
export function getDateLocale(): Locale {
  const language = i18n.resolvedLanguage ?? i18n.language;
  return normalizeLanguage(language) === "zh-CN" ? zhCN : enUS;
}
