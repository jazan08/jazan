"use client";

import React, { useState } from "react";
import {
  Languages,
  Sparkles,
  BarChart3,
  Eye,
  X,
  CheckCircle2,
  Palette,
  Activity,
} from "lucide-react";
import {
  ConceptId,
  DESIGN_CONCEPTS,
  Locale,
} from "@/data/jazanData";

interface DesignSwitcherBarProps {
  activeConcept: ConceptId;
  onSelectConcept: (id: ConceptId) => void;
  locale: Locale;
  onToggleLocale: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onOpenAi: () => void;
}

export function DesignSwitcherBar({
  activeConcept,
  onSelectConcept,
  locale,
  onToggleLocale,
  reducedMotion,
  onToggleReducedMotion,
  onOpenAi,
}: DesignSwitcherBarProps) {
  const [showEvaluation, setShowEvaluation] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#070B0A]/85 text-white backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
          {/* Brand Identity */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-amber-400 text-xs font-black text-stone-950 shadow">
              {locale === "ar" ? "ج" : "JZ"}
            </div>
            <div className="leading-tight">
              <div className="flex items-baseline gap-1.5">
                <span className="font-arabicDisplay text-sm font-extrabold tracking-wide">
                  جازان
                </span>
                <span className="text-[11px] font-semibold tracking-[0.2em] text-amber-300">
                  JAZAN
                </span>
              </div>
              <p className="hidden text-[10px] text-white/55 md:block">
                {locale === "ar"
                  ? "٦ مفاهيم تصميمية تفاعلية • معاينة خاصة"
                  : "6 Interactive Design Concepts • Private Preview"}
              </p>
            </div>
          </div>

          {/* 6 Design Concept Switcher Pills */}
          <nav
            aria-label={
              locale === "ar" ? "مبدّل المفاهيم التصميمية الستة" : "Six Design Concept Selector"
            }
            className="no-scrollbar order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto lg:pb-0"
          >
            {DESIGN_CONCEPTS.map((c) => {
              const isActive = c.id === activeConcept;
              const isFlagship = c.id === "immersive-heritage-journey";
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectConcept(c.id)}
                  aria-pressed={isActive}
                  className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition xl:px-3 xl:text-xs ${
                    isActive
                      ? "bg-amber-400 text-stone-950 shadow-[0_0_20px_rgba(251,191,36,0.35)]"
                      : isFlagship
                      ? "border border-amber-300/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
                      : "border border-white/10 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-75">{c.index}</span>
                  <span>{c.name[locale]}</span>
                </button>
              );
            })}
          </nav>

          {/* Controls: Evaluation Matrix, Reduced Motion, AI Guide, AR/EN */}
          <div className="order-2 flex items-center gap-1.5 lg:order-3">
            <button
              type="button"
              onClick={() => setShowEvaluation(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400 hover:text-stone-950"
              title={
                locale === "ar"
                  ? "تقييم المفاهيم الستة"
                  : "Compare & Evaluate All 6 Concepts"
              }
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {locale === "ar" ? "التقييم" : "Evaluate"}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAi}
              className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-white/15 xl:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "المرشد الذكي" : "AI Guide"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
              title={
                locale === "ar"
                  ? "تفعيل/إيقاف تقليل الحركة"
                  : "Toggle Reduced Motion Accessibility"
              }
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-medium transition ${
                reducedMotion
                  ? "border-sky-400 bg-sky-400/20 text-sky-200"
                  : "border-white/15 bg-white/5 text-white/75 hover:bg-white/15"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {reducedMotion
                  ? locale === "ar"
                    ? "حركة مخفضة"
                    : "Motion Off"
                  : locale === "ar"
                  ? "حركة حية"
                  : "Motion On"}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleLocale}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white hover:text-stone-950"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "EN" : "العربية"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Evaluation & Creative Direction Matrix Modal */}
      {showEvaluation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowEvaluation(false)}
        >
          <div
            className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0C1311] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
                  <Palette className="h-3.5 w-3.5" />
                  <span>
                    {locale === "ar"
                      ? "تقييم المدير الإبداعي للمفاهيم الستة"
                      : "Creative Director Evaluation Matrix — 6 Concepts"}
                  </span>
                </div>
                <h2 className="text-xl font-bold sm:text-2xl">
                  {locale === "ar"
                    ? "مقارنة الجودة البصرية، سهولة الاستخدام، الأصالة، والأداء"
                    : "Visual Quality, Usability, Originality & Performance"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowEvaluation(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {DESIGN_CONCEPTS.map((c) => {
                const isSelected = c.id === activeConcept;
                const avg = (
                  (c.scores.visualQuality +
                    c.scores.usability +
                    c.scores.originality +
                    c.scores.performance) /
                  4
                ).toFixed(1);

                return (
                  <div
                    key={c.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                      isSelected
                        ? "border-amber-400 bg-amber-400/10"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-amber-300">
                            {c.index}
                          </span>
                          <h3 className="text-base font-bold">{c.name[locale]}</h3>
                        </div>
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                          {avg} / 10
                        </span>
                      </div>
                      <p className="mb-2 text-xs font-medium text-amber-200/90">
                        {c.archetype[locale]}
                      </p>
                      <p className="mb-3 text-xs leading-relaxed text-white/75">
                        {c.structuralNotes[locale]}
                      </p>

                      {/* Metric Bars */}
                      <div className="mb-3 grid grid-cols-2 gap-2 text-[11px]">
                        {[
                          {
                            label: locale === "ar" ? "الجودة البصرية" : "Visual Quality",
                            val: c.scores.visualQuality,
                          },
                          {
                            label: locale === "ar" ? "سهولة الاستخدام" : "Usability",
                            val: c.scores.usability,
                          },
                          {
                            label: locale === "ar" ? "الأصالة والابتكار" : "Originality",
                            val: c.scores.originality,
                          },
                          {
                            label: locale === "ar" ? "الأداء" : "Performance",
                            val: c.scores.performance,
                          },
                        ].map((m) => (
                          <div key={m.label} className="rounded-lg bg-black/30 p-2">
                            <div className="mb-1 flex justify-between">
                              <span className="text-white/70">{m.label}</span>
                              <span className="font-mono font-bold text-white">
                                {m.val}
                              </span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300"
                                style={{ width: `${m.val * 10}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="mb-4 text-xs text-emerald-200/90">
                        ✦ {c.evaluationNote[locale]}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                      <div className="flex items-center gap-1.5">
                        {c.previewPalette.map((hex) => (
                          <span
                            key={hex}
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConcept(c.id);
                          setShowEvaluation(false);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          isSelected
                            ? "bg-emerald-400 text-stone-950"
                            : "bg-white text-stone-950 hover:bg-amber-300"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{locale === "ar" ? "قيد المعاينة" : "Active Preview"}</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>{locale === "ar" ? "معاينة التصميم" : "Preview Concept"}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
