"use client";

import React, { useState } from "react";
import {
  Compass,
  Mountain,
  MapPin,
  ArrowUpRight,
  Sparkles,
  Navigation,
} from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  HERITAGE_CHARACTERS,
  Locale,
  REGIONS,
  RegionId,
} from "@/data/jazanData";
import { InteractiveJazanMap } from "@/components/InteractiveJazanMap";
import { HeritageCharacterCard } from "@/components/HeritageCharacterCard";
import { AmbientParticles } from "@/components/AmbientParticles";

interface ConceptProps {
  locale: Locale;
  reducedMotion: boolean;
  selectedGovernorateId: string | null;
  onSelectGovernorate: (gov: Governorate) => void;
  onOpenAi: () => void;
}

export function ConceptLivingAtlas({
  locale,
  reducedMotion,
  selectedGovernorateId,
  onSelectGovernorate,
  onOpenAi,
}: ConceptProps) {
  const [activeRegion, setActiveRegion] = useState<RegionId | "all">("all");

  const activeRegionObj =
    activeRegion === "all"
      ? REGIONS[0]
      : REGIONS.find((r) => r.id === activeRegion) ?? REGIONS[0];

  const altitudeMeta =
    activeRegion === "mountains"
      ? { value: "+2,000m", label: locale === "ar" ? "قمم السروات" : "Sarawat Peaks" }
      : activeRegion === "tihama"
      ? { value: "+80m", label: locale === "ar" ? "سهل تهامة" : "Tihama Plains" }
      : activeRegion === "coast"
      ? { value: "0m", label: locale === "ar" ? "ساحل البحر الأحمر" : "Red Sea Coast" }
      : activeRegion === "farasan"
      ? { value: "-30m", label: locale === "ar" ? "شعاب فرسان" : "Farasan Reefs" }
      : { value: "+2000m → -30m", label: locale === "ar" ? "المقطع الكامل" : "Full Transect" };

  return (
    <div className="min-h-screen bg-[#F5EFE4] pt-28 text-[#1A1A16] selection:bg-[#183B2E] selection:text-white lg:pt-16">
      {/* ==================== SWISS CARTOGRAPHIC HERO + ELEVATION TRANSECT ==================== */}
      <section className="border-b border-[#D5C6AE] bg-[#EFE6D6]">
        <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:py-14">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-3 inline-flex items-center gap-2 border border-[#183B2E]/30 bg-[#FAF6EC] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#183B2E]">
                <Compass className="h-3.5 w-3.5" />
                <span>
                  {locale === "ar"
                    ? "المفهوم ٠٢ • الأطلس الجغرافي الحي لمنطقة جازان"
                    : "CONCEPT 02 • LIVING ATLAS — TOPOGRAPHIC DOSSIER"}
                </span>
              </div>

              <h1 className="font-arabicDisplay text-4xl font-black leading-tight text-[#14261E] sm:text-6xl">
                {locale === "ar"
                  ? "أطلس جازان المكاني: من السحاب إلى المرجان"
                  : "Jazan Spatial Atlas: From Cloud Peaks to Coral Reefs"}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#464137] sm:text-base">
                {locale === "ar"
                  ? "تخطيط كارتوغرافي مقسوم يربط الخريطة الحية بالمقطع الارتفاعي للمنطقة؛ انقر على أي إقليم أو محافظة لفتح سجلها الميداني ومعالمها والطرق."
                  : "An interactive split-screen cartography system linking Jazan's live topographic map and elevation cross-section directly to every governorate dossier."}
              </p>
            </div>

            {/* Panoramic Mini-Strip Preview with Live Particle Overlay */}
            <div className="relative overflow-hidden rounded-2xl border border-[#CBBBA0] shadow-md lg:col-span-5">
              <img
                src="/images/hero-jazan.jpg"
                alt="Jazan geographic transect"
                className="h-52 w-full object-cover sm:h-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14261E]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between text-white">
                <div>
                  <div dir="ltr" className="inline-block font-mono text-[10px] uppercase tracking-widest text-amber-300">
                    16.5°N – 17.8°N • KSA
                  </div>
                  <div className="text-sm font-bold">
                    {locale === "ar"
                      ? "١٦ محافظة + أرخبيل جزر فرسان"
                      : "16 Mainland Governorates + Farasan Archipelago"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAi}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-stone-950 transition hover:bg-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? "مساعد المسار" : "Route AI"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Interactive SVG Elevation Cross-Section Scrubber */}
          <div className="mt-8 rounded-2xl border border-[#D4C5AC] bg-[#FAF6EC] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#183B2E]">
                {locale === "ar"
                  ? "المقطع الطبوغرافي التفاعلي — اختر نطاق الارتفاع"
                  : "Interactive Elevation Cross-Section — Select Biome Altitude"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#183B2E] px-2.5 py-1 text-xs font-bold text-amber-200">
                <span dir="ltr" className="font-mono">
                  {altitudeMeta.value}
                </span>
                <span>•</span>
                <span>{altitudeMeta.label}</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              <button
                type="button"
                onClick={() => setActiveRegion("all")}
                className={`rounded-xl border p-3 text-start transition ${
                  activeRegion === "all"
                    ? "border-[#183B2E] bg-[#183B2E] text-white"
                    : "border-[#DDD0BA] bg-white hover:border-[#183B2E]"
                }`}
              >
                <div dir="ltr" className="inline-block font-mono text-[10px] opacity-75">
                  ALL • 17
                </div>
                <div className="mt-0.5 text-xs font-bold">
                  {locale === "ar" ? "كل المنطقة" : "Full Region"}
                </div>
              </button>
              {REGIONS.map((r) => {
                const isActive = activeRegion === r.id;
                const shortAlt =
                  r.id === "mountains"
                    ? "+800–2,000m"
                    : r.id === "tihama"
                    ? "+30–350m"
                    : r.id === "coast"
                    ? "0–40m"
                    : "0 to -30m";
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveRegion(r.id)}
                    className={`rounded-xl border p-3 text-start transition ${
                      isActive
                        ? "border-[#183B2E] bg-[#183B2E] text-white"
                        : "border-[#DDD0BA] bg-white hover:border-[#C46B3B]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] opacity-75">
                      <span>{r.chapterNumber[locale]}</span>
                      <span dir="ltr">{shortAlt}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-bold">{r.name[locale]}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SPLIT-SCREEN STICKY CARTOGRAPHY WORKSPACE ==================== */}
      <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* STICKY START COLUMN: Live Topographic Map + Telemetry */}
          <div className="lg:sticky lg:top-20 lg:col-span-6">
            <InteractiveJazanMap
              locale={locale}
              activeRegion={activeRegion}
              onFilterRegion={setActiveRegion}
              selectedGovernorateId={selectedGovernorateId}
              onSelectGovernorate={onSelectGovernorate}
              variant="parchment"
            />

            {/* Active Biome Visual Telemetry Card (Desktop sticky column only to avoid mobile duplication) */}
            <div className="relative mt-5 hidden overflow-hidden rounded-2xl border border-[#D4C5AC] bg-[#14261E] text-white lg:block">
              <img
                src={activeRegionObj.heroImage}
                alt={activeRegionObj.name[locale]}
                className="h-44 w-full object-cover opacity-80"
              />
              <AmbientParticles
                theme={activeRegionObj.particleType}
                reducedMotion={reducedMotion}
                density={16}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14261E] via-[#14261E]/35 to-transparent" />
              <div className="relative p-4">
                <div className="flex items-center justify-between text-xs text-amber-300">
                  <span className="font-mono font-bold">
                    {activeRegionObj.elevationRange[locale]}
                  </span>
                  <Navigation className="h-3.5 w-3.5" />
                </div>
                <h3 className="mt-1 text-lg font-bold">
                  {activeRegionObj.name[locale]}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-white/80">
                  {activeRegionObj.poeticLine[locale]}
                </p>
              </div>
            </div>
          </div>

          {/* SCROLLING END COLUMN: Regional Field Dossiers & Heritage Characters */}
          <div className="space-y-10 lg:col-span-6">
            {REGIONS.filter(
              (r) => activeRegion === "all" || r.id === activeRegion
            ).map((region) => {
              const govs = GOVERNORATES.filter((g) => g.regionId === region.id);
              const character = HERITAGE_CHARACTERS.find(
                (c) => c.id === region.characterId
              );

              return (
                <article
                  key={region.id}
                  className="overflow-hidden rounded-2xl border border-[#D4C5AC] bg-[#FAF6EC]"
                >
                  {/* Region Banner Header */}
                  <div className="relative h-48 overflow-hidden border-b border-[#D4C5AC]">
                    <img
                      src={region.heroImage}
                      alt={region.name[locale]}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <AmbientParticles
                      theme={region.particleType}
                      reducedMotion={reducedMotion}
                      density={14}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#18231D]/90 via-[#18231D]/30 to-transparent" />
                    <div className="absolute bottom-4 start-5 end-5 text-white">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-amber-300">
                        <Mountain className="h-3.5 w-3.5" />
                        <span>{region.chapterNumber[locale]}</span>
                        <span>•</span>
                        <span>{region.elevationRange[locale]}</span>
                      </div>
                      <h2 className="mt-1 font-arabicDisplay text-2xl font-black sm:text-3xl">
                        {region.name[locale]}
                      </h2>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <p className="text-sm leading-relaxed text-[#3E3930]">
                      {region.description[locale]}
                    </p>

                    {/* Architectural Tabular Governorate Directory (Not Generic Cards) */}
                    <div className="mt-5 divide-y divide-[#E3D8C5] border-y border-[#D4C5AC]">
                      {govs.map((gov) => {
                        const isSelected = selectedGovernorateId === gov.id;
                        return (
                          <button
                            key={gov.id}
                            type="button"
                            onClick={() => onSelectGovernorate(gov)}
                            className={`group flex w-full items-center justify-between gap-4 py-3.5 px-2 text-start transition ${
                              isSelected
                                ? "bg-[#183B2E] text-white"
                                : "hover:bg-[#EFE6D6]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <MapPin
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    isSelected ? "text-amber-300" : "text-[#C46B3B]"
                                  }`}
                                />
                                <span className="text-sm font-bold">
                                  {gov.name[locale]}
                                </span>
                              </div>
                              <p
                                className={`mt-0.5 truncate text-xs ${
                                  isSelected ? "text-white/80" : "text-[#5C5447]"
                                }`}
                              >
                                {gov.signatureElement[locale]}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span
                                className={`hidden font-mono text-[10px] sm:inline ${
                                  isSelected ? "text-amber-200" : "text-[#6D6354]"
                                }`}
                              >
                                {gov.attractions.length}{" "}
                                {locale === "ar" ? "معلم" : "sites"}
                              </span>
                              <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Inline Heritage Character Field Profile */}
                    {character && (
                      <div className="mt-6 grid items-center gap-5 rounded-xl border border-[#DDD0BA] bg-[#F3EBDC] p-4 sm:grid-cols-12">
                        <div className="sm:col-span-5">
                          <HeritageCharacterCard
                            character={character}
                            locale={locale}
                            reducedMotion={reducedMotion}
                            frameStyle="atlas"
                            compact
                          />
                        </div>
                        <div className="space-y-2.5 sm:col-span-7">
                          <span className="inline-block rounded bg-[#183B2E]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#183B2E]">
                            {locale === "ar" ? "سجل الشخصية التراثية" : "Heritage Field Profile"}
                          </span>
                          <h3 className="text-lg font-black text-[#14261E]">
                            {character.name[locale]}
                          </h3>
                          <p className="text-xs leading-relaxed text-[#464137]">
                            {character.story[locale]}
                          </p>
                          <p className="border-s-2 border-[#C46B3B] ps-3 text-xs font-medium text-[#183B2E]">
                            {character.interactiveFact[locale]}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
