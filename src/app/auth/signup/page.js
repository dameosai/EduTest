"use client";

import { useState } from "react";
import Link from "next/link";
import { UserPlusIcon, UserIcon, MailIcon, LockIcon } from "@/components/Icons.js";
import InputField from "@/components/InputField.js";
import SocialButtons from "@/components/SocialButtons.js";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || data.message || "Failed to create account");
      }

      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }

      setStatusMsg({
        type: "success",
        text: data.message || "Account created! You can now sign in.",
      });
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Network error. Make sure the backend is running.",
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
        throw new Error(data.detail || data.message || `Failed to sign up with ${provider}`);
      }

      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }

      setStatusMsg({
        type: "success",
        text: data.message || `Connected with ${provider}!`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Social signup failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[30px] p-7 sm:p-9 shadow-[0_16px_50px_rgba(28,49,85,0.08)] border border-white/80">
      {/* Top Icon Badge */}
      <div className="w-[60px] h-[60px] rounded-2xl bg-white border border-slate-100 shadow-[0_3px_10px_rgba(0,0,0,0.04)] flex items-center justify-center mx-auto mb-6 text-slate-800">
        <UserPlusIcon className="w-6 h-6 stroke-[2.4]" />
      </div>

      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-[25px] sm:text-[27px] font-bold text-slate-900 tracking-tight mb-2">
          Create an account
        </h1>
        <p className="text-[13.5px] text-slate-500 leading-snug max-w-[300px] mx-auto">
          Register as a Teacher on EDUTEST to collaborate and manage your classroom.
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

      {/* Signup Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <InputField
          id="name"
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          icon={UserIcon}
          required
          autoComplete="name"
          disabled={loading}
        />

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
          autoComplete="new-password"
          disabled={loading}
        />

        {/* Primary CTA Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-3.5 px-4 rounded-2xl bg-[#1e2022] hover:bg-[#111214] text-white font-medium text-[15px] shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            "Register as Teacher"
          )}
        </button>
      </form>

      {/* Dotted Divider */}
      <div className="relative my-6 flex items-center justify-center">
        <div className="w-full border-t border-dotted border-slate-300" />
        <span className="absolute bg-white px-3 text-[12px] text-slate-400 font-medium">
          Or sign up with
        </span>
      </div>

      {/* Social Providers */}
      <SocialButtons onSelect={handleSocialSelect} disabled={loading} />

      {/* Bottom Switch Link */}
      <div className="mt-7 text-center">
        <p className="text-[13px] text-slate-500">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-slate-900 hover:underline transition-all"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
