"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LogsIcon,
  SearchIcon,
  ClockIcon,
  CheckCircleIcon,
} from "@/components/TeacherIcons.js";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function TeacherLogsPage() {
  const router = useRouter();
  const { t, isRTL, language } = useTeacherPreferences();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const categories = [
    { id: "all", label: t("all_activities") },
    { id: "auth", label: t("auth") },
    { id: "profile", label: t("profile_cat") },
    { id: "my-exams", label: t("my_exams_cat") },
    { id: "generate-exam", label: t("generate_exam_cat") },
    { id: "settings", label: t("settings_cat") },
    { id: "support", label: t("support_cat") },
  ];

  const translateCategoryName = (cat) => {
    switch (cat?.toLowerCase()) {
      case "auth":
        return t("auth");
      case "profile":
        return t("profile_cat");
      case "generate-exam":
        return t("generate_exam_cat");
      case "my-exams":
        return t("my_exams_cat");
      case "settings":
        return t("settings_cat");
      case "support":
        return t("support_cat");
      default:
        return cat;
    }
  };

  useEffect(() => {
    let ignore = false;
    async function loadLogs() {
      setLoading(true);
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
        if (!token) {
          router.push("/auth/login");
          return;
        }
        const headers = { Authorization: `Bearer ${token}` };
        const url = activeCategory && activeCategory !== "all" ? `/api/teacher/logs?category=${activeCategory}` : "/api/teacher/logs";
        const res = await fetch(url, { headers });
        if (res.status === 401) {
          router.push("/auth/login");
          return;
        }
        if (!ignore && res.ok) {
          const data = await res.json();
          setLogs(data?.logs || []);
        }
      } catch (err) {
        console.error("Failed to load logs:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadLogs();

    return () => {
      ignore = true;
    };
  }, [activeCategory, router]);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const url = activeCategory && activeCategory !== "all" ? `/api/teacher/logs?category=${activeCategory}` : "/api/teacher/logs";
      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = await res.json();
        setLogs(data?.logs || []);
      }
    } catch (err) {
      console.error("Failed to refresh logs:", err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryBadgeClass = (category) => {
    switch (category?.toLowerCase()) {
      case "auth":
        return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800";
      case "profile":
        return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800";
      case "generate-exam":
        return "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800";
      case "my-exams":
        return "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
      case "settings":
        return "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";
      case "support":
        return "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
      default:
        return "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800";
    }
  };

  const filteredLogs = logs.filter((log) => {
    const text = `${log.action} ${log.details || ""} ${log.category}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {t("activity_security_logs")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400">
            {t("logs_subtitle")}
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors self-start sm:self-auto"
        >
          ↻ {t("refresh_logs")}
        </button>
      </div>

      {/* Filter Category Pills & Search */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        {/* Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? "bg-purple-600 text-white shadow-xs"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <SearchIcon className={`absolute ${isRTL ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500`} />
          <input
            type="text"
            placeholder={t("search_logs_placeholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full ${isRTL ? "pr-9 pl-4" : "pl-9 pr-4"} py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 text-slate-800 dark:text-slate-100`}
          />
        </div>
      </div>

      {/* Logs Table */}
      <div data-aos="fade-up" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-xs">
            {t("loading_logs")}
          </div>
        ) : filteredLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className={`w-full ${isRTL ? "text-right" : "text-left"} text-xs`}>
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">{t("action_col")}</th>
                  <th className="py-3 px-4">{t("category_col")}</th>
                  <th className="py-3 px-4">{t("details_col")}</th>
                  <th className="py-3 px-4">{t("timestamp_col")}</th>
                  <th className={`py-3 px-4 ${isRTL ? "text-left" : "text-right"}`}>{t("status_col")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                      {log.action}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getCategoryBadgeClass(
                          log.category
                        )}`}
                      >
                        {translateCategoryName(log.category)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {log.details || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 dark:text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString(language === "ur" ? "ur-PK" : "en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className={`py-3.5 px-4 ${isRTL ? "text-left" : "text-right"}`}>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircleIcon className="w-3.5 h-3.5" />
                        {t("success")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400">
            <ClockIcon className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-xs text-slate-600 dark:text-slate-300">{t("no_logs_found_title")}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {search ? t("no_logs_found_hint_search") : t("no_logs_found_hint_default")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
