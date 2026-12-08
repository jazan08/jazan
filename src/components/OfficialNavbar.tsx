"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Languages,
  Sparkles,
  Volume2,
  VolumeX,
  Menu,
  X,
  Activity,
  Compass,
  Map,
  Home,
  Mountain,
  Landmark,
} from "lucide-react";
import { Locale } from "@/data/jazanData";

interface OfficialNavbarProps {
  locale: Locale;
  onToggleLocale: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onOpenAi: () => void;
}

export function OfficialNavbar({
  locale,
  onToggleLocale,
  reducedMotion,
  onToggleReducedMotion,
  onOpenAi,
}: OfficialNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Lightweight Web Audio gentle ambient breeze/ocean soundscape (ready for future natural recordings)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => {
    return () => {
      try {
        audioCtxRef.current?.close();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const handleToggleSound = () => {
    if (!soundEnabled) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          if (!audioCtxRef.current) {
            const ctx = new AudioCtx();
            // Create soft filtered pink-like breeze/ocean ambience
            const bufferSize = ctx.sampleRate * 3;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            let b0 = 0,
              b1 = 0,
              b2 = 0;
            for (let i = 0; i < bufferSize; i++) {
              const white = Math.random() * 2 - 1;
              b0 = 0.997 * b0 + white * 0.029;
              b1 = 0.985 * b1 + white * 0.032;
              b2 = 0.95 * b2 + white * 0.048;
              output[i] = (b0 + b1 + b2) * 0.14;
            }
            const source = ctx.createBufferSource();
            source.buffer = noiseBuffer;
            source.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.value = 420;

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.001, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.6);

            source.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            source.start();

            audioCtxRef.current = ctx;
            gainRef.current = gain;
          } else {
            audioCtxRef.current.resume();
            gainRef.current?.gain.setTargetAtTime(
              0.14,
              audioCtxRef.current.currentTime,
              0.25
            );
          }
        }
      } catch {
        // Browser audio blocked or unavailable; keep visual toggle responsive
      }
      setSoundEnabled(true);
    } else {
      if (audioCtxRef.current && gainRef.current) {
        gainRef.current.gain.setTargetAtTime(
          0.0001,
          audioCtxRef.current.currentTime,
          0.2
        );
      }
      setSoundEnabled(false);
    }
  };

  const navItems = [
    {
      href: "#hero",
      label: locale === "ar" ? "الرئيسية" : "Home",
      icon: Home,
    },
    {
      href: "#mountains",
      label: locale === "ar" ? "اكتشف جازان" : "Discover Jazan",
      icon: Compass,
    },
    {
      href: "#governorates",
      label: locale === "ar" ? "المحافظات" : "Governorates",
      icon: Mountain,
    },
    {
      href: "#attractions",
      label: locale === "ar" ? "المعالم السياحية" : "Attractions",
      icon: Landmark,
    },
    {
      href: "#atlas-room",
      label: locale === "ar" ? "الخريطة التفاعلية" : "Interactive Map",
      icon: Map,
    },
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? "border-b border-[#E5B869]/20 bg-[#060F0D]/86 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
            : "border-b border-white/10 bg-[#060D0B]/48 py-3.5 backdrop-blur-xl"
        }`}
      >
        <div className="mx-auto flex max-w-[1340px] items-center justify-between gap-3 px-4 sm:px-8">
          {/* Official Brand Logo: جازان JAZAN */}
          <a
            href="#hero"
            className="group flex items-center gap-3 focus:outline-none"
            aria-label={locale === "ar" ? "جازان — الصفحة الرئيسية" : "JAZAN — Home"}
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5B869]/45 bg-gradient-to-br from-[#0F2A20] via-[#0B3B49] to-[#C89552]/85 shadow-[0_6px_22px_rgba(229,184,105,0.22)] transition duration-300 group-hover:scale-105">
              <span className="font-arabicDisplay text-base font-black text-[#F8F4EC]">
                {locale === "ar" ? "ج" : "J"}
              </span>
            </div>
            <div className="leading-tight">
              <div className="flex items-baseline gap-2">
                <span className="font-arabicDisplay text-lg font-extrabold tracking-tight text-[#F8F4EC]">
                  جازان
                </span>
                <span className="text-[11px] font-bold tracking-[0.26em] text-[#E5B869]">
                  JAZAN
                </span>
              </div>
              <span className="hidden text-[10px] tracking-wide text-[#F8F4EC]/60 sm:block">
                {locale === "ar"
                  ? "بوابة السياحة الرسمية"
                  : "Official Tourism Experience"}
              </span>
            </div>
          </a>

          {/* Desktop Primary Tourism Navigation */}
          <nav
            aria-label={locale === "ar" ? "التنقل الرئيسي" : "Primary navigation"}
            className="hidden items-center gap-1 lg:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-2 text-xs font-semibold text-[#F8F4EC]/85 transition duration-200 hover:bg-white/10 hover:text-[#F5D9A6]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right/End Utility Controls: AI Guide, Sound, Language, Mobile Menu */}
          <div className="flex items-center gap-2">
            {/* AI Guide CTA (Desktop) */}
            <button
              type="button"
              onClick={onOpenAi}
              className="hidden items-center gap-1.5 rounded-full border border-[#E5B869]/45 bg-[#E5B869]/15 px-3.5 py-2 text-xs font-bold text-[#F5D9A6] transition duration-300 hover:bg-[#E5B869] hover:text-[#08100D] md:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "المرشد الذكي" : "AI Guide"}</span>
            </button>

            {/* Ambient Sound Control */}
            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled
                  ? locale === "ar"
                    ? "كتم الصوت الطبيعي"
                    : "Mute ambient sound"
                  : locale === "ar"
                  ? "تشغيل الصوت الطبيعي"
                  : "Enable ambient sound"
              }
              title={
                soundEnabled
                  ? locale === "ar"
                    ? "الصوت الطبيعي مفعل — انقر للكتم"
                    : "Ambient sound on — click to mute"
                  : locale === "ar"
                  ? "تشغيل الصوت الطبيعي"
                  : "Enable ambient sound"
              }
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition duration-200 ${
                soundEnabled
                  ? "border-[#12A4B5]/70 bg-[#0B3B49]/75 text-[#86EFF7] shadow-[0_0_16px_rgba(18,164,181,0.3)]"
                  : "border-white/15 bg-white/5 text-[#F8F4EC]/80 hover:border-[#E5B869]/50 hover:text-[#F5D9A6]"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            {/* Language Switcher (AR / EN) */}
            <button
              type="button"
              onClick={onToggleLocale}
              aria-label={
                locale === "ar" ? "Switch to English" : "التبديل إلى العربية"
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-bold text-[#F8F4EC] transition duration-200 hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#08100D]"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "EN" : "العربية"}</span>
            </button>

            {/* Mobile Side Drawer Trigger */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={locale === "ar" ? "فتح القائمة" : "Open menu"}
              aria-expanded={drawerOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#F8F4EC] transition hover:border-[#E5B869] hover:text-[#F5D9A6] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Professional Uncluttered Mobile Side Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={locale === "ar" ? "قائمة التنقل" : "Navigation menu"}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="flex h-full w-[82vw] max-w-xs flex-col justify-between border-s border-[#E5B869]/25 bg-[#07110E]/96 p-6 text-[#F8F4EC] shadow-2xl backdrop-blur-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Drawer Brand Header */}
              <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5B869]/45 bg-gradient-to-br from-[#0F2A20] via-[#0B3B49] to-[#C89552]">
                    <span className="font-arabicDisplay text-sm font-black">
                      {locale === "ar" ? "ج" : "J"}
                    </span>
                  </div>
                  <div>
                    <div className="font-arabicDisplay text-base font-extrabold">
                      جازان
                    </div>
                    <div className="text-[10px] font-bold tracking-[0.22em] text-[#E5B869]">
                      JAZAN
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={locale === "ar" ? "إغلاق القائمة" : "Close menu"}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white hover:text-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-[#F8F4EC]/90 transition hover:bg-white/10 hover:text-[#F5D9A6]"
                    >
                      <Icon className="h-4 w-4 text-[#E5B869]" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </nav>

              {/* Drawer AI Guide CTA */}
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenAi();
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E5B869] px-4 py-3.5 text-sm font-bold text-[#08100D] shadow-[0_8px_24px_rgba(229,184,105,0.28)] transition hover:bg-[#F7E0B5]"
              >
                <Sparkles className="h-4 w-4" />
                <span>{locale === "ar" ? "اسأل المرشد الذكي" : "Ask AI Guide"}</span>
              </button>
            </div>

            {/* Bottom Accessibility & Audio Controls */}
            <div className="space-y-2.5 border-t border-white/10 pt-5 text-xs">
              <button
                type="button"
                onClick={handleToggleSound}
                aria-pressed={soundEnabled}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-[#F8F4EC]/85"
              >
                <span className="flex items-center gap-2">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[#12A4B5]" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-white/60" />
                  )}
                  <span>{locale === "ar" ? "الصوت الطبيعي" : "Ambient Sound"}</span>
                </span>
                <span className="font-semibold text-[#E5B869]">
                  {soundEnabled
                    ? locale === "ar"
                      ? "مفعل"
                      : "On"
                    : locale === "ar"
                    ? "صامت"
                    : "Muted"}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleReducedMotion}
                aria-pressed={reducedMotion}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-[#F8F4EC]/85"
              >
                <span className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#E5B869]" />
                  <span>{locale === "ar" ? "تقليل الحركة" : "Reduced Motion"}</span>
                </span>
                <span className="font-semibold text-[#E5B869]">
                  {reducedMotion
                    ? locale === "ar"
                      ? "مفعل"
                      : "On"
                    : locale === "ar"
                    ? "عادي"
                    : "Off"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
