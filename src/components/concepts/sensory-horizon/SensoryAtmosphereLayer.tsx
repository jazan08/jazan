"use client";

import React from "react";
import { AmbientParticles } from "@/components/AmbientParticles";
import styles from "./sensoryHorizon.module.css";

export type SensorySceneId =
  | "overview"
  | "mountains"
  | "tihama"
  | "coast"
  | "farasan";

interface SensoryAtmosphereLayerProps {
  sceneId: SensorySceneId;
  reducedMotion: boolean;
  isPaused: boolean;
}

export function SensoryAtmosphereLayer({
  sceneId,
  reducedMotion,
  isPaused,
}: SensoryAtmosphereLayerProps) {
  const effectiveReduced = reducedMotion || isPaused;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        effectiveReduced ? styles.paused : ""
      }`}
    >
      {/* SCENE 01: OVERVIEW — Drifting high clouds & golden sunlight shafts */}
      {sceneId === "overview" && (
        <>
          <div
            className={`absolute -top-12 inset-x-[-10%] h-56 ${styles.cloudLayer}`}
            style={{
              background:
                "radial-gradient(ellipse 42% 55% at 28% 45%, rgba(255,250,240,0.28), transparent 70%), radial-gradient(ellipse 38% 50% at 72% 38%, rgba(255,248,232,0.22), transparent 72%)",
            }}
          />
          <div
            className={`absolute inset-y-0 left-[12%] w-[42%] ${styles.sunRay}`}
            style={{
              background:
                "linear-gradient(125deg, rgba(255,232,175,0.24) 0%, rgba(255,232,175,0.06) 45%, transparent 78%)",
            }}
          />
          <div
            className={`absolute inset-x-[-8%] bottom-[16%] h-40 ${styles.mistLayer}`}
            style={{
              background:
                "radial-gradient(ellipse 55% 60% at 45% 60%, rgba(245,250,246,0.22), transparent 72%)",
            }}
          />
        </>
      )}

      {/* SCENE 02: MOUNTAINS — Rolling highland mist, moving clouds, coffee beans */}
      {sceneId === "mountains" && (
        <>
          <div
            className={`absolute -top-8 inset-x-[-12%] h-64 ${styles.cloudLayer}`}
            style={{
              background:
                "radial-gradient(ellipse 46% 52% at 32% 38%, rgba(235,245,240,0.34), transparent 72%), radial-gradient(ellipse 40% 48% at 78% 30%, rgba(226,240,234,0.26), transparent 70%)",
            }}
          />
          <div
            className={`absolute inset-x-[-10%] top-[36%] h-56 ${styles.mistLayer}`}
            style={{
              background:
                "radial-gradient(ellipse 65% 58% at 50% 50%, rgba(235,246,240,0.26), transparent 75%)",
            }}
          />
          <AmbientParticles
            theme="coffee"
            reducedMotion={effectiveReduced}
            density={18}
          />
        </>
      )}

      {/* SCENE 03: TIHAMA — Golden afternoon rays, gentle swaying palms, jasmine flowers */}
      {sceneId === "tihama" && (
        <>
          <div
            className={`absolute inset-y-0 left-[8%] w-[48%] ${styles.sunRay}`}
            style={{
              background:
                "linear-gradient(118deg, rgba(255,235,178,0.26) 0%, rgba(255,224,148,0.08) 52%, transparent 80%)",
            }}
          />
          {/* Subtle foreground swaying palm frond silhouette (top-right atmospheric accent) */}
          <svg
            viewBox="0 0 260 220"
            className={`absolute -right-6 -top-4 h-44 w-52 opacity-25 sm:h-60 sm:w-64 ${styles.palmSway}`}
            fill="none"
          >
            <path
              d="M250,210 C220,130 165,65 35,24"
              stroke="#1E3F29"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M195,120 C165,98 130,90 92,98 M172,94 C138,70 100,58 58,64 M142,68 C110,42 74,28 32,32 M212,148 C184,132 152,130 120,142"
              stroke="#244C32"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <AmbientParticles
            theme="jasmine"
            reducedMotion={effectiveReduced}
            density={22}
          />
        </>
      )}

      {/* SCENE 04: COAST — Gentle animated ocean wave ribbons, moving palms, seashells */}
      {sceneId === "coast" && (
        <>
          <svg
            viewBox="0 0 240 200"
            className={`absolute -left-6 -top-4 h-40 w-48 opacity-20 sm:h-52 sm:w-56 ${styles.palmSwayLeft}`}
            fill="none"
          >
            <path
              d="M12,190 C44,122 104,64 218,28"
              stroke="#0A3342"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M66,112 C98,92 132,86 168,94 M92,86 C126,64 162,56 202,64 M122,62 C156,42 188,34 224,40"
              stroke="#0F4659"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
          {/* Translucent animated Red Sea surf shimmer */}
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className={`absolute inset-x-[-5%] bottom-[16%] h-24 w-[110%] opacity-35 ${styles.waveLayer}`}
          >
            <path
              d="M0,56 C240,22 480,88 720,52 C960,18 1200,82 1440,46"
              fill="none"
              stroke="rgba(255,247,232,0.55)"
              strokeWidth="2"
            />
            <path
              d="M0,84 C260,52 520,108 780,74 C1020,44 1240,96 1440,72"
              fill="none"
              stroke="rgba(186,238,250,0.45)"
              strokeWidth="1.5"
            />
          </svg>
          <AmbientParticles
            theme="seashells"
            reducedMotion={effectiveReduced}
            density={20}
          />
        </>
      )}

      {/* SCENE 05: FARASAN — Underwater sunbeams, slowly swimming reef fish, rising bubbles */}
      {sceneId === "farasan" && (
        <>
          <AmbientParticles
            theme="underwater"
            reducedMotion={effectiveReduced}
            density={28}
          />

          {/* Slowly gliding Red Sea reef fish silhouettes in lower turquoise depth */}
          <svg
            viewBox="0 0 120 48"
            className={`absolute bottom-[26%] left-0 h-8 w-20 text-cyan-100/70 ${styles.fishRight}`}
          >
            <g fill="currentColor">
              <path d="M18,24 C30,11 54,10 72,24 C54,38 30,37 18,24 Z M18,24 L4,14 L8,24 L4,34 Z" />
              <path
                d="M78,12 C86,5 98,5 108,12 C98,19 86,19 78,12 Z M78,12 L71,7 L73,12 L71,17 Z"
                opacity="0.72"
              />
              <path
                d="M76,34 C83,29 94,29 102,34 C94,39 83,39 76,34 Z M76,34 L70,30 L72,34 L70,38 Z"
                opacity="0.6"
              />
            </g>
          </svg>

          <svg
            viewBox="0 0 110 40"
            className={`absolute bottom-[16%] left-0 h-7 w-16 text-teal-100/60 ${styles.fishLeft}`}
          >
            <g fill="currentColor">
              <path d="M16,20 C27,9 48,8 66,20 C48,32 27,31 16,20 Z M16,20 L3,11 L7,20 L3,29 Z" />
              <path
                d="M72,26 C80,21 91,21 99,26 C91,31 80,31 72,26 Z M72,26 L65,22 L67,26 L65,30 Z"
                opacity="0.65"
              />
            </g>
          </svg>
        </>
      )}
    </div>
  );
}
