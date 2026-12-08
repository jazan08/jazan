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
} from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  HERITAGE_CHARACTERS,
  Locale,
  REGIONS,
} from "@/data/jazanData";
import { AmbientParticles } from "@/components/AmbientParticles";
import { HeritageCharacterCard } from "@/components/HeritageCharacterCard";
import { InteractiveJazanMap } from "@/components/InteractiveJazanMap";

gsap.registerPlugin(ScrollTrigger);

interface ConceptProps {
  locale: Locale;
  reducedMotion: boolean;
  selectedGovernorateId: string | null;
  onSelectGovernorate: (gov: Governorate) => void;
  onOpenAi: () => void;
}

export function ConceptCinematicOdyssey({
  locale,
  reducedMotion,
  selectedGovernorateId,
  onSelectGovernorate,
  onOpenAi,
}: ConceptProps) {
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
    { id: "atlas-room", label: locale === "ar" ? "الخريطة" : "Map" },
  ];

  const ArrowIcon = locale === "ar" ? ChevronLeft : ChevronRight;

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#060B09] text-[#F8F4EC] selection:bg-amber-400 selection:text-stone-950"
    >
      {/* Fixed Side Cinema Scrubber Rail (Desktop) */}
      <aside
        aria-label={locale === "ar" ? "فصول الرحلة" : "Chapter navigation"}
        className="fixed end-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {chapters.map((ch, idx) => {
          const isCurrent = activeChapter === ch.id;
          return (
            <a
              key={ch.id}
              href={`#cinema-${ch.id}`}
              className="group flex items-center gap-2.5 text-xs transition"
            >
              <span
                className={`rounded-full px-2.5 py-0.5 backdrop-blur-md transition ${
                  isCurrent
                    ? "bg-amber-400 font-bold text-stone-950"
                    : "bg-black/45 text-white/60 opacity-0 group-hover:opacity-100"
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isCurrent
                    ? "h-3 w-3 bg-amber-400 ring-4 ring-amber-400/25"
                    : "h-2 w-2 bg-white/40 group-hover:bg-white"
                }`}
              />
              <span className="sr-only">
                {idx + 1}. {ch.label}
              </span>
            </a>
          );
        })}
      </aside>

      {/* ==================== 1. FULL-SCREEN CINEMA HERO ==================== */}
      <section
        id="cinema-hero"
        data-chapter="hero"
        className="relative flex min-h-screen items-end overflow-hidden pt-28 pb-20 sm:pb-24 lg:pt-24"
      >
        <img
          src="/images/hero-jazan.jpg"
          alt={
            locale === "ar"
              ? "بانوراما جازان من الجبال المدرجة إلى سهول تهامة والبحر الأحمر وجزر فرسان"
              : "Cinematic panorama of Jazan from terraced mountains to Tihama plains, Red Sea and Farasan Islands"
          }
          className="cinema-bg-parallax absolute inset-0 h-full w-full object-cover"
        />
        {/* Cinematic Vignette & Film Letterbox Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060B09] via-[#060B09]/45 to-[#060B09]/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060B09]/70 via-transparent to-[#060B09]/40" />

        <div className="relative z-10 mx-auto w-full max-w-[1340px] px-5 sm:px-8">
          <div className="max-w-4xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-black/45 px-4 py-1.5 text-xs font-semibold tracking-wider text-amber-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {locale === "ar"
                  ? "المفهوم ٠١ • الملحمة السينمائية لمنطقة جازان"
                  : "CONCEPT 01 • CINEMATIC ODYSSEY — SAUDI ARABIA"}
              </span>
            </div>

            <h1 className="font-arabicDisplay text-5xl font-black leading-[1.06] tracking-tight text-white sm:text-7xl lg:text-8xl">
              {locale === "ar" ? (
                <>
                  جازان
                  <span className="mt-2 block font-arabicSerif text-3xl font-normal text-amber-200/95 sm:text-5xl">
                    حيث تلتقي قمم السحاب بأعماق المرجان
                  </span>
                </>
              ) : (
                <>
                  JAZAN
                  <span className="mt-2 block font-displaySerif text-3xl font-normal italic text-amber-200/95 sm:text-5xl">
                    Where Cloud Terraces Meet Coral Seas
                  </span>
                </>
              )}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              {locale === "ar"
                ? "رحلة سينمائية تبدأ من مدرجات فيفاء والداير الضبابية وموطن البن الخولاني، مروراً بسهول تهامة المعطرة بالفل الجازاني، وصولاً إلى شواطئ البحر الأحمر وأعماق جزر فرسان الفيروزية."
                : "A widescreen journey descending from the mist-veiled coffee terraces of Fayfa and Al-Dayer, through Tihama's fragrant Arabian jasmine plains, to the palm-lined Red Sea shore and turquoise coral reefs of Farasan."}
            </p>

            {/* Quick Biome Jump Bar + AI Trigger */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#cinema-mountains"
                className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 text-sm font-bold text-stone-950 shadow-[0_10px_35px_rgba(251,191,36,0.3)] transition hover:bg-white"
              >
                <span>{locale === "ar" ? "ابدأ الرحلة السينمائية" : "Begin the Odyssey"}</span>
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#cinema-atlas-room"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-emerald-300 hover:bg-emerald-950/60"
              >
                <Compass className="h-4 w-4 text-emerald-300" />
                <span>{locale === "ar" ? "الخريطة التفاعلية" : "Interactive Map"}</span>
              </a>
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-2 rounded-full border border-teal-300/35 bg-teal-500/15 px-5 py-3.5 text-sm font-semibold text-teal-100 backdrop-blur-md transition hover:bg-teal-400 hover:text-stone-950"
              >
                <Sparkles className="h-4 w-4" />
                <span>{locale === "ar" ? "اسأل المرشد الذكي" : "Ask AI Concierge"}</span>
              </button>
            </div>
          </div>

          {/* 4-Biome Elevation Film Footer Strip */}
          <div className="mt-12 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-6 sm:grid-cols-4">
            {REGIONS.map((r) => {
              const shortAlt =
                r.id === "mountains"
                  ? "800–2,000m"
                  : r.id === "tihama"
                  ? "30–350m"
                  : r.id === "coast"
                  ? "0–40m"
                  : "0 to -30m";
              return (
                <a
                  key={r.id}
                  href={`#cinema-${r.id}`}
                  className="group rounded-2xl border border-white/10 bg-black/45 p-3.5 backdrop-blur-md transition hover:border-amber-300/50 hover:bg-black/70"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-amber-300/90">
                    <span className="font-mono font-bold">{r.chapterNumber[locale]}</span>
                    <span dir="ltr" className="font-mono text-[10px]">
                      {shortAlt}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-bold leading-snug text-white group-hover:text-amber-200">
                    {r.name[locale]}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-white/65">
                    {r.subtitle[locale]}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 2-5. FULL-BLEED BIOME CHAPTERS ==================== */}
      {REGIONS.map((region) => {
        const regionGovs = GOVERNORATES.filter((g) => g.regionId === region.id);
        const character = HERITAGE_CHARACTERS.find((c) => c.id === region.characterId);
        const isFarasan = region.id === "farasan";

        return (
          <section
            key={region.id}
            id={`cinema-${region.id}`}
            data-chapter={region.id}
            className="relative flex min-h-screen items-center overflow-hidden border-t border-white/10 py-24"
          >
            {/* Parallax Background Landscape */}
            <img
              src={region.heroImage}
              alt={region.name[locale]}
              loading="lazy"
              className="cinema-bg-parallax absolute inset-0 h-full w-full object-cover"
            />
            {/* Atmospheric Gradient customized per biome */}
            <div
              className="absolute inset-0"
              style={{
                background: isFarasan
                  ? "linear-gradient(180deg, rgba(4,24,33,0.72) 0%, rgba(4,34,46,0.52) 48%, rgba(6,11,9,0.92) 100%)"
                  : "linear-gradient(180deg, rgba(6,11,9,0.78) 0%, rgba(6,11,9,0.48) 50%, rgba(6,11,9,0.92) 100%)",
              }}
            />

            {/* Bespoke Ambient Particle Canvas (Coffee / Jasmine / Seashells / Underwater Caustics) */}
            <AmbientParticles
              theme={region.particleType}
              reducedMotion={reducedMotion}
              density={isFarasan ? 30 : 22}
            />

            <div className="relative z-10 mx-auto w-full max-w-[1340px] px-5 sm:px-8">
              <div className="grid items-center gap-10 lg:grid-cols-12">
                {/* Editorial Narrative & Filmstrip Column */}
                <div
                  className={`cinema-reveal ${
                    character ? "lg:col-span-7 xl:col-span-8" : "lg:col-span-12"
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span
                      className="rounded-full px-3 py-1 font-mono text-xs font-bold text-stone-950"
                      style={{ backgroundColor: region.secondaryColor }}
                    >
                      {locale === "ar"
                        ? `الفصل ${region.chapterNumber.ar}`
                        : `CHAPTER ${region.chapterNumber.en}`}
                    </span>
                    <span className="rounded-full border border-white/20 bg-black/45 px-3 py-1 text-xs text-white/85 backdrop-blur-md">
                      {region.elevationRange[locale]}
                    </span>
                  </div>

                  <h2 className="font-arabicDisplay text-4xl font-black tracking-tight text-white sm:text-6xl">
                    {region.name[locale]}
                  </h2>
                  <p className="mt-2 font-arabicSerif text-xl text-amber-200 sm:text-2xl">
                    {region.subtitle[locale]}
                  </p>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                    {region.description[locale]}
                  </p>

                  {/* Interactive Governorate Filmstrip (Not repetitive generic cards!) */}
                  <div className="mt-8">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                        {isFarasan
                          ? locale === "ar"
                            ? "استكشف أرخبيل فرسان ومعالمه"
                            : "Explore the Farasan Archipelago"
                          : locale === "ar"
                          ? `المحافظات التفاعلية (${regionGovs.length}) — انقر لعرض المعالم والطرق`
                          : `Interactive Governorates (${regionGovs.length}) — Click to Inspect`}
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
                                ? "border-amber-300 bg-amber-400/20 shadow-[0_0_25px_rgba(251,191,36,0.25)]"
                                : "border-white/15 bg-black/50 hover:-translate-y-0.5 hover:border-amber-300/70 hover:bg-black/75"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-amber-300/80">
                                  0{idx + 1}
                                </span>
                                <h3 className="truncate text-sm font-bold text-white group-hover:text-amber-200">
                                  {gov.name[locale]}
                                </h3>
                              </div>
                              <p className="mt-1 truncate text-xs text-white/65">
                                {gov.tagline[locale]}
                              </p>
                            </div>
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition group-hover:border-amber-300 group-hover:bg-amber-400 group-hover:text-stone-950">
                              <ArrowIcon className="h-4 w-4" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Farasan Immersive Marine Highlights Strip */}
                  {isFarasan && (
                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                      {[
                        {
                          title: locale === "ar" ? "الشعاب الفيروزية والغوص" : "Turquoise Reefs & Diving",
                          desc:
                            locale === "ar"
                              ? "مياه كريستالية ومرجان حي في محمية جزر فرسان البحرية."
                              : "Crystal-clear Red Sea reefs inside the protected Farasan sanctuary.",
                        },
                        {
                          title: locale === "ar" ? "غابة القندل والظبي الفرساني" : "Al-Qandal Mangroves & Gazelles",
                          desc:
                            locale === "ar"
                              ? "ممرات القرم الساحرة وموطن الظبي الإدمي العربي الأصيل."
                              : "Luminous mangrove channels and native Arabian Idmi gazelle habitats.",
                        },
                        {
                          title: locale === "ar" ? "بيت الرفاعي وقرية القصار" : "Beit Al-Rifai & Al-Qassar",
                          desc:
                            locale === "ar"
                              ? "نقوش الجبس والحجر المرجاني وواحة النخيل التاريخية."
                              : "Carved gypsum-and-coral merchant mansions and ancient palm oasis.",
                        },
                      ].map((item) => (
                        <div
                          key={item.title}
                          className="rounded-2xl border border-cyan-300/25 bg-[#041D28]/65 p-4 backdrop-blur-xl"
                        >
                          <Waves className="mb-2 h-4 w-4 text-cyan-300" />
                          <h4 className="text-sm font-bold text-cyan-100">{item.title}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-white/75">
                            {item.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Scroll-Reactive Photorealistic Heritage Character Column */}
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

      {/* ==================== 6. CINEMA INTERACTIVE MAP ROOM ==================== */}
      <section
        id="cinema-atlas-room"
        data-chapter="atlas-room"
        className="relative border-t border-white/10 bg-[#050A08] py-20"
      >
        <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
                <MapPin className="h-3.5 w-3.5" />
                {locale === "ar" ? "الاستكشاف الجغرافي التفاعلي" : "Interactive Cartography"}
              </span>
              <h2 className="mt-2 font-arabicDisplay text-3xl font-black sm:text-5xl">
                {locale === "ar"
                  ? "اكتشف محافظات جازان على الخريطة"
                  : "Explore Every Governorate on the Map"}
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-white/65">
              {locale === "ar"
                ? "ملاحظة: الصور الفوتوغرافية والشخصيات التراثية في هذه النسخة هي معاينات فنية مفهومية [CONCEPT VISUAL]، والبيانات التشغيلية غير المؤكدة موسومة بوضوح."
                : "Notice: Concept landscapes and heritage portraits are artistic previews [CONCEPT VISUAL], and unverified operational details are transparently marked as placeholders."}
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
