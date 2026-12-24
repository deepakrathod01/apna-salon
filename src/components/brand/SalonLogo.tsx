import React from "react";

interface SalonLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

export function SalonLogo({
  variant = "light",
  compact = false,
  className = "",
}: SalonLogoProps) {
  const primaryText = variant === "light" ? "text-white" : "text-[#0B1120]";
  const subText = variant === "light" ? "text-[#60A5FA]" : "text-[#2563EB]";
  const letterA = variant === "light" ? "#FFFFFF" : "#0B1120";

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="4" y="4" width="56" height="56" rx="2" stroke="#3B82F6" strokeWidth="1.75" />
        <rect
          x="8"
          y="8"
          width="48"
          height="48"
          rx="1"
          stroke="#FFFFFF"
          strokeOpacity="0.2"
          strokeWidth="0.75"
        />
        <path
          d="M18 45L28 19H30.2L40.2 45H37.3L34.5 37.2H23.6L20.8 45H18ZM24.5 34.8H33.6L29.05 22.8L24.5 34.8Z"
          fill={letterA}
        />
        <path
          d="M34.2 33.2C34.2 30.2 36.7 28.2 39.9 28.2C42.2 28.2 43.9 29.1 44.8 30.3L43.2 32C42.4 31 41.2 30.4 39.8 30.4C37.9 30.4 36.6 31.4 36.6 32.9C36.6 34.2 37.7 35 40.2 35.7C43.4 36.6 45.3 37.9 45.3 40.7C45.3 43.8 42.8 46 39.1 46C36.4 46 34.4 44.9 33.1 43.3L34.8 41.5C35.9 42.8 37.4 43.7 39.2 43.7C41.4 43.7 42.8 42.6 42.8 41C42.8 39.4 41.6 38.7 39 37.9C35.9 36.9 34.2 35.7 34.2 33.2Z"
          fill="#3B82F6"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-editorial text-xl tracking-[0.2em] font-semibold uppercase ${primaryText}`}
          >
            Apna Salon
          </span>
          <span
            className={`mt-1 text-[9.5px] tracking-[0.26em] font-semibold uppercase ${subText}`}
          >
            Men&apos;s Grooming Lounge
          </span>
        </span>
      )}
    </span>
  );
}
