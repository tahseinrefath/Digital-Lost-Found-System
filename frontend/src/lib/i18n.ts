import type { I18nPayload } from "@/types";
import ar from "@/translations/ar.json";
import de from "@/translations/de.json";
import en from "@/translations/en.json";
import es from "@/translations/es.json";
import fr from "@/translations/fr.json";
import hi from "@/translations/hi.json";
import ja from "@/translations/ja.json";
import kn from "@/translations/kn.json";
import ko from "@/translations/ko.json";
import ml from "@/translations/ml.json";
import ta from "@/translations/ta.json";
import te from "@/translations/te.json";
import zh from "@/translations/zh.json";

export const DEFAULT_LANGUAGE = "en";

export const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: "English",
  ta: "தமிழ்",
  hi: "हिन्दी",
  te: "తెలుగు",
  ml: "മലയാളം",
  kn: "ಕನ್ನಡ",
  fr: "Français",
  de: "Deutsch",
  es: "Español",
  ar: "العربية",
  ja: "日本語",
  zh: "中文",
  ko: "한국어",
};

export const RTL_LANGUAGES = new Set(["ar"]);

export const BUNDLED_TRANSLATIONS: Record<string, Record<string, string>> = {
  en,
  ta,
  hi,
  te,
  ml,
  kn,
  fr,
  de,
  es,
  ar,
  ja,
  zh,
  ko,
};

export function resolveLanguage(lang?: string | null): string {
  if (lang && lang in SUPPORTED_LANGUAGES) {
    return lang;
  }
  return DEFAULT_LANGUAGE;
}

export function getLocalI18nPayload(requestedLang?: string | null): I18nPayload {
  const language = resolveLanguage(requestedLang);
  const direction = RTL_LANGUAGES.has(language) ? "rtl" : "ltr";
  return {
    language,
    direction,
    languages: SUPPORTED_LANGUAGES,
    translations: BUNDLED_TRANSLATIONS[language] ?? BUNDLED_TRANSLATIONS[DEFAULT_LANGUAGE],
  };
}
