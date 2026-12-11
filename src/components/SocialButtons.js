"use client";

import { GoogleLogo, FacebookLogo, AppleLogo } from "./Icons.js";

export default function SocialButtons({ onSelect, disabled = false }) {
  const providers = [
    { id: "google", name: "Google", icon: GoogleLogo },
    { id: "facebook", name: "Facebook", icon: FacebookLogo },
    { id: "apple", name: "Apple", icon: AppleLogo },
  ];

  return (
    <div className="grid grid-cols-3 gap-3.5 w-full">
      {providers.map((p) => {
        const Icon = p.icon;
        return (
          <button
            key={p.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect && onSelect(p.id)}
            aria-label={`Sign in with ${p.name}`}
            className="h-12 w-full flex items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-slate-50/80 hover:border-slate-300 active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Icon className="w-5 h-5" />
          </button>
        );
      })}
    </div>
  );
}
