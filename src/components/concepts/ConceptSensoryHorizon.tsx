"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Car,
  Accessibility,
  Building2,
  Utensils,
  Stethoscope,
  Bus,
  Maximize2,
  Waves,
  ArrowDown,
} from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  Locale,
  REGIONS,
  RegionId,
} from "@/data/jazanData";
import { CharacterAssetId } from "@/config/characterAssets";
import { InteractiveJazanMap } from "@/components/InteractiveJazanMap";
import {
  SensoryAtmosphereLayer,
  SensorySceneId,
} from "./sensory-horizon/SensoryAtmosphereLayer";
import { SensoryCharacterActor } from "./sensory-horizon/SensoryCharacterActor";
import {
  BurstKind,
  RegionalEffectBurst,
} from "./sensory-horizon/RegionalEffectBurst";

interface ConceptProps {
  locale: Locale;
  reducedMotion: boolean;
  selectedGovernorateId: string | null;
  onSelectGovernorate: (gov: Governorate) => void;
  onOpenAi: () => void;
}

interface WorldTheme {
  id: SensorySceneId;
  stationNumber: { ar: string; en: string };
  stationLabel: { ar: string; en: string };
  title: { ar: string; en: string };
  poeticLine: { ar: string; en: string };
  image: string;
  thumbAlt: { ar: string; en: string };
  regionId?: RegionId;
  characterMode: "trio" | CharacterAssetId | "none";
  burstKind: BurstKind;
  accentColor: string;
  accentGlow: string;
  /** Distinct regional color atmosphere for the Attraction Sanctuary below */
  sanctuaryBg: string;
  sanctuarySurface: string;
  sanctuaryText: string;
  sanctuaryMuted: string;
  sanctuaryBorder: string;
  sanctuaryBadgeBg: string;
  sanctuaryBadgeText: string;
  isLightSanctuary: boolean;
  mapVariant: "dark" | "parchment" | "editorial" | "glass" | "heritage";
}

const SENSORY_WORLDS: WorldTheme[] = [
  {
    id: "overview",
    stationNumber: { ar: "٠١", en: "01" },
    stationLabel: { ar: "جازان", en: "Jazan" },
    title: { ar: "جازان — ملتقى الجبل والبحر", en: "Jazan — Where Peaks Meet Sea" },
    poeticLine: {
      ar: "من مدرجات السحاب والبن الخولاني إلى سهول الفل وشعاب فرسان الفيروزية",
      en: "From misty Khawlani coffee terraces to jasmine plains and turquoise Farasan reefs",
    },
    image: "/images/hero-jazan.jpg",
    thumbAlt: { ar: "بانوراما جازان", en: "Jazan panoramic overview" },
    characterMode: "trio",
    burstKind: "jasmine",
    accentColor: "#E5B567",
    accentGlow: "#F4CE8B",
    sanctuaryBg: "#F7F2E7",
    sanctuarySurface: "#FFFFFF",
    sanctuaryText: "#191D1A",
    sanctuaryMuted: "#535852",
    sanctuaryBorder: "#DDD2BE",
    sanctuaryBadgeBg: "#183B2E",
    sanctuaryBadgeText: "#F9E7C4",
    isLightSanctuary: true,
    mapVariant: "parchment",
  },
  {
    id: "mountains",
    stationNumber: { ar: "٠٢", en: "02" },
    stationLabel: { ar: "الجبال", en: "Mountains" },
    title: { ar: "جبال جازان ومدرجات البن", en: "Jazan Highlands & Coffee Terraces" },
    poeticLine: {
      ar: "مدرجات خضراء تعانق الضباب وموطن البن الخولاني والحصون الحجرية",
      en: "Emerald stone terraces draped in drifting mist and heirloom Khawlani Arabica",
    },
    image: "/images/mountains-fayfa.jpg",
    thumbAlt: { ar: "جبال فيفاء والداير", en: "Fayfa and Al-Dayer terraced mountains" },
    regionId: "mountains",
    characterMode: "mountain-boy",
    burstKind: "coffee",
    accentColor: "#6EE7B7",
    accentGlow: "#C89552",
    // Forest green, coffee brown, and atmospheric mist
    sanctuaryBg: "#11221A",
    sanctuarySurface: "#172E23",
    sanctuaryText: "#F5F2EA",
    sanctuaryMuted: "#C2D3C8",
    sanctuaryBorder: "rgba(196, 154, 108, 0.28)",
    sanctuaryBadgeBg: "#4B2E1B",
    sanctuaryBadgeText: "#F5D9B1",
    isLightSanctuary: false,
    mapVariant: "dark",
  },
  {
    id: "tihama",
    stationNumber: { ar: "٠٣", en: "03" },
    stationLabel: { ar: "تهامة", en: "Tihama" },
    title: { ar: "سهول تهامة وعبق الفل", en: "Tihama Plains & Arabian Jasmine" },
    poeticLine: {
      ar: "مزارع الفل الأبيض والعمارة التهامية الأصيلة تحت شمس دافئة ونخيل وارف",
      en: "Fragrant white jasmine fields, sunlit palm groves, and timeless Tihama heritage",
    },
    image: "/images/tihama-jasmine.jpg",
    thumbAlt: { ar: "سهول تهامة والفل", en: "Tihama jasmine plains and heritage" },
    regionId: "tihama",
    characterMode: "tihama-girl",
    burstKind: "jasmine",
    accentColor: "#2E6A47",
    accentGlow: "#F8E7C2",
    // Warm ivory, jasmine white, and agricultural green
    sanctuaryBg: "#FAF5E8",
    sanctuarySurface: "#FFFDF9",
    sanctuaryText: "#1C241B",
    sanctuaryMuted: "#515C4E",
    sanctuaryBorder: "#DED3BC",
    sanctuaryBadgeBg: "#255739",
    sanctuaryBadgeText: "#FFFDF7",
    isLightSanctuary: true,
    mapVariant: "parchment",
  },
  {
    id: "coast",
    stationNumber: { ar: "٠٤", en: "04" },
    stationLabel: { ar: "الساحل", en: "Coast" },
    title: { ar: "سواحل البحر الأحمر", en: "Red Sea Golden Shoreline" },
    poeticLine: {
      ar: "أمواج هادئة ونخيل ساحلي وأصداف لؤلؤية تمتد من الدرب إلى جيزان",
      en: "Gentle turquoise surf, swaying palms, and luminous shells from Al-Darb to Jizan",
    },
    image: "/images/coast-redsea.jpg",
    thumbAlt: { ar: "ساحل البحر الأحمر بجازان", en: "Jazan Red Sea golden coastline" },
    regionId: "coast",
    characterMode: "coastal-child",
    burstKind: "seashells",
    accentColor: "#38BDF8",
    accentGlow: "#F3CCA2",
    // Ocean blue, sand beige, and pearl accents
    sanctuaryBg: "#F3ECE0",
    sanctuarySurface: "#FFFBF4",
    sanctuaryText: "#0E2A36",
    sanctuaryMuted: "#47606B",
    sanctuaryBorder: "#D6C7B2",
    sanctuaryBadgeBg: "#0D4E66",
    sanctuaryBadgeText: "#FBF5E9",
    isLightSanctuary: true,
    mapVariant: "editorial",
  },
  {
    id: "farasan",
    stationNumber: { ar: "٠٥", en: "05" },
    stationLabel: { ar: "جزر فرسان", en: "Farasan" },
    title: { ar: "أعماق وجزر فرسان", en: "Farasan Islands & Living Reefs" },
    poeticLine: {
      ar: "من سطح البحر الفيروزي إلى الشعاب المرجانية وغابة القندل وبيت الرفاعي",
      en: "Gliding from translucent turquoise coves into sunlit coral gardens and maritime heritage",
    },
    image: "/images/farasan-islands.jpg",
    thumbAlt: { ar: "جزر فرسان والشعاب المرجانية", en: "Farasan Islands underwater coral reefs" },
    regionId: "farasan",
    characterMode: "none",
    burstKind: "underwater",
    accentColor: "#2DD4BF",
    accentGlow: "#38BDF8",
    // Turquoise, deep marine blue, and coral highlights
    sanctuaryBg: "#05222E",
    sanctuarySurface: "#093140",
    sanctuaryText: "#EFFCFE",
    sanctuaryMuted: "#A5D8E2",
    sanctuaryBorder: "rgba(45, 212, 191, 0.28)",
    sanctuaryBadgeBg: "#C95B42",
    sanctuaryBadgeText: "#FFF8F5",
    isLightSanctuary: false,
    mapVariant: "glass",
  },
];

const HERITAGE_PATTERN_SVG =
  "url(\"data:image/svg+xml,%3Csvg width='48' height='48' viewBox='0 0 48 48' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M24 4L44 24L24 44L4 24Z' fill='none' stroke='%23C89552' stroke-opacity='0.09' stroke-width='1'/%3E%3Ccircle cx='24' cy='24' r='2.5' fill='%23C89552' fill-opacity='0.12'/%3E%3C/svg%3E\")";

export function ConceptSensoryHorizon({
  locale,
  reducedMotion,
  selectedGovernorateId,
  onSelectGovernorate,
  onOpenAi,
}: ConceptProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [activeGovId, setActiveGovId] = useState<string>("fayfa");
  const [burstState, setBurstState] = useState<{ key: number; kind: BurstKind }>({
    key: 0,
    kind: "jasmine",
  });
  const [isStageVisible, setIsStageVisible] = useState<boolean>(true);
  const [farasanSubmerged, setFarasanSubmerged] = useState<boolean>(false);
  const [pointerShift, setPointerShift] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const stageRef = useRef<HTMLElement | null>(null);
  const bgLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const headlineRef = useRef<HTMLDivElement | null>(null);
  const attractionRef = useRef<HTMLElement | null>(null);
  const mapRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const currentWorld = SENSORY_WORLDS[sceneIdx];

  // Governorates displayed in the left vertical rail for the active world
  const worldGovernorates = currentWorld.regionId
    ? GOVERNORATES.filter((g) => g.regionId === currentWorld.regionId)
    : [
        GOVERNORATES.find((g) => g.id === "fayfa")!,
        GOVERNORATES.find((g) => g.id === "al-dayer")!,
        GOVERNORATES.find((g) => g.id === "samtah")!,
        GOVERNORATES.find((g) => g.id === "abu-arish")!,
        GOVERNORATES.find((g) => g.id === "jizan")!,
        GOVERNORATES.find((g) => g.id === "farasan-islands")!,
      ];

  const activeGov =
    GOVERNORATES.find((g) => g.id === activeGovId) ?? worldGovernorates[0];
  const activeRegionMeta = REGIONS.find((r) => r.id === activeGov.regionId);

  // Sync default highlighted governorate when changing worlds
  useEffect(() => {
    const firstInWorld = worldGovernorates[0];
    if (
      firstInWorld &&
      !worldGovernorates.some((g) => g.id === activeGovId)
    ) {
      setActiveGovId(firstInWorld.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneIdx]);

  // Pause stage animations when scrolled out of view (performance optimization)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsStageVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Preload previous and next scene backgrounds to guarantee zero blank frames
  useEffect(() => {
    const prevIdx = sceneIdx === 0 ? SENSORY_WORLDS.length - 1 : sceneIdx - 1;
    const nextIdx = sceneIdx === SENSORY_WORLDS.length - 1 ? 0 : sceneIdx + 1;
    [prevIdx, nextIdx].forEach((idx) => {
      const preload = new window.Image();
      preload.src = SENSORY_WORLDS[idx].image;
    });
  }, [sceneIdx]);

  // Subtle organic GSAP camera motion & headline entrance on world change
  useEffect(() => {
    if (currentWorld.id === "farasan" && !reducedMotion) {
      setFarasanSubmerged(false);
      const t = window.setTimeout(() => setFarasanSubmerged(true), 450);
      return () => window.clearTimeout(t);
    }
    setFarasanSubmerged(currentWorld.id === "farasan");
  }, [currentWorld.id, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const activeBg = bgLayerRefs.current[sceneIdx];
    const ctx = gsap.context(() => {
      if (activeBg) {
        gsap.fromTo(
          activeBg,
          { scale: 1.06, xPercent: 1.2 },
          {
            scale: 1.01,
            xPercent: 0,
            duration: 1.35,
            ease: "power2.out",
          }
        );
      }
      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
          }
        );
      }
    });
    return () => ctx.revert();
  }, [sceneIdx, reducedMotion]);

  const goPrev = () =>
    setSceneIdx((i) => (i === 0 ? SENSORY_WORLDS.length - 1 : i - 1));
  const goNext = () =>
    setSceneIdx((i) => (i === SENSORY_WORLDS.length - 1 ? 0 : i + 1));

  // Keyboard navigation without hijacking vertical scroll
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      )
        return;
      if (e.key === "ArrowRight") {
        locale === "ar" ? goPrev() : goNext();
      } else if (e.key === "ArrowLeft") {
        locale === "ar" ? goNext() : goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  // Horizontal touch swipe gestures on the panorama stage (never blocking vertical scroll!)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchStartY.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
    const dx = endX - touchStartX.current;
    const dy = endY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) locale === "ar" ? goPrev() : goNext();
      else locale === "ar" ? goNext() : goPrev();
    }
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !isStageVisible) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerShift({ x: nx * -14, y: ny * -8 });
  };

  const handleSelectGovernorateInScene = (gov: Governorate) => {
    setActiveGovId(gov.id);

    // Match world to governorate's region if clicked from Overview
    const targetWorldIdx = SENSORY_WORLDS.findIndex(
      (w) => w.regionId === gov.regionId
    );
    if (currentWorld.id === "overview" && targetWorldIdx >= 0) {
      setSceneIdx(targetWorldIdx);
    }

    // Trigger brief authentic regional visual burst (e.g. jasmine flowers for Samtah!)
    const burstKind: BurstKind =
      gov.regionId === "mountains"
        ? "coffee"
        : gov.regionId === "tihama"
        ? "jasmine"
        : gov.regionId === "coast"
        ? "seashells"
        : "underwater";

    setBurstState((prev) => ({ key: prev.key + 1, kind: burstKind }));

    // Smoothly transition to the Governorate's Attraction Sanctuary below
    window.setTimeout(() => {
      attractionRef.current?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }, 180);
  };

  const scrollToMap = () => {
    mapRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const PrevIcon = locale === "ar" ? ChevronRight : ChevronLeft;
  const NextIcon = locale === "ar" ? ChevronLeft : ChevronRight;

  return (
    <div
      className="relative min-h-screen overflow-x-clip transition-colors duration-700"
      style={{ backgroundColor: currentWorld.sanctuaryBg }}
    >
      {/* Brief Celebratory Regional Burst Overlay (Coffee / Jasmine / Seashells / Bubbles) */}
      <RegionalEffectBurst
        burstKey={burstState.key}
        kind={burstState.kind}
        reducedMotion={reducedMotion}
      />

      {/* ==========================================================================
          PART 1: FULL-SCREEN LIVING CINEMATIC PANORAMA STAGE (5 WORLDS)
         ========================================================================== */}
      <section
        ref={stageRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setPointerShift({ x: 0, y: 0 })}
        aria-label={
          locale === "ar"
            ? "الأفق الحسي البانورامي لمنطقة جازان"
            : "Jazan Sensory Horizon Panoramic Stage"
        }
        className="relative flex min-h-[92svh] flex-col justify-between overflow-hidden bg-[#081519] pt-28 pb-5 text-white lg:min-h-screen lg:pt-20 lg:pb-8"
      >
        {/* PERSISTENT CROSSFADE BACKGROUND STACK (Next.js WebP/AVIF + Zero Black Flashes) */}
        <div
          className="pointer-events-none absolute inset-[-2%]"
          style={{
            transform: reducedMotion
              ? undefined
              : `translate3d(${pointerShift.x.toFixed(1)}px, ${pointerShift.y.toFixed(
                  1
                )}px, 0)`,
            transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {SENSORY_WORLDS.map((world, idx) => {
            const isActive = idx === sceneIdx;
            const isFarasanWorld = world.id === "farasan";

            return (
              <div
                key={world.id}
                ref={(el) => {
                  bgLayerRefs.current[idx] = el;
                }}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  isActive ? "z-[2] opacity-100" : "z-[1] opacity-0"
                }`}
              >
                <Image
                  src={world.image}
                  alt={world.thumbAlt[locale]}
                  fill
                  sizes="100vw"
                  quality={86}
                  priority={idx === 0 || idx === sceneIdx}
                  className="object-cover transition-[object-position,transform] duration-[2200ms] ease-out"
                  style={{
                    objectPosition: isFarasanWorld
                      ? farasanSubmerged
                        ? "50% 72%"
                        : "50% 24%"
                      : "50% 50%",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* RESTRAINED LOCALIZED GRADIENTS ONLY (Keeps Natural Scenery Luminous & Open!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,14,16,0.42) 0%, rgba(6,14,16,0.06) 28%, rgba(6,14,16,0.08) 64%, rgba(6,14,16,0.68) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[3] hidden w-[36%] lg:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,14,16,0.58) 0%, rgba(6,14,16,0.22) 55%, transparent 100%)",
          }}
        />

        {/* LIVING REGION-SPECIFIC ATMOSPHERE (Clouds, Mist, Palms, Waves, Fish, Particles) */}
        <div className="pointer-events-none absolute inset-0 z-[4]">
          <SensoryAtmosphereLayer
            sceneId={currentWorld.id}
            reducedMotion={reducedMotion}
            isPaused={!isStageVisible}
          />
        </div>

        {/* ==================== MAIN 3-ZONE CINEMATIC STAGE ====================
            Desktop: LEFT = Vertical Governorate Nav | CENTER = Open Scenery | RIGHT = Full-Body Character
            Mobile: Dedicated vertical composition (Headline top, Full-body character framed cleanly, Navigator below) */}
        <div
          dir="ltr"
          className="relative z-10 mx-auto grid w-full max-w-[1520px] flex-1 items-end gap-5 px-4 pt-2 pb-4 sm:px-8 lg:grid-cols-12 lg:items-end lg:pb-3"
        >
          {/* ZONE A (LEFT ON DESKTOP): Minimal Scene Title + Translucent Vertical Governorate Rail */}
          <div
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="order-1 flex flex-col justify-between lg:col-span-4 lg:self-center lg:py-4 xl:col-span-3"
          >
            {/* Minimal Poetic Scene Headline */}
            <div ref={headlineRef}>
              <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold tracking-wider text-amber-200 drop-shadow">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: currentWorld.accentColor }}
                />
                <span className="font-mono">
                  {currentWorld.stationNumber[locale]} /{" "}
                  {locale === "ar" ? "٠٥" : "05"}
                </span>
                <span className="opacity-70">•</span>
                <span>{currentWorld.stationLabel[locale]}</span>
              </div>

              <h1 className="font-arabicSerif text-3xl font-bold leading-[1.12] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[2.75rem]">
                {currentWorld.title[locale]}
              </h1>

              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/92 drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] sm:text-base">
                {currentWorld.poeticLine[locale]}
              </p>
            </div>

            {/* DESKTOP VERTICAL GOVERNORATE NAVIGATION SYSTEM (Restrained, Open, Non-Boxy) */}
            <nav
              aria-label={
                locale === "ar"
                  ? "التنقل بين المحافظات"
                  : "Governorate vertical navigation"
              }
              className="mt-7 hidden lg:block"
            >
              <div className="mb-2.5 text-[11px] font-semibold tracking-wider text-white/75">
                {currentWorld.regionId
                  ? locale === "ar"
                    ? "اختر محافظة لاستكشاف معالمها"
                    : "Select a governorate to explore"
                  : locale === "ar"
                  ? "محطات مختارة من جازان"
                  : "Featured Jazan destinations"}
              </div>

              <ul className="space-y-1 border-s border-white/25 ps-3">
                {worldGovernorates.map((gov) => {
                  const isActive = activeGov.id === gov.id;
                  return (
                    <li key={gov.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectGovernorateInScene(gov)}
                        className={`group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-all duration-300 ${
                          isActive
                            ? "bg-white/20 text-white backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.22)]"
                            : "text-white/85 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              isActive
                                ? "w-5 bg-amber-300"
                                : "w-1.5 bg-white/45 group-hover:w-3 group-hover:bg-white"
                            }`}
                          />
                          <span className="text-sm font-bold tracking-tight">
                            {gov.name[locale].split(" (")[0]}
                          </span>
                        </span>
                        <span className="text-[11px] text-amber-200/90 opacity-0 transition group-hover:opacity-100">
                          {locale === "ar" ? "المعالم" : "Explore"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* ZONE B (CENTER ON DESKTOP): Open Breathing Panoramic Scenery (Zero Clutter!) */}
          <div className="hidden lg:col-span-3 lg:flex lg:flex-col lg:items-center lg:justify-end lg:pb-8 xl:col-span-4">
            {currentWorld.id === "farasan" && (
              <div
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="flex flex-wrap justify-center gap-2"
              >
                {[
                  {
                    sign: "",
                    num: "0m",
                    label:
                      locale === "ar"
                        ? "قرية القصار وبيت الرفاعي"
                        : "Al-Qassar & Beit Al-Rifai",
                  },
                  {
                    sign: "−",
                    num: "15m",
                    label:
                      locale === "ar"
                        ? "الشعاب المرجانية الحية"
                        : "Living Coral Reefs",
                  },
                  {
                    sign: "−",
                    num: "25m",
                    label:
                      locale === "ar"
                        ? "غابة القندل والمحمية البحرية"
                        : "Al-Qandal Marine Sanctuary",
                  },
                ].map((tag) => (
                  <button
                    key={tag.num}
                    type="button"
                    onClick={() => {
                      const farasanGov = GOVERNORATES.find(
                        (g) => g.id === "farasan-islands"
                      );
                      if (farasanGov) handleSelectGovernorateInScene(farasanGov);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-200/35 bg-[#042430]/45 px-4 py-2 text-xs font-semibold text-cyan-50 backdrop-blur-md transition hover:border-cyan-300 hover:bg-[#042430]/75"
                  >
                    <Waves className="h-3.5 w-3.5 text-cyan-300" />
                    <span
                      dir="ltr"
                      className="inline-flex flex-row items-center font-mono text-cyan-300"
                    >
                      {tag.sign && <span>{tag.sign}</span>}
                      <span>{tag.num}</span>
                    </span>
                    <span>{tag.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ZONE C (RIGHT ON DESKTOP / CENTER-BOTTOM ON MOBILE): Full-Body Photorealistic Character(s) */}
          <div
            className="order-2 flex items-end justify-center lg:col-span-5 lg:justify-end"
            style={{
              transform: reducedMotion
                ? undefined
                : `translate3d(${(-pointerShift.x * 0.45).toFixed(1)}px, 0, 0)`,
              transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {currentWorld.characterMode !== "none" ? (
              <SensoryCharacterActor
                mode={currentWorld.characterMode}
                locale={locale}
                reducedMotion={reducedMotion}
                isPaused={!isStageVisible}
                accentGlow={currentWorld.accentGlow}
              />
            ) : (
              /* Farasan Mobile & Desktop Open Reef Exploration Trigger */
              <div
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="mb-4 flex flex-col items-center gap-2.5 lg:items-end"
              >
                <button
                  type="button"
                  onClick={() => {
                    const farasanGov = GOVERNORATES.find(
                      (g) => g.id === "farasan-islands"
                    );
                    if (farasanGov) handleSelectGovernorateInScene(farasanGov);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-200/40 bg-[#052936]/55 px-5 py-2.5 text-xs font-bold text-cyan-50 backdrop-blur-xl transition hover:bg-cyan-300 hover:text-stone-950"
                >
                  <Waves className="h-4 w-4 text-cyan-300" />
                  <span>
                    {locale === "ar"
                      ? "استكشف معالم وتراث جزر فرسان"
                      : "Explore Farasan Reefs & Heritage"}
                  </span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ==================== REDESIGNED 5-STATION VISUAL JOURNEY NAVIGATOR ==================== */}
        <div className="relative z-20 mx-auto w-full max-w-[1040px] px-3 sm:px-8">
          <div className="rounded-2xl border border-white/20 bg-black/38 p-2 backdrop-blur-xl sm:p-2.5">
            <div className="flex items-center gap-2">
              {/* Previous Station Control */}
              <button
                type="button"
                onClick={goPrev}
                aria-label={locale === "ar" ? "المشهد السابق" : "Previous scene"}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-stone-950"
              >
                <PrevIcon className="h-4 w-4" />
              </button>

              {/* 5 Illustrated Panoramic Thumbnail Stations */}
              <div
                role="tablist"
                aria-label={
                  locale === "ar"
                    ? "محطات الرحلة البانورامية الخمس"
                    : "Five panoramic journey stations"
                }
                className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto"
              >
                {SENSORY_WORLDS.map((world, idx) => {
                  const isActive = idx === sceneIdx;
                  return (
                    <button
                      key={world.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSceneIdx(idx)}
                      className={`group relative flex min-w-[116px] flex-1 items-center gap-2.5 overflow-hidden rounded-xl border p-1.5 text-start transition-all duration-300 sm:min-w-[148px] ${
                        isActive
                          ? "border-amber-300/90 bg-white/20 text-white shadow-[0_8px_24px_rgba(0,0,0,0.3)]"
                          : "border-white/10 bg-black/25 text-white/75 hover:border-white/30 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {/* Miniature Illustrated Panoramic Thumbnail */}
                      <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-lg sm:h-10 sm:w-14">
                        <Image
                          src={world.image}
                          alt=""
                          fill
                          sizes="64px"
                          quality={65}
                          className={`object-cover transition-transform duration-500 ${
                            isActive ? "scale-105" : "group-hover:scale-105"
                          }`}
                        />
                      </div>

                      <div className="min-w-0 pe-1">
                        <div className="font-mono text-[10px] font-bold text-amber-300">
                          {world.stationNumber[locale]}
                        </div>
                        <div className="truncate text-xs font-bold leading-tight sm:text-[13px]">
                          {world.stationLabel[locale]}
                        </div>
                      </div>

                      {/* Subtle Active Color Accent Indicator Bar */}
                      {isActive && (
                        <span
                          className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-full"
                          style={{ backgroundColor: world.accentColor }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Next Station Control */}
              <button
                type="button"
                onClick={goNext}
                aria-label={locale === "ar" ? "المشهد التالي" : "Next scene"}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-stone-950"
              >
                <NextIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================================
          MOBILE DEDICATED GOVERNORATE BAR (Touch-Friendly, Zero Overlap Over Scenery)
         ========================================================================== */}
      <div
        className="border-y px-4 py-4 lg:hidden"
        style={{
          backgroundColor: currentWorld.sanctuarySurface,
          borderColor: currentWorld.sanctuaryBorder,
          color: currentWorld.sanctuaryText,
        }}
      >
        <div className="mb-2.5 flex flex-wrap items-center gap-2 pe-14 text-xs font-bold">
          <span>
            {currentWorld.regionId
              ? locale === "ar"
                ? `محافظات ${currentWorld.stationLabel.ar}`
                : `${currentWorld.stationLabel.en} Governorates`
              : locale === "ar"
              ? "وجهات جازان المختارة"
              : "Featured Destinations"}
          </span>
          <span
            style={{ color: currentWorld.sanctuaryMuted }}
            className="text-[11px] font-normal"
          >
            • {locale === "ar" ? "اختر لعرض المعالم" : "Tap to explore"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {worldGovernorates.map((gov) => {
            const isSelected = activeGov.id === gov.id;
            return (
              <button
                key={gov.id}
                type="button"
                onClick={() => handleSelectGovernorateInScene(gov)}
                className="rounded-full border px-3.5 py-2 text-xs font-bold transition"
                style={
                  isSelected
                    ? {
                        backgroundColor: currentWorld.sanctuaryBadgeBg,
                        color: currentWorld.sanctuaryBadgeText,
                        borderColor: currentWorld.sanctuaryBadgeBg,
                      }
                    : {
                        backgroundColor: "transparent",
                        color: currentWorld.sanctuaryText,
                        borderColor: currentWorld.sanctuaryBorder,
                      }
                }
              >
                {gov.name[locale].split(" (")[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==========================================================================
          PART 2: GOVERNORATE ATTRACTION SANCTUARY (PRESERVES REGIONAL ATMOSPHERE!)
         ========================================================================== */}
      <section
        ref={attractionRef}
        id="sensory-attraction-sanctuary"
        className="relative scroll-mt-24 py-14 transition-colors duration-700 sm:py-20"
        style={{
          backgroundColor: currentWorld.sanctuaryBg,
          color: currentWorld.sanctuaryText,
          backgroundImage: HERITAGE_PATTERN_SVG,
        }}
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8">
          {/* Top Regional Atmosphere Header + Quick Governorate Switcher */}
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6" style={{ borderColor: currentWorld.sanctuaryBorder }}>
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: currentWorld.sanctuaryBadgeBg,
                    color: currentWorld.sanctuaryBadgeText,
                  }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{activeRegionMeta?.name[locale]}</span>
                </span>
                <span
                  className="rounded-full border px-3 py-1 text-xs font-medium"
                  style={{
                    borderColor: currentWorld.sanctuaryBorder,
                    color: currentWorld.sanctuaryMuted,
                  }}
                >
                  {activeGov.elevationLabel[locale]}
                </span>
              </div>

              <h2 className="font-arabicSerif text-3xl font-bold sm:text-5xl">
                {activeGov.name[locale]}
              </h2>
              <p
                className="mt-1.5 text-sm font-medium sm:text-base"
                style={{ color: currentWorld.sanctuaryMuted }}
              >
                {activeGov.tagline[locale]}
              </p>
            </div>

            {/* Interactive Map & AI Assistant Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={scrollToMap}
                className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold transition hover:opacity-85"
                style={{
                  borderColor: currentWorld.sanctuaryBorder,
                  backgroundColor: currentWorld.sanctuarySurface,
                }}
              >
                <Compass className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                <span>{locale === "ar" ? "استعرض على الخريطة" : "Interactive Map"}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition hover:brightness-110"
                style={{
                  backgroundColor: currentWorld.sanctuaryBadgeBg,
                  color: currentWorld.sanctuaryBadgeText,
                }}
              >
                <Sparkles className="h-4 w-4" />
                <span>{locale === "ar" ? "اسأل المرشد السياحي" : "Ask AI Assistant"}</span>
              </button>
            </div>
          </div>

          {/* Selected Governorate Attractions Showcase */}
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Visual Atmosphere Plate (Honest labeling when attraction-specific photo is pending) */}
            <div className="lg:col-span-5">
              <div
                className="overflow-hidden rounded-3xl border shadow-xl"
                style={{
                  borderColor: currentWorld.sanctuaryBorder,
                  backgroundColor: currentWorld.sanctuarySurface,
                }}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={activeRegionMeta?.heroImage ?? currentWorld.image}
                    alt={activeGov.name[locale]}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    quality={82}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15" />
                  <span className="absolute start-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[10px] font-semibold text-amber-100 backdrop-blur-md">
                    {locale === "ar"
                      ? "مشهد إقليمي مفهومي — صور المعلم الفوتوغرافية الموثقة قيد الإضافة"
                      : "Regional Concept Visual — Verified Site Photography Pending"}
                  </span>
                  <div className="absolute bottom-3 start-4 end-4 text-white">
                    <div className="text-xs font-semibold text-amber-200">
                      {activeGov.signatureElement[locale]}
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: currentWorld.sanctuaryMuted }}
                  >
                    {activeGov.description[locale]}
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectGovernorate(activeGov)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition hover:opacity-90"
                    style={{
                      borderColor: currentWorld.sanctuaryBorder,
                      backgroundColor: currentWorld.sanctuaryBg,
                    }}
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar"
                        ? "فتح البطاقة الموسّعة للمحافظة والمعالم"
                        : "Open Extended Governorate Dossier"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Attractions, Verified Road/Access & Transparent Services Grid */}
            <div className="space-y-6 lg:col-span-7">
              {activeGov.attractions.map((attr) => (
                <article
                  key={attr.id}
                  className="rounded-3xl border p-5 sm:p-6"
                  style={{
                    borderColor: currentWorld.sanctuaryBorder,
                    backgroundColor: currentWorld.sanctuarySurface,
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span
                        className="text-xs font-bold"
                        style={{ color: currentWorld.accentColor === "#6EE7B7" ? "#34D399" : currentWorld.sanctuaryBadgeBg }}
                      >
                        {attr.category[locale]}
                      </span>
                      <h3 className="mt-0.5 font-arabicSerif text-2xl font-bold">
                        {attr.name[locale]}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span
                        style={{
                          color: currentWorld.isLightSanctuary
                            ? "#166534"
                            : "#6EE7B7",
                        }}
                      >
                        {locale === "ar" ? "موقع جغرافي موثق" : "Verified General Location"}
                      </span>
                    </span>
                  </div>

                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: currentWorld.sanctuaryMuted }}
                  >
                    {attr.summary[locale]}
                  </p>

                  {/* Verified Location, Road Type & Accessibility */}
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div
                      className="rounded-2xl border p-3.5 text-xs"
                      style={{
                        borderColor: currentWorld.sanctuaryBorder,
                        backgroundColor: currentWorld.sanctuaryBg,
                      }}
                    >
                      <div className="mb-1 flex items-center gap-1.5 font-bold">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        <span>
                          {locale === "ar" ? "الموقع الموثق" : "Verified Location"}
                        </span>
                      </div>
                      <p
                        className="leading-relaxed"
                        style={{ color: currentWorld.sanctuaryMuted }}
                      >
                        {attr.verifiedLocation[locale]}
                      </p>
                      <bdi
                        dir="ltr"
                        style={{ direction: "ltr", unicodeBidi: "bidi-override" }}
                        className="mt-1.5 inline-block font-mono text-[10px] opacity-80"
                      >
                        {attr.coordinatesLabel}
                      </bdi>
                    </div>

                    <div
                      className="rounded-2xl border p-3.5 text-xs"
                      style={{
                        borderColor: currentWorld.sanctuaryBorder,
                        backgroundColor: currentWorld.sanctuaryBg,
                      }}
                    >
                      <div className="mb-1 flex items-center gap-1.5 font-bold">
                        <Car className="h-3.5 w-3.5 text-amber-600" />
                        <span>
                          {locale === "ar"
                            ? "الطرق وإمكانية الوصول"
                            : "Road Type & Accessibility"}
                        </span>
                      </div>
                      <p
                        className="leading-relaxed"
                        style={{ color: currentWorld.sanctuaryMuted }}
                      >
                        {attr.roadInfo[locale]}
                      </p>
                      <p
                        className="mt-1.5 flex items-start gap-1 leading-relaxed"
                        style={{ color: currentWorld.sanctuaryMuted }}
                      >
                        <Accessibility className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{attr.accessibility[locale]}</span>
                      </p>
                    </div>
                  </div>

                  {/* Visitor Services: Hotels, Restaurants, Health, Transportation (Strictly Transparent Placeholders) */}
                  <div
                    className="mt-5 rounded-2xl border p-4"
                    style={{
                      borderColor: currentWorld.sanctuaryBorder,
                      backgroundColor: currentWorld.sanctuaryBg,
                    }}
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold">
                        {locale === "ar"
                          ? "الخدمات المساندة للزوار"
                          : "Visitor Services Overview"}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-semibold"
                        style={{ color: currentWorld.sanctuaryMuted }}
                      >
                        <AlertCircle className="h-3 w-3" />
                        {locale === "ar"
                          ? "بيانات تشغيلية قيد التحقق الميداني — لا تُختلق تفاصيل غير موثقة"
                          : "Unverified live listings marked as placeholders"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                      {[
                        {
                          icon: Building2,
                          title: locale === "ar" ? "الفنادق والإيواء" : "Hotels",
                          note:
                            locale === "ar"
                              ? "[قيد التحقق — راجع التراخيص الحية]"
                              : "[Placeholder — Verify live lodging]",
                        },
                        {
                          icon: Utensils,
                          title: locale === "ar" ? "المطاعم" : "Restaurants",
                          note:
                            locale === "ar"
                              ? "[قيد التحقق — مطاعم تقليدية محلية]"
                              : "[Placeholder — Verify local dining]",
                        },
                        {
                          icon: Stethoscope,
                          title: locale === "ar" ? "الخدمات الصحية" : "Health",
                          note:
                            locale === "ar"
                              ? "[قيد التحقق — مراكز صحية بالمحافظة]"
                              : "[Placeholder — Verify clinics/937]",
                        },
                        {
                          icon: Bus,
                          title: locale === "ar" ? "المواصلات" : "Transport",
                          note:
                            activeGov.id === "farasan-islands"
                              ? locale === "ar"
                                ? "عبّارة ميناء جازان [تحقق من المواعيد]"
                                : "Jizan Port Ferry [Verify schedule]"
                              : locale === "ar"
                              ? "[قيد التحقق — طرق مركبات وتأجير]"
                              : "[Placeholder — Road & local transit]",
                        },
                      ].map((svc) => {
                        const Icon = svc.icon;
                        return (
                          <div
                            key={svc.title}
                            className="rounded-xl border p-2.5"
                            style={{
                              borderColor: currentWorld.sanctuaryBorder,
                              backgroundColor: currentWorld.sanctuarySurface,
                            }}
                          >
                            <Icon className="mb-1.5 h-4 w-4 opacity-80" />
                            <div className="font-bold">{svc.title}</div>
                            <div
                              className="mt-0.5 text-[10px] leading-snug"
                              style={{ color: currentWorld.sanctuaryMuted }}
                            >
                              {svc.note}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================================
          PART 3: INTERACTIVE GEOGRAPHIC EXPLORER MAP
         ========================================================================== */}
      <section
        ref={mapRef}
        id="sensory-atlas"
        className="scroll-mt-24 border-t py-14 sm:py-20"
        style={{
          backgroundColor: currentWorld.sanctuarySurface,
          borderColor: currentWorld.sanctuaryBorder,
          color: currentWorld.sanctuaryText,
        }}
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8">
          <InteractiveJazanMap
            locale={locale}
            activeRegion={currentWorld.regionId ?? "all"}
            selectedGovernorateId={selectedGovernorateId ?? activeGov.id}
            onSelectGovernorate={(gov) => {
              handleSelectGovernorateInScene(gov);
              onSelectGovernorate(gov);
            }}
            variant={currentWorld.mapVariant}
          />
        </div>
      </section>
    </div>
  );
}
