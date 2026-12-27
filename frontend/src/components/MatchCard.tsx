"use client";

import type { Item, SmartMatch } from "@/types";

function MatchSide({ item, kind }: { item: Item | null; kind: "lost" | "found" }) {
  const isLost = kind === "lost";
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-slate-950/65 p-4 shadow-inner">
      <span
        className={`mb-3 inline-flex w-fit rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase ${
          isLost
            ? "border-amber-400/30 bg-amber-500/15 text-amber-300"
            : "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
        }`}
      >
        {isLost ? "🔎 Lost Item" : "📦 Found Item"}
      </span>

      <div className="mb-3 flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-900/90">
        {item?.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image_url}
            alt={item.item_name}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-4xl text-slate-600">📦</span>
        )}
      </div>

      <h3 className="font-display text-gradient-pearl text-lg font-bold">
        {item?.item_name || "Unknown item"}
      </h3>
      <div className="mt-2 space-y-1 text-xs text-slate-300">
        {item?.category && (
          <p>
            <strong className="text-slate-100">🏷️ Category:</strong> {item.category}
          </p>
        )}
        {item?.location && (
          <p>
            <strong className="text-slate-100">📍 Location:</strong> {item.location}
          </p>
        )}
        {isLost && item?.lost_date && (
          <p>
            <strong className="text-slate-100">📅 Lost Date:</strong> {item.lost_date}
          </p>
        )}
        {!isLost && item?.found_date && (
          <p>
            <strong className="text-slate-100">📅 Found Date:</strong> {item.found_date}
          </p>
        )}
        {item?.phone && (
          <p>
            <strong className="text-slate-100">📞 Contact:</strong>{" "}
            <a href={`tel:${item.phone}`} className="font-semibold text-cyan-300 hover:underline">
              {item.phone}
            </a>
          </p>
        )}
      </div>
      {item?.description && (
        <p className="mt-3 border-t border-white/10 pt-2 text-xs text-slate-400">
          {item.description}
        </p>
      )}
    </div>
  );
}

export function MatchCard({ match }: { match: SmartMatch }) {
  const levelBadge =
    match.match_level === "high"
      ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
      : match.match_level === "medium"
      ? "border-amber-400/35 bg-amber-500/15 text-amber-300"
      : "border-white/15 bg-white/5 text-slate-300";

  return (
    <article className="grid grid-cols-1 items-center gap-5 rounded-3xl border border-white/10 border-t-2 border-t-cyan-400/70 bg-slate-900/75 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-300 hover:border-cyan-400/30 lg:grid-cols-[1fr_140px_1fr]">
      <MatchSide item={match.lost_item} kind="lost" />

      <div className="flex flex-col items-center justify-center gap-3 py-2">
        <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-emerald-400/50 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
          <strong className="font-display text-gradient-emerald text-2xl font-bold">
            {Math.round(match.similarity)}%
          </strong>
          <span className="font-script text-sm font-bold text-emerald-300">
            Match
          </span>
        </div>
        <span className="font-mono text-xs font-semibold tracking-[0.22em] text-slate-500">VS</span>
        <span className={`rounded-full border px-3 py-1 text-xs font-bold ${levelBadge}`}>
          {match.match_label}
        </span>
      </div>

      <MatchSide item={match.found_item} kind="found" />
    </article>
  );
}
