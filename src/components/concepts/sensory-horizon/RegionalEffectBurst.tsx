"use client";

import React from "react";
import styles from "./sensoryHorizon.module.css";

export type BurstKind = "coffee" | "jasmine" | "seashells" | "underwater";

interface RegionalEffectBurstProps {
  burstKey: number;
  kind: BurstKind;
  reducedMotion: boolean;
}

const BURST_SLOTS = [
  { left: "12%", top: "62%", dx: "26px", dy: "-120px", spin: "38deg", delay: "0ms", scale: 1.0 },
  { left: "22%", top: "54%", dx: "-22px", dy: "-145px", spin: "-44deg", delay: "60ms", scale: 0.86 },
  { left: "32%", top: "68%", dx: "34px", dy: "-130px", spin: "52deg", delay: "110ms", scale: 1.12 },
  { left: "44%", top: "58%", dx: "-18px", dy: "-150px", spin: "-30deg", delay: "40ms", scale: 0.94 },
  { left: "56%", top: "66%", dx: "24px", dy: "-135px", spin: "46deg", delay: "90ms", scale: 1.05 },
  { left: "68%", top: "56%", dx: "-30px", dy: "-125px", spin: "-50deg", delay: "140ms", scale: 0.9 },
  { left: "78%", top: "64%", dx: "18px", dy: "-140px", spin: "34deg", delay: "70ms", scale: 1.0 },
  { left: "26%", top: "74%", dx: "14px", dy: "-115px", spin: "60deg", delay: "160ms", scale: 0.82 },
  { left: "48%", top: "72%", dx: "-24px", dy: "-128px", spin: "-36deg", delay: "120ms", scale: 1.08 },
  { left: "64%", top: "74%", dx: "28px", dy: "-118px", spin: "42deg", delay: "180ms", scale: 0.88 },
  { left: "38%", top: "48%", dx: "20px", dy: "-110px", spin: "-28deg", delay: "30ms", scale: 0.95 },
  { left: "72%", top: "48%", dx: "-16px", dy: "-115px", spin: "48deg", delay: "100ms", scale: 0.84 },
];

function BurstGlyph({ kind }: { kind: BurstKind }) {
  if (kind === "jasmine") {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 drop-shadow-[0_3px_8px_rgba(0,0,0,0.28)]">
        {[0, 72, 144, 216, 288].map((rot) => (
          <ellipse
            key={rot}
            cx="18"
            cy="9"
            rx="4.2"
            ry="8.2"
            fill="#FFFDF7"
            transform={`rotate(${rot} 18 18)`}
          />
        ))}
        <circle cx="18" cy="18" r="3.2" fill="#E6B85C" />
      </svg>
    );
  }

  if (kind === "coffee") {
    return (
      <svg viewBox="0 0 32 32" className="h-6 w-6 drop-shadow-[0_3px_8px_rgba(0,0,0,0.38)]">
        <ellipse cx="16" cy="16" rx="11" ry="7.5" fill="#5C341C" />
        <path
          d="M7,16 C12,13 20,19 25,16"
          fill="none"
          stroke="#261207"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <ellipse cx="12" cy="13" rx="3.4" ry="1.5" fill="rgba(255,220,185,0.28)" />
      </svg>
    );
  }

  if (kind === "seashells") {
    return (
      <svg viewBox="0 0 34 34" className="h-7 w-7 drop-shadow-[0_3px_8px_rgba(0,0,0,0.3)]">
        <path
          d="M17,28 L5,15 C7,7 12,5 17,5 C22,5 27,7 29,15 Z"
          fill="#F9E5CB"
          stroke="#C89368"
          strokeWidth="1.2"
        />
        <path
          d="M17,27 L11,8 M17,27 L17,6 M17,27 L23,8"
          stroke="#C89368"
          strokeWidth="0.9"
          opacity="0.6"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 28" className="h-6 w-6">
      <circle
        cx="14"
        cy="14"
        r="9"
        fill="rgba(165,243,252,0.22)"
        stroke="rgba(186,250,255,0.85)"
        strokeWidth="1.4"
      />
      <circle cx="10.5" cy="10.5" r="2.2" fill="rgba(255,255,255,0.75)" />
    </svg>
  );
}

export function RegionalEffectBurst({
  burstKey,
  kind,
  reducedMotion,
}: RegionalEffectBurstProps) {
  if (reducedMotion || burstKey === 0) return null;

  return (
    <div
      key={`${kind}-${burstKey}`}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {BURST_SLOTS.map((slot, i) => (
        <div
          key={i}
          className={`absolute ${styles.burstItem}`}
          style={
            {
              left: slot.left,
              top: slot.top,
              animationDelay: slot.delay,
              "--drift-x": slot.dx,
              "--drift-y": slot.dy,
              "--spin": slot.spin,
            } as React.CSSProperties
          }
        >
          <div style={{ transform: `scale(${slot.scale})` }}>
            <BurstGlyph kind={kind} />
          </div>
        </div>
      ))}
    </div>
  );
}
