"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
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
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/20 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-indigo-600/15 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-md w-full bg-slate-800/80 backdrop-blur-xl border border-slate-700/60 rounded-3xl p-8 sm:p-10 text-center shadow-2xl relative z-10">
        {/* 404 Badge */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 font-extrabold text-3xl mb-6 shadow-inner">
          404
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
          Page Not Found
        </h1>

        <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6">
          The page you are looking for does not exist, or direct access to this URL is restricted.
        </p>

        {/* Auto Redirect Countdown */}
        <div className="bg-slate-900/60 border border-slate-700/40 rounded-xl px-4 py-2.5 mb-6 text-xs text-slate-400">
          Redirecting to home in <span className="text-blue-400 font-bold">{countdown}s</span>...
        </div>

        {/* Back to Home Button */}
        <Link
          href="/"
          className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-semibold text-sm transition-all shadow-lg shadow-blue-600/25"
        >
          Back to Home &rarr;
        </Link>
      </div>
    </div>
  );
}
