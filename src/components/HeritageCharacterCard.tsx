"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, MessageCircle, Info } from "lucide-react";
import { HeritageCharacter, Locale } from "@/data/jazanData";

interface HeritageCharacterCardProps {
  character: HeritageCharacter;
  locale: Locale;
  reducedMotion: boolean;
  frameStyle?: "cinema" | "atlas" | "editorial" | "diorama" | "arch";
  compact?: boolean;
}

export function HeritageCharacterCard({
  character,
  locale,
  reducedMotion,
  frameStyle = "cinema",
  compact = false,
}: HeritageCharacterCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [showFact, setShowFact] = useState(false);
  const [interacted, setInteracted] = useState(false);

  // Subtle natural scroll-linked vertical parallax
  useEffect(() => {
    if (reducedMotion) {
      setScrollOffset(0);
      return;
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const el = containerRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const vh = window.innerHeight || 800;
          const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
          setScrollOffset(Math.max(-22, Math.min(22, progress * -26)));
        }
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: py * -8, ry: px * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const isLight = frameStyle === "atlas" || frameStyle === "editorial";

  const frameWrapperClass =
    frameStyle === "arch"
      ? "rounded-t-[999px] rounded-b-2xl border-2 border-[#C89552]/60 bg-[#1B130C] p-2 shadow-2xl"
      : frameStyle === "editorial"
      ? "rounded-none border border-[#D9CFC1] bg-white p-3 shadow-xl"
      : frameStyle === "atlas"
      ? "rounded-xl border border-[#CBBBA0] bg-[#FAF6EC] p-2.5 shadow-lg"
      : frameStyle === "diorama"
      ? "rounded-3xl border border-cyan-300/30 bg-[#051822]/75 p-2 backdrop-blur-xl shadow-2xl"
      : "rounded-3xl border border-white/15 bg-black/45 p-2 backdrop-blur-md shadow-2xl";

  const imgClipClass =
    frameStyle === "arch"
      ? "rounded-t-[999px] rounded-b-xl"
      : frameStyle === "editorial"
      ? "rounded-none"
      : "rounded-2xl";

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `translate3d(0, ${scrollOffset.toFixed(1)}px, 0) perspective(900px) rotateX(${tilt.rx.toFixed(
              2
            )}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
        transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`group relative will-change-transform ${frameWrapperClass}`}
    >
      {/* Portrait Container */}
      <div
        className={`relative overflow-hidden ${imgClipClass} ${
          compact ? "aspect-[3/4] max-h-[340px]" : "aspect-[3/4]"
        } w-full`}
      >
        <img
          src={character.image}
          alt={character.name[locale]}
          loading="lazy"
          className={`h-full w-full object-cover object-top transition-transform duration-700 ${
            reducedMotion ? "" : "group-hover:scale-105"
          }`}
        />

        {/* Concept Visual Badge */}
        <span className="absolute start-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white/85 backdrop-blur-md">
          {locale === "ar" ? "شخصية تراثية تفاعلية" : "Interactive Heritage Portrait"}
        </span>

        {/* Soft bottom gradient for readability */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        {/* Spoken Greeting Bubble on Hover / Click */}
        <div
          className={`absolute inset-x-3 bottom-3 rounded-2xl border border-white/20 bg-black/65 p-3 text-white backdrop-blur-md transition-all duration-300 ${
            interacted
              ? "translate-y-0 opacity-100"
              : "translate-y-1 opacity-95 group-hover:translate-y-0"
          }`}
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold leading-tight">
                {character.name[locale]}
              </h4>
              <p className="text-[11px] text-amber-300">{character.role[locale]}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowFact((v) => !v);
                setInteracted(true);
              }}
              aria-expanded={showFact}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-200 transition hover:bg-amber-400 hover:text-stone-950"
              title={locale === "ar" ? "اكتشف القصة والزي" : "Reveal heritage note"}
            >
              {showFact ? (
                <Info className="h-4 w-4" />
              ) : (
                <MessageCircle className="h-4 w-4" />
              )}
            </button>
          </div>

          <p className="text-xs leading-relaxed text-white/90">
            “{character.greeting[locale]}”
          </p>
        </div>
      </div>

      {/* Expandable Cultural & Attire Dossier */}
      <div
        className={`px-2 pt-3 pb-1 text-xs ${
          isLight ? "text-stone-700" : "text-white/80"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 leading-relaxed">
            <span className="font-semibold">
              {locale === "ar" ? "الزي التقليدي: " : "Traditional Attire: "}
            </span>
            {character.attireNotes[locale]}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowFact((v) => !v);
            setInteracted(true);
          }}
          className={`mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold transition ${
            isLight
              ? "text-emerald-800 hover:text-amber-700"
              : "text-amber-300 hover:text-emerald-300"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {showFact
              ? locale === "ar"
                ? "إخفاء المعلومة التراثية"
                : "Hide Heritage Insight"
              : locale === "ar"
              ? "اقرأ حكاية الشخصية"
              : "Read Heritage Insight"}
          </span>
        </button>

        {showFact && (
          <div
            className={`mt-2.5 space-y-2 rounded-xl border p-3 text-xs leading-relaxed ${
              isLight
                ? "border-stone-300 bg-stone-100/80 text-stone-800"
                : "border-white/10 bg-white/5 text-white/85"
            }`}
          >
            <p>{character.story[locale]}</p>
            <p className="border-t border-current/10 pt-2 font-medium opacity-90">
              ✦ {character.interactiveFact[locale]}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
