"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoginDoorIcon, MailIcon, LockIcon, ShieldCheckIcon } from "@/components/Icons.js";
import InputField from "@/components/InputField.js";
import SocialButtons from "@/components/SocialButtons.js";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null); // { type: 'success' | 'error', text: '' }

  // 2FA state
  const [requires2FA, setRequires2FA] = useState(false);
  const [tempToken, setTempToken] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || data.message || "Failed to sign in");
      }

      // Check if 2-Step Verification is required
      if (data.requires_2fa) {
        setRequires2FA(true);
        setTempToken(data.temp_token || "");
        setStatusMsg({
          type: "success",
          text: data.message || "Please enter the 6-digit code from your Authenticator app.",
        });
        return;
      }

      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }
      if (data.user) {
        localStorage.setItem("user_profile", JSON.stringify(data.user));
      }

      setStatusMsg({
        type: "success",
        text: data.message || "Signed in successfully! Redirecting to your dashboard...",
      });

      // Role-based redirection: Teachers go to /teacher
      const userRole = data.user?.role || "teacher";
      setTimeout(() => {
        if (userRole === "teacher") {
          router.push("/teacher");
        } else if (userRole === "admin") {
          router.push("/admin");
        } else {
          router.push("/teacher");
        }
      }, 700);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Network error. Make sure the backend is running.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          temp_token: tempToken,
          code: twoFactorCode.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || data.message || "Invalid 2FA verification code");
      }

      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }
      if (data.user) {
        localStorage.setItem("user_profile", JSON.stringify(data.user));
      }

      setStatusMsg({
        type: "success",
        text: data.message || "2-Step verification verified! Redirecting to your dashboard...",
      });

      const userRole = data.user?.role || "teacher";
      setTimeout(() => {
        if (userRole === "teacher") {
          router.push("/teacher");
        } else if (userRole === "admin") {
          router.push("/admin");
        } else {
          router.push("/teacher");
        }
      }, 700);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Invalid authenticator code. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSelect = async (provider) => {
    setStatusMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/social-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || data.message || `Failed to sign in with ${provider}`);
      }

      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }
      if (data.user) {
        localStorage.setItem("user_profile", JSON.stringify(data.user));
      }

      setStatusMsg({
        type: "success",
        text: data.message || `Signed in with ${provider}! Redirecting...`,
      });

      const userRole = data.user?.role || "teacher";
      setTimeout(() => {
        if (userRole === "teacher") {
          router.push("/teacher");
        } else if (userRole === "admin") {
          router.push("/admin");
        } else {
          router.push("/teacher");
        }
      }, 700);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Social login failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[30px] p-7 sm:p-9 shadow-[0_16px_50px_rgba(28,49,85,0.08)] border border-white/80">
      {/* Top Icon Badge */}
      <div className="w-15 h-15 rounded-2xl bg-white border border-slate-100 shadow-[0_3px_10px_rgba(0,0,0,0.04)] flex items-center justify-center mx-auto mb-6 text-slate-800">
        {requires2FA ? (
          <ShieldCheckIcon className="w-6 h-6 stroke-[2.4] text-purple-600" />
        ) : (
          <LoginDoorIcon className="w-6 h-6 stroke-[2.4]" />
        )}
      </div>

      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-[25px] sm:text-[27px] font-bold text-slate-900 tracking-tight mb-2">
          {requires2FA ? "2-Step Verification" : "Sign in with email"}
        </h1>
        <p className="text-[13.5px] text-slate-500 leading-snug max-w-72.5 mx-auto">
          {requires2FA
            ? "Enter the 6-digit verification code from your Google Authenticator or Microsoft Authenticator app."
            : "Make a new doc to bring your words, data, and teams together. For free"}
        </p>
      </div>

      {/* Notification Banner */}
      {statusMsg && (
        <div
          className={`mb-5 p-3.5 rounded-xl text-sm leading-snug transition-all ${
            statusMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* 2FA Form or Login Form */}
      {requires2FA ? (
        <form onSubmit={handleVerify2FA} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 text-center">
              6-Digit Authenticator Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={twoFactorCode}
              onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              autoFocus
              className="w-full text-center tracking-[0.4em] text-2xl font-mono py-3.5 px-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition-all font-bold text-slate-900"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading || twoFactorCode.length < 6}
            className="w-full py-3.5 px-4 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(147,51,234,0.3)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Verify & Sign In"
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setRequires2FA(false);
              setTempToken("");
              setTwoFactorCode("");
              setStatusMsg(null);
            }}
            className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-800 py-1 transition-colors"
          >
            ← Back to email and password
          </button>
        </form>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <InputField
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={MailIcon}
              required
              autoComplete="email"
              disabled={loading}
            />

            <InputField
              id="password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={LockIcon}
              required
              autoComplete="current-password"
              disabled={loading}
            />

            {/* Forgot Password Link */}
            <div className="text-right pt-0.5 pb-1">
              <Link
                href="/auth/forgot-password"
                className="text-[13px] font-medium text-slate-700 hover:text-slate-950 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {/* Primary CTA Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Get Started"
              )}
            </button>
          </form>

          {/* Dotted Divider */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="w-full border-t border-dotted border-slate-300" />
            <span className="absolute bg-white px-3 text-[12px] text-slate-400 font-medium">
              Or sign in with
            </span>
          </div>

          {/* Social Providers */}
          <SocialButtons onSelect={handleSocialSelect} disabled={loading} />

          {/* Bottom Switch Link */}
          <div className="mt-7 text-center">
            <p className="text-[13px] text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/auth/signup"
                className="font-semibold text-slate-900 hover:underline transition-all"
              >
                Sign up
              </Link>
            </p>
          </div>
        </>
      )}
    </div>
  );
}
