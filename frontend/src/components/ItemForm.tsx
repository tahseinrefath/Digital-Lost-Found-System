"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import { apiFetch } from "@/lib/api";
import {
  ALLOWED_IMAGE_TYPES,
  CATEGORIES,
  MAX_IMAGE_BYTES,
  normalizeCategory,
} from "@/lib/constants";
import type { Item } from "@/types";

interface ItemFormProps {
  kind: "lost" | "found";
  mode: "create" | "edit";
  initialItem?: Item | null;
}

export function ItemForm({ kind, mode, initialItem }: ItemFormProps) {
  const { user } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  const isLost = kind === "lost";
  const dateField = isLost ? "lost_date" : "found_date";

  const [itemName, setItemName] = useState(initialItem?.item_name || "");
  const [category, setCategory] = useState(normalizeCategory(initialItem?.category));
  const [location, setLocation] = useState(initialItem?.location || "");
  const [phone, setPhone] = useState(initialItem?.phone || "");
  const [itemDate, setItemDate] = useState(
    (isLost ? initialItem?.lost_date : initialItem?.found_date) || ""
  );
  const [description, setDescription] = useState(initialItem?.description || "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialItem?.image_url || null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Invalid image format. Use JPG, JPEG, PNG, GIF or WEBP.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!itemName.trim()) {
      setError("Please enter the item name.");
      return;
    }
    if (!location.trim()) {
      setError("Please enter the location.");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!itemDate) {
      setError(`Please select the ${isLost ? "lost" : "found"} date.`);
      return;
    }

    const formData = new FormData();
    formData.append("item_name", itemName.trim());
    formData.append("category", category);
    formData.append("location", location.trim());
    formData.append("phone", phone.trim());
    formData.append(dateField, itemDate);
    formData.append("description", description.trim());
    if (imageFile) {
      formData.append("image", imageFile);
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === "create"
          ? `/api/${kind}`
          : `/api/${kind}/${initialItem?.id}`;
      await apiFetch<{ item: Item }>(endpoint, {
        method: mode === "create" ? "POST" : "PUT",
        body: formData,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save item.");
    } finally {
      setSubmitting(false);
    }
  };

  const headingTitle =
    mode === "create"
      ? isLost
        ? t("report_lost_title", "Report Lost Item")
        : t("report_found_title", "Report Found Item")
      : isLost
      ? "Edit Lost Item"
      : "Edit Found Item";

  const headingSubtitle =
    mode === "create"
      ? isLost
        ? t("report_lost_subtitle", "Provide details about the item you lost so it can be found.")
        : t(
            "report_found_subtitle",
            "Provide details about the item you found so the owner can find it."
          )
      : `Update your ${kind} item information.`;

  return (
    <div className="animate-fade-in-up mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center gap-4">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl text-white shadow-lg ${
            isLost
              ? "bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/25"
              : "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25"
          }`}
        >
          {mode === "edit" ? "✏️" : isLost ? "📢" : "📦"}
        </div>
        <div>
          <h1 className="font-display text-gradient-aurora text-2xl font-bold sm:text-3xl">
            {headingTitle}
          </h1>
          <p className="text-sm text-slate-400">{headingSubtitle}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/75 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8"
      >
        {error && (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-bold text-slate-200">
            Person Name <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            readOnly
            value={user?.name || initialItem?.reporter_name || ""}
            className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-sm text-slate-400"
          />
          <p className="mt-1 text-xs text-slate-500">
            This name is automatically taken from your account.
          </p>
        </div>

        <div>
          <label htmlFor="item_name" className="mb-1.5 block text-sm font-bold text-slate-200">
            {t("item_name_label", "Item Name")} <span className="text-rose-400">*</span>
          </label>
          <input
            id="item_name"
            type="text"
            required
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder={t("item_name_label", "Item Name")}
            className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-bold text-slate-200">
            {t("category_label", "Category")}
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          >
            <option value="" className="bg-slate-900">
              {t("select_category", "Select Category")}
            </option>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value} className="bg-slate-900">
                {t(cat.labelKey, cat.fallback)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="location" className="mb-1.5 block text-sm font-bold text-slate-200">
            {t("location_label", "Location")} <span className="text-rose-400">*</span>
          </label>
          <input
            id="location"
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t("location_label", "Location")}
            className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-bold text-slate-200">
              Phone Number <span className="text-rose-400">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              required
              maxLength={10}
              pattern="[0-9]{10}"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit phone number"
              className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          <div>
            <label htmlFor="item_date" className="mb-1.5 block text-sm font-bold text-slate-200">
              {isLost
                ? t("date_lost_label", "Date Lost")
                : t("date_found_label", "Date Found")}{" "}
              <span className="text-rose-400">*</span>
            </label>
            <input
              id="item_date"
              type="date"
              required
              value={itemDate}
              onChange={(e) => setItemDate(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-bold text-slate-200">
            {t("description_label", "Description")}
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t("description_label", "Description")}
            className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>

        <div>
          <label htmlFor="image" className="mb-1.5 block text-sm font-bold text-slate-200">
            {mode === "edit" ? "Replace Item Photo" : t("image_label", "Item Image")}
          </label>
          <input
            id="image"
            type="file"
            accept=".png,.jpg,.jpeg,.gif,.webp"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-xl file:border file:border-cyan-400/30 file:bg-cyan-500/15 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cyan-300 hover:file:bg-cyan-500/25"
          />
          <p className="mt-1 text-xs text-slate-500">
            {t("image_help", "Upload a clear image of the item. Maximum size: 5 MB.")}
          </p>
          {previewUrl && (
            <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-slate-950/80 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Preview" className="mx-auto max-h-52 object-contain" />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/dashboard"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            {t("cancel_button", "Cancel")}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className={`rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 ${
              isLost
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500"
                : "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-500/25 hover:from-emerald-400 hover:to-teal-500"
            }`}
          >
            {submitting
              ? "Saving..."
              : mode === "edit"
              ? `Update ${isLost ? "Lost" : "Found"} Item`
              : isLost
              ? t("submit_lost_report", "Submit Lost Report")
              : t("submit_found_report", "Submit Found Report")}
          </button>
        </div>
      </form>
    </div>
  );
}
