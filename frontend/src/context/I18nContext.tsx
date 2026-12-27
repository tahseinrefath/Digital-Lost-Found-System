"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { getLocalI18nPayload, SUPPORTED_LANGUAGES } from "@/lib/i18n";
import type { I18nPayload } from "@/types";

interface I18nContextValue {
  language: string;
  direction: "ltr" | "rtl";
  languages: Record<string, string>;
  t: (key: string, fallback?: string) => string;
  setLanguage: (lang: string) => Promise<void>;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function applyDocumentLanguage(language: string, direction: "ltr" | "rtl") {
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<I18nPayload>(() => getLocalI18nPayload("en"));

  useEffect(() => {
    let cancelled = false;
    const saved =
      typeof window !== "undefined" ? localStorage.getItem("preferred_language") : null;
    const query = saved ? `?lang=${encodeURIComponent(saved)}` : "";

    apiFetch<I18nPayload>(`/api/i18n${query}`)
      .then((payload) => {
        if (cancelled) return;
        const local = getLocalI18nPayload(payload.language);
        const merged: I18nPayload = {
          language: local.language,
          direction: payload.direction || local.direction,
          languages: { ...SUPPORTED_LANGUAGES, ...payload.languages },
          translations: { ...local.translations, ...payload.translations },
        };
        setState(merged);
        applyDocumentLanguage(merged.language, merged.direction);
      })
      .catch(() => {
        if (cancelled || !saved) return;
        const local = getLocalI18nPayload(saved);
        setState(local);
        applyDocumentLanguage(local.language, local.direction);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const setLanguage = useCallback(async (lang: string) => {
    const local = getLocalI18nPayload(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("preferred_language", local.language);
    }
    applyDocumentLanguage(local.language, local.direction);
    setState(local);

    try {
      const res = await apiFetch<Omit<I18nPayload, "languages">>("/api/i18n/language", {
        method: "POST",
        body: JSON.stringify({ language: local.language }),
      });
      const synced = getLocalI18nPayload(res.language);
      applyDocumentLanguage(synced.language, res.direction || synced.direction);
      setState((prev) => ({
        ...prev,
        language: synced.language,
        direction: res.direction || synced.direction,
        translations: { ...synced.translations, ...res.translations },
      }));
    } catch {
      // Backend offline or static mode: local language switch remains active
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => state.translations[key] ?? fallback ?? key,
    [state.translations]
  );

  return (
    <I18nContext.Provider
      value={{
        language: state.language,
        direction: state.direction,
        languages: state.languages,
        t,
        setLanguage,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
