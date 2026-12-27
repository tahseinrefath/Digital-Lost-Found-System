"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ItemCard } from "@/components/ItemCard";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import { apiFetch } from "@/lib/api";
import type { DashboardPayload } from "@/types";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    apiFetch<DashboardPayload>("/api/dashboard")
      .then((payload) => {
        if (!cancelled) setData(payload);
      })
      .catch(() => {
        if (!cancelled) router.replace("/login");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, router]);

  const handleDelete = async (kind: "lost" | "found", id: number) => {
    await apiFetch(`/api/${kind}/${id}`, { method: "DELETE" });
    setData((prev) =>
      prev
        ? {
            ...prev,
            lost_items:
              kind === "lost"
                ? prev.lost_items.filter((item) => item.id !== id)
                : prev.lost_items,
            found_items:
              kind === "found"
                ? prev.found_items.filter((item) => item.id !== id)
                : prev.found_items,
          }
        : prev
    );
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-slate-900/75 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
        <div>
          <span className="font-script text-2xl font-bold text-gradient-sunset">
            Digital Lost &amp; Found
          </span>
          <h1 className="font-display text-gradient-aurora mt-1 text-3xl font-bold sm:text-4xl">
            {t("dashboard_title", "Dashboard")}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t("dashboard_subtitle", "Manage your lost and found reports.")}{" "}
            {data?.user?.name ? `— Welcome, ${data.user.name}` : ""}
          </p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-3xl shadow-[0_0_25px_rgba(99,102,241,0.2)]">
          ✨
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link
          href="/lost/report"
          className="group flex items-center justify-between rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-amber-400/50 hover:bg-amber-500/15"
        >
          <div>
            <span className="text-[11px] font-extrabold text-amber-300 uppercase">Lost Item</span>
            <h3 className="mt-0.5 text-base font-bold text-white">
              {t("report_lost_item", "Report Lost Item")}
            </h3>
          </div>
          <span className="text-2xl transition-transform duration-200 group-hover:scale-110">
            🔎
          </span>
        </Link>

        <Link
          href="/found/report"
          className="group flex items-center justify-between rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-emerald-400/50 hover:bg-emerald-500/15"
        >
          <div>
            <span className="text-[11px] font-extrabold text-emerald-300 uppercase">
              Found Item
            </span>
            <h3 className="mt-0.5 text-base font-bold text-white">
              {t("report_found_item", "Report Found Item")}
            </h3>
          </div>
          <span className="text-2xl transition-transform duration-200 group-hover:scale-110">
            📦
          </span>
        </Link>

        <Link
          href="/matches"
          className="group flex items-center justify-between rounded-2xl border border-indigo-400/25 bg-indigo-500/10 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-indigo-400/50 hover:bg-indigo-500/15"
        >
          <div>
            <span className="text-[11px] font-extrabold text-indigo-300 uppercase">
              Smart Matching
            </span>
            <h3 className="mt-0.5 text-base font-bold text-white">
              {t("view_matches", "View Possible Matches")}
            </h3>
          </div>
          <span className="text-2xl transition-transform duration-200 group-hover:scale-110">
            ✨
          </span>
        </Link>
      </section>

      {/* My Lost Items */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-gradient-sunset text-2xl font-bold">
              {t("my_lost_items", "My Lost Items")}
            </h2>
            <p className="text-sm text-slate-400">
              {t("my_lost_items_text", "Items you have reported as lost.")}
            </p>
          </div>
          <Link
            href="/lost/report"
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(6,182,212,0.25)] transition hover:from-cyan-400 hover:to-blue-500"
          >
            + Report Lost
          </Link>
        </div>

        {data && data.lost_items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.lost_items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                editHref={`/lost/edit?id=${item.id}`}
                onDelete={(id) => handleDelete("lost", id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/60 p-10 text-center backdrop-blur-md">
            <p className="font-bold text-white">{t("no_lost_items", "No Lost Items Yet")}</p>
            <p className="mt-1 text-sm text-slate-400">
              {t("no_lost_items_text", "No lost items have been reported yet.")}
            </p>
          </div>
        )}
      </section>

      {/* My Found Items */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-gradient-emerald text-2xl font-bold">
              {t("my_found_items", "My Found Items")}
            </h2>
            <p className="text-sm text-slate-400">
              {t("my_found_items_text", "Items you have reported as found.")}
            </p>
          </div>
          <Link
            href="/found/report"
            className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(16,185,129,0.25)] transition hover:from-emerald-400 hover:to-teal-500"
          >
            + Report Found
          </Link>
        </div>

        {data && data.found_items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.found_items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                editHref={`/found/edit?id=${item.id}`}
                onDelete={(id) => handleDelete("found", id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/60 p-10 text-center backdrop-blur-md">
            <p className="font-bold text-white">{t("no_found_items", "No Found Items Yet")}</p>
            <p className="mt-1 text-sm text-slate-400">
              {t("no_found_items_text", "No found items have been reported yet.")}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
