"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DashboardIcon,
  ProfileIcon,
  MyExamsIcon,
  GenerateExamIcon,
  SettingsIcon,
  LogsIcon,
  SupportIcon,
  LogoutIcon,
  CloseIcon,
} from "./TeacherIcons";
import { useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

export default function TeacherSidebar({ mobileOpen = false, setMobileOpen = () => {} }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, isRTL } = useTeacherPreferences();

  const navItems = [
    { key: "dashboard", href: "/teacher", icon: DashboardIcon },
    { key: "profile", href: "/teacher/profile", icon: ProfileIcon },
    { key: "my_exams", href: "/teacher/my-exams", icon: MyExamsIcon },
    { key: "generate_exam", href: "/teacher/generate-exam", icon: GenerateExamIcon },
    { key: "settings", href: "/teacher/settings", icon: SettingsIcon },
    { key: "logs", href: "/teacher/logs", icon: LogsIcon },
    { key: "support", href: "/teacher/support", icon: SupportIcon },
  ];

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_profile");
    }
    router.push("/auth/login");
  };

  const isActive = (href) => {
    if (href === "/teacher") {
      return pathname === "/teacher";
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        suppressHydrationWarning
        className={`fixed top-0 bottom-0 ${isRTL ? "right-0 border-l" : "left-0 border-r"} z-50 w-64 bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen
            ? "translate-x-0 shadow-2xl"
            : isRTL
            ? "translate-x-full"
            : "-translate-x-full"
        }`}
      >
        {/* Top Header / Brand */}
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
            <Link href="/teacher" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-purple-500/20 shrink-0">
                E
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-800 dark:text-slate-100 text-lg tracking-tight leading-tight">
                  EDUTEST
                </span>
                <span suppressHydrationWarning className="text-[10px] font-semibold tracking-wider text-purple-600 dark:text-purple-400 uppercase">
                  {t("teacher_portal")}
                </span>
              </div>
            </Link>

            {/* Mobile close button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5" suppressHydrationWarning>
            <p suppressHydrationWarning className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {t("main_menu")}
            </p>
            {navItems.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              const label = t(item.key);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${
                    active
                      ? "bg-purple-600 text-white shadow-md shadow-purple-600/25 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 shrink-0 ${
                      active
                        ? "text-white"
                        : "text-slate-400 dark:text-slate-500 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:scale-105"
                    }`}
                  />
                  <span suppressHydrationWarning>{label}</span>
                  {item.href === "/teacher/generate-exam" && (
                    <span className={`${isRTL ? "mr-auto" : "ml-auto"} text-[10px] bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded-md font-bold group-[.bg-purple-600]:bg-white/20 group-[.bg-purple-600]:text-white`}>
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer User & Logout Action */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700/80 mb-2 shadow-xs">
            <div className="w-9 h-9 rounded-full bg-linear-to-tr from-purple-500 to-indigo-500 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
              T
            </div>
            <div className="flex-1 min-w-0">
              <p suppressHydrationWarning className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {t("teacher_account")}
              </p>
              <p suppressHydrationWarning className="text-[11px] text-slate-400 dark:text-slate-400 truncate">
                {t("active_educator")}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg transition-colors"
          >
            <LogoutIcon className="w-4 h-4" />
            <span suppressHydrationWarning>{t("sign_out")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
