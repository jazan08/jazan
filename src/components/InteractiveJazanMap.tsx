"use client";

import React, { useState } from "react";
import { Compass, MapPin, Layers } from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  Locale,
  REGIONS,
  RegionId,
} from "@/data/jazanData";

interface InteractiveJazanMapProps {
  locale: Locale;
  activeRegion?: RegionId | "all";
  selectedGovernorateId?: string | null;
  onSelectGovernorate: (gov: Governorate) => void;
  onFilterRegion?: (region: RegionId | "all") => void;
  variant?: "dark" | "parchment" | "editorial" | "glass" | "heritage";
  compact?: boolean;
}

const REGION_DOT_COLOR: Record<RegionId, string> = {
  mountains: "#34D399",
  tihama: "#F59E0B",
  coast: "#38BDF8",
  farasan: "#2DD4BF",
};

const REGION_DOT_COLOR_LIGHT: Record<RegionId, string> = {
  mountains: "#1D6B4A",
  tihama: "#C2762A",
  coast: "#0F6D8C",
  farasan: "#0D9488",
};

export function InteractiveJazanMap({
  locale,
  activeRegion = "all",
  selectedGovernorateId = null,
  onSelectGovernorate,
  onFilterRegion,
  variant = "dark",
  compact = false,
}: InteractiveJazanMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [internalFilter, setInternalFilter] = useState<RegionId | "all">(activeRegion);

  const effectiveFilter = onFilterRegion ? activeRegion : internalFilter;
  const setFilter = (r: RegionId | "all") => {
    if (onFilterRegion) onFilterRegion(r);
    else setInternalFilter(r);
  };

  const isLight = variant === "parchment" || variant === "editorial";
  const dotColors = isLight ? REGION_DOT_COLOR_LIGHT : REGION_DOT_COLOR;

  const visibleGovernorates =
    effectiveFilter === "all"
      ? GOVERNORATES
      : GOVERNORATES.filter((g) => g.regionId === effectiveFilter);

  const hoveredGov = GOVERNORATES.find((g) => g.id === hoveredId) ?? null;

  const containerClass =
    variant === "parchment"
      ? "bg-[#F4EEE1] border-[#D6C7AE] text-[#1A1A17]"
      : variant === "editorial"
      ? "bg-[#FAF7F2] border-[#E3DAD0] text-[#191614]"
      : variant === "glass"
      ? "bg-[#061822]/75 backdrop-blur-xl border-cyan-300/20 text-white"
      : variant === "heritage"
      ? "bg-[#1A130D] border-[#C89552]/35 text-[#F9F2E7]"
      : "bg-[#091210]/90 border-white/10 text-white";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${containerClass} ${
        compact ? "p-4" : "p-5 md:p-6"
      }`}
    >
      {/* Header & Region Filters */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              isLight ? "bg-[#183B2E]/10 text-[#183B2E]" : "bg-white/10 text-amber-300"
            }`}
          >
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight md:text-base">
              {locale === "ar"
                ? "الخريطة الجغرافية التفاعلية لمنطقة جازان"
                : "Interactive Geographical Map of Jazan"}
            </h3>
            <p
              className={`text-xs ${
                isLight ? "text-stone-600" : "text-white/60"
              }`}
            >
              {locale === "ar"
                ? "انقر على أي محافظة لاستعراض معالمها والخدمات والطرق"
                : "Click any governorate pin to explore attractions, services & road notes"}
            </p>
          </div>
        </div>

        {/* Region Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Region filters">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              effectiveFilter === "all"
                ? isLight
                  ? "bg-[#183B2E] text-white"
                  : "bg-amber-400 text-stone-950"
                : isLight
                ? "bg-stone-200/80 text-stone-700 hover:bg-stone-300/80"
                : "bg-white/10 text-white/75 hover:bg-white/20"
            }`}
          >
            {locale === "ar" ? "الكل (١٧)" : "All (17)"}
          </button>
          {REGIONS.map((region) => {
            const active = effectiveFilter === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => setFilter(region.id)}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? isLight
                      ? "bg-stone-900 text-white"
                      : "bg-white text-stone-950"
                    : isLight
                    ? "bg-stone-200/70 text-stone-700 hover:bg-stone-300/70"
                    : "bg-white/10 text-white/75 hover:bg-white/20"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: dotColors[region.id] }}
                />
                <span>
                  {region.id === "mountains"
                    ? locale === "ar"
                      ? "الجبل"
                      : "Mountains"
                    : region.id === "tihama"
                    ? locale === "ar"
                      ? "تهامة"
                      : "Tihama"
                    : region.id === "coast"
                    ? locale === "ar"
                      ? "الساحل"
                      : "Coast"
                    : locale === "ar"
                    ? "فرسان"
                    : "Farasan"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive SVG Topographic & Bathymetric Schematic */}
      <div className="relative w-full overflow-hidden rounded-xl border border-current/10">
        <svg
          viewBox="0 0 600 520"
          className="h-auto w-full select-none"
          role="img"
          aria-label={
            locale === "ar"
              ? "خريطة تفاعلية لمحافظات منطقة جازان وجزر فرسان"
              : "Interactive map of Jazan Region governorates and Farasan Islands"
          }
        >
          <defs>
            <linearGradient id={`seaGrad-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isLight ? "#C7E4EC" : "#072838"} />
              <stop offset="100%" stopColor={isLight ? "#A7D3DF" : "#0B4659"} />
            </linearGradient>
            <linearGradient id={`landGrad-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isLight ? "#EAE0CA" : "#18211C"} />
              <stop offset="55%" stopColor={isLight ? "#E2D4B7" : "#1E2B22"} />
              <stop offset="100%" stopColor={isLight ? "#C7D8C5" : "#123225"} />
            </linearGradient>
            <radialGradient id={`mtnGlow-${variant}`} cx="78%" cy="38%" r="42%">
              <stop offset="0%" stopColor={isLight ? "#2D6A4F" : "#34D399"} stopOpacity="0.28" />
              <stop offset="100%" stopColor={isLight ? "#2D6A4F" : "#34D399"} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`reefGlow-${variant}`} cx="20%" cy="60%" r="28%">
              <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Red Sea Backdrop */}
          <rect x="0" y="0" width="600" height="520" fill={`url(#seaGrad-${variant})`} />
          <rect x="0" y="0" width="600" height="520" fill={`url(#reefGlow-${variant})`} />

          {/* Subtle Cartographic Lat/Lon Grid */}
          {[100, 200, 300, 400, 500].map((x) => (
            <line
              key={`vx-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="520"
              stroke={isLight ? "rgba(30,40,35,0.08)" : "rgba(255,255,255,0.06)"}
              strokeDasharray="3 5"
            />
          ))}
          {[100, 200, 300, 400].map((y) => (
            <line
              key={`hy-${y}`}
              x1="0"
              y1={y}
              x2="600"
              y2={y}
              stroke={isLight ? "rgba(30,40,35,0.08)" : "rgba(255,255,255,0.06)"}
              strokeDasharray="3 5"
            />
          ))}

          {/* Bathymetry Rings around Farasan */}
          <ellipse
            cx="114"
            cy="314"
            rx="78"
            ry="66"
            fill="none"
            stroke={isLight ? "rgba(13,148,136,0.3)" : "rgba(45,212,191,0.28)"}
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <ellipse
            cx="114"
            cy="314"
            rx="50"
            ry="42"
            fill={isLight ? "rgba(20,184,166,0.14)" : "rgba(45,212,191,0.14)"}
          />

          {/* Mainland Jazan Schematic Silhouette (NW to SE Red Sea Coast + Eastern Highlands) */}
          <path
            d="M 188 18 L 478 28 L 548 130 L 535 280 L 495 435 L 385 492 L 325 462 L 298 395 L 258 332 L 236 286 L 258 242 L 240 190 L 210 130 L 175 74 Z"
            fill={`url(#landGrad-${variant})`}
            stroke={isLight ? "#8C7A5B" : "rgba(255,255,255,0.24)"}
            strokeWidth="1.8"
          />

          {/* Highland Mountain Elevation Glow & Contour Lines (Eastern Sarawat Arc) */}
          <path
            d="M 188 18 L 478 28 L 548 130 L 535 280 L 495 435 L 385 492 L 325 462 L 298 395 L 258 332 L 236 286 L 258 242 L 240 190 L 210 130 L 175 74 Z"
            fill={`url(#mtnGlow-${variant})`}
          />
          <path
            d="M 340 70 Q 430 90 485 165 Q 505 230 462 320"
            fill="none"
            stroke={isLight ? "rgba(29,107,74,0.35)" : "rgba(52,211,153,0.28)"}
            strokeWidth="1.4"
            strokeDasharray="6 4"
          />
          <path
            d="M 378 90 Q 455 120 495 190 Q 510 245 478 300"
            fill="none"
            stroke={isLight ? "rgba(29,107,74,0.5)" : "rgba(52,211,153,0.4)"}
            strokeWidth="1.2"
          />

          {/* Farasan Archipelago Coral Islands */}
          <g>
            <path
              d="M 88 296 Q 108 278 132 292 Q 144 312 126 328 Q 98 334 86 314 Z"
              fill={isLight ? "#F0E5CC" : "#1B4A4A"}
              stroke="#2DD4BF"
              strokeWidth="1.4"
            />
            <ellipse
              cx="84"
              cy="336"
              rx="14"
              ry="7"
              fill={isLight ? "#F0E5CC" : "#1B4A4A"}
              stroke="#2DD4BF"
              strokeWidth="1"
            />
            <ellipse
              cx="144"
              cy="280"
              rx="9"
              ry="5"
              fill={isLight ? "#F0E5CC" : "#1B4A4A"}
              stroke="#2DD4BF"
              strokeWidth="1"
            />
          </g>

          {/* Maritime Ferry Route Line: Jizan Port <-> Farasan */}
          <path
            d="M 248 302 Q 182 296 122 312"
            fill="none"
            stroke="#2DD4BF"
            strokeWidth="1.6"
            strokeDasharray="5 5"
            opacity="0.8"
          />

          {/* Zone Watermark Labels */}
          <text
            x="88"
            y="148"
            textAnchor="middle"
            fill={isLight ? "rgba(15,80,105,0.62)" : "rgba(186,230,253,0.52)"}
            fontSize="11"
            fontWeight="700"
            letterSpacing="1.5"
          >
            {locale === "ar" ? "البحر الأحمر" : "RED SEA"}
          </text>
          <text
            x="472"
            y="74"
            textAnchor="middle"
            fill={isLight ? "rgba(24,80,55,0.72)" : "rgba(110,231,183,0.62)"}
            fontSize="11"
            fontWeight="700"
          >
            {locale === "ar" ? "القطاع الجبلي" : "HIGHLANDS"}
          </text>
          <text
            x="355"
            y="482"
            textAnchor="middle"
            fill={isLight ? "rgba(140,86,28,0.72)" : "rgba(252,211,77,0.58)"}
            fontSize="11"
            fontWeight="700"
          >
            {locale === "ar" ? "سهول تهامة" : "TIHAMA PLAINS"}
          </text>

          {/* Compass Rose (Top-Left) */}
          <g transform="translate(46, 48)" opacity="0.8">
            <circle
              cx="0"
              cy="0"
              r="20"
              fill="none"
              stroke={isLight ? "#183B2E" : "rgba(255,255,255,0.35)"}
              strokeWidth="1"
            />
            <polygon
              points="0,-16 4,-2 0,-5 -4,-2"
              fill={isLight ? "#C46B3B" : "#F59E0B"}
            />
            <polygon
              points="0,16 3,2 0,5 -3,2"
              fill={isLight ? "#183B2E" : "rgba(255,255,255,0.45)"}
            />
            <text
              x="0"
              y="-23"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill={isLight ? "#183B2E" : "#FDE68A"}
            >
              {locale === "ar" ? "ش" : "N"}
            </text>
          </g>

          {/* Interactive Governorate Pins */}
          {GOVERNORATES.map((gov) => {
            const isMatch =
              effectiveFilter === "all" || gov.regionId === effectiveFilter;
            const isSelected = selectedGovernorateId === gov.id;
            const isHovered = hoveredId === gov.id;
            const color = dotColors[gov.regionId];

            if (!isMatch) {
              return (
                <g
                  key={gov.id}
                  transform={`translate(${gov.mapX}, ${gov.mapY})`}
                  opacity={0.18}
                  className="pointer-events-none"
                >
                  <circle r="3.5" fill={color} />
                </g>
              );
            }

            return (
              <g
                key={gov.id}
                transform={`translate(${gov.mapX}, ${gov.mapY})`}
                className="cursor-pointer transition-opacity duration-300"
                onMouseEnter={() => setHoveredId(gov.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectGovernorate(gov)}
                role="button"
                tabIndex={0}
                aria-label={`${gov.name[locale]} — ${gov.tagline[locale]}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectGovernorate(gov);
                  }
                }}
              >
                {/* Outer Pulse Ring */}
                {(isSelected || isHovered) && (
                  <circle
                    r="16"
                    fill={color}
                    fillOpacity="0.22"
                    stroke={color}
                    strokeWidth="1.2"
                  />
                )}
                {/* Pin Core */}
                <circle
                  r={isSelected ? 7.5 : isHovered ? 7 : 5.5}
                  fill={color}
                  stroke={isLight ? "#FAF7F2" : "#070B0A"}
                  strokeWidth="2"
                />
                {/* Label pill */}
                <g transform="translate(0, -14)">
                  <rect
                    x={locale === "ar" ? -34 : -37}
                    y="-12"
                    width={locale === "ar" ? 68 : 74}
                    height="17"
                    rx="8.5"
                    fill={
                      isSelected || isHovered
                        ? isLight
                          ? "#183B2E"
                          : "#F59E0B"
                        : isLight
                        ? "rgba(250,247,242,0.92)"
                        : "rgba(7,15,14,0.86)"
                    }
                    stroke={color}
                    strokeOpacity={isSelected || isHovered ? 1 : 0.45}
                    strokeWidth="0.9"
                  />
                  <text
                    x="0"
                    y="-0.5"
                    textAnchor="middle"
                    fontSize="8.8"
                    fontWeight="700"
                    fill={
                      isSelected || isHovered
                        ? isLight
                          ? "#FFFFFF"
                          : "#090D0B"
                        : isLight
                        ? "#1C1917"
                        : "#F8FAFC"
                    }
                  >
                    {gov.name[locale].split(" (")[0]}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Live Hover / Instruction Strip */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs ${
            isLight
              ? "border-stone-300/70 bg-stone-100/80 text-stone-700"
              : "border-white/10 bg-black/40 text-white/80"
          }`}
        >
          {hoveredGov ? (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-amber-500" />
              <span className="font-bold">{hoveredGov.name[locale]}</span>
              <span className="opacity-75">— {hoveredGov.tagline[locale]}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 opacity-75">
              <Layers className="h-3.5 w-3.5" />
              <span>
                {locale === "ar"
                  ? `عرض ${visibleGovernorates.length} موقعاً تفاعلياً • خريطة تخطيطية استرشادية`
                  : `Showing ${visibleGovernorates.length} interactive destinations • Schematic orientation map`}
              </span>
            </div>
          )}
          <span
            dir="ltr"
            className="inline-block font-mono text-[10px] uppercase tracking-wider opacity-60"
          >
            16.5°–17.8°N • 41.8°–43.3°E
          </span>
        </div>
      </div>

      {/* Quick Accessible Governorate Selector Chips below Map for Mobile Ergonomics */}
      {!compact && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleGovernorates.map((gov) => {
            const active = selectedGovernorateId === gov.id;
            return (
              <button
                key={gov.id}
                type="button"
                onClick={() => onSelectGovernorate(gov)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? isLight
                      ? "border-[#183B2E] bg-[#183B2E] text-white"
                      : "border-amber-400 bg-amber-400 text-stone-950"
                    : isLight
                    ? "border-stone-300 bg-white/70 text-stone-800 hover:border-stone-500"
                    : "border-white/10 bg-white/5 text-white/85 hover:bg-white/15"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: dotColors[gov.regionId] }}
                />
                <span>{gov.name[locale].split(" (")[0]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
