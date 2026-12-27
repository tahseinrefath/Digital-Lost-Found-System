"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MatchCard } from "@/components/MatchCard";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import { apiFetch } from "@/lib/api";
import type { SmartMatch } from "@/types";

export default function MatchesPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  const [matches, setMatches] = useState<SmartMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    apiFetch<{ matches: SmartMatch[] }>("/api/matches")
      .then((res) => setMatches(res.matches))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-400">
        Loading smart matches...
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl text-white shadow-[0_0_30px_rgba(99,102,241,0.35)]">
          ✨
        </div>
        <div>
          <span className="font-script text-2xl font-bold text-gradient-sunset">
            Smart Matching
          </span>
          <h1 className="font-display text-gradient-aurora text-3xl font-bold sm:text-4xl">
            {t("matches_title", "Possible Matches")}
          </h1>
          <p className="text-sm text-slate-400">
            {t(
              "matches_subtitle",
              "Possible matches between your lost items and reported found items."
            )}
          </p>
        </div>
      </div>

      {matches.length > 0 ? (
        <div className="space-y-6">
          {matches.map((match, idx) => (
            <MatchCard
              key={`${match.lost_item?.id}-${match.found_item?.id}-${idx}`}
              match={match}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-12 text-center shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <div className="text-4xl">🔍</div>
          <h2 className="mt-3 text-xl font-bold text-white">
            {t("no_matches", "No Matches Found")}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {t(
              "no_matches_text",
              "There are currently no possible matches for your reported items."
            )}
          </p>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          href="/dashboard"
          className="inline-block rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-white/10 hover:text-white"
        >
          ← {t("back_to_dashboard", "Back to Dashboard")}
        </Link>
      </div>
    </div>
  );
}
