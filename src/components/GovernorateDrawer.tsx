"use client";

import React, { useEffect } from "react";
import {
  X,
  MapPin,
  Car,
  Accessibility,
  ConciergeBell,
  Calendar,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Mountain,
} from "lucide-react";
import { Governorate, Locale, REGIONS } from "@/data/jazanData";

interface GovernorateDrawerProps {
  governorate: Governorate | null;
  locale: Locale;
  onClose: () => void;
  onAskAi: (prompt: string) => void;
}

export function GovernorateDrawer({
  governorate,
  locale,
  onClose,
  onAskAi,
}: GovernorateDrawerProps) {
  useEffect(() => {
    if (!governorate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [governorate, onClose]);

  if (!governorate) return null;

  const region = REGIONS.find((r) => r.id === governorate.regionId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/70 backdrop-blur-sm sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gov-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-[#0C1412] text-[#F8F5EE] shadow-2xl sm:max-h-screen sm:max-w-xl sm:rounded-none sm:border-s sm:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Strip */}
        <div className="relative h-44 shrink-0 overflow-hidden">
          {region && (
            <img
              src={region.heroImage}
              alt={governorate.name[locale]}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C1412] via-[#0C1412]/55 to-black/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label={locale === "ar" ? "إغلاق" : "Close"}
            className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 start-5 end-5">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-md">
                <Mountain className="h-3 w-3" />
                {region?.name[locale]}
              </span>
              <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[11px] text-white/80">
                {governorate.elevationLabel[locale]}
              </span>
            </div>
            <h2 id="gov-drawer-title" className="text-2xl font-bold tracking-tight">
              {governorate.name[locale]}
            </h2>
            <p className="text-xs text-amber-200/90">{governorate.tagline[locale]}</p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-white/80">
            {governorate.description[locale]}
          </p>

          <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-100/90">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>
                {locale === "ar"
                  ? "ملاحظة موثوقية البيانات الميدانية"
                  : "Field Data & Placeholder Transparency"}
              </span>
            </div>
            <p className="leading-relaxed opacity-90">
              {locale === "ar"
                ? "المواقع الجغرافية والمعالم الرئيسية مستندة إلى جغرافية منطقة جازان الفعلية، بينما تُمثّل الحقول الموسومة بـ [بيانات قيد التحقق] بيانات تشغيلية مؤقتة يجب تأكيدها ميدانياً أو عبر «روح السعودية» قبل الإطلاق العام."
                : "Major landmarks and regional coordinates reflect genuine Jazan geography. Fields marked [PLACEHOLDER] represent operational details (live hours, ticketing, accessibility ramps) pending official field verification before public release."}
            </p>
          </div>

          {/* Attractions List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                {locale === "ar"
                  ? `أبرز المعالم السياحية (${governorate.attractions.length})`
                  : `Featured Attractions (${governorate.attractions.length})`}
              </h3>
              <span className="text-xs text-white/50">
                {governorate.signatureElement[locale]}
              </span>
            </div>

            {governorate.attractions.map((attr) => (
              <article
                key={attr.id}
                className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-teal-300">
                      {attr.category[locale]}
                    </span>
                    <h4 className="text-base font-bold text-white">
                      {attr.name[locale]}
                    </h4>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    {locale === "ar" ? "معلم جغرافي موثق" : "Verified Landmark"}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-white/75">
                  {attr.summary[locale]}
                </p>

                <div className="grid gap-2.5 pt-1 text-xs">
                  <div className="flex items-start gap-2.5 rounded-xl bg-black/30 p-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-white">
                        {locale === "ar" ? "الموقع الموثق والإحداثيات" : "Verified Location"}
                      </div>
                      <p className="mt-0.5 text-white/75">{attr.verifiedLocation[locale]}</p>
                      <span
                        dir="ltr"
                        className="mt-1 inline-block font-mono text-[10px] text-emerald-300/80"
                      >
                        {attr.coordinatesLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-black/30 p-3">
                    <ConciergeBell className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <div className="font-semibold text-white">
                        {locale === "ar" ? "الخدمات والمرافق" : "Services & Amenities"}
                      </div>
                      <p className="mt-0.5 text-white/75">{attr.services[locale]}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-black/30 p-3">
                    <Accessibility className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                    <div>
                      <div className="font-semibold text-white">
                        {locale === "ar" ? "إمكانية الوصول" : "Accessibility"}
                      </div>
                      <p className="mt-0.5 text-white/75">{attr.accessibility[locale]}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-black/30 p-3">
                    <Car className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                    <div>
                      <div className="font-semibold text-white">
                        {locale === "ar" ? "معلومات الطرق والوصول" : "Road & Transit Info"}
                      </div>
                      <p className="mt-0.5 text-white/75">{attr.roadInfo[locale]}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2">
                    <Calendar className="h-3.5 w-3.5 text-teal-300" />
                    <span className="font-semibold text-white/90">
                      {locale === "ar" ? "أفضل موسم للزيارة:" : "Best Season:"}
                    </span>
                    <span className="text-teal-200">{attr.bestSeason[locale]}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Footer CTA to AI Guide */}
        <div className="shrink-0 border-t border-white/10 bg-black/40 p-4">
          <button
            type="button"
            onClick={() => {
              const prompt =
                locale === "ar"
                  ? `خطط لي زيارة إلى ${governorate.name.ar} مع أفضل الأوقات والنصائح`
                  : `Plan a visit to ${governorate.name.en} with best season and road tips`;
              onClose();
              onAskAi(prompt);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 text-sm font-bold text-stone-950 transition hover:brightness-110"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {locale === "ar"
                ? `اسأل مرشد جازان الذكي عن ${governorate.name.ar.split(" (")[0]}`
                : `Ask Jazan AI Guide about ${governorate.name.en.split(" (")[0]}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
