"use client";

import React, { useEffect, useState } from "react";
import { ConceptId, Governorate, Locale } from "@/data/jazanData";
import { DesignSwitcherBar } from "@/components/DesignSwitcherBar";
import { GovernorateDrawer } from "@/components/GovernorateDrawer";
import { AiTourismAssistant } from "@/components/AiTourismAssistant";
import { ConceptCinematicOdyssey } from "@/components/concepts/ConceptCinematicOdyssey";
import { ConceptLivingAtlas } from "@/components/concepts/ConceptLivingAtlas";
import { ConceptEditorialMagazine } from "@/components/concepts/ConceptEditorialMagazine";
import { ConceptSensoryHorizon } from "@/components/concepts/ConceptSensoryHorizon";
import { ConceptHeritageTapestry } from "@/components/concepts/ConceptHeritageTapestry";
import { ConceptImmersiveHeritageJourney } from "@/components/concepts/ConceptImmersiveHeritageJourney";

export function JazanExperience() {
  const [activeConcept, setActiveConcept] = useState<ConceptId>(
    "immersive-heritage-journey"
  );
  const [locale, setLocale] = useState<Locale>("ar");
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [selectedGovernorate, setSelectedGovernorate] = useState<Governorate | null>(
    null
  );
  const [aiOpen, setAiOpen] = useState<boolean>(false);
  const [externalAiPrompt, setExternalAiPrompt] = useState<string | null>(null);

  // Respect OS prefers-reduced-motion automatically on mount
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  // Synchronize HTML dir & lang attributes for authentic Arabic RTL / English LTR
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const handleSelectConcept = (id: ConceptId) => {
    setActiveConcept(id);
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const handleAskAi = (prompt: string) => {
    setExternalAiPrompt(prompt);
    setAiOpen(true);
  };

  const sharedProps = {
    locale,
    reducedMotion,
    selectedGovernorateId: selectedGovernorate?.id ?? null,
    onSelectGovernorate: (gov: Governorate) => setSelectedGovernorate(gov),
    onOpenAi: () => setAiOpen(true),
  };

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`min-h-screen font-arabic antialiased ${
        reducedMotion ? "reduced-motion-active" : ""
      }`}
    >
      {/* Skip to Main Content Accessibility Link */}
      <a
        href="#main-experience"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-stone-950"
      >
        {locale === "ar" ? "الانتقال إلى المحتوى الرئيسي" : "Skip to main content"}
      </a>

      {/* Persistent Creative Director 5-Concept Switcher + AR/EN + Accessibility Bar */}
      <DesignSwitcherBar
        activeConcept={activeConcept}
        onSelectConcept={handleSelectConcept}
        locale={locale}
        onToggleLocale={() => setLocale((l) => (l === "ar" ? "en" : "ar"))}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((m) => !m)}
        onOpenAi={() => setAiOpen(true)}
      />

      {/* Active Interactive Concept Preview */}
      <main id="main-experience">
        {activeConcept === "cinematic-odyssey" && (
          <ConceptCinematicOdyssey {...sharedProps} />
        )}
        {activeConcept === "living-atlas" && (
          <ConceptLivingAtlas {...sharedProps} />
        )}
        {activeConcept === "editorial-magazine" && (
          <ConceptEditorialMagazine {...sharedProps} />
        )}
        {activeConcept === "sensory-horizon" && (
          <ConceptSensoryHorizon {...sharedProps} />
        )}
        {activeConcept === "heritage-tapestry" && (
          <ConceptHeritageTapestry {...sharedProps} />
        )}
        {activeConcept === "immersive-heritage-journey" && (
          <ConceptImmersiveHeritageJourney {...sharedProps} />
        )}
      </main>

      {/* Transparent Prototype Footer */}
      <footer className="border-t border-white/10 bg-[#050807] px-5 pt-10 pb-24 text-xs text-white/65 sm:px-8 sm:pb-16">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="text-sm font-bold text-white">
              جازان | JAZAN —{" "}
              <span className="font-normal text-amber-300">
                {locale === "ar"
                  ? "نسخة معاينة تصميمية خاصة (غير منشورة للعامة)"
                  : "Private Interactive Design Preview (Unpublished)"}
              </span>
            </div>
            <p className="mt-1 max-w-2xl leading-relaxed">
              {locale === "ar"
                ? "تم بناء ٦ مفاهيم تصميمية تفاعلية (بما فيها المفهوم ٠٦: رحلة التراث الغامرة بشخصيات كاملة مدمجة بالبيئة ومكتبة أصول منظمة للاستبدال) مع دعم العربية (RTL) والإنجليزية (LTR)، وخريطة جغرافية تفاعلية، ومساعد سياحي ذكي. البيانات التشغيلية غير المؤكدة موسومة بوضوح."
                : "Featuring 6 distinct interactive design concepts (including Concept 06: JAZAN — Immersive Heritage Journey with integrated full-body characters and a replaceable asset library), Arabic RTL & English LTR support, interactive Jazan cartography, and an AI guide prototype. Unverified operational details are transparently marked."}
            </p>
          </div>
          <div className="shrink-0 font-mono text-[11px] text-white/50">
            © {new Date().getFullYear()} JAZAN PREVIEW • LOCAL DEV ONLY
          </div>
        </div>
      </footer>

      {/* Interactive Governorate & Attraction Dossier Drawer */}
      <GovernorateDrawer
        governorate={selectedGovernorate}
        locale={locale}
        onClose={() => setSelectedGovernorate(null)}
        onAskAi={handleAskAi}
      />

      {/* Multilingual AI Tourism Assistant Prototype */}
      <AiTourismAssistant
        locale={locale}
        isOpen={aiOpen}
        onOpenChange={setAiOpen}
        externalPrompt={externalAiPrompt}
        onConsumeExternalPrompt={() => setExternalAiPrompt(null)}
        onSelectGovernorate={(gov) => setSelectedGovernorate(gov)}
      />
    </div>
  );
}
