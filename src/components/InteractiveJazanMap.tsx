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
  tihama: "#F5B841",
  coast: "#38BDF8",
  farasan: "#2DD4BF",
};

const REGION_DOT_COLOR_LIGHT: Record<RegionId, string> = {
  mountains: "#1D6B4A",
  tihama: "#C2762A",
  coast: "#0F6D8C",
  farasan: "#0D9488",
};

type LabelPlacement = "top" | "bottom" | "left" | "right";

interface ReliefPinPlacement {
  x: number;
  y: number;
  placement: LabelPlacement;
}

/**
 * Calibrated geographic positions on the 1000x1000 3D shaded-relief map of Jazan
 * (`/images/jazan-relief-map.jpg`), paired with collision-free directional label
 * anchors so all 17 governorate names remain crisp and non-overlapping in AR & EN.
 */
const RELIEF_MAP_PINS: Record<string, ReliefPinPlacement> = {
  // === COASTAL GOVERNORATES (4) ===
  "al-darb": { x: 268, y: 245, placement: "top" },
  baish: { x: 348, y: 382, placement: "left" },
  sabya: { x: 406, y: 492, placement: "left" },
  jizan: { x: 458, y: 646, placement: "left" },

  // === MOUNTAIN GOVERNORATES (6) ===
  "al-rayth": { x: 578, y: 306, placement: "top" },
  "al-dayer": { x: 726, y: 368, placement: "right" },
  harub: { x: 512, y: 396, placement: "left" },
  fayfa: { x: 704, y: 446, placement: "right" },
  "al-eidabi": { x: 598, y: 462, placement: "top" },
  "al-aridah": { x: 710, y: 556, placement: "right" },

  // === TIHAMA GOVERNORATES (6) ===
  damad: { x: 506, y: 540, placement: "bottom" },
  "abu-arish": { x: 596, y: 616, placement: "right" },
  "al-harth": { x: 738, y: 696, placement: "right" },
  "ahad-al-masarihah": { x: 586, y: 718, placement: "left" },
  samtah: { x: 578, y: 804, placement: "left" },
  "al-tuwal": { x: 618, y: 882, placement: "right" },

  // === FARASAN ARCHIPELAGO (1) ===
  "farasan-islands": { x: 184, y: 744, placement: "top" },
};

function computePillMetrics(
  label: string,
  locale: Locale,
  placement: LabelPlacement
) {
  const charUnit = locale === "ar" ? 8.2 : 8.1;
  const pillW = Math.max(78, Math.round(label.length * charUnit + 32));
  const pillH = 26;
  const gap = 15;

  let rectX = -pillW / 2;
  let rectY = -gap - pillH;
  let lineX2 = 0;
  let lineY2 = -gap;

  if (placement === "bottom") {
    rectX = -pillW / 2;
    rectY = gap;
    lineX2 = 0;
    lineY2 = gap;
  } else if (placement === "left") {
    rectX = -gap - pillW;
    rectY = -pillH / 2;
    lineX2 = -gap;
    lineY2 = 0;
  } else if (placement === "right") {
    rectX = gap;
    rectY = -pillH / 2;
    lineX2 = gap;
    lineY2 = 0;
  }

  return {
    pillW,
    pillH,
    rectX,
    rectY,
    textX: rectX + pillW / 2,
    textY: rectY + pillH / 2 + 4.5,
    lineX2,
    lineY2,
  };
}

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
  const [internalFilter, setInternalFilter] = useState<RegionId | "all">(
    activeRegion
  );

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

  // Render hovered/selected pin last so it always sits on top in SVG z-order
  const orderedGovernorates = [...GOVERNORATES].sort((a, b) => {
    const scoreA =
      a.id === hoveredId ? 2 : a.id === selectedGovernorateId ? 1 : 0;
    const scoreB =
      b.id === hoveredId ? 2 : b.id === selectedGovernorateId ? 1 : 0;
    return scoreA - scoreB;
  });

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
              isLight
                ? "bg-[#183B2E]/10 text-[#183B2E]"
                : "bg-white/10 text-amber-300"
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
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Region filters"
        >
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

      {/* Interactive 3D Shaded-Relief Topographic Map Stage */}
      <div className="relative w-full overflow-hidden rounded-xl border border-current/15 bg-[#0A1E28]">
        <div className="mx-auto w-full max-w-[840px]">
          <svg
            viewBox="0 0 1000 1000"
            className="block h-auto w-full select-none"
            role="img"
            aria-label={
              locale === "ar"
                ? "خريطة تضاريس تفاعلية لمحافظات منطقة جازان وجزر فرسان"
                : "Interactive relief map of Jazan Region governorates and Farasan Islands"
            }
          >
            <defs>
              <filter
                id="pin-pill-shadow"
                x="-25%"
                y="-30%"
                width="150%"
                height="180%"
              >
                <feDropShadow
                  dx="0"
                  dy="3"
                  stdDeviation="4"
                  floodColor="#000000"
                  floodOpacity="0.55"
                />
              </filter>
              <radialGradient id="map-edge-vignette" cx="50%" cy="50%" r="68%">
                <stop offset="72%" stopColor="#061218" stopOpacity="0" />
                <stop offset="100%" stopColor="#061218" stopOpacity="0.34" />
              </radialGradient>
            </defs>

            {/* Official 3D Topographic Relief Map Background */}
            <image
              href="/images/jazan-relief-map.jpg"
              x="0"
              y="0"
              width="1000"
              height="1000"
              preserveAspectRatio="xMidYMid slice"
            />

            {/* Subtle Edge Vignette for Cinematic Frame Integration */}
            <rect
              x="0"
              y="0"
              width="1000"
              height="1000"
              fill="url(#map-edge-vignette)"
              className="pointer-events-none"
            />

            {/* Subtle Maritime Ferry Curve: Jizan Port <-> Farasan Archipelago */}
            <path
              d="M 452 650 Q 320 662 192 742"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="2.4"
              strokeDasharray="7 7"
              strokeLinecap="round"
              opacity={
                effectiveFilter === "all" ||
                effectiveFilter === "farasan" ||
                effectiveFilter === "coast"
                  ? 0.82
                  : 0.2
              }
              className="pointer-events-none transition-opacity duration-300"
            />

            {/* Cartographic Watermark Label: Red Sea */}
            <text
              x="128"
              y="476"
              textAnchor="middle"
              fill="rgba(224,247,255,0.72)"
              fontSize="18"
              fontWeight="700"
              letterSpacing={locale === "ar" ? "0.5" : "3"}
              style={{ textShadow: "0 2px 10px rgba(3,20,30,0.75)" }}
              className="pointer-events-none"
            >
              {locale === "ar" ? "البحر الأحمر" : "RED SEA"}
            </text>

            {/* Compass Rose (Top-Left) */}
            <g
              transform="translate(64, 68)"
              opacity="0.92"
              filter="url(#pin-pill-shadow)"
              className="pointer-events-none"
            >
              <circle
                cx="0"
                cy="0"
                r="28"
                fill="rgba(7,19,24,0.62)"
                stroke="rgba(229,184,105,0.65)"
                strokeWidth="1.4"
              />
              <polygon points="0,-20 5,-2 0,-6 -5,-2" fill="#E5B869" />
              <polygon
                points="0,20 4,2 0,6 -4,2"
                fill="rgba(248,244,236,0.65)"
              />
              <text
                x="0"
                y="-34"
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#F5D9A6"
              >
                {locale === "ar" ? "ش" : "N"}
              </text>
            </g>

            {/* Interactive Governorate Pins & Professionally Distributed Labels */}
            {orderedGovernorates.map((gov) => {
              const pin = RELIEF_MAP_PINS[gov.id];
              if (!pin) return null;

              const isMatch =
                effectiveFilter === "all" || gov.regionId === effectiveFilter;
              const isSelected = selectedGovernorateId === gov.id;
              const isHovered = hoveredId === gov.id;
              const isActive = isSelected || isHovered;
              const color = dotColors[gov.regionId];
              const shortLabel = gov.name[locale].split(" (")[0];
              const metrics = computePillMetrics(
                shortLabel,
                locale,
                pin.placement
              );

              if (!isMatch) {
                return (
                  <g
                    key={gov.id}
                    transform={`translate(${pin.x}, ${pin.y})`}
                    opacity={0.28}
                    className="pointer-events-none"
                  >
                    <circle
                      r="5"
                      fill={color}
                      stroke="#07120F"
                      strokeWidth="1.6"
                    />
                  </g>
                );
              }

              return (
                <g
                  key={gov.id}
                  data-map-governorate={gov.id}
                  transform={`translate(${pin.x}, ${pin.y})`}
                  className="cursor-pointer"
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
                  {/* Subtle Leader Hairline Connector */}
                  <line
                    x1="0"
                    y1="0"
                    x2={metrics.lineX2}
                    y2={metrics.lineY2}
                    stroke={isActive ? "#E5B869" : "rgba(248,244,236,0.75)"}
                    strokeWidth={isActive ? "2" : "1.4"}
                    strokeLinecap="round"
                  />

                  {/* Outer Pulse / Focus Halo */}
                  <circle
                    r={isActive ? 19 : 12}
                    fill={color}
                    fillOpacity={isActive ? 0.34 : 0.18}
                    stroke={isActive ? "#E5B869" : color}
                    strokeOpacity={isActive ? 0.95 : 0.45}
                    strokeWidth={isActive ? "2" : "1.1"}
                  />

                  {/* Pin Core */}
                  <circle
                    r={isActive ? 8.5 : 6.5}
                    fill={isActive ? "#E5B869" : color}
                    stroke="#07110E"
                    strokeWidth="2.4"
                  />

                  {/* Crisp High-Contrast Governorate Label Pill */}
                  <g filter="url(#pin-pill-shadow)">
                    <rect
                      x={metrics.rectX}
                      y={metrics.rectY}
                      width={metrics.pillW}
                      height={metrics.pillH}
                      rx="13"
                      fill={
                        isActive ? "#E5B869" : "rgba(7, 16, 14, 0.88)"
                      }
                      stroke={isActive ? "#FFF6E3" : color}
                      strokeOpacity={isActive ? 1 : 0.85}
                      strokeWidth={isActive ? "1.8" : "1.3"}
                    />
                    <text
                      x={metrics.textX}
                      y={metrics.textY}
                      textAnchor="middle"
                      fontSize="13.5"
                      fontWeight="700"
                      fill={isActive ? "#08100D" : "#F8F4EC"}
                    >
                      {shortLabel}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Hover / Instruction Strip */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs ${
            isLight
              ? "border-stone-300/70 bg-stone-100/90 text-stone-700"
              : "border-white/10 bg-[#06100E]/90 text-white/85"
          }`}
        >
          {hoveredGov ? (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#E5B869]" />
              <span className="font-bold">{hoveredGov.name[locale]}</span>
              <span className="opacity-80">— {hoveredGov.tagline[locale]}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 opacity-80">
              <Layers className="h-3.5 w-3.5 text-[#E5B869]" />
              <span>
                {locale === "ar"
                  ? `عرض ${visibleGovernorates.length} محافظة ووجهة تفاعلية • خريطة تضاريس استرشادية لمنطقة جازان`
                  : `Showing ${visibleGovernorates.length} interactive destinations • Relief orientation map of Jazan`}
              </span>
            </div>
          )}
          <span
            dir="ltr"
            className="inline-block font-mono text-[10px] uppercase tracking-wider opacity-65"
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
