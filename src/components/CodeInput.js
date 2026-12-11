"use client";

import { useRef } from "react";

export default function CodeInput({
  length = 6,
  value = [],
  onChange,
  disabled = false,
}) {
  const inputRefs = useRef([]);

  const handleChange = (e, index) => {
    const rawVal = e.target.value;
    if (!rawVal) {
      const newCode = [...value];
      newCode[index] = "";
      onChange(newCode);
      return;
    }

    // Take the last entered character and uppercase it (supports digits or letters)
    const char = rawVal.slice(-1).toUpperCase();
    if (!/^[0-9A-Z]$/.test(char)) return;

    const newCode = [...value];
    newCode[index] = char;
    onChange(newCode);

    // Auto-focus the next box
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (!value[index] && index > 0) {
        // Current box is empty, move back and clear previous box
        const newCode = [...value];
        newCode[index - 1] = "";
        onChange(newCode);
        inputRefs.current[index - 1]?.focus();
      } else {
        const newCode = [...value];
        newCode[index] = "";
        onChange(newCode);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData
      .getData("text")
      .trim()
      .replace(/[^0-9A-Za-z]/g, "")
      .toUpperCase();

    if (!pasteData) return;

    const newCode = [...value];
    for (let i = 0; i < length; i++) {
      if (pasteData[i]) {
        newCode[i] = pasteData[i];
      }
    }
    onChange(newCode);

    const nextIndex = Math.min(pasteData.length, length - 1);
    inputRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-2.5 w-full my-2">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputRefs.current[i] = el)}
          type="text"
          inputMode="text"
          autoCapitalize="characters"
          maxLength={1}
          value={value[i] || ""}
          disabled={disabled}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={handlePaste}
          className="w-full h-13 sm:h-14 rounded-2xl bg-[#f1f3f5] hover:bg-[#e9ecef] focus:bg-white text-center font-bold text-lg sm:text-xl text-slate-900 border border-transparent focus:border-slate-300 focus:ring-2 focus:ring-slate-900/10 transition-all outline-none select-none disabled:opacity-50"
          aria-label={`Digit or character ${i + 1}`}
        />
      ))}
    </div>
  );
}
