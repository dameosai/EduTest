"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoginDoorIcon, UserPlusIcon, KeyIcon } from "@/components/Icons.js";

export default function Home() {
  const [apiInfo, setApiInfo] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function init() {
      // 1. Fetch API & Database info
      try {
        const res = await fetch("/api");
        if (!ignore && res.ok) {
          const data = await res.json();
          setApiInfo(data);
        }
      } catch {
        if (!ignore) setApiInfo(null);
      }

      // 2. Verify JWT token from localStorage
      const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
      if (token) {
        try {
          const res = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (!ignore && data?.authenticated) {
              setCurrentUser(data.user);
            } else {
              localStorage.removeItem("auth_token");
            }
          } else {
            localStorage.removeItem("auth_token");
          }
        } catch {
          // ignore
        }
      }

      if (!ignore) {
        setCheckingAuth(false);
      }
    }

    init();

    return () => {
      ignore = true;
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    setCurrentUser(null);
  };

  const dbType = apiInfo?.database?.db_type || "sqlite";

  return (
    <div className="min-h-screen bg-linear-to-b from-[#d5ecfe] via-[#edf6ff] to-[#fcfdff] flex flex-col justify-center items-center p-4 sm:p-6 text-slate-800">
      <div className="w-full max-w-xl bg-white rounded-3xl p-7 sm:p-10 shadow-[0_16px_50px_rgba(28,49,85,0.08)] border border-white/80 text-center">
        {/* Top Logo / Icon */}
        <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 shadow-[0_3px_10px_rgba(0,0,0,0.05)] flex items-center justify-center mx-auto mb-5 text-slate-900">
          <LoginDoorIcon className="w-7 h-7 stroke-[2.3]" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
          EDUTEST Auth & Security
        </h1>
        <p className="text-slate-500 text-sm leading-relaxed mb-6 max-w-md mx-auto">
          EDUTEST React frontend + Python FastAPI backend with Brevo SMTP email delivery, User-Bound Bcrypt encryption, and a Supabase database.
        </p>

        {/* Live System Status Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {/* Database Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 border border-slate-200 text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            DB: <strong className="uppercase">{dbType}</strong>
          </span>

          {/* Security Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-800">
            <span>🛡️</span>
            Bcrypt + User-Bound Salt
          </span>

          {/* JWT Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-blue-50 border border-blue-200 text-blue-800">
            <span>🔑</span>
            HS256 JWT
          </span>
        </div>

        {/* Authenticated User Banner (if JWT token is active) */}
        {currentUser && (
          <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                Logged in via JWT
              </p>
              <p className="text-sm font-bold text-slate-900">{currentUser.name}</p>
              <p className="text-xs text-slate-500">{currentUser.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        )}

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left mb-6">
          <Link
            href="/auth/login"
            className="group p-4 sm:p-5 rounded-2xl border border-slate-100 bg-[#f8fafc] hover:bg-white hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-800 mb-3 group-hover:scale-105 transition-transform">
              <LoginDoorIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 text-sm mb-0.5 group-hover:text-black">
                Sign In
              </h2>
              <p className="text-xs text-slate-500">
                JWT Login flow with reference design.
              </p>
            </div>
          </Link>

          <Link
            href="/auth/signup"
            className="group p-4 sm:p-5 rounded-2xl border border-slate-100 bg-[#f8fafc] hover:bg-white hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-800 mb-3 group-hover:scale-105 transition-transform">
              <UserPlusIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 text-sm mb-0.5 group-hover:text-black">
                Sign Up
              </h2>
              <p className="text-xs text-slate-500">
                Creates unique salt & user-bound hash.
              </p>
            </div>
          </Link>

          <Link
            href="/auth/forgot-password"
            className="group p-4 sm:p-5 rounded-2xl border border-slate-100 bg-[#f8fafc] hover:bg-white hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-800 mb-3 group-hover:scale-105 transition-transform">
              <KeyIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 text-sm mb-0.5 group-hover:text-black">
                Reset Password
              </h2>
              <p className="text-xs text-slate-500">
                3-step flow with 6-box code verification.
              </p>
            </div>
          </Link>
        </div>

        {/* Quick Launch CTA */}
        <div>
          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center w-full py-3.5 px-6 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all"
          >
            Go to Sign In &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
