"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import type { Item } from "@/types";

interface ItemCardProps {
  item: Item;
  editHref?: string;
  onDelete?: (id: number) => Promise<void>;
}

export function ItemCard({ item, editHref, onDelete }: ItemCardProps) {
  const { t } = useI18n();
  const [imgError, setImgError] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const statusStyles: Record<string, string> = {
    lost: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    found: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    matched: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
    claimed: "bg-slate-500/20 text-slate-300 border-white/15",
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    setDeleting(true);
    try {
      await onDelete(item.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-[0_18px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-400/35 hover:shadow-[0_24px_55px_rgba(6,182,212,0.16)]">
      {item.image_url && !imgError ? (
        <div className="h-52 w-full overflow-hidden bg-slate-950/70 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image_url}
            alt={item.item_name}
            onError={() => setImgError(true)}
            className="h-full w-full rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className="flex h-52 w-full items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 text-5xl text-slate-600">
          📦
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <h3 className="font-display text-gradient-pearl break-words text-xl font-bold">
            {item.item_name}
          </h3>
          <span
            className={`shrink-0 rounded-full border px-3 py-0.5 text-xs font-bold capitalize ${
              statusStyles[item.status] || "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            {item.status}
          </span>
        </div>

        <div className="mb-3 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-3 py-2">
          <span className="block text-[11px] font-bold text-slate-300">👤 Person Name</span>
          <span className="font-script text-base font-bold text-gradient-sunset">
            {item.reporter_name || "Unknown"}
          </span>
        </div>

        <div className="space-y-1.5 text-sm text-slate-300">
          {item.category && (
            <p>
              <strong className="text-slate-100">🏷️ {t("category_label", "Category")}:</strong>{" "}
              {item.category}
            </p>
          )}
          {item.location && (
            <p>
              <strong className="text-slate-100">📍 {t("location_label", "Location")}:</strong>{" "}
              {item.location}
            </p>
          )}
          {item.lost_date && (
            <p>
              <strong className="text-slate-100">📅 {t("date_lost_label", "Date Lost")}:</strong>{" "}
              {item.lost_date}
            </p>
          )}
          {item.found_date && (
            <p>
              <strong className="text-slate-100">
                📅 {t("date_found_label", "Date Found")}:
              </strong>{" "}
              {item.found_date}
            </p>
          )}
        </div>

        {item.phone && (
          <div className="my-3 flex items-center gap-3 rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/20 text-base">
              📞
            </div>
            <div>
              <span className="block text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                Contact Number
              </span>
              <a
                href={`tel:${item.phone}`}
                className="font-mono text-sm font-semibold tracking-wide text-cyan-300 hover:text-cyan-200 hover:underline"
              >
                {item.phone}
              </a>
            </div>
          </div>
        )}

        {item.description && (
          <div className="mt-2 border-t border-white/10 pt-3 text-sm text-slate-300">
            <strong className="text-slate-100">
              📝 {t("description_label", "Description")}:
            </strong>
            <p className="mt-1 break-words text-slate-400">{item.description}</p>
          </div>
        )}

        {item.created_at && (
          <p className="mt-3 font-mono text-[11px] text-slate-400/90">
            {t("reported_on", "Reported on")}: {item.created_at.slice(0, 10)}
          </p>
        )}

        {(editHref || onDelete) && (
          <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4">
            {editHref && (
              <Link
                href={editHref}
                className="flex-1 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-3 py-2 text-center text-xs font-bold text-indigo-300 transition hover:bg-indigo-500/25 hover:text-white"
              >
                ✏️ Edit
              </Link>
            )}
            {onDelete && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500/25 hover:text-white disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "🗑️ Delete"}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
