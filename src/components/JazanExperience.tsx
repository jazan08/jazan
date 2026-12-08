"use client";

import React, { useEffect, useState } from "react";
import { Governorate, Locale } from "@/data/jazanData";
import { OfficialNavbar } from "@/components/OfficialNavbar";
import { OfficialJazanHome } from "@/components/OfficialJazanHome";
import { GovernorateDrawer } from "@/components/GovernorateDrawer";
import { GovernorateHubModal } from "@/components/GovernorateHubModal";
import { AiTourismAssistant } from "@/components/AiTourismAssistant";
import { hasGovernorateHubProfile } from "@/data/governorateHubData";

export function JazanExperience() {
  const [locale, setLocale] = useState<Locale>("ar");
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [selectedGovernorate, setSelectedGovernorate] =
    useState<Governorate | null>(null);
  const [focusRecordId, setFocusRecordId] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState<boolean>(false);
  const [externalAiPrompt, setExternalAiPrompt] = useState<string | null>(null);

  const handleSelectGovernorate = (gov: Governorate, recordId?: string) => {
    setSelectedGovernorate(gov);
    setFocusRecordId(recordId ?? null);
  };

  const handleCloseGovernorate = () => {
    setSelectedGovernorate(null);
    setFocusRecordId(null);
  };

  // Automatically respect OS prefers-reduced-motion preference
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

  const handleAskAi = (prompt?: string) => {
    if (prompt) setExternalAiPrompt(prompt);
    setAiOpen(true);
  };

  const useHubExperience =
    selectedGovernorate !== null &&
    hasGovernorateHubProfile(selectedGovernorate.id);

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`min-h-screen bg-[#060B09] font-arabic text-[#F8F4EC] antialiased ${
        reducedMotion ? "reduced-motion-active" : ""
      }`}
    >
      {/* Accessibility Skip Link */}
      <a
        href="#main-experience"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#E5B869] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#08100D]"
      >
        {locale === "ar" ? "الانتقال إلى المحتوى الرئيسي" : "Skip to main content"}
      </a>

      {/* Official Glassmorphic Tourism Navbar */}
      <OfficialNavbar
        locale={locale}
        onToggleLocale={() => setLocale((l) => (l === "ar" ? "en" : "ar"))}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((m) => !m)}
        onOpenAi={() => setAiOpen(true)}
      />

      {/* Official Cinematic Home Experience */}
      <main id="main-experience">
        <OfficialJazanHome
          locale={locale}
          reducedMotion={reducedMotion}
          selectedGovernorateId={selectedGovernorate?.id ?? null}
          onSelectGovernorate={handleSelectGovernorate}
          onOpenAi={() => setAiOpen(true)}
        />
      </main>

      {/* Official Clean Tourism Footer */}
      <footer className="border-t border-[#E5B869]/20 bg-[#050A08] px-5 pt-12 pb-24 text-xs text-[#F8F4EC]/68 sm:px-8 sm:pb-14">
        <div className="mx-auto flex max-w-[1340px] flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-arabicDisplay text-base font-extrabold text-[#F8F4EC]">
                جازان
              </span>
              <span className="text-xs font-bold tracking-[0.24em] text-[#E5B869]">
                JAZAN
              </span>
            </div>
            <p className="mt-2 max-w-xl leading-relaxed">
              {locale === "ar"
                ? "اكتشف تنوع منطقة جازان في المملكة العربية السعودية — من مدرجات البن الخولاني في الجبال وسهول الفل في تهامة إلى سواحل البحر الأحمر وجزر فرسان."
                : "Discover the extraordinary diversity of Jazan, Saudi Arabia — from Khawlani coffee highlands and Tihama jasmine plains to Red Sea shores and the Farasan Islands."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#F8F4EC]/75">
            <a href="#hero" className="transition hover:text-[#E5B869]">
              {locale === "ar" ? "الرئيسية" : "Home"}
            </a>
            <a href="#mountains" className="transition hover:text-[#E5B869]">
              {locale === "ar" ? "اكتشف جازان" : "Discover"}
            </a>
            <a href="#attractions" className="transition hover:text-[#E5B869]">
              {locale === "ar" ? "المعالم السياحية" : "Attractions"}
            </a>
            <a href="#atlas-room" className="transition hover:text-[#E5B869]">
              {locale === "ar" ? "الخريطة التفاعلية" : "Map"}
            </a>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-[1340px] flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-[#F8F4EC]/45">
          <span>
            {locale === "ar"
              ? "© جازان السياحية — جميع الحقوق محفوظة"
              : "© Visit Jazan — All rights reserved"}
          </span>
          <span className="font-mono">JAZAN • SAUDI ARABIA</span>
        </div>
      </footer>

      {/* Phase 1 Pilot: Full Governorate Tourism & Services Hub (Samtah) */}
      {useHubExperience ? (
        <GovernorateHubModal
          governorate={selectedGovernorate}
          focusRecordId={focusRecordId}
          locale={locale}
          reducedMotion={reducedMotion}
          onClose={handleCloseGovernorate}
          onAskAi={handleAskAi}
        />
      ) : (
        /* Existing Governorate Dossier Drawer preserved for all other governorates until pilot approval */
        <GovernorateDrawer
          governorate={selectedGovernorate}
          locale={locale}
          onClose={handleCloseGovernorate}
          onAskAi={handleAskAi}
        />
      )}

      {/* Context-Aware Multilingual AI Tourism Assistant */}
      <AiTourismAssistant
        locale={locale}
        isOpen={aiOpen}
        onOpenChange={setAiOpen}
        externalPrompt={externalAiPrompt}
        onConsumeExternalPrompt={() => setExternalAiPrompt(null)}
        onSelectGovernorate={handleSelectGovernorate}
        activeGovernorateContext={selectedGovernorate}
        hideLauncher={selectedGovernorate !== null}
      />
    </div>
  );
}
