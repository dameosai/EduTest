"use client";

import { useState } from "react";
import Link from "next/link";
import {
  KeyIcon,
  ShieldCheckIcon,
  LockIcon,
  MailIcon,
  CheckCircleIcon,
} from "@/components/Icons.js";
import InputField from "@/components/InputField.js";
import CodeInput from "@/components/CodeInput.js";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: Password, 4: Done
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null); // { type: 'success' | 'error', text: '' }

  // Step 1: Send 6-character code
  const handleSendCode = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || "Failed to send reset code");
      }

      setStatusMsg({
        type: "success",
        text: data.message || "Verification code sent to your email!",
      });
      setStep(2);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to connect to backend",
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify 6-character code
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setStatusMsg(null);

    const fullCode = code.join("").trim();
    if (fullCode.length < 6) {
      setStatusMsg({
        type: "error",
        text: "Please enter all 6 digits/characters of the code.",
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: fullCode }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || "Invalid verification code");
      }

      setStatusMsg({
        type: "success",
        text: "Code verified! Please set your new password.",
      });
      setStep(3);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Verification failed",
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset password with confirm password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setStatusMsg(null);

    if (password.length < 6) {
      setStatusMsg({
        type: "error",
        text: "Password must be at least 6 characters long.",
      });
      return;
    }

    if (password !== confirmPassword) {
      setStatusMsg({
        type: "error",
        text: "Passwords do not match. Please verify both fields.",
      });
      return;
    }

    setLoading(true);

    try {
      const fullCode = code.join("").trim();
      const res = await fetch("/api/auth/forgot-password/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code: fullCode,
          new_password: password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || "Failed to reset password");
      }

      setStatusMsg({
        type: "success",
        text: data.message || "Password successfully reset!",
      });
      setStep(4); // Success screen
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to reset password",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[30px] p-7 sm:p-9 shadow-[0_16px_50px_rgba(28,49,85,0.08)] border border-white/80 transition-all">
      {/* Top Icon Badge */}
      <div className="w-[60px] h-[60px] rounded-2xl bg-white border border-slate-100 shadow-[0_3px_10px_rgba(0,0,0,0.04)] flex items-center justify-center mx-auto mb-5 text-slate-800">
        {step === 1 && <KeyIcon className="w-6 h-6 stroke-[2.4]" />}
        {step === 2 && <ShieldCheckIcon className="w-6 h-6 stroke-[2.4]" />}
        {step === 3 && <LockIcon className="w-6 h-6 text-slate-800" />}
        {step === 4 && <CheckCircleIcon className="w-7 h-7 text-emerald-600" />}
      </div>

      {/* Step Indicator (Steps 1 to 3) */}
      {step <= 3 && (
        <div className="flex items-center justify-center gap-2 mb-4">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                s === step
                  ? "w-8 bg-slate-900"
                  : s < step
                  ? "w-5 bg-emerald-500"
                  : "w-5 bg-slate-200"
              }`}
            />
          ))}
        </div>
      )}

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

      {/* STEP 1: Enter Email */}
      {step === 1 && (
        <>
          <div className="text-center mb-6">
            <h1 className="text-[25px] sm:text-[27px] font-bold text-slate-900 tracking-tight mb-2">
              Forgot password?
            </h1>
            <p className="text-[13.5px] text-slate-500 leading-snug max-w-[290px] mx-auto">
              Enter your email address and we&apos;ll send you a 6-digit verification code.
            </p>
          </div>

          <form onSubmit={handleSendCode} className="space-y-4">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Send Reset Code"
              )}
            </button>
          </form>
        </>
      )}

      {/* STEP 2: Enter 6-digit/character code */}
      {step === 2 && (
        <>
          <div className="text-center mb-6">
            <h1 className="text-[25px] sm:text-[27px] font-bold text-slate-900 tracking-tight mb-2">
              Verification Code
            </h1>
            <p className="text-[13.5px] text-slate-500 leading-snug max-w-[300px] mx-auto">
              Enter the 6-character code sent to{" "}
              <span className="font-semibold text-slate-800">{email}</span>
            </p>
          </div>

          <form onSubmit={handleVerifyCode} className="space-y-5">
            {/* 6 Individual Input Boxes */}
            <CodeInput
              length={6}
              value={code}
              onChange={setCode}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || code.join("").trim().length < 6}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Verify Code"
              )}
            </button>

            <button
              type="submit"
              disabled={loading || code.join("").trim().length < 6}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Verify Code"
              )}
            </button>

            {/* Back / Resend options */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setStatusMsg(null);
                }}
                className="hover:text-slate-900 underline cursor-pointer"
              >
                &larr; Change email
              </button>
              <button
                type="button"
                onClick={handleSendCode}
                disabled={loading}
                className="hover:text-slate-900 font-medium cursor-pointer"
              >
                Resend code
              </button>
            </div>
          </form>
        </>
      )}

      {/* STEP 3: Enter New Password & Confirm Password */}
      {step === 3 && (
        <>
          <div className="text-center mb-6">
            <h1 className="text-[25px] sm:text-[27px] font-bold text-slate-900 tracking-tight mb-2">
              Set new password
            </h1>
            <p className="text-[13.5px] text-slate-500 leading-snug max-w-[290px] mx-auto">
              Please enter and confirm your new password below.
            </p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <InputField
              id="password"
              type="password"
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={LockIcon}
              required
              autoComplete="new-password"
              disabled={loading}
            />

            <InputField
              id="confirmPassword"
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={LockIcon}
              required
              autoComplete="new-password"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        </>
      )}

      {/* STEP 4: Success Screen */}
      {step === 4 && (
        <div className="text-center py-2">
          <h1 className="text-[25px] sm:text-[27px] font-bold text-slate-900 tracking-tight mb-2">
            Password reset!
          </h1>
          <p className="text-[13.5px] text-slate-500 leading-relaxed mb-6 max-w-[280px] mx-auto">
            Your password has been successfully updated. You can now sign in with your new credentials.
          </p>

          <Link
            href="/auth/login"
            className="w-full inline-flex items-center justify-center py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all"
          >
            Sign In Now &rarr;
          </Link>
        </div>
      )}

      {/* Bottom Switch Link */}
      {step !== 4 && (
        <div className="mt-7 text-center">
          <p className="text-[13px] text-slate-500">
            Remember your password?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-slate-900 hover:underline transition-all"
            >
              Sign in
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
