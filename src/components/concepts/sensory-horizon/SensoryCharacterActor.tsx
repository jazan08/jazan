"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MessageCircle, X } from "lucide-react";
import { CharacterAssetId } from "@/config/characterAssets";
import { HERITAGE_CHARACTERS, Locale } from "@/data/jazanData";
import { CONCEPT04_CHARACTER_ASSETS } from "./concept04Characters";
import styles from "./sensoryHorizon.module.css";

interface AnimatedMediaOption {
  /** Optional transparent WebM/HEVC animated character loop when available */
  animatedWebmSrc?: string;
  /** Optional optimized PNG/WebP image sequence for animated character playback */
  imageSequence?: {
    frames: string[];
    fps?: number;
  };
}

interface SensoryCharacterActorProps {
  mode: "trio" | CharacterAssetId;
  locale: Locale;
  reducedMotion: boolean;
  isPaused: boolean;
  accentGlow: string;
  animatedMedia?: Partial<Record<CharacterAssetId, AnimatedMediaOption>>;
}

function CharacterFigure({
  id,
  locale,
  reducedMotion,
  isPaused,
  heightClass,
  media,
  onClick,
}: {
  id: CharacterAssetId;
  locale: Locale;
  reducedMotion: boolean;
  isPaused: boolean;
  heightClass: string;
  media?: AnimatedMediaOption;
  onClick?: () => void;
}) {
  const asset = CONCEPT04_CHARACTER_ASSETS[id];
  const [seqIndex, setSeqIndex] = useState(0);

  // Optional image-sequence playback when real animated character sequences are supplied
  useEffect(() => {
    if (
      reducedMotion ||
      isPaused ||
      !media?.imageSequence ||
      media.imageSequence.frames.length < 2
    ) {
      return;
    }
    const fps = media.imageSequence.fps ?? 12;
    const timer = window.setInterval(() => {
      setSeqIndex((prev) => (prev + 1) % media.imageSequence!.frames.length);
    }, Math.round(1000 / fps));
    return () => window.clearInterval(timer);
  }, [media, reducedMotion, isPaused]);

  const activeSrc =
    !reducedMotion && media?.imageSequence?.frames?.length
      ? media.imageSequence.frames[seqIndex]
      : asset.fullBodySrc;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={asset.alt[locale]}
      className="group relative flex items-end justify-center focus:outline-none"
      style={
        {
          "--breath-sec": `${asset.breathDurationSec}s`,
        } as React.CSSProperties
      }
    >
      {!reducedMotion && media?.animatedWebmSrc ? (
        <video
          src={media.animatedWebmSrc}
          poster={asset.fullBodySrc}
          autoPlay
          loop
          muted
          playsInline
          className={`relative z-10 w-auto object-contain select-none ${heightClass}`}
          style={{
            filter:
              "drop-shadow(0 20px 26px rgba(0,0,0,0.4)) drop-shadow(0 2px 6px rgba(255,240,200,0.16))",
          }}
        />
      ) : (
        <img
          src={activeSrc}
          alt={asset.alt[locale]}
          decoding="async"
          className={`relative z-10 w-auto object-contain select-none transition-transform duration-500 ${heightClass} ${
            reducedMotion || isPaused
              ? ""
              : `${styles.charBreath} group-hover:scale-[1.02]`
          }`}
          style={{
            filter:
              "drop-shadow(0 20px 26px rgba(0,0,0,0.4)) drop-shadow(0 2px 6px rgba(255,240,200,0.16))",
          }}
        />
      )}
    </button>
  );
}

export function SensoryCharacterActor({
  mode,
  locale,
  reducedMotion,
  isPaused,
  accentGlow,
  animatedMedia,
}: SensoryCharacterActorProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [whisperCharId, setWhisperCharId] = useState<CharacterAssetId | null>(
    null
  );

  // Reset open whisper and play organic GSAP entrance when scene changes
  useEffect(() => {
    setWhisperCharId(null);
    if (reducedMotion || !stageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageRef.current,
        { opacity: 0, y: 24, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          ease: "power3.out",
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, [mode, reducedMotion]);

  const activeWhisperChar = whisperCharId
    ? HERITAGE_CHARACTERS.find((c) => c.id === whisperCharId) ?? null
    : null;

  // SCENE 01: Balanced 3-Character Panoramic Heritage Composition
  if (mode === "trio") {
    return (
      <div
        ref={stageRef}
        className="relative flex flex-col items-center justify-end lg:items-end"
      >
        {/* Whisper Popover if visitor taps any of the 3 characters */}
        {activeWhisperChar && (
          <div
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="relative z-30 mb-3 max-w-xs rounded-2xl border border-white/25 bg-black/60 p-3.5 text-xs text-white backdrop-blur-xl shadow-2xl"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-bold text-amber-300">
                {activeWhisperChar.name[locale]}
              </span>
              <button
                type="button"
                onClick={() => setWhisperCharId(null)}
                aria-label={locale === "ar" ? "إغلاق" : "Close"}
                className="rounded-full p-0.5 text-white/75 hover:bg-white/15 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="leading-relaxed text-white/95">
              “{activeWhisperChar.greeting[locale]}”
            </p>
          </div>
        )}

        {/* Harmonious Layered Trio Standing Directly in the Overview Horizon */}
        <div className="relative flex items-end justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-6 h-3/5 rounded-full opacity-30 blur-3xl"
            style={{
              background: `radial-gradient(circle, ${accentGlow} 0%, transparent 72%)`,
            }}
          />

          {/* Mountain Boy (Left-Back) */}
          <div className="-me-5 sm:-me-7 lg:-me-9 pb-1 opacity-95">
            <CharacterFigure
              id="mountain-boy"
              locale={locale}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              heightClass="h-[31vh] max-h-[260px] sm:h-[38vh] sm:max-h-[340px] lg:h-[52vh] lg:max-h-[480px] xl:h-[56vh] xl:max-h-[540px]"
              media={animatedMedia?.["mountain-boy"]}
              onClick={() =>
                setWhisperCharId((cur) =>
                  cur === "mountain-boy" ? null : "mountain-boy"
                )
              }
            />
          </div>

          {/* Tihama Girl (Center Focal Anchor) */}
          <div className="relative z-20">
            <CharacterFigure
              id="tihama-girl"
              locale={locale}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              heightClass="h-[34vh] max-h-[290px] sm:h-[42vh] sm:max-h-[380px] lg:h-[58vh] lg:max-h-[540px] xl:h-[62vh] xl:max-h-[600px]"
              media={animatedMedia?.["tihama-girl"]}
              onClick={() =>
                setWhisperCharId((cur) =>
                  cur === "tihama-girl" ? null : "tihama-girl"
                )
              }
            />
          </div>

          {/* Coastal Child — Bareheaded (Right-Front) */}
          <div className="-ms-5 sm:-ms-7 lg:-ms-9 pb-0.5 opacity-95">
            <CharacterFigure
              id="coastal-child"
              locale={locale}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              heightClass="h-[30vh] max-h-[250px] sm:h-[37vh] sm:max-h-[330px] lg:h-[50vh] lg:max-h-[465px] xl:h-[54vh] xl:max-h-[520px]"
              media={animatedMedia?.["coastal-child"]}
              onClick={() =>
                setWhisperCharId((cur) =>
                  cur === "coastal-child" ? null : "coastal-child"
                )
              }
            />
          </div>

          {/* Unified Soft Natural Ground Contact Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 z-0 h-5 w-[84%] rounded-full bg-black/50 blur-md"
          />
        </div>
      </div>
    );
  }

  // SINGLE REGION CHARACTER (55–72% scene height on desktop, seamlessly integrated into environment)
  const charData = HERITAGE_CHARACTERS.find((c) => c.id === mode)!;
  const asset = CONCEPT04_CHARACTER_ASSETS[mode];
  const isOpen = whisperCharId === mode;

  return (
    <div
      ref={stageRef}
      className="relative flex flex-col items-center justify-end lg:items-end"
    >
      {/* Discreet Cultural Whisper Pill (No heavy rectangular card) */}
      <div
        dir={locale === "ar" ? "rtl" : "ltr"}
        className="relative z-20 mb-2 self-center lg:self-start"
      >
        {!isOpen ? (
          <button
            type="button"
            onClick={() => setWhisperCharId(mode)}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/32 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-amber-300 hover:bg-black/55"
          >
            <MessageCircle className="h-3.5 w-3.5 text-amber-300" />
            <span>{charData.name[locale]}</span>
          </button>
        ) : (
          <div className="max-w-xs rounded-2xl border border-white/25 bg-black/62 p-3.5 text-xs text-white backdrop-blur-xl shadow-2xl">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-bold text-amber-300">
                {charData.name[locale]}
              </span>
              <button
                type="button"
                onClick={() => setWhisperCharId(null)}
                aria-label={locale === "ar" ? "إغلاق" : "Close"}
                className="rounded-full p-0.5 text-white/75 hover:bg-white/15 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="leading-relaxed text-white/95">
              “{charData.greeting[locale]}”
            </p>
            <p className="mt-1.5 text-[11px] text-amber-100/90">
              {asset.costumeNote[locale]}
            </p>
            <p className="mt-2 border-t border-white/15 pt-1.5 text-[11px] text-white/80">
              ✦ {charData.interactiveFact[locale]}
            </p>
          </div>
        )}
      </div>

      {/* Full-Body Photorealistic Figure Standing Directly in Landscape */}
      <div className="relative flex items-end justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-8 h-3/4 rounded-full opacity-30 blur-3xl"
          style={{
            background: `radial-gradient(circle, ${accentGlow} 0%, transparent 72%)`,
          }}
        />

        <CharacterFigure
          id={mode}
          locale={locale}
          reducedMotion={reducedMotion}
          isPaused={isPaused}
          heightClass="h-[40vh] max-h-[340px] sm:h-[46vh] sm:max-h-[420px] lg:h-[60vh] lg:max-h-[580px] xl:h-[66vh] xl:max-h-[680px]"
          media={animatedMedia?.[mode]}
          onClick={() => setWhisperCharId((cur) => (cur === mode ? null : mode))}
        />

        {/* Soft Ground Contact Shadow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-1.5 z-0 h-5 rounded-full bg-black/50 blur-md ${asset.groundShadowClass}`}
        />
      </div>
    </div>
  );
}
