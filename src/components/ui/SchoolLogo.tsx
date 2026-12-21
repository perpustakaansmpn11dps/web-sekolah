"use client";

import { useState } from "react";
import { Shield } from "lucide-react";

interface SchoolLogoProps {
  logoUrl?: string | null;
  schoolName: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "on-dark";
}

export function SchoolLogo({
  logoUrl,
  schoolName,
  size = "md",
  variant = "default",
}: SchoolLogoProps) {
  const [failed, setFailed] = useState(false);

  const boxSize =
    size === "sm"
      ? "w-9 h-9 rounded-lg"
      : size === "lg"
      ? "w-11 h-11 rounded-xl"
      : "w-10 h-10 rounded-xl";

  const iconSize = size === "lg" ? "w-6 h-6" : "w-5 h-5";

  if (logoUrl && logoUrl.trim() && !failed) {
    return (
      <div
        className={`${boxSize} overflow-hidden flex items-center justify-center shrink-0 p-1 ${
          variant === "on-dark"
            ? "bg-white/95 shadow-xs"
            : "bg-white border border-slate-200/80 shadow-xs"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`Logo ${schoolName}`}
          onError={() => setFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} flex items-center justify-center shrink-0 shadow-sm ${
        variant === "on-dark"
          ? "bg-white/10 text-white"
          : "bg-[#133B6B] text-white"
      }`}
    >
      <Shield className={`${iconSize} text-[#F5A623]`} />
    </div>
  );
}
