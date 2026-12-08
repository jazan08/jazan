"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  MapPin,
  Sparkles,
  ExternalLink,
  Compass,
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

interface ConceptProps {
  locale: Locale;
  reducedMotion: boolean;
  selectedGovernorateId: string | null;
  onSelectGovernorate: (gov: Governorate) => void;
  onOpenAi: () => void;
}

/** Authentic Woven Izaar Geometric Strip Motif */
function WovenIzaarRibbon() {
  return (
    <div aria-hidden="true" className="h-3 w-full overflow-hidden">
      <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 1200 16">
        <rect width="1200" height="16" fill="#231810" />
        <rect y="2" width="1200" height="3" fill="#C89552" />
        <rect y="7" width="1200" height="2" fill="#1E7B6D" />
        <rect y="11" width="1200" height="3" fill="#B84A39" />
        {Array.from({ length: 48 }).map((_, i) => (
          <polygon
            key={i}
            points={`${i * 25 + 12.5},1 ${i * 25 + 18},8 ${i * 25 + 12.5},15 ${i * 25 + 7},8`}
            fill="#FAF3E3"
            opacity="0.72"
          />
        ))}
      </svg>
    </div>
  );
}

/** Stepped Fayfa Mountain Terrace Divider */
function SteppedTerraceDivider({ fill }: { fill: string }) {
  return (
    <div aria-hidden="true" className="-mt-px w-full overflow-hidden leading-none">
      <svg viewBox="0 0 1440 72" preserveAspectRatio="none" className="h-12 w-full sm:h-16">
        <path
          fill={fill}
          d="M0,72 L0,52 L180,52 L180,36 L420,36 L420,20 L720,20 L720,8 L960,8 L960,26 L1200,26 L1200,44 L1440,44 L1440,72 Z"
        />
      </svg>
    </div>
  );
}

/** Red Sea Wave Divider */
function SeaWaveDivider({ fill }: { fill: string }) {
  return (
    <div aria-hidden="true" className="-mt-px w-full overflow-hidden leading-none">
      <svg viewBox="0 0 1440 72" preserveAspectRatio="none" className="h-12 w-full sm:h-16">
        <path
          fill={fill}
          d="M0,36 C240,76 480,0 720,36 C960,72 1200,4 1440,36 L1440,72 L0,72 Z"
        />
      </svg>
    </div>
  );
}

export function ConceptHeritageTapestry({
  locale,
  reducedMotion,
  selectedGovernorateId,
  onSelectGovernorate,
  onOpenAi,
}: ConceptProps) {
  const [expandedGovId, setExpandedGovId] = useState<string>("fayfa");

  const sectionThemes = [
    { bg: "#17251E", text: "#FBF5E8", accent: "#E4B26C", divider: "terrace" },
    { bg: "#261B12", text: "#FCF6EA", accent: "#E8BA73", divider: "terrace" },
    { bg: "#0D2731", text: "#F4FAFC", accent: "#5CD6E2", divider: "wave" },
    { bg: "#06262E", text: "#F0FDFA", accent: "#2DD4BF", divider: "wave" },
  ];

  return (
    <div className="min-h-screen bg-[#1A130D] pt-28 text-[#FBF5E8] selection:bg-[#C89552] selection:text-stone-950 lg:pt-14">
      <WovenIzaarRibbon />

      {/* ==================== NEO-HERITAGE ARCHED HERO ==================== */}
      <section className="relative overflow-hidden bg-[#1A130D] py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1360px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Heritage Title & Poetry Column */}
          <div className="lg:col-span-6">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C89552]/50 bg-[#C89552]/10 px-4 py-1.5 text-xs font-bold text-[#E8BA73]">
              <span>✦</span>
              <span>
                {locale === "ar"
                  ? "المفهوم ٠٥ • نسيج التراث والعمارة الجازانية"
                  : "CONCEPT 05 • JAZAN HERITAGE TAPESTRY"}
              </span>
            </div>

            <h1 className="font-arabicSerif text-5xl font-bold leading-[1.12] text-[#FFF9EE] sm:text-7xl">
              {locale === "ar"
                ? "جازان: عمارة المدرجات وعقود الفل والمرجان"
                : "Jazan: Terraces, Jasmine & Coral Arches"}
            </h1>

            <p className="mt-5 text-base leading-loose text-[#E7D8C3]/90">
              {locale === "ar"
                ? "هوية رقمية تنبض بروح العمارة الجازانية الأصيلة — مستلهمة من عقود الجبس والمرجان في بيت الرفاعي، ومدرجات فيفاء الحجرية، ونسيج الإزار التقليدي، لترسم رحلة حية عبر ١٦ محافظة وأرخبيل فرسان."
                : "A neo-heritage digital experience inspired by Beit Al-Rifai's carved coral arches, Fayfa's stepped agricultural terraces, and woven Jazan izaar textiles — framing all 16 governorates and the Farasan archipelago."}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#tapestry-mountains"
                className="rounded-full bg-[#C89552] px-6 py-3.5 text-sm font-bold text-stone-950 shadow-lg transition hover:bg-[#F5D69E]"
              >
                {locale === "ar" ? "تصفح نسيج الأقاليم" : "Explore the Tapestry"}
              </a>
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-2 rounded-full border border-[#C89552]/60 bg-[#C89552]/10 px-5 py-3.5 text-sm font-bold text-[#F5D69E] transition hover:bg-[#C89552] hover:text-stone-950"
              >
                <Sparkles className="h-4 w-4" />
                <span>{locale === "ar" ? "راوي جازان الذكي" : "Heritage AI Storyteller"}</span>
              </button>
            </div>

            {/* Cultural Pillars Strip */}
            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-[#C89552]/25 pt-6 text-center">
              {[
                {
                  val: locale === "ar" ? "٦ جبلية" : "6 Mountain",
                  sub: locale === "ar" ? "البن والمدرجات" : "Coffee & Mist",
                },
                {
                  val: locale === "ar" ? "٦ تهامية" : "6 Tihama",
                  sub: locale === "ar" ? "الفل والتراث" : "Jasmine & Crafts",
                },
                {
                  val: locale === "ar" ? "٤ ساحل + فرسان" : "4 Coast + Farasan",
                  sub: locale === "ar" ? "الأصداف والمرجان" : "Shells & Reefs",
                },
              ].map((stat) => (
                <div
                  key={stat.val}
                  className="rounded-xl border border-[#C89552]/20 bg-black/25 px-3 py-3"
                >
                  <div className="font-arabicSerif text-lg font-bold text-[#E8BA73]">
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-[#E7D8C3]/75">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Triple Coral-Stone Arched Architectural Window Showcase */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <div className="overflow-hidden rounded-t-[260px] rounded-b-3xl border-2 border-[#C89552]/70 bg-[#231911] p-3 shadow-[0_25px_70px_rgba(0,0,0,0.6)]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-t-[250px] rounded-b-2xl">
                  <img
                    src="/images/hero-jazan.jpg"
                    alt="Jazan architectural arch panorama"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A130D]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-4 inset-x-4 text-center">
                    <span className="rounded-full border border-[#E8BA73]/40 bg-black/55 px-4 py-1 text-xs font-semibold text-[#F5D69E] backdrop-blur-md">
                      {locale === "ar"
                        ? "بوابة جازان — من السروات إلى فرسان"
                        : "Gateway of Jazan — Sarawat to Farasan"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== BIOME CHAPTERS WITH STEPPED / WAVE DIVIDERS & ARCH ALCOVES ==================== */}
      {REGIONS.map((region, idx) => {
        const theme = sectionThemes[idx];
        const govs = GOVERNORATES.filter((g) => g.regionId === region.id);
        const character = HERITAGE_CHARACTERS.find((c) => c.id === region.characterId);

        return (
          <div key={region.id} id={`tapestry-${region.id}`}>
            {theme.divider === "terrace" ? (
              <SteppedTerraceDivider fill={theme.bg} />
            ) : (
              <SeaWaveDivider fill={theme.bg} />
            )}

            <section
              style={{ backgroundColor: theme.bg, color: theme.text }}
              className="relative overflow-hidden py-16 sm:py-24"
            >
              <AmbientParticles
                theme={region.particleType}
                reducedMotion={reducedMotion}
                density={20}
              />

              <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8">
                {/* Centered Ornate Section Medallion */}
                <div className="mx-auto mb-12 max-w-3xl text-center">
                  <div
                    className="mb-3 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-bold"
                    style={{
                      borderColor: `${theme.accent}66`,
                      color: theme.accent,
                    }}
                  >
                    <span>✦ {region.chapterNumber[locale]}</span>
                    <span>•</span>
                    <span>{region.elevationRange[locale]}</span>
                  </div>
                  <h2 className="font-arabicSerif text-4xl font-bold sm:text-6xl">
                    {region.name[locale]}
                  </h2>
                  <p
                    className="mt-2 font-arabicSerif text-xl"
                    style={{ color: theme.accent }}
                  >
                    {region.subtitle[locale]}
                  </p>
                  <p className="mt-3 text-sm leading-loose opacity-85 sm:text-base">
                    {region.description[locale]}
                  </p>
                </div>

                {/* Arch Alcove Showcase + Woven Governorate Accordion */}
                <div className="grid items-start gap-10 lg:grid-cols-12">
                  {/* Arched Landscape + Character Alcove */}
                  <div className="space-y-6 lg:col-span-5">
                    {/* Landscape Coral Arch Frame */}
                    <div className="overflow-hidden rounded-t-[200px] rounded-b-2xl border border-[#C89552]/50 bg-black/25 p-2.5">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-t-[192px] rounded-b-xl">
                        <img
                          src={region.heroImage}
                          alt={region.name[locale]}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    {/* Heritage Character Arch Portrait */}
                    {character && (
                      <div className="mx-auto max-w-xs">
                        <HeritageCharacterCard
                          character={character}
                          locale={locale}
                          reducedMotion={reducedMotion}
                          frameStyle="arch"
                          compact
                        />
                      </div>
                    )}
                  </div>

                  {/* Tactile Woven Governorate Accordion Directory */}
                  <div className="space-y-3 lg:col-span-7">
                    <div
                      className="mb-4 flex items-center justify-between border-b pb-3 text-xs font-bold uppercase tracking-wider"
                      style={{ borderColor: `${theme.accent}35`, color: theme.accent }}
                    >
                      <span>
                        {locale === "ar"
                          ? `دليل ${region.name.ar} (${govs.length})`
                          : `${region.name.en} Directory (${govs.length})`}
                      </span>
                      <span>
                        {locale === "ar" ? "انقر للتوسيع أو فتح البطاقة" : "Expand or Open Dossier"}
                      </span>
                    </div>

                    {govs.map((gov) => {
                      const isExpanded = expandedGovId === gov.id;
                      const isSelected = selectedGovernorateId === gov.id;
                      const firstAttr = gov.attractions[0];

                      return (
                        <div
                          key={gov.id}
                          className={`overflow-hidden rounded-2xl border transition ${
                            isSelected || isExpanded
                              ? "border-[#E8BA73]/70 bg-black/35"
                              : "border-white/10 bg-black/20 hover:border-white/25"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedGovId(isExpanded ? "" : gov.id)
                            }
                            aria-expanded={isExpanded}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <MapPin
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: theme.accent }}
                                />
                                <h3 className="font-arabicSerif text-xl font-bold">
                                  {gov.name[locale]}
                                </h3>
                              </div>
                              <p className="mt-1 text-xs opacity-75">
                                {gov.tagline[locale]}
                              </p>
                            </div>
                            <ChevronDown
                              className={`h-5 w-5 shrink-0 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                              style={{ color: theme.accent }}
                            />
                          </button>

                          {isExpanded && (
                            <div className="space-y-4 border-t border-white/10 px-5 py-4 text-xs">
                              <p className="leading-relaxed opacity-90">
                                {gov.description[locale]}
                              </p>

                              {firstAttr && (
                                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                                  <div
                                    className="font-bold"
                                    style={{ color: theme.accent }}
                                  >
                                    ✦ {firstAttr.name[locale]}
                                  </div>
                                  <p className="mt-1 opacity-85">
                                    {firstAttr.summary[locale]}
                                  </p>
                                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] opacity-75">
                                    <span>
                                      <strong>
                                        {locale === "ar" ? "أفضل موسم: " : "Best Season: "}
                                      </strong>
                                      {firstAttr.bestSeason[locale]}
                                    </span>
                                  </div>
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() => onSelectGovernorate(gov)}
                                className="inline-flex items-center gap-2 rounded-full bg-[#C89552] px-4 py-2 text-xs font-bold text-stone-950 transition hover:bg-white"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>
                                  {locale === "ar"
                                    ? "عرض جميع المعالم والخدمات والطرق"
                                    : "View Full Attractions, Services & Roads"}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        );
      })}

      {/* ==================== HERITAGE MAP MAJLIS FINALE ==================== */}
      <WovenIzaarRibbon />
      <section className="bg-[#16100B] py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E8BA73]">
              <Compass className="h-4 w-4" />
              {locale === "ar" ? "مجلس الخريطة التفاعلية" : "Interactive Heritage Map Pavilion"}
            </span>
            <h2 className="mt-2 font-arabicSerif text-4xl font-bold text-[#FFF9EE]">
              {locale === "ar"
                ? "استكشف محافظات جازان السبع عشرة"
                : "Navigate All Jazan Governorates & Farasan"}
            </h2>
          </div>

          <InteractiveJazanMap
            locale={locale}
            selectedGovernorateId={selectedGovernorateId}
            onSelectGovernorate={onSelectGovernorate}
            variant="heritage"
          />
        </div>
      </section>
      <WovenIzaarRibbon />
    </div>
  );
}
