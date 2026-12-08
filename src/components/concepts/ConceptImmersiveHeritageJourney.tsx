"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  Compass,
  MapPin,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Calendar,
  Car,
  Maximize2,
  MessageCircle,
  X,
  Waves,
} from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  HERITAGE_CHARACTERS,
  Locale,
  REGIONS,
  RegionId,
} from "@/data/jazanData";
import { CHARACTER_ASSET_LIBRARY } from "@/config/characterAssets";
import { AmbientParticles } from "@/components/AmbientParticles";
import { InteractiveJazanMap } from "@/components/InteractiveJazanMap";

gsap.registerPlugin(ScrollTrigger);

interface ConceptProps {
  locale: Locale;
  reducedMotion: boolean;
  selectedGovernorateId: string | null;
  onSelectGovernorate: (gov: Governorate) => void;
  onOpenAi: () => void;
}

/** Ultra-thin 2px woven Jazan heritage accent hairline */
function HeritageHairline() {
  return (
    <div aria-hidden="true" className="h-[3px] w-full opacity-90">
      <div
        className="h-full w-full"
        style={{
          background:
            "linear-gradient(90deg, #1E6B52 0%, #C89552 28%, #FAF3E3 50%, #B84A39 74%, #0E8FA3 100%)",
        }}
      />
    </div>
  );
}

export function ConceptImmersiveHeritageJourney({
  locale,
  reducedMotion,
  selectedGovernorateId,
  onSelectGovernorate,
  onOpenAi,
}: ConceptProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeBiome, setActiveBiome] = useState<string>("hero");
  const [mapFilter, setMapFilter] = useState<RegionId | "all">("all");
  const [openWhisperId, setOpenWhisperId] = useState<string | null>(null);

  // Per-biome active governorate for smooth in-scene attraction transitions
  const [activeGovByRegion, setActiveGovByRegion] = useState<
    Record<RegionId, string>
  >({
    mountains: "fayfa",
    tihama: "abu-arish",
    coast: "jizan",
    farasan: "farasan-islands",
  });

  // Track active biome for vertical elevation rail & GSAP layered parallax
  useEffect(() => {
    const sections = rootRef.current?.querySelectorAll<HTMLElement>("[data-journey-stage]");
    if (!sections || sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-journey-stage");
            if (id) setActiveBiome(id);
          }
        }
      },
      { threshold: 0.4 }
    );
    sections.forEach((s) => io.observe(s));

    let ctx: gsap.Context | null = null;
    if (!reducedMotion && rootRef.current) {
      ctx = gsap.context(() => {
        // Layer 1: Full-screen photographic environment parallax
        gsap.utils.toArray<HTMLElement>(".ihj-bg-layer").forEach((el) => {
          gsap.fromTo(
            el,
            { scale: 1.09, yPercent: -5 },
            {
              scale: 1.01,
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section"),
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            }
          );
        });

        // Layer 3: Full-body integrated character subtle foreground depth float
        gsap.utils.toArray<HTMLElement>(".ihj-character-layer").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 34, opacity: 0.85 },
            {
              y: -14,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section"),
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        });

        // Layer 4: Smooth scenic narrative entrances
        gsap.utils.toArray<HTMLElement>(".ihj-fade-up").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            }
          );
        });
      }, rootRef);
    }

    return () => {
      io.disconnect();
      ctx?.revert();
    };
  }, [reducedMotion]);

  const handleSelectSceneGov = (regionId: RegionId, govId: string) => {
    setActiveGovByRegion((prev) => ({ ...prev, [regionId]: govId }));
  };

  const scrollToStage = (id: string) => {
    const el = document.getElementById(`ihj-${id}`);
    el?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  const elevationNav = [
    { id: "hero", label: locale === "ar" ? "جازان" : "Jazan", alt: "Overview" },
    { id: "mountains", label: locale === "ar" ? "الجبال" : "Mountains", alt: "+2,000m" },
    { id: "tihama", label: locale === "ar" ? "تهامة" : "Tihama", alt: "+80m" },
    { id: "coast", label: locale === "ar" ? "الساحل" : "Coast", alt: "0m" },
    { id: "farasan", label: locale === "ar" ? "فرسان" : "Farasan", alt: "-30m" },
    { id: "atlas", label: locale === "ar" ? "الخريطة" : "Map", alt: "Atlas" },
  ];

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#0B1210] text-white selection:bg-amber-400 selection:text-stone-950"
    >
      {/* Subtle Floating Elevation Wayfinder (Right Edge on XL Screens) */}
      <aside
        aria-label={locale === "ar" ? "شريط الارتفاع والمحطات" : "Elevation journey wayfinder"}
        className="fixed bottom-6 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/20 bg-black/45 px-2.5 py-1.5 backdrop-blur-xl lg:flex"
      >
        {elevationNav.map((step) => {
          const isCurrent = activeBiome === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => scrollToStage(step.id)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                isCurrent
                  ? "bg-amber-400 text-stone-950 shadow-sm"
                  : "text-white/80 hover:bg-white/15 hover:text-white"
              }`}
            >
              <span>{step.label}</span>
              <bdi
                dir="ltr"
                style={{ direction: "ltr", unicodeBidi: "bidi-override" }}
                className={`inline-block font-mono text-[10px] ${
                  isCurrent ? "text-stone-900/80" : "text-white/50"
                }`}
              >
                {step.alt}
              </bdi>
            </button>
          );
        })}
      </aside>

      {/* ==================== 1. LUMINOUS FULL-SCREEN CINEMATIC HERO ==================== */}
      <section
        id="ihj-hero"
        data-journey-stage="hero"
        className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-32 pb-20 lg:pt-24 lg:pb-28"
      >
        <img
          src="/images/hero-jazan.jpg"
          alt={
            locale === "ar"
              ? "بانوراما جازان من الجبال المدرجة إلى سهول تهامة والبحر الأحمر وجزر فرسان"
              : "Sweeping panorama of Jazan from terraced mountains and Tihama plains to the Red Sea and Farasan Islands"
          }
          fetchPriority="high"
          className="ihj-bg-layer absolute inset-0 h-full w-full object-cover"
        />

        {/* Minimal, Bright-Preserving Edge Gradients (NOT heavy dark overlay!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1210]/80 via-transparent to-transparent"
          style={{ height: "42%", top: "auto" }}
        />

        {/* Top Minimal Heritage Tagline */}
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-10">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-black/30 px-4 py-1.5 text-xs font-semibold text-amber-100 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-amber-300" />
            <span>
              {locale === "ar"
                ? "المفهوم ٠٦ • جازان — رحلة التراث الغامرة"
                : "CONCEPT 06 • JAZAN — IMMERSIVE HERITAGE JOURNEY"}
            </span>
          </div>
        </div>

        {/* Bottom Poetic Headline & Open Scenic Actions */}
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-10">
          <div className="max-w-3xl">
            <h1 className="font-arabicSerif text-5xl font-bold leading-[1.06] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-7xl lg:text-8xl">
              {locale === "ar" ? "جازان" : "JAZAN"}
            </h1>
            <p className="mt-2 font-arabicSerif text-2xl font-normal text-amber-100 drop-shadow-[0_2px_16px_rgba(0,0,0,0.55)] sm:text-4xl">
              {locale === "ar"
                ? "رحلة التراث الغامرة — من مدرجات السحاب إلى شعاب فرسان"
                : "Immersive Heritage Journey — From Cloud Terraces to Coral Reefs"}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 drop-shadow sm:text-base">
              {locale === "ar"
                ? "أربع بيئات حيّة، ثلاث شخصيات تراثية متكاملة مع الطبيعة، وست عشرة محافظة مع أرخبيل فرسان."
                : "Four luminous landscapes, living full-body heritage guides, sixteen governorates, and the turquoise Farasan archipelago."}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToStage("mountains")}
                className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-bold text-stone-950 shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition hover:bg-white"
              >
                <span>{locale === "ar" ? "ابدأ الرحلة" : "Begin Journey"}</span>
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToStage("atlas")}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/30 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-stone-950"
              >
                <Compass className="h-4 w-4 text-amber-300" />
                <span>{locale === "ar" ? "الخريطة التفاعلية" : "Explore Atlas"}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-5 py-3 text-sm font-semibold text-amber-100 backdrop-blur-md transition hover:border-amber-300 hover:bg-black/50"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>{locale === "ar" ? "مرشد جازان الذكي" : "AI Concierge"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <HeritageHairline />

      {/* ==================== 2–5. FULL-SCREEN LIVING BIOMES ==================== */}
      {REGIONS.map((region) => {
        const regionGovs = GOVERNORATES.filter((g) => g.regionId === region.id);
        const activeGovId = activeGovByRegion[region.id];
        const activeGov =
          regionGovs.find((g) => g.id === activeGovId) ?? regionGovs[0];
        const primaryAttraction = activeGov.attractions[0];

        const character = HERITAGE_CHARACTERS.find(
          (c) => c.id === region.characterId
        );
        const charAsset = region.characterId
          ? CHARACTER_ASSET_LIBRARY[region.characterId]
          : null;

        const isFarasan = region.id === "farasan";
        const isWhisperOpen = openWhisperId === region.characterId;

        const shortAltitude =
          region.id === "mountains"
            ? "+800–2,000m"
            : region.id === "tihama"
            ? "+30–350m"
            : region.id === "coast"
            ? "0–40m"
            : "0 to -30m";

        return (
          <section
            key={region.id}
            id={`ihj-${region.id}`}
            data-journey-stage={region.id}
            className="relative flex min-h-screen flex-col justify-end overflow-hidden pt-28 pb-16 lg:justify-center lg:pt-24 lg:pb-32"
          >
            {/* Subtle Woven Heritage Transition Hairline between biomes */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
              <HeritageHairline />
            </div>

            {/* Layer 1: Bright, Full-Bleed Photorealistic Environment */}
            <img
              src={region.heroImage}
              alt={region.name[locale]}
              loading="lazy"
              className="ihj-bg-layer absolute inset-0 h-full w-full object-cover"
            />

            {/* Localized Soft Left-Side Text Readability Wash ONLY (keeps right side & sky vibrant & luminous!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(95deg, rgba(6,14,12,0.72) 0%, rgba(6,14,12,0.34) 44%, rgba(6,14,12,0.04) 76%, rgba(6,14,12,0.12) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
            />

            {/* Layer 2: Region-Specific Decorative Particles (Coffee / Jasmine / Seashells / Underwater Caustics) */}
            <AmbientParticles
              theme={region.particleType}
              reducedMotion={reducedMotion}
              density={isFarasan ? 26 : 18}
            />

            {/* Layer 3 & 4: Explicit Spatial Grid — LEFT Governorate Navigation, RIGHT Full-Body Integrated Character */}
            <div
              dir="ltr"
              className="relative z-10 mx-auto grid w-full max-w-[1400px] items-end gap-8 px-5 sm:px-10 lg:grid-cols-12 lg:items-center"
            >
              {/* LEFT SIDE (Desktop): Minimal Title + Governorate Navigation + Smooth In-Scene Attraction Transition */}
              <div
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="ihj-fade-up order-2 lg:order-1 lg:col-span-6 xl:col-span-5"
              >
                {/* Chapter Meta */}
                <div className="mb-2.5 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                  <span className="font-mono text-amber-300">
                    {region.chapterNumber[locale]}
                  </span>
                  <span className="h-3 w-px bg-white/35" />
                  <span
                    dir="ltr"
                    className="rounded-full border border-white/25 bg-black/25 px-2.5 py-0.5 font-mono text-[11px] text-white/95 backdrop-blur-md"
                  >
                    {shortAltitude}
                  </span>
                  <span className="text-amber-200/95">
                    {region.subtitle[locale]}
                  </span>
                </div>

                {/* Open Poetic Biome Title */}
                <h2 className="font-arabicSerif text-4xl font-bold leading-tight text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.5)] sm:text-5xl lg:text-6xl">
                  {region.name[locale]}
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/90 drop-shadow">
                  {region.poeticLine[locale]}
                </p>

                {/* Minimal Translucent Governorate Selector Pills (Left Navigation) */}
                <div
                  className="mt-6 flex flex-wrap gap-1.5"
                  role="tablist"
                  aria-label={
                    locale === "ar"
                      ? `محافظات ${region.name.ar}`
                      : `${region.name.en} selector`
                  }
                >
                  {regionGovs.map((gov) => {
                    const isSelected = activeGov.id === gov.id;
                    return (
                      <button
                        key={gov.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleSelectSceneGov(region.id, gov.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-300 ${
                          isSelected
                            ? "bg-amber-400 text-stone-950 shadow-[0_6px_22px_rgba(251,191,36,0.35)]"
                            : "border border-white/25 bg-black/30 text-white/90 backdrop-blur-md hover:border-amber-300 hover:bg-black/50"
                        }`}
                      >
                        {gov.name[locale].split(" (")[0]}
                      </button>
                    );
                  })}
                </div>

                {/* Smoothly Transitioning In-Scene Attraction Stage (Keyed by activeGov.id) */}
                <div
                  key={activeGov.id}
                  className="animate-attraction-reveal mt-5 rounded-2xl border border-white/20 bg-black/38 p-4 backdrop-blur-xl sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{activeGov.name[locale]}</span>
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-white sm:text-xl">
                        {primaryAttraction.name[locale]}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                      <ShieldCheck className="h-3 w-3" />
                      {locale === "ar" ? "موقع جغرافي موثق" : "Verified Geography"}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-white/85 sm:text-sm">
                    {primaryAttraction.summary[locale]}
                  </p>

                  {/* Concise Verified / Placeholder Micro-Metadata */}
                  <div className="mt-3.5 grid gap-2 border-t border-white/15 pt-3 text-[11px] text-white/85 sm:grid-cols-2">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span className="truncate">
                        {primaryAttraction.bestSeason[locale]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Compass className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                      <span dir="ltr" className="truncate font-mono text-[10px]">
                        {primaryAttraction.coordinatesLabel}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-start gap-1.5 text-[11px] text-amber-100/85">
                    <Car className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span className="line-clamp-2">
                      {primaryAttraction.roadInfo[locale]}
                    </span>
                  </div>

                  {/* Transparent Unverified Operational Notice + Actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-200/85">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      {locale === "ar"
                        ? "ساعات العمل والخدمات قيد التحقق الميداني"
                        : "Live hours & services marked [PLACEHOLDER]"}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectGovernorate(activeGov)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-stone-950 transition hover:bg-amber-300"
                      >
                        <Maximize2 className="h-3 w-3" />
                        <span>
                          {locale === "ar"
                            ? "التفاصيل والخدمات"
                            : "Full Attractions"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMapFilter(region.id);
                          scrollToStage("atlas");
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                      >
                        <Compass className="h-3 w-3 text-teal-300" />
                        <span>{locale === "ar" ? "الخريطة" : "Map"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE (Desktop): LARGE FULL-BODY HERITAGE CHARACTER INTEGRATED DIRECTLY INTO THE ENVIRONMENT */}
              <div className="order-1 flex flex-col items-center justify-end lg:order-2 lg:col-span-6 lg:items-end xl:col-span-7">
                {character && charAsset ? (
                  <div
                    className="ihj-character-layer relative flex flex-col items-center justify-end lg:me-6"
                    style={
                      {
                        "--breath-duration": `${charAsset.breathDurationSec}s`,
                      } as React.CSSProperties
                    }
                  >
                    {/* Subtle Interactive Speech Whisper Toggle (No Rectangular Card!) */}
                    <div
                      dir={locale === "ar" ? "rtl" : "ltr"}
                      className="relative z-20 mb-2 self-center lg:self-start"
                    >
                      {!isWhisperOpen ? (
                        <button
                          type="button"
                          onClick={() => setOpenWhisperId(character.id)}
                          className="group inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/35 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-amber-300 hover:bg-black/55"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-amber-300" />
                          <span>{character.name[locale]}</span>
                        </button>
                      ) : (
                        <div className="animate-attraction-reveal max-w-xs rounded-2xl border border-white/25 bg-black/60 p-3.5 text-xs text-white backdrop-blur-xl shadow-2xl">
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="font-bold text-amber-300">
                              {character.name[locale]}
                            </span>
                            <button
                              type="button"
                              onClick={() => setOpenWhisperId(null)}
                              aria-label="Close character note"
                              className="rounded-full p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="leading-relaxed text-white/95">
                            “{character.greeting[locale]}”
                          </p>
                          <p className="mt-2 border-t border-white/15 pt-1.5 text-[11px] text-white/75">
                            ✦ {character.interactiveFact[locale]}
                          </p>
                          {charAsset.isGeneratedPlaceholder && (
                            <p className="mt-1.5 font-mono text-[9px] text-amber-200/70">
                              [REPLACEABLE ASSET: {charAsset.fullBodySrc}]
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* FULL-BODY TRANSPARENT PNG FIGURE — Zero Box, Zero Frame, Natural Breathing Motion */}
                    <div className="relative flex items-end justify-center">
                      {/* Soft Warm Environmental Rim Halo behind character */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-4 bottom-8 h-3/4 rounded-full opacity-35 blur-3xl"
                        style={{
                          background: `radial-gradient(circle, ${region.secondaryColor} 0%, transparent 72%)`,
                        }}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setOpenWhisperId(isWhisperOpen ? null : character.id)
                        }
                        aria-label={character.name[locale]}
                        className="group relative cursor-pointer focus:outline-none"
                      >
                        <img
                          src={charAsset.fullBodySrc}
                          alt={charAsset.alt[locale]}
                          loading="lazy"
                          className={`relative z-10 h-[44vh] max-h-[380px] w-auto object-contain select-none transition-transform duration-700 sm:h-[52vh] sm:max-h-[460px] lg:h-[68vh] lg:max-h-[620px] ${
                            reducedMotion
                              ? ""
                              : "animate-character-breath group-hover:scale-[1.025]"
                          }`}
                          style={{
                            filter:
                              "drop-shadow(0 22px 26px rgba(0, 0, 0, 0.42)) drop-shadow(0 2px 6px rgba(255, 232, 185, 0.14))",
                          }}
                        />
                      </button>

                      {/* Natural Ground Contact Shadow Beneath Feet */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -bottom-1.5 z-0 h-5 rounded-full bg-black/55 blur-md ${charAsset.groundShadowClass}`}
                      />
                    </div>
                  </div>
                ) : (
                  /* Farasan Islands Open Marine Depth Markers (Unobstructed Underwater Reef View) */
                  <div
                    dir={locale === "ar" ? "rtl" : "ltr"}
                    className="flex flex-wrap justify-end gap-2.5 lg:flex-col lg:items-end"
                  >
                    {[
                      {
                        depth: "0m",
                        label:
                          locale === "ar"
                            ? "سواحل القصار وبيت الرفاعي المرجاني"
                            : "Al-Qassar & Beit Al-Rifai Coral Shore",
                      },
                      {
                        depth: "-12m",
                        label:
                          locale === "ar"
                            ? "الشعاب المرجانية الحية وأسماك البحر الأحمر"
                            : "Living Red Sea Reef Gardens",
                      },
                      {
                        depth: "-25m",
                        label:
                          locale === "ar"
                            ? "محمية جزر فرسان البحرية وغابة القندل"
                            : "Farasan Sanctuary & Al-Qandal Lagoon",
                      },
                    ].map((marker) => (
                      <div
                        key={marker.depth}
                        className="inline-flex items-center gap-2.5 rounded-full border border-cyan-200/30 bg-[#042430]/45 px-4 py-2 text-xs text-cyan-50 backdrop-blur-md"
                      >
                        <Waves className="h-3.5 w-3.5 text-cyan-300" />
                        <span
                          dir="ltr"
                          className="font-mono font-bold text-cyan-300"
                        >
                          {marker.depth}
                        </span>
                        <span>{marker.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      <HeritageHairline />

      {/* ==================== 6. INTERACTIVE GEOGRAPHIC EXPLORER SANCTUARY ==================== */}
      <section
        id="ihj-atlas"
        data-journey-stage="atlas"
        className="relative bg-[#F5EFE3] py-20 text-[#191A16]"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#1B5E44]">
                <Compass className="h-3.5 w-3.5" />
                {locale === "ar"
                  ? "الاستكشاف الجغرافي المتكامل"
                  : "Interactive Geographic Exploration"}
              </span>
              <h2 className="mt-1.5 font-arabicSerif text-3xl font-bold text-[#14231C] sm:text-5xl">
                {locale === "ar"
                  ? "خريطة جازان من الجبل إلى فرسان"
                  : "Navigate Jazan from Peaks to Islands"}
              </h2>
            </div>

            <div className="max-w-md text-xs leading-relaxed text-[#4C473D]">
              {locale === "ar"
                ? "انقر على أي محافظة لعرض معالمها الموثقة والخدمات والطرق. الشخصيات الكاملة محفوظة في مكتبة أصول منظمة قابلة للاستبدال الفوري بأصولك الأصلية."
                : "Click any governorate pin for verified landmarks, services, and road notes. Full-body characters load from the organized asset library ready for 1:1 replacement with your original artwork."}
            </div>
          </div>

          <InteractiveJazanMap
            locale={locale}
            activeRegion={mapFilter}
            onFilterRegion={setMapFilter}
            selectedGovernorateId={selectedGovernorateId}
            onSelectGovernorate={onSelectGovernorate}
            variant="parchment"
          />
        </div>
      </section>
    </div>
  );
}
