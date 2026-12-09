"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  MapPin,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Compass,
  Waves,
  Mountain,
  Flower2,
  Sun,
  ShieldCheck,
  Landmark,
} from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  HERITAGE_CHARACTERS,
  Locale,
  REGIONS,
  RegionId,
} from "@/data/jazanData";
import {
  SAMTAH_AL_SHARIF_FORT,
  getSamtahCategoryLabel,
  getSamtahHistoricalFacts,
} from "@/data/samtahVerifiedData";
import { JAZAN_DESIGN_SYSTEM } from "@/design-system/jazanDesignSystem";
import { AmbientParticles } from "@/components/AmbientParticles";
import { HeritageCharacterCard } from "@/components/HeritageCharacterCard";
import { InteractiveJazanMap } from "@/components/InteractiveJazanMap";

gsap.registerPlugin(ScrollTrigger);

interface OfficialJazanHomeProps {
  locale: Locale;
  reducedMotion: boolean;
  selectedGovernorateId: string | null;
  onSelectGovernorate: (gov: Governorate, focusRecordId?: string) => void;
  onOpenAi: () => void;
}

const REGION_META_ICONS: Record<RegionId, React.ComponentType<{ className?: string }>> = {
  mountains: Mountain,
  tihama: Flower2,
  coast: Sun,
  farasan: Waves,
};

const REGION_SHORT_ALT: Record<RegionId, string> = {
  mountains: "800–2,000m",
  tihama: "30–350m",
  coast: "0–40m",
  farasan: "0 to -30m",
};

export function OfficialJazanHome({
  locale,
  reducedMotion,
  selectedGovernorateId,
  onSelectGovernorate,
  onOpenAi,
}: OfficialJazanHomeProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeChapter, setActiveChapter] = useState<string>("hero");

  useEffect(() => {
    const sections = rootRef.current?.querySelectorAll<HTMLElement>("[data-chapter]");
    if (!sections || sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-chapter");
            if (id) setActiveChapter(id);
          }
        }
      },
      { threshold: 0.35 }
    );
    sections.forEach((s) => io.observe(s));

    let ctx: gsap.Context | null = null;
    if (!reducedMotion && rootRef.current) {
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>(".cinema-bg-parallax").forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.12, yPercent: -5 },
            {
              scale: 1.02,
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: img.closest("section"),
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });

        gsap.utils.toArray<HTMLElement>(".cinema-reveal").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 36, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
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

  const chapters = [
    { id: "hero", label: locale === "ar" ? "جازان" : "Jazan" },
    ...REGIONS.map((r) => ({ id: r.id, label: r.name[locale] })),
    { id: "attractions", label: locale === "ar" ? "المعالم" : "Attractions" },
    { id: "atlas-room", label: locale === "ar" ? "الخريطة" : "Map" },
  ];

  // Featured signature attractions spanning all four regions for the dedicated Attractions anchor.
  // Al-Sharif Historic Fort (Samtah) reuses the exact canonical record (`samtah-al-sharif-fort`)
  // and links directly to Samtah Governorate's Hub without creating a duplicate record.
  const samtahGov = GOVERNORATES.find((g) => g.id === "samtah")!;
  const alSharifCategory = getSamtahCategoryLabel(SAMTAH_AL_SHARIF_FORT.category);
  const alSharifHistory = getSamtahHistoricalFacts(SAMTAH_AL_SHARIF_FORT);

  const signatureAttractions: Array<{
    gov: Governorate;
    attractionIndex: number;
    imageSrc: string;
    objectPosition: string;
    badge: { ar: string; en: string };
    imageAlt: { ar: string; en: string };
  }> = [
    {
      gov: GOVERNORATES.find((g) => g.id === "fayfa")!,
      attractionIndex: 0,
      imageSrc: "/images/landmarks/fayfa-mountains.jpg",
      objectPosition: "50% 45%",
      badge: { ar: "صورة حقيقية • واس", en: "Real Photo • SPA" },
      imageAlt: {
        ar: "صورة حقيقية للسحاب يعانق مدرجات جبال فيفاء الخضراء بمنطقة جازان — وكالة الأنباء السعودية",
        en: "Real photograph of clouds embracing the green terraced mountains of Fayfa, Jazan — Saudi Press Agency (CC BY-SA 4.0)",
      },
    },
    {
      gov: GOVERNORATES.find((g) => g.id === "al-rayth")!,
      attractionIndex: 0,
      imageSrc: "/images/landmarks/wadi-lajab.jpg",
      objectPosition: "50% 58%",
      badge: { ar: "صورة حقيقية • ويكيميديا", en: "Real Photo • Wikimedia" },
      imageAlt: {
        ar: "صورة حقيقية لصدع وادي لجب الصخري والمياه الجارية في محافظة الريث بمنطقة جازان",
        en: "Real photograph of Wadi Lajab Canyon walls and stream in Al-Rayth, Jazan (CC BY 4.0)",
      },
    },
    {
      gov: samtahGov,
      attractionIndex: 0,
      imageSrc: "/images/governorates/samtah-hero.jpg",
      objectPosition: "50% 42%",
      badge: { ar: "صورة فنية توضيحية", en: "Artistic illustration" },
      imageAlt: {
        ar: "صورة فنية توضيحية معالجة مستلهمة من واجهة حصن الشريف الأثري بصامطة",
        en: "Artistically edited illustrative visual inspired by Al-Sharif Historic Fort in Samtah",
      },
    },
    {
      gov: GOVERNORATES.find((g) => g.id === "abu-arish")!,
      attractionIndex: 0,
      imageSrc: "/images/landmarks/dar-alnasr-fort.jpg",
      objectPosition: "50% 38%",
      badge: { ar: "صورة حقيقية • ويكيميديا", en: "Real Photo • Wikimedia" },
      imageAlt: {
        ar: "صورة حقيقية لأطلال قلعة دار النصر التاريخية في محافظة أبو عريش بمنطقة جازان",
        en: "Real photograph of historic Dar Al-Nasr Fortress in Abu Arish, Jazan (CC BY-SA 4.0)",
      },
    },
    {
      gov: GOVERNORATES.find((g) => g.id === "jizan")!,
      attractionIndex: 1,
      imageSrc: "/images/landmarks/dosariyah-castle.jpg",
      objectPosition: "50% 42%",
      badge: { ar: "صورة حقيقية • هيئة التراث", en: "Real Photo • Heritage Comm." },
      imageAlt: {
        ar: "صورة حقيقية لقلعة الدوسرية التاريخية في مدينة جيزان — هيئة التراث",
        en: "Real photograph of historic Dosariyah Castle in Jizan — Heritage Commission (CC BY-SA 4.0)",
      },
    },
    {
      gov: GOVERNORATES.find((g) => g.id === "farasan-islands")!,
      attractionIndex: 0,
      imageSrc: "/images/landmarks/farasan-qandal.jpg",
      objectPosition: "50% 50%",
      badge: { ar: "صورة حقيقية • واس", en: "Real Photo • SPA" },
      imageAlt: {
        ar: "صورة جوية حقيقية لقارب يبحر بين ممرات أشجار القرم في غابة القندل بجزر فرسان — وكالة الأنباء السعودية",
        en: "Real aerial photograph of a boat sailing through Al-Qandal Mangrove Forest in Farasan Islands — Saudi Press Agency (CC BY-SA 4.0)",
      },
    },
  ];

  const ArrowIcon = locale === "ar" ? ChevronLeft : ChevronRight;

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#060B09] text-[#F8F4EC] selection:bg-[#E5B869] selection:text-[#08100D]"
    >
      {/* Fixed Side Cinema Scrubber Rail (Desktop) */}
      <aside
        aria-label={locale === "ar" ? "مسار الرحلة" : "Journey progress"}
        className="fixed end-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {chapters.map((ch, idx) => {
          const isCurrent = activeChapter === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="group flex items-center gap-2.5 text-xs transition"
            >
              <span
                className={`rounded-full px-2.5 py-0.5 backdrop-blur-md transition ${
                  isCurrent
                    ? "bg-[#E5B869] font-bold text-[#08100D]"
                    : "bg-black/50 text-white/65 opacity-0 group-hover:opacity-100"
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isCurrent
                    ? "h-3 w-3 bg-[#E5B869] ring-4 ring-[#E5B869]/25"
                    : "h-2 w-2 bg-white/40 group-hover:bg-[#F5D9A6]"
                }`}
              />
              <span className="sr-only">
                {idx + 1}. {ch.label}
              </span>
            </a>
          );
        })}
      </aside>

      {/* ==================== 1. OFFICIAL FULL-SCREEN CINEMATIC HERO ==================== */}
      <section
        id="hero"
        data-chapter="hero"
        className="relative flex min-h-screen items-end overflow-hidden pt-28 pb-16 sm:pb-20 lg:pt-24"
      >
        <img
          src="/images/hero-jazan.jpg"
          alt={
            locale === "ar"
              ? "بانوراما جازان من الجبال المدرجة إلى سهول تهامة والبحر الأحمر وجزر فرسان"
              : "Cinematic panorama of Jazan from terraced mountains to Tihama plains, Red Sea and Farasan Islands"
          }
          fetchPriority="high"
          className="cinema-bg-parallax absolute inset-0 h-full w-full object-cover"
        />

        {/* Preserved Cinematic Vignette Gradients */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: JAZAN_DESIGN_SYSTEM.gradients.heroScrim }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#060B09]/70 via-transparent to-[#061F2A]/40"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1340px] px-5 sm:px-8">
          <div className="max-w-4xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E5B869]/40 bg-[#081410]/55 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#F5D9A6] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#E5B869]" />
              <span>
                {locale === "ar"
                  ? "المملكة العربية السعودية • منطقة جازان"
                  : "KINGDOM OF SAUDI ARABIA • JAZAN REGION"}
              </span>
            </div>

            <h1 className="font-arabicDisplay text-5xl font-black leading-[1.06] tracking-tight text-[#F8F4EC] sm:text-7xl lg:text-8xl">
              {locale === "ar" ? (
                <>
                  جازان
                  <span className="mt-2 block font-arabicSerif text-3xl font-normal text-[#F5D9A6] sm:text-5xl">
                    حيث تلتقي قمم السحاب بأعماق المرجان
                  </span>
                </>
              ) : (
                <>
                  JAZAN
                  <span className="mt-2 block font-displaySerif text-3xl font-normal italic text-[#F5D9A6] sm:text-5xl">
                    Where Cloud Terraces Meet Coral Seas
                  </span>
                </>
              )}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#F8F4EC]/85 sm:text-lg">
              {locale === "ar"
                ? "رحلة سينمائية تبدأ من مدرجات فيفاء والداير الضبابية وموطن البن الخولاني، مروراً بسهول تهامة المعطرة بالفل الجازاني، وصولاً إلى شواطئ البحر الأحمر وأعماق جزر فرسان الفيروزية."
                : "A widescreen journey descending from the mist-veiled coffee terraces of Fayfa and Al-Dayer, through Tihama's fragrant Arabian jasmine plains, to the palm-lined Red Sea shore and turquoise coral reefs of Farasan."}
            </p>

            {/* Primary Hero CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#mountains"
                className={JAZAN_DESIGN_SYSTEM.components.buttons.primaryGold}
              >
                <span>
                  {locale === "ar"
                    ? "ابدأ الرحلة السينمائية"
                    : "Begin the Cinematic Journey"}
                </span>
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#atlas-room"
                className={JAZAN_DESIGN_SYSTEM.components.buttons.secondaryGlass}
              >
                <Compass className="h-4 w-4 text-[#E5B869]" />
                <span>
                  {locale === "ar" ? "الخريطة التفاعلية" : "Interactive Map"}
                </span>
              </a>
              <button
                type="button"
                onClick={onOpenAi}
                className={JAZAN_DESIGN_SYSTEM.components.buttons.marineGlass}
              >
                <Sparkles className="h-4 w-4 text-[#6CE4F0]" />
                <span>
                  {locale === "ar" ? "اسأل المرشد الذكي" : "Ask AI Guide"}
                </span>
              </button>
            </div>
          </div>

          {/* UPGRADED FOUR PHOTOGRAPHIC REGION CARDS AT BOTTOM OF HERO */}
          <div
            id="governorates"
            className="mt-12 grid grid-cols-1 gap-3.5 border-t border-[#E5B869]/25 pt-7 sm:grid-cols-2 lg:grid-cols-4"
          >
            {REGIONS.map((r) => {
              const Icon = REGION_META_ICONS[r.id];
              const govCount = GOVERNORATES.filter(
                (g) => g.regionId === r.id
              ).length;
              const isMarine = r.id === "coast" || r.id === "farasan";

              return (
                <a
                  key={r.id}
                  href={`#${r.id}`}
                  className={`${JAZAN_DESIGN_SYSTEM.components.cards.cinematicRegion} min-h-[168px] flex flex-col justify-between p-4`}
                >
                  {/* Photographic Background */}
                  <img
                    src={r.heroImage}
                    alt={r.name[locale]}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  {/* Refined Gold / Forest / Marine Readability Gradient */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 transition-opacity duration-500"
                    style={{
                      background: isMarine
                        ? "linear-gradient(180deg, rgba(6,31,42,0.42) 0%, rgba(6,24,33,0.62) 48%, rgba(5,14,18,0.92) 100%)"
                        : "linear-gradient(180deg, rgba(8,18,14,0.38) 0%, rgba(10,24,18,0.58) 48%, rgba(6,11,9,0.92) 100%)",
                    }}
                  />

                  {/* Top Icon & Elevation Row */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md transition duration-300 group-hover:scale-105 ${
                        isMarine
                          ? "border-[#12A4B5]/55 bg-[#0B3B49]/65 text-[#7AEAF4] group-hover:bg-[#12A4B5] group-hover:text-[#051820]"
                          : "border-[#E5B869]/50 bg-[#0D2018]/70 text-[#F5D9A6] group-hover:bg-[#E5B869] group-hover:text-[#08100D]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span
                        dir="ltr"
                        className="rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#F5D9A6] backdrop-blur-md"
                      >
                        {REGION_SHORT_ALT[r.id]}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Region Title & Subtitle */}
                  <div className="relative z-10 mt-6">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-arabicDisplay text-[15px] font-extrabold leading-snug text-[#F8F4EC] transition group-hover:text-[#F5D9A6]">
                        {r.name[locale]}
                      </h2>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 transition duration-300 group-hover:border-[#E5B869] group-hover:bg-[#E5B869] group-hover:text-[#08100D]">
                        <ArrowIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#F8F4EC]/78">
                      {r.subtitle[locale]}
                    </p>
                    <div className="mt-2 font-mono text-[10px] text-[#E5B869]/90">
                      {r.id === "farasan"
                        ? locale === "ar"
                          ? "محمية بحرية وأرخبيل مرجاني"
                          : "Protected Coral Archipelago"
                        : locale === "ar"
                        ? `${govCount} محافظات سياحية`
                        : `${govCount} Governorates`}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 2–5. FULL-BLEED CINEMATIC BIOME CHAPTERS ==================== */}
      {REGIONS.map((region) => {
        const regionGovs = GOVERNORATES.filter((g) => g.regionId === region.id);
        const character = HERITAGE_CHARACTERS.find(
          (c) => c.id === region.characterId
        );
        const isFarasan = region.id === "farasan";
        const isMarine = region.id === "coast" || isFarasan;

        return (
          <section
            key={region.id}
            id={region.id}
            data-chapter={region.id}
            className="relative flex min-h-screen scroll-mt-16 items-center overflow-hidden border-t border-[#E5B869]/15 py-24"
          >
            {/* Parallax Background Landscape */}
            <img
              src={region.heroImage}
              alt={region.name[locale]}
              loading="lazy"
              className="cinema-bg-parallax absolute inset-0 h-full w-full object-cover"
            />
            {/* Official Forest / Marine Atmospheric Gradient */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: isMarine
                  ? JAZAN_DESIGN_SYSTEM.gradients.biomeMarine
                  : JAZAN_DESIGN_SYSTEM.gradients.biomeForest,
              }}
            />

            {/* Ambient Sensory Particle Layer (Coffee / Jasmine / Seashells / Underwater) */}
            <AmbientParticles
              theme={region.particleType}
              reducedMotion={reducedMotion}
              density={isFarasan ? 30 : 22}
            />

            <div className="relative z-10 mx-auto w-full max-w-[1340px] px-5 sm:px-8">
              <div className="grid items-center gap-10 lg:grid-cols-12">
                {/* Editorial Narrative & Governorate Filmstrip Column */}
                <div
                  className={`cinema-reveal ${
                    character ? "lg:col-span-7 xl:col-span-8" : "lg:col-span-12"
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span
                      className="rounded-full px-3 py-1 font-mono text-xs font-bold text-[#08100D]"
                      style={{
                        backgroundColor: isMarine ? "#38D0E0" : "#E5B869",
                      }}
                    >
                      {locale === "ar"
                        ? `الإقليم ${region.chapterNumber.ar}`
                        : `REGION ${region.chapterNumber.en}`}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-full border border-white/20 bg-black/45 px-3 py-1 font-mono text-xs text-[#F8F4EC]/90 backdrop-blur-md"
                    >
                      {REGION_SHORT_ALT[region.id]}
                    </span>
                  </div>

                  <h2 className="font-arabicDisplay text-4xl font-black tracking-tight text-[#F8F4EC] sm:text-6xl">
                    {region.name[locale]}
                  </h2>
                  <p className="mt-2 font-arabicSerif text-xl text-[#F5D9A6] sm:text-2xl">
                    {region.subtitle[locale]}
                  </p>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F8F4EC]/85 sm:text-base">
                    {region.description[locale]}
                  </p>

                  {/* Interactive Governorate Navigation Buttons */}
                  <div className="mt-8">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#E5B869]">
                        {isFarasan
                          ? locale === "ar"
                            ? "استكشف أرخبيل فرسان ومعالمه"
                            : "Explore the Farasan Archipelago"
                          : locale === "ar"
                          ? `المحافظات (${regionGovs.length}) — اختر محافظة لعرض المعالم والخدمات`
                          : `Governorates (${regionGovs.length}) — Select to Inspect Attractions`}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {regionGovs.map((gov, idx) => {
                        const isSelected = selectedGovernorateId === gov.id;
                        return (
                          <button
                            key={gov.id}
                            type="button"
                            onClick={() => onSelectGovernorate(gov)}
                            className={`group flex min-w-[210px] flex-1 basis-[230px] items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-start backdrop-blur-xl transition-all duration-300 ${
                              isSelected
                                ? "border-[#E5B869] bg-[#E5B869]/20 shadow-[0_0_25px_rgba(229,184,105,0.25)]"
                                : "border-white/15 bg-[#07110E]/58 hover:-translate-y-0.5 hover:border-[#E5B869]/75 hover:bg-[#0D2018]/80"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-[#E5B869]">
                                  0{idx + 1}
                                </span>
                                <h3 className="truncate text-sm font-bold text-[#F8F4EC] group-hover:text-[#F5D9A6]">
                                  {gov.name[locale]}
                                </h3>
                              </div>
                              <p className="mt-1 truncate text-xs text-[#F8F4EC]/68">
                                {gov.tagline[locale]}
                              </p>
                            </div>
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition group-hover:border-[#E5B869] group-hover:bg-[#E5B869] group-hover:text-[#08100D]">
                              <ArrowIcon className="h-4 w-4" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Farasan Marine Highlights Strip */}
                  {isFarasan && (
                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                      {[
                        {
                          title:
                            locale === "ar"
                              ? "الشعاب الفيروزية والغوص"
                              : "Turquoise Reefs & Diving",
                          desc:
                            locale === "ar"
                              ? "مياه كريستالية ومرجان حي في محمية جزر فرسان البحرية."
                              : "Crystal-clear Red Sea reefs inside the protected Farasan sanctuary.",
                        },
                        {
                          title:
                            locale === "ar"
                              ? "غابة القندل والظبي الفرساني"
                              : "Al-Qandal Mangroves & Gazelles",
                          desc:
                            locale === "ar"
                              ? "ممرات القرم الساحرة وموطن الظبي الإدمي العربي الأصيل."
                              : "Luminous mangrove channels and native Arabian Idmi gazelle habitats.",
                        },
                        {
                          title:
                            locale === "ar"
                              ? "بيت الرفاعي وقرية القصار"
                              : "Beit Al-Rifai & Al-Qassar",
                          desc:
                            locale === "ar"
                              ? "نقوش الجبس والحجر المرجاني وواحة النخيل التاريخية."
                              : "Carved gypsum-and-coral merchant mansions and ancient palm oasis.",
                        },
                      ].map((item) => (
                        <div
                          key={item.title}
                          className="rounded-2xl border border-[#12A4B5]/30 bg-[#06232E]/70 p-4 backdrop-blur-xl"
                        >
                          <Waves className="mb-2 h-4 w-4 text-[#6CE4F0]" />
                          <h4 className="text-sm font-bold text-[#E6FAFC]">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#F8F4EC]/75">
                            {item.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Heritage Character Column */}
                {character && (
                  <div className="mx-auto w-full max-w-sm lg:col-span-5 xl:col-span-4">
                    <HeritageCharacterCard
                      character={character}
                      locale={locale}
                      reducedMotion={reducedMotion}
                      frameStyle="cinema"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* ==================== 6. SIGNATURE ATTRACTIONS SECTION ==================== */}
      <section
        id="attractions"
        data-chapter="attractions"
        className="relative scroll-mt-16 border-t border-[#E5B869]/20 bg-gradient-to-b from-[#07110E] via-[#091814] to-[#06141A] py-20"
      >
        <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E5B869]">
                <Landmark className="h-3.5 w-3.5" />
                {locale === "ar" ? "أبرز الوجهات والمعالم" : "Signature Destinations"}
              </span>
              <h2 className="mt-2 font-arabicDisplay text-3xl font-black text-[#F8F4EC] sm:text-5xl">
                {locale === "ar"
                  ? "المعالم السياحية في منطقة جازان"
                  : "Featured Attractions Across Jazan"}
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#F8F4EC]/70">
              {locale === "ar"
                ? "اختر أي معلم للاطلاع على الموقع الجغرافي الموثق، ومعلومات الطرق، والخدمات المتاحة."
                : "Select any landmark to inspect verified location details, road guidance, accessibility, and seasonal tips."}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {signatureAttractions.map((entry) => {
              const { gov, attractionIndex, imageSrc, objectPosition, badge, imageAlt } = entry;
              const isAlSharifFortCard = gov.id === "samtah";
              const attr = gov.attractions[attractionIndex] ?? gov.attractions[0];
              const cardId = isAlSharifFortCard
                ? SAMTAH_AL_SHARIF_FORT.id
                : attr.id;
              const cardTitle = isAlSharifFortCard
                ? locale === "ar"
                  ? SAMTAH_AL_SHARIF_FORT.nameAr
                  : SAMTAH_AL_SHARIF_FORT.nameEn
                : attr.name[locale];
              const cardCategory = isAlSharifFortCard
                ? alSharifCategory[locale]
                : attr.category[locale];
              const cardSummary = isAlSharifFortCard
                ? locale === "ar"
                  ? SAMTAH_AL_SHARIF_FORT.descriptionAr
                  : SAMTAH_AL_SHARIF_FORT.descriptionEn
                : attr.summary[locale];

              return (
                <button
                  key={cardId}
                  data-record-id={cardId}
                  type="button"
                  onClick={() =>
                    onSelectGovernorate(
                      gov,
                      isAlSharifFortCard ? SAMTAH_AL_SHARIF_FORT.id : undefined
                    )
                  }
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0A1713]/85 text-start transition duration-500 hover:-translate-y-1 hover:border-[#E5B869]/65 hover:shadow-[0_18px_48px_rgba(0,0,0,0.5)]"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={imageSrc}
                      alt={imageAlt[locale]}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      style={{ objectPosition }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1713] via-[#0A1713]/20 to-transparent" />
                    <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full border border-[#E5B869]/40 bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5D9A6] backdrop-blur-md">
                      <ShieldCheck className="h-3 w-3 text-emerald-300" />
                      <span>{gov.name[locale].split(" (")[0]}</span>
                    </span>
                    <span
                      className={`absolute end-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                        isAlSharifFortCard
                          ? "border-amber-300/40 bg-black/65 text-amber-200"
                          : "border-emerald-300/35 bg-black/60 text-emerald-100"
                      }`}
                    >
                      {badge[locale]}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#12A4B5]">
                          {cardCategory}
                        </span>
                        {isAlSharifFortCard && alSharifHistory && (
                          <span className="rounded-full bg-[#E5B869]/12 px-2 py-0.5 text-[10px] font-semibold text-[#F5D9A6]">
                            {locale === "ar" ? "١٢٤٩هـ / ١٨٣٤م" : "1249 AH / 1834 CE"}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-arabicDisplay text-lg font-bold text-[#F8F4EC] group-hover:text-[#F5D9A6]">
                        {cardTitle}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#F8F4EC]/72">
                        {cardSummary}
                      </p>
                      {isAlSharifFortCard && (
                        <p className="mt-2 text-[11px] text-amber-200/85">
                          {locale === "ar"
                            ? "معلم أثري موثق • إتاحة الزيارة غير مؤكدة رسمياً"
                            : "Documented heritage landmark • Visitor access unverified"}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-semibold text-[#E5B869]">
                      <span>
                        {isAlSharifFortCard
                          ? locale === "ar"
                            ? "فتح سجل الحصن في دليل صامطة"
                            : "Open Fort Record in Samtah Guide"
                          : locale === "ar"
                          ? "عرض التفاصيل والطرق"
                          : "View Details & Roads"}
                      </span>
                      <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 7. INTERACTIVE GEOGRAPHICAL MAP SECTION ==================== */}
      <section
        id="atlas-room"
        data-chapter="atlas-room"
        className="relative scroll-mt-16 border-t border-[#E5B869]/20 bg-[#050C0A] py-20"
      >
        <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E5B869]">
                <MapPin className="h-3.5 w-3.5" />
                {locale === "ar"
                  ? "الاستكشاف الجغرافي التفاعلي"
                  : "Interactive Cartography"}
              </span>
              <h2 className="mt-2 font-arabicDisplay text-3xl font-black text-[#F8F4EC] sm:text-5xl">
                {locale === "ar"
                  ? "اكتشف محافظات جازان على الخريطة"
                  : "Explore Every Governorate on the Map"}
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#F8F4EC]/70">
              {locale === "ar"
                ? "استعرض المحافظات الست عشرة وأرخبيل جزر فرسان مباشرةً على الخريطة، وانقر على أي وجهة للاطلاع على أبرز المعالم والخدمات."
                : "Browse all sixteen governorates and the Farasan archipelago directly on the map, and click any destination for landmarks and travel guidance."}
            </p>
          </div>

          <InteractiveJazanMap
            locale={locale}
            selectedGovernorateId={selectedGovernorateId}
            onSelectGovernorate={onSelectGovernorate}
            variant="dark"
          />
        </div>
      </section>
    </div>
  );
}
