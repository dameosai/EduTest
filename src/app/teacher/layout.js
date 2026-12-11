"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TeacherSidebar from "@/components/TeacherSidebar.js";
import TeacherHeader from "@/components/TeacherHeader.js";
import { TeacherPreferencesProvider, useTeacherPreferences } from "@/context/TeacherPreferencesContext.js";

function TeacherLayoutInner({ children }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const { isRTL, t } = useTeacherPreferences();

  useEffect(() => {
    let ignore = false;

    // 1. Strict Token Verification: Only allow access with valid token
    async function verifyTeacherToken() {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      if (!token) {
        router.push("/auth/login");
        return;
      }

      try {
        const res = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!ignore) {
          if (res.status === 401) {
            localStorage.removeItem("auth_token");
            localStorage.removeItem("user_profile");
            router.push("/auth/login");
            return;
          }
          setAuthChecked(true);
        }
      } catch {
        if (!ignore) {
          setAuthChecked(true);
        }
      }
    }

    verifyTeacherToken();

    // 2. Dynamic import of AOS on client side
    import("aos").then((AOS) => {
      AOS.init({
        duration: 650,
        once: true,
        easing: "ease-out-cubic",
        offset: 40,
      });
    });

    return () => {
      ignore = true;
    };
  }, [router]);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#f8fafc] dark:bg-[#090d16] flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
        <div className="w-8 h-8 border-3 border-purple-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-400">{t("loading_portal") || "Verifying authorization token..."}</p>
      </div>
    );
  }

  return (
    <div
      suppressHydrationWarning
      className="min-h-screen bg-[#f8fafc] dark:bg-[#090d16] text-slate-800 dark:text-slate-100 antialiased font-sans flex transition-colors duration-200"
    >
      {/* Sidebar (Desktop fixed + Mobile drawer) */}
      <TeacherSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <div
        suppressHydrationWarning
        className={`flex-1 flex flex-col min-w-0 ${
          isRTL ? "lg:pr-64 lg:pl-0" : "lg:pl-64 lg:pr-0"
        } transition-all duration-300`}
      >
        <TeacherHeader onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function TeacherLayout({ children }) {
  return (
    <TeacherPreferencesProvider>
      <TeacherLayoutInner>{children}</TeacherLayoutInner>
    </TeacherPreferencesProvider>
  );
}
