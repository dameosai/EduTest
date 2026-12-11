"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BellIcon,
  SearchIcon,
  CalendarIcon,
  CheckCircleIcon,
  SunIcon,
  MoonIcon,
  GlobeIcon,
  SystemIcon,
} from "./TeacherIcons";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function TeacherHeader({ onMenuClick = () => {} }) {
  const { theme, setTheme, language, setLanguage, t, isRTL, mounted } = useTeacherPreferences();

  const [profile, setProfile] = useState({
    name: "Teacher User",
    email: "teacher@edutest.com",
    role: "teacher",
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const currentDateStr = mounted
    ? new Date().toLocaleDateString(language === "ur" ? "ur-PK" : "en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("user_profile");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (!ignore) setProfile((prev) => ({ ...prev, ...parsed }));
          } catch {
            // keep fallback
          }
        }

        const token = localStorage.getItem("auth_token");
        if (token) {
          try {
            const [profileRes, notifRes] = await Promise.all([
              fetch("/api/teacher/profile", {
                headers: { Authorization: `Bearer ${token}` },
              }),
              fetch("/api/teacher/notifications", {
                headers: { Authorization: `Bearer ${token}` },
              }),
            ]);

            if (!ignore && profileRes.ok) {
              const data = await profileRes.json();
              if (data?.profile) {
                setProfile(data.profile);
              }
            }

            if (!ignore && notifRes.ok) {
              const notifData = await notifRes.json();
              if (Array.isArray(notifData?.notifications)) {
                setNotifications(notifData.notifications);
                setUnreadCount(notifData.unread_count || 0);
              }
            }
          } catch {
            // keep fallback
          }
        }
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  const markAsRead = async (id) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return;
    try {
      await fetch(`/api/teacher/notifications/${id}/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return;
    try {
      await fetch("/api/teacher/notifications/mark-all-read", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-colors duration-200 shadow-xs">
      {/* Left: Mobile Toggle & Search */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-md">
        <button
          onClick={onMenuClick}
          className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl lg:hidden focus:outline-hidden"
          aria-label="Open sidebar"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Global Search Bar */}
        <div className="relative w-full max-w-xs sm:max-w-sm">
          <SearchIcon className={`absolute ${isRTL ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500`} />
          <input
            type="text"
            placeholder={t("search_placeholder")}
            className={`w-full ${isRTL ? "pr-9 pl-4" : "pl-9 pr-4"} py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all`}
          />
        </div>
      </div>

      {/* Right Controls: Language Switcher, Theme Selector, Date, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => {
              setShowLangMenu(!showLangMenu);
              setShowThemeMenu(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
            title={t("change_language")}
          >
            <GlobeIcon className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>{language === "ur" ? "اردو" : "EN"}</span>
          </button>

          {showLangMenu && (
            <div className={`absolute ${isRTL ? "left-0" : "right-0"} mt-2 w-40 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-1.5 z-50 animate-in fade-in duration-100`}>
              <button
                onClick={() => {
                  setLanguage("en");
                  setShowLangMenu(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  language === "en"
                    ? "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <span>English (US)</span>
                {language === "en" && <span>✓</span>}
              </button>
              <button
                onClick={() => {
                  setLanguage("ur");
                  setShowLangMenu(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  language === "ur"
                    ? "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <span>اردو (Urdu)</span>
                {language === "ur" && <span>✓</span>}
              </button>
            </div>
          )}
        </div>

        {/* Theme Dropdown Selector (Light, Dark, System) */}
        <div className="relative">
          <button
            onClick={() => {
              setShowThemeMenu(!showThemeMenu);
              setShowLangMenu(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
            title={`${t("theme_appearance")}: ${theme}`}
            aria-label="Theme selector"
          >
            {theme === "dark" ? (
              <MoonIcon className="w-3.5 h-3.5 text-purple-500" />
            ) : theme === "light" ? (
              <SunIcon className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <SystemIcon className="w-3.5 h-3.5 text-indigo-500" />
            )}
            <span className="hidden sm:inline capitalize text-[11px]">
              {theme === "system" ? t("auto") : theme === "light" ? t("theme_light") : t("theme_dark")}
            </span>
          </button>

          {showThemeMenu && (
            <div className={`absolute ${isRTL ? "left-0" : "right-0"} mt-2 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-1.5 z-50 animate-in fade-in duration-100`}>
              <button
                onClick={() => {
                  setTheme("light");
                  setShowThemeMenu(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  theme === "light"
                    ? "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <SunIcon className="w-4 h-4 text-amber-500" />
                  <span>{t("theme_light")}</span>
                </div>
                {theme === "light" && <span>✓</span>}
              </button>

              <button
                onClick={() => {
                  setTheme("dark");
                  setShowThemeMenu(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  theme === "dark"
                    ? "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <MoonIcon className="w-4 h-4 text-purple-500" />
                  <span>{t("theme_dark")}</span>
                </div>
                {theme === "dark" && <span>✓</span>}
              </button>

              <button
                onClick={() => {
                  setTheme("system");
                  setShowThemeMenu(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  theme === "system"
                    ? "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <SystemIcon className="w-4 h-4 text-indigo-500" />
                  <span>{t("theme_system")}</span>
                </div>
                {theme === "system" && <span>✓</span>}
              </button>
            </div>
          )}
        </div>

        {/* Date Badge (Hidden on mobile) */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium">
          <CalendarIcon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span>{currentDateStr || "Nov 2, 2026"}</span>
        </div>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <BellIcon className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-600 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {showNotifications && (
            <div className={`absolute ${isRTL ? "left-0" : "right-0"} mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150`}>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-2">
                <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  {t("notifications")}
                </span>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                  {unreadCount > 0 ? (
                    <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded-full">
                      {unreadCount} {t("new_badge")}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      0 {t("new_badge")}
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                {notifications.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-400 dark:text-slate-500">
                    No notifications yet
                  </p>
                ) : (
                  notifications.slice(0, 10).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => !item.is_read && markAsRead(item.id)}
                      className={`p-2.5 rounded-xl text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                        !item.is_read
                          ? "bg-purple-50/70 dark:bg-purple-950/40 text-slate-800 dark:text-slate-200"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <CheckCircleIcon className={`w-4 h-4 mt-0.5 shrink-0 ${!item.is_read ? "text-purple-600 dark:text-purple-400" : "text-slate-400 dark:text-slate-600"}`} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{item.title}</p>
                          {!item.is_read && (
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0" />
                          )}
                        </div>
                        {item.message && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{item.message}</p>
                        )}
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                          {item.created_at ? new Date(item.created_at).toLocaleDateString(language === "ur" ? "ur-PK" : "en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : ""}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <Link
                href="/teacher/logs"
                onClick={() => setShowNotifications(false)}
                className="block text-center text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline pt-3 border-t border-slate-100 dark:border-slate-800 mt-2"
              >
                {t("view_all_logs")} {isRTL ? "←" : "→"}
              </Link>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <Link
          href="/teacher/profile"
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600 hover:bg-purple-50/30 dark:hover:bg-purple-950/30 transition-all"
        >
          {profile.profile_image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={profile.profile_image}
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-600/20"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-linear-to-tr from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {profile.name ? profile.name.charAt(0).toUpperCase() : "T"}
            </div>
          )}
          <div className={`hidden sm:flex flex-col ${isRTL ? "text-right" : "text-left"} leading-tight`}>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 max-w-30 truncate">
              {profile.name || t("teacher_account")}
            </span>
            <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wide">
              {profile.role === "teacher" ? t("role_teacher") : profile.role || t("role_teacher")}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
