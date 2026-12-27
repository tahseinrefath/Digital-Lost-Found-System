"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const { language, languages, t, setLanguage } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    router.push("/");
  };

  const navClass = (href: string) =>
    `rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
      pathname === href
        ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 ring-1 ring-cyan-400/30 shadow-[0_0_20px_rgba(34,211,238,0.12)]"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.02]"
          onClick={() => setMenuOpen(false)}
        >
          <div className="rounded-xl bg-white/95 px-2 py-1 shadow-[0_0_20px_rgba(34,211,238,0.15)] ring-1 ring-white/20">
            <Image
              src="/images/logo-cropped.png"
              alt="Digital Lost & Found Logo"
              width={140}
              height={40}
              className="h-8 w-auto object-contain"
              priority
            />
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 md:hidden"
          aria-label="Toggle Menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <div
          className={`${
            menuOpen ? "flex" : "hidden"
          } w-full flex-col gap-2 pt-2 md:flex md:w-auto md:flex-row md:items-center md:gap-1.5 md:pt-0`}
        >
          <Link href="/" className={navClass("/")} onClick={() => setMenuOpen(false)}>
            {t("nav_home", "Home")}
          </Link>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className={navClass("/dashboard")}
                onClick={() => setMenuOpen(false)}
              >
                {t("nav_dashboard", "Dashboard")}
              </Link>
              <Link
                href="/lost/report"
                className={navClass("/lost/report")}
                onClick={() => setMenuOpen(false)}
              >
                {t("nav_report_lost", "Report Lost")}
              </Link>
              <Link
                href="/found/report"
                className={navClass("/found/report")}
                onClick={() => setMenuOpen(false)}
              >
                {t("nav_report_found", "Report Found")}
              </Link>
              <Link
                href="/matches"
                className={navClass("/matches")}
                onClick={() => setMenuOpen(false)}
              >
                {t("nav_matches", "Matches")}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl px-3.5 py-2 text-left text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
              >
                {t("logout_button", "Logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={navClass("/login")}
                onClick={() => setMenuOpen(false)}
              >
                {t("nav_login", "Login")}
              </Link>
              <Link
                href="/register"
                className={navClass("/register")}
                onClick={() => setMenuOpen(false)}
              >
                {t("nav_register", "Register")}
              </Link>
            </>
          )}

          <div className="flex items-center gap-2 border-t border-white/10 pt-2 md:ml-3 md:border-l md:border-t-0 md:pl-3 md:pt-0">
            <label htmlFor="language-select" className="text-xs font-semibold text-slate-400">
              {t("language_label", "Language")}
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-white/15 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            >
              {Object.entries(languages).map(([code, name]) => (
                <option key={code} value={code} className="bg-slate-900 text-slate-100">
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </nav>
    </header>
  );
}
