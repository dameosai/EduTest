"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "./Icons.js";

export default function InputField({
  id,
  type = "text",
  placeholder,
  value,
  onChange,
  icon: Icon,
  required = false,
  autoComplete,
  disabled = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="relative w-full">
      <div className="flex items-center w-full bg-[#f1f3f5] hover:bg-[#e9ecef] focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-900/10 focus-within:border-slate-300 rounded-2xl transition-all duration-150 border border-transparent">
        {Icon && (
          <div className="pl-4 pr-1 text-slate-400 select-none flex items-center justify-center">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <input
          id={id}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          disabled={disabled}
          className="w-full py-3.5 px-3 bg-transparent text-slate-800 placeholder-slate-400 text-[15px] font-normal outline-none focus:outline-none disabled:opacity-50"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="pr-4 pl-1 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none cursor-pointer flex items-center justify-center"
          >
            {showPassword ? (
              <EyeOffIcon className="w-5 h-5" />
            ) : (
              <EyeIcon className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
