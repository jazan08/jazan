"use client";

import React from "react";
import { ArrowUpRight, BookOpen, Sparkles, Compass } from "lucide-react";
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

export function ConceptEditorialMagazine({
  locale,
  reducedMotion,
  selectedGovernorateId,
  onSelectGovernorate,
  onOpenAi,
}: ConceptProps) {
  return (
    <div className="min-h-screen bg-[#FAF7F2] pt-28 text-[#1A1714] selection:bg-[#A4723C] selection:text-white lg:pt-16">
      {/* ==================== LUXURY PRINT MAGAZINE COVER ==================== */}
      <section className="mx-auto max-w-[1360px] px-5 pt-10 pb-16 sm:px-10">
        {/* Masthead Meta Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#1A1714]/20 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#5C5349]">
          <span>
            {locale === "ar"
              ? "العدد الخاص ٠٣ • المجلة الثقافية الفاخرة"
              : "MONOGRAPH NO. 03 • LUXURY CULTURAL EDITION"}
          </span>
          <span>
            {locale === "ar"
              ? "منطقة جازان • المملكة العربية السعودية"
              : "JAZAN REGION • SAUDI ARABIA"}
          </span>
          <span dir="ltr" className="inline-block">16.89°N • 42.56°E</span>
        </div>

        {/* Giant Editorial Masthead */}
        <div className="py-10 text-center sm:py-14">
          <h1 className="font-arabicSerif text-6xl font-bold leading-none tracking-tight text-[#14110F] sm:text-8xl lg:text-[7.5rem]">
            {locale === "ar" ? "جـــــازان" : "JAZAN"}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-displaySerif text-xl italic text-[#7B552B] sm:text-3xl">
            {locale === "ar"
              ? "أربع لوحات طبيعية في وطن واحد: الجبل والبن، تهامة والفل، الساحل والأصداف، وفرسان المرجانية."
              : "Four living landscapes in a single frame: cloud coffee terraces, jasmine plains, palm shores, and turquoise coral islands."}
          </p>
        </div>

        {/* Broken-Grid Cover Plate & Essay */}
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <figure className="lg:col-span-8">
            <div className="overflow-hidden border border-[#DED5C8] bg-white p-2.5 shadow-sm">
              <img
                src="/images/hero-jazan.jpg"
                alt="Jazan editorial cover plate"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <figcaption className="mt-2.5 flex flex-wrap justify-between gap-2 font-mono text-[11px] text-[#6A6054]">
              <span>
                {locale === "ar"
                  ? "اللوحة ٠١ — مشهد بانورامي يجمع المدرجات الجبلية وسهل تهامة والبحر الأحمر"
                  : "PLATE 01 — Panoramic transect from Sarawat terraces to Red Sea horizon"}
              </span>
              <span>[CONCEPT VISUAL]</span>
            </figcaption>
          </figure>

          <div className="flex flex-col justify-between space-y-6 border-t border-[#1A1714]/15 pt-6 lg:col-span-4 lg:border-t-0 lg:border-s lg:ps-8 lg:pt-0">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[#A4723C]">
                <BookOpen className="h-3.5 w-3.5" />
                {locale === "ar" ? "افتتاحية العدد" : "Editor's Note"}
              </span>
              <p className="font-arabicSerif text-lg leading-loose text-[#2C2722]">
                {locale === "ar"
                  ? "قلّما تجتمع أربع بيئات متباينة بهذه المسافة القريبة: في صباح واحد تتنفس ضباب فيفاء فوق مدرجات البن الخولاني، وعند الظهيرة تستظل ببساتين تهامة المعطرة بالفل، ومع الغروب تبحر نحو أرخبيل فرسان."
                  : "Rarely do four distinct worlds live so close together: inhale highland dawn mist over Khawlani coffee in the morning, wander jasmine-scented Tihama orchards by afternoon, and sail into Farasan's turquoise sanctuaries by dusk."}
              </p>
            </div>

            <div className="space-y-2 border-t border-[#1A1714]/15 pt-5">
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#7A6F62]">
                {locale === "ar" ? "فهرس الفصول" : "Table of Chapters"}
              </div>
              {REGIONS.map((r) => (
                <a
                  key={r.id}
                  href={`#editorial-${r.id}`}
                  className="flex items-center justify-between border-b border-[#1A1714]/10 py-2 text-sm transition hover:text-[#A4723C]"
                >
                  <span>
                    <span className="me-2 font-mono text-xs text-[#A4723C]">
                      {r.chapterNumber[locale]}
                    </span>
                    <span className="font-bold">{r.name[locale]}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
              <button
                type="button"
                onClick={onOpenAi}
                className="mt-4 flex w-full items-center justify-center gap-2 border border-[#1A1714] bg-[#1A1714] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#A4723C] hover:border-[#A4723C]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {locale === "ar"
                    ? "استشر المحرر السياحي الذكي"
                    : "Consult the AI Travel Editor"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== ASYMMETRIC BROKEN-GRID EDITORIAL SPREADS ==================== */}
      {REGIONS.map((region, idx) => {
        const govs = GOVERNORATES.filter((g) => g.regionId === region.id);
        const character = HERITAGE_CHARACTERS.find((c) => c.id === region.characterId);
        const reversed = idx % 2 === 1;

        return (
          <section
            key={region.id}
            id={`editorial-${region.id}`}
            className="border-t border-[#1A1714]/15 py-20"
          >
            <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
              {/* Oversized Chapter Numeral & Title Spread */}
              <div className="mb-12 grid items-end gap-6 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  <div className="font-arabicSerif text-7xl font-bold leading-none text-[#A4723C]/35 sm:text-9xl">
                    {region.chapterNumber[locale]}
                  </div>
                </div>
                <div className="lg:col-span-9">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#7A6F62]">
                    {region.elevationRange[locale]}
                  </div>
                  <h2 className="mt-2 font-arabicSerif text-4xl font-bold text-[#14110F] sm:text-6xl">
                    {region.name[locale]}
                  </h2>
                  <p className="mt-3 max-w-3xl font-arabicSerif text-xl italic text-[#6B4A26]">
                    “{region.poeticLine[locale]}”
                  </p>
                </div>
              </div>

              {/* Asymmetric Plate + Character + Monograph Index */}
              <div className="grid items-start gap-10 lg:grid-cols-12">
                {/* Main Photographic Plate with subtle ambient particles */}
                <div
                  className={`lg:col-span-7 ${reversed ? "lg:order-2" : "lg:order-1"}`}
                >
                  <div className="relative overflow-hidden border border-[#DED5C8] bg-white p-3 shadow-sm">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img
                        src={region.heroImage}
                        alt={region.name[locale]}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <AmbientParticles
                        theme={region.particleType}
                        reducedMotion={reducedMotion}
                        density={16}
                      />
                    </div>
                  </div>

                  {/* Editorial Narrative Essay */}
                  <p className="mt-6 text-base leading-loose text-[#332D27]">
                    {region.description[locale]}
                  </p>

                  {/* Minimalist Hairline Governorate Monograph Index */}
                  <div className="mt-8">
                    <div className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-[#A4723C]">
                      {locale === "ar"
                        ? "دليل المحافظات والمعالم — انقر لفتح البطاقة الكاملة"
                        : "Destination Index — Click Any Row for Full Dossier"}
                    </div>
                    <div className="divide-y divide-[#1A1714]/15 border-y border-[#1A1714]/25">
                      {govs.map((gov) => {
                        const isSelected = selectedGovernorateId === gov.id;
                        return (
                          <button
                            key={gov.id}
                            type="button"
                            onClick={() => onSelectGovernorate(gov)}
                            className={`group flex w-full flex-wrap items-baseline justify-between gap-2 py-4 px-2 text-start transition ${
                              isSelected
                                ? "bg-[#1A1714] text-white"
                                : "hover:bg-[#EFE9DE]"
                            }`}
                          >
                            <div className="flex items-baseline gap-3">
                              <span className="font-arabicSerif text-xl font-bold">
                                {gov.name[locale]}
                              </span>
                              <span
                                className={`text-xs ${
                                  isSelected ? "text-amber-200" : "text-[#6A6054]"
                                }`}
                              >
                                {gov.tagline[locale]}
                              </span>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider ${
                                isSelected ? "text-amber-300" : "text-[#A4723C]"
                              }`}
                            >
                              <span>{locale === "ar" ? "استعراض" : "Inspect"}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Overlapping Character Plate / Farasan Monograph Column */}
                <div
                  className={`lg:col-span-5 ${reversed ? "lg:order-1" : "lg:order-2"}`}
                >
                  {character ? (
                    <div className="lg:mt-10">
                      <HeritageCharacterCard
                        character={character}
                        locale={locale}
                        reducedMotion={reducedMotion}
                        frameStyle="editorial"
                      />
                    </div>
                  ) : (
                    <div className="space-y-6 border border-[#DED5C8] bg-white p-6 shadow-sm lg:mt-10">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
                        {locale === "ar" ? "ملف بحري خاص • فرسان" : "Marine Monograph • Farasan"}
                      </span>
                      <h3 className="font-arabicSerif text-3xl font-bold text-[#14110F]">
                        {locale === "ar"
                          ? "حوار العمارة المرجانية مع البحر"
                          : "Where Coral Architecture Meets Living Reefs"}
                      </h3>
                      <p className="text-sm leading-loose text-[#3E3730]">
                        {locale === "ar"
                          ? "في فرسان لا يقتصر المرجان على أعماق البحر؛ بل شُيّدت منه جدران بيت الرفاعي وبيوت قرية القصار، وزُيّنت بنقوش جبسية وزجاج ملون تحكي ذاكرة الغوص على اللؤلؤ والتجارة البحرية."
                          : "On Farasan Island, coral belongs both beneath the waves and above them — carved into the historic dwellings of Al-Qassar and the luminous gypsum-ornamented facade of Beit Al-Rifai."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const farasanGov = GOVERNORATES.find(
                            (g) => g.id === "farasan-islands"
                          );
                          if (farasanGov) onSelectGovernorate(farasanGov);
                        }}
                        className="inline-flex items-center gap-2 border border-[#14110F] px-5 py-3 text-xs font-bold uppercase tracking-wider transition hover:bg-[#14110F] hover:text-white"
                      >
                        <span>
                          {locale === "ar"
                            ? "افتح ملف جزر فرسان الكامل"
                            : "Open Full Farasan Monograph"}
                        </span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* ==================== CLOSING EDITORIAL CARTOGRAPHY PLATE ==================== */}
      <section className="border-t border-[#1A1714]/20 bg-[#F3ECE0] py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#A4723C]">
                <Compass className="h-3.5 w-3.5" />
                {locale === "ar" ? "ملحق الخريطة التفاعلية" : "Cartographic Appendix"}
              </span>
              <h2 className="mt-2 font-arabicSerif text-4xl font-bold text-[#14110F]">
                {locale === "ar"
                  ? "خريطة جازان التحريرية"
                  : "Editorial Map of the Jazan Region"}
              </h2>
            </div>
          </div>

          <InteractiveJazanMap
            locale={locale}
            selectedGovernorateId={selectedGovernorateId}
            onSelectGovernorate={onSelectGovernorate}
            variant="editorial"
          />
        </div>
      </section>
    </div>
  );
}
