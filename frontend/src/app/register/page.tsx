"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!terms) {
      setError("Please agree to the terms.");
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password, confirmPassword);
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in-up flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/75 p-8 shadow-[0_25px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-2xl shadow-[0_0_25px_rgba(99,102,241,0.22)]">
            👤
          </div>
          <h1 className="font-display text-gradient-aurora text-3xl font-bold">
            {t("register_title", "Create Account")}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t("register_subtitle", "Create an account to report and manage lost and found items.")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-bold text-slate-200">
              {t("name_label", "Name")}
            </label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-slate-200">
              {t("email_label", "Email")}
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-slate-200">
              {t("password_label", "Password")}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 pr-16 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 text-xs font-bold text-cyan-400 hover:text-cyan-300"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {t(
                "password_policy",
                "Use at least 8 characters with uppercase, lowercase, number, and symbol. Example: Lost@123"
              )}
            </p>
          </div>

          <div>
            <label
              htmlFor="confirm_password"
              className="mb-1.5 block text-sm font-bold text-slate-200"
            >
              {t("confirm_password_label", "Confirm Password")}
            </label>
            <input
              id="confirm_password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-0.5 rounded border-white/20 bg-slate-950 accent-cyan-400"
            />
            <span>
              {t("terms_agreement", "I agree to use the Digital Lost & Found System responsibly.")}
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 py-3 text-sm font-bold text-white shadow-[0_10px_28px_rgba(99,102,241,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-500 disabled:opacity-50"
          >
            {submitting ? "Creating Account..." : `✨ ${t("register_button", "Register")}`}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-slate-400">
          <p>{t("register_help", "Already have an account?")}</p>
          <Link
            href="/login"
            className="mt-1 inline-block font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
          >
            {t("go_login", "Login here")} →
          </Link>
        </div>
      </div>
    </div>
  );
}
