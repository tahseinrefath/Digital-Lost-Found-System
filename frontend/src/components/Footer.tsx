"use client";

import { useI18n } from "@/context/I18nContext";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-slate-950/80 py-8 text-center backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4">
        <p className="font-script text-2xl font-bold text-gradient-aurora">
          &copy; 2026 Digital Lost &amp; Found System
        </p>
        <p className="mt-1.5 text-xs tracking-wide text-slate-300/80">
          {t("footer_text", "Helping people find their lost belongings.")}
        </p>
      </div>
    </footer>
  );
}
