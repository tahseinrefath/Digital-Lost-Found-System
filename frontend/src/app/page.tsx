"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemCard } from "@/components/ItemCard";
import { MatchCard } from "@/components/MatchCard";
import { useI18n } from "@/context/I18nContext";
import { apiFetch } from "@/lib/api";
import type { HomePayload } from "@/types";

export default function HomePage() {
  const { t } = useI18n();
  const [data, setData] = useState<HomePayload>({
    lost_items: [],
    found_items: [],
    smart_matches: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<HomePayload>("/api/home")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in-up">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 px-4 py-16 text-center sm:py-24">
        <div className="mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-4 py-1.5 shadow-[0_0_25px_rgba(192,132,252,0.18)] backdrop-blur-md">
            <span className="font-script text-lg font-bold text-gradient-sunset">
              🔎 Digital Lost &amp; Found
            </span>
          </span>
          <h1 className="font-display text-gradient-aurora mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {t("hero_title", "Digital Lost & Found System")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300/95 sm:text-lg">
            {t(
              "hero_text",
              "A simple and smart way to report lost items, report found items, and find possible matches."
            )}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/lost/report"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(6,182,212,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_14px_36px_rgba(6,182,212,0.45)]"
            >
              🔍 {t("report_lost_item", "Report Lost Item")}
            </Link>
            <Link
              href="/found/report"
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(16,185,129,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-400 hover:to-teal-500 hover:shadow-[0_14px_36px_rgba(16,185,129,0.42)]"
            >
              📦 {t("report_found_item", "Report Found Item")}
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-10 text-center">
          <span className="font-script text-2xl font-bold text-gradient-sunset">
            How It Works
          </span>
          <h2 className="font-display text-gradient-aurora mt-1 text-3xl font-bold sm:text-4xl">
            Find What Matters
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-400/35">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/15 text-2xl">
              🔍
            </div>
            <h3 className="text-lg font-bold text-white">
              {t("feature_report_lost_title", "Report Lost Item")}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {t(
                "feature_report_lost_text",
                "Report an item you have lost with its details and image."
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-400/35">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/15 text-2xl">
              📦
            </div>
            <h3 className="text-lg font-bold text-white">
              {t("feature_report_found_title", "Report Found Item")}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {t(
                "feature_report_found_text",
                "Report an item you found so the owner can recover it."
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-400/35">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 text-2xl">
              ✨
            </div>
            <h3 className="text-lg font-bold text-white">
              {t("feature_smart_match_title", "Smart Matching")}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {t(
                "feature_smart_match_text",
                "Our matching system compares reports to identify possible matches."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Latest Lost Items */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-xl">
            🔎
          </div>
          <div>
            <h2 className="font-display text-gradient-sunset text-2xl font-bold">
              {t("latest_lost_items", "Recently Reported Lost Items")}
            </h2>
            <p className="text-sm text-slate-400">
              {t("latest_lost_items_text", "Recently reported items that have been lost.")}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading items...</p>
        ) : data.lost_items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.lost_items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/60 p-10 text-center backdrop-blur-md">
            <p className="text-lg font-bold text-white">
              {t("no_lost_items", "No Lost Items Yet")}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {t("no_lost_items_text", "No lost items have been reported yet.")}
            </p>
          </div>
        )}
      </section>

      {/* Latest Found Items */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-xl">
            📦
          </div>
          <div>
            <h2 className="font-display text-gradient-emerald text-2xl font-bold">
              {t("latest_found_items", "Recently Reported Found Items")}
            </h2>
            <p className="text-sm text-slate-400">
              {t("latest_found_items_text", "Recently reported items that have been found.")}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading items...</p>
        ) : data.found_items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.found_items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/60 p-10 text-center backdrop-blur-md">
            <p className="text-lg font-bold text-white">
              {t("no_found_items", "No Found Items Yet")}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {t("no_found_items_text", "No found items have been reported yet.")}
            </p>
          </div>
        )}
      </section>

      {/* Smart Matches Preview */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xl text-white shadow-[0_0_24px_rgba(99,102,241,0.35)]">
              ✨
            </div>
            <div>
              <h2 className="font-display text-gradient-aurora text-2xl font-bold">Possible Matches</h2>
              <p className="text-sm text-slate-400">
                Our system compares reported lost and found items automatically.
              </p>
            </div>
          </div>
          <Link
            href="/matches"
            className="rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-2 text-sm font-bold text-indigo-300 transition hover:bg-indigo-500/25 hover:text-white"
          >
            View All Matches →
          </Link>
        </div>

        {data.smart_matches.length > 0 ? (
          <div className="space-y-6">
            {data.smart_matches.map((match, idx) => (
              <MatchCard
                key={`${match.lost_item?.id}-${match.found_item?.id}-${idx}`}
                match={match}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-10 text-center backdrop-blur-md">
            <p className="text-lg font-bold text-white">No Possible Matches Yet</p>
            <p className="mt-1 text-sm text-slate-400">
              Report a lost or found item with more details and our smart matching system will
              analyze them automatically.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
