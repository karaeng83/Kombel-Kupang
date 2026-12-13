import React from "react";

interface DiskominfoLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  framed?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<DiskominfoLogoProps["size"]>, string> = {
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-10 w-10",
  xl: "h-12 w-12",
};

export function DiskominfoLogo({
  size = "lg",
  framed = false,
  className = "",
}: DiskominfoLogoProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (framed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-xl bg-white/95 p-1 shadow-xs ring-1 ring-white/40 ${sizeClass} ${className}`}
      >
        <img
          src="/images/logo-diskominfo-kupang.png"
          alt="Logo Resmi Diskominfo Kabupaten Kupang"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <img
      src="/images/logo-diskominfo-kupang.png"
      alt="Logo Resmi Diskominfo Kabupaten Kupang"
      className={`shrink-0 object-contain ${sizeClass} ${className}`}
    />
  );
}
