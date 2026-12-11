"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircleIcon, AlertCircleIcon, AcademicCapIcon } from "@/components/Icons.js";

function ActivateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [state, setState] = useState({
    loading: true,
    success: false,
    message: "",
  });

  const [countdown, setCountdown] = useState(5);

  // If no token is provided in the URL, countdown and redirect back to home
  useEffect(() => {
    if (!token) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            router.push("/");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [token, router]);

  // If token is present, perform backend activation verification
  useEffect(() => {
    if (!token) return;

    fetch("/api/auth/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.detail || data.message || "Activation failed or expired");
        }
        setState({
          loading: false,
          success: true,
          message: data.message || "Account successfully activated! Welcome to EDUTEST as a Teacher.",
        });
      })
      .catch((err) => {
        setState({
          loading: false,
          success: false,
          message: err.message || "This activation link has expired or has already been used.",
        });
      });
  }, [token]);

  // 404 View when directly accessing /auth/activate without a token
  if (!token) {
    return (
      <div className="w-full bg-white rounded-[30px] p-7 sm:p-9 shadow-[0_16px_50px_rgba(28,49,85,0.08)] border border-white/80 transition-all text-center">
        {/* 404 Badge */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 font-extrabold text-2xl mb-4 shadow-sm">
          404
        </div>

        <h1 className="text-[24px] sm:text-[26px] font-bold text-slate-900 tracking-tight mb-2">
          Page Not Found
        </h1>

        <p className="text-[13.5px] text-slate-500 leading-relaxed mb-5 max-w-[320px] mx-auto">
          Direct access to account activation is restricted. Please use the activation link sent to your registered email.
        </p>

        {/* Auto Redirect Countdown */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 mb-6 text-xs text-slate-500">
          Redirecting to home in <span className="text-slate-900 font-bold">{countdown}s</span>...
        </div>

        {/* Back to Home Button */}
        <Link
          href="/"
          className="w-full inline-flex items-center justify-center py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all"
        >
          Back to Home &rarr;
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-[30px] p-7 sm:p-9 shadow-[0_16px_50px_rgba(28,49,85,0.08)] border border-white/80 transition-all text-center">
      {/* Top Status Icon */}
      <div className="w-[60px] h-[60px] rounded-2xl bg-white border border-slate-100 shadow-[0_3px_10px_rgba(0,0,0,0.04)] flex items-center justify-center mx-auto mb-5 text-slate-800">
        {state.loading && (
          <span className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
        )}
        {!state.loading && state.success && (
          <CheckCircleIcon className="w-8 h-8 text-emerald-600" />
        )}
        {!state.loading && !state.success && (
          <AlertCircleIcon className="w-8 h-8 text-rose-500" />
        )}
      </div>

      {/* Loading View */}
      {state.loading && (
        <div className="py-4">
          <h1 className="text-[24px] font-bold text-slate-900 tracking-tight mb-2">
            Verifying Activation Link...
          </h1>
          <p className="text-[13.5px] text-slate-500 leading-relaxed max-w-[280px] mx-auto">
            Please wait while we verify your 24-hour activation token.
          </p>
        </div>
      )}

      {/* Success View */}
      {!state.loading && state.success && (
        <div className="py-2">
          {/* Teacher Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-800 mb-3">
            <AcademicCapIcon className="w-4 h-4" />
            Teacher Account Verified
          </div>

          <h1 className="text-[25px] sm:text-[27px] font-bold text-slate-900 tracking-tight mb-2">
            Account Activated!
          </h1>
          <p className="text-[13.5px] text-slate-500 leading-relaxed mb-6 max-w-[300px] mx-auto">
            {state.message}
          </p>

          <Link
            href="/auth/login"
            className="w-full inline-flex items-center justify-center py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all"
          >
            Sign In Now &rarr;
          </Link>
        </div>
      )}

      {/* Expired / Already Used View (Clean notice, no email input required) */}
      {!state.loading && !state.success && (
        <div className="py-2">
          <h1 className="text-[24px] sm:text-[26px] font-bold text-slate-900 tracking-tight mb-2 text-rose-600">
            Activation Link Expired
          </h1>
          <p className="text-[13.5px] text-slate-500 leading-relaxed mb-6 max-w-[320px] mx-auto">
            {state.message}
          </p>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl mb-6 text-slate-600 text-xs leading-relaxed">
            If your account was already activated, you can sign in directly. Otherwise, you can register again or contact support.
          </div>

          <div className="space-y-3">
            <Link
              href="/auth/login"
              className="w-full inline-flex items-center justify-center py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all"
            >
              Go to Sign In &rarr;
            </Link>
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-[14px] transition-all"
            >
              Back to Home
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ActivatePage() {
  return (
    <Suspense
      fallback={
        <div className="w-full bg-white rounded-[30px] p-9 text-center">
          <span className="w-7 h-7 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin inline-block" />
        </div>
      }
    >
      <ActivateContent />
    </Suspense>
  );
}
