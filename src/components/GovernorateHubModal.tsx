"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  X,
  MapPin,
  Navigation,
  ExternalLink,
  Sparkles,
  Building2,
  Hospital,
  Stethoscope,
  Utensils,
  Coffee,
  ShoppingBag,
  Pill,
  Fuel,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Car,
  Accessibility,
  Clock,
  Ticket,
  LocateFixed,
  Compass,
  BookOpen,
  FileText,
  Info,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Landmark,
} from "lucide-react";
import { Governorate, Locale } from "@/data/jazanData";
import {
  GOVERNORATE_SERVICE_CATEGORIES,
  GovernorateHubProfile,
  ServiceCategoryId,
  VerifiedAttractionItem,
  VerifiedFacilityItem,
  getGovernorateHubProfile,
  getNearbyVerifiedServicesForLandmark,
} from "@/data/governorateHubData";
import { getGovernorateHero } from "@/data/governorateHeroes";
import {
  googleMapsDirections,
  googleMapsDirectionsToCoordinates,
  googleMapsExactCoordinates,
  googleMapsIndicativeSearch,
  googleMapsSearch,
} from "@/lib/googleMaps";
import { GeoPoint, calculateDistanceKm } from "@/lib/geoBoundaries";
import {
  SamtahSource,
  getLocalizedPublisherName,
} from "@/data/samtahVerifiedData";

interface GovernorateHubModalProps {
  governorate: Governorate | null;
  /** Optional landmark ID to open directly in Level 3 (e.g., from Featured Attractions or AI Guide) */
  initialLandmarkId?: string | null;
  /** Optional service ID to open directly in Level 2 */
  initialServiceId?: ServiceCategoryId | null;
  locale: Locale;
  reducedMotion: boolean;
  onClose: () => void;
  onAskAi: (prompt?: string) => void;
}

type HubViewState =
  | { level: "overview" }
  | { level: "service"; serviceId: ServiceCategoryId }
  | { level: "landmark"; landmarkId: string };

const SERVICE_ICONS: Record<
  ServiceCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  hospitals: Hospital,
  "health-centers": Stethoscope,
  hotels: Building2,
  restaurants: Utensils,
  cafes: Coffee,
  markets: ShoppingBag,
  pharmacies: Pill,
  "fuel-stations": Fuel,
};

function SourceCitationsList({
  sources,
  locale,
}: {
  sources: SamtahSource[];
  locale: Locale;
}) {
  if (!sources || sources.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-bold text-[#E5B869]">
        {locale === "ar" ? "المصادر الموثقة:" : "Documented Sources:"}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {sources.map((src) => (
          <a
            key={src.id}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            title={src.title}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[10px] text-[#F8F4EC]/85 transition hover:border-[#E5B869]/60 hover:text-[#F5D9A6]"
          >
            <FileText className="h-3 w-3 shrink-0 text-[#E5B869]" />
            <span className="max-w-[220px] truncate">
              {getLocalizedPublisherName(src.publisher, locale)}
            </span>
            {src.publishedAt && (
              <bdi dir="ltr" className="font-mono text-[9px] text-white/55">
                ({src.publishedAt})
              </bdi>
            )}
            <ExternalLink className="h-2.5 w-2.5 shrink-0 text-white/50" />
          </a>
        ))}
      </div>
    </div>
  );
}

function ServiceFacilityCard({
  facility,
  locale,
  accentTone,
}: {
  facility: VerifiedFacilityItem;
  locale: Locale;
  accentTone: "gold" | "emerald" | "marine" | "rose";
}) {
  const isPendingOps =
    facility.publicListing === "pending_current_operational_verification";
  const hasVerifiedPin = facility.exactCoordinates !== null;

  const verifiedMapsUrl = facility.exactCoordinates
    ? googleMapsExactCoordinates(
        facility.exactCoordinates.lat,
        facility.exactCoordinates.lng
      )
    : null;
  const verifiedDirectionsUrl = facility.exactCoordinates
    ? googleMapsDirectionsToCoordinates(
        facility.exactCoordinates.lat,
        facility.exactCoordinates.lng
      )
    : facility.verifiedDirectionsUrl;
  const indicativeUrl =
    !isPendingOps && !hasVerifiedPin && facility.mapsQueryAr
      ? googleMapsIndicativeSearch(facility.mapsQueryAr)
      : null;

  const accentBorder =
    isPendingOps
      ? "border-amber-400/30"
      : accentTone === "rose"
      ? "border-rose-400/25"
      : accentTone === "emerald"
      ? "border-emerald-400/25"
      : accentTone === "marine"
      ? "border-[#12A4B5]/30"
      : "border-[#E5B869]/25";

  return (
    <article
      data-hub-record-id={facility.id}
      className={`flex flex-col justify-between rounded-2xl border ${accentBorder} bg-[#0B1713]/92 p-5 text-xs text-[#F8F4EC] shadow-lg`}
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="font-arabicDisplay text-base font-bold text-white">
              {facility.name[locale]}
            </h4>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#F5D9A6]/85">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E5B869]" />
              <span>{facility.locationLabel[locale]}</span>
              {facility.operator && (
                <span className="text-white/65">• {facility.operator[locale]}</span>
              )}
            </div>
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
              isPendingOps
                ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {isPendingOps
              ? locale === "ar"
                ? "ذكر تاريخي — بانتظار التحقق"
                : "Historical — Pending Check"
              : locale === "ar"
              ? "سجل موثق الاسم"
              : "Documented Record"}
          </span>
        </div>

        <p className="mt-2.5 leading-relaxed text-[#F8F4EC]/82">
          {facility.description[locale]}
        </p>

        {facility.scheduleNote && (
          <div className="mt-3 rounded-xl border border-[#12A4B5]/30 bg-[#08222B]/60 p-3 text-[11px] leading-relaxed text-[#C7F8FC]">
            <strong className="text-[#7AEAF4]">
              {locale === "ar" ? "ملاحظة المواعيد الموثقة: " : "Schedule Note: "}
            </strong>
            {facility.scheduleNote[locale]}
          </div>
        )}

        <div className="mt-3 rounded-xl border border-red-500/40 bg-red-950/35 p-3 text-[11px] leading-relaxed text-red-100">
          <strong className="text-red-400">
            {locale === "ar" ? "تنبيه الحالة التشغيلية: " : "Operations Notice: "}
          </strong>
          {facility.currentStatusNote[locale]}
        </div>

        <div className="mt-3 grid gap-2 rounded-xl border border-white/10 bg-black/30 p-3 text-[11px] sm:grid-cols-2">
          <div>
            <span className="font-semibold text-[#E5B869]">
              {locale === "ar" ? "ساعات العمل: " : "Working Hours: "}
            </span>
            <span className="text-white/70">
              {facility.workingHours
                ? facility.workingHours[locale]
                : locale === "ar"
                ? "غير متاح — بانتظار التحقق المباشر"
                : "Not available — verify directly"}
            </span>
          </div>
          <div>
            <span className="font-semibold text-[#E5B869]">
              {locale === "ar" ? "رقم التواصل: " : "Official Phone: "}
            </span>
            <span className="text-white/70">
              {facility.officialPhone ? (
                <bdi dir="ltr">{facility.officialPhone}</bdi>
              ) : locale === "ar" ? (
                "غير متاح"
              ) : (
                "Not available"
              )}
            </span>
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[10px] text-white/55">
            <span>
              <strong>
                {locale === "ar" ? "مراجعة المصادر: " : "Documentary Review: "}
              </strong>
              <bdi dir="ltr">{facility.documentaryReviewedAt}</bdi>
            </span>
            <span>
              <strong>
                {locale === "ar" ? "التحقق الميداني: " : "Field Check: "}
              </strong>
              {facility.fieldVerifiedAt ??
                (locale === "ar" ? "لم يتم بعد" : "Not yet verified")}
            </span>
          </div>
        </div>

        <div className="mt-3">
          <SourceCitationsList sources={facility.sourceLinks} locale={locale} />
        </div>
      </div>

      {/* Location & Directions Actions */}
      <div className="mt-4">
        {verifiedMapsUrl && verifiedDirectionsUrl ? (
          <div className="flex flex-wrap gap-2">
            <a
              href={verifiedMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E5B869]/45 bg-[#E5B869]/15 px-3 py-2 text-xs font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "الموقع الموثق" : "Verified Location"}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={verifiedDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#12A4B5]/45 bg-[#0B3B49]/65 px-3 py-2 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "الاتجاهات" : "Directions"}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ) : indicativeUrl ? (
          <a
            href={indicativeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5B869]/40 bg-[#E5B869]/12 px-4 py-2 text-xs font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span>
              {locale === "ar"
                ? "بحث استرشادي على خرائط Google (ليس موقعاً موثقاً)"
                : "Indicative Google Maps Search (Not a Verified Pin)"}
            </span>
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-[11px] text-white/60">
            {locale === "ar"
              ? "لا يُنشر توجيه مباشر قبل تأكيد وضع المنشأة من الدليل الرسمي."
              : "Direct routing withheld until confirmed active in the official directory."}
          </div>
        )}
      </div>
    </article>
  );
}

export function GovernorateHubModal({
  governorate,
  initialLandmarkId = null,
  initialServiceId = null,
  locale,
  reducedMotion,
  onClose,
  onAskAi,
}: GovernorateHubModalProps) {
  const [view, setView] = useState<HubViewState>({ level: "overview" });
  const [userLocation, setUserLocation] = useState<GeoPoint | null>(null);
  const [geoStatus, setGeoStatus] = useState<
    "idle" | "requesting" | "granted" | "denied" | "unsupported"
  >("idle");

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync initial view level whenever governorate or deep-link target changes
  useEffect(() => {
    if (!governorate) return;
    if (initialLandmarkId) {
      setView({ level: "landmark", landmarkId: initialLandmarkId });
    } else if (initialServiceId) {
      setView({ level: "service", serviceId: initialServiceId });
    } else {
      setView({ level: "overview" });
    }
  }, [governorate, initialLandmarkId, initialServiceId]);

  // Lock page scroll & handle Escape (steps back a level first, or closes from overview)
  useEffect(() => {
    if (!governorate) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (view.level !== "overview") {
          setView({ level: "overview" });
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [governorate, view.level, onClose]);

  // Reset scroll cleanly to top when transitioning between Level 1 <-> Level 2 <-> Level 3
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [view]);

  if (!governorate) return null;

  const profile = getGovernorateHubProfile(governorate.id);
  if (!profile) return null;

  const heroConfig = getGovernorateHero(governorate.id);
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const ForwardChevron = locale === "ar" ? ChevronLeft : ChevronRight;

  const allProfileLandmarks: VerifiedAttractionItem[] = [
    ...profile.landmarks,
    ...profile.contextRecords,
  ];

  const openLevel1 = () => setView({ level: "overview" });
  const openLevel2 = (serviceId: ServiceCategoryId) =>
    setView({ level: "service", serviceId });
  const openLevel3 = (landmarkId: string) =>
    setView({ level: "landmark", landmarkId });

  const handleRequestUserLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoStatus("unsupported");
      return;
    }
    setGeoStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoStatus("granted");
      },
      () => {
        setGeoStatus("denied");
      },
      { timeout: 9000 }
    );
  };

  const mohMapSource = profile.officialDirectoryLinks.mohInteractiveMap;
  const tourismLicenseSource =
    profile.officialDirectoryLinks.tourismLicenseInquiry;

  const activeServiceSpec =
    view.level === "service"
      ? GOVERNORATE_SERVICE_CATEGORIES.find((s) => s.id === view.serviceId) ??
        GOVERNORATE_SERVICE_CATEGORIES[0]
      : null;

  const activeLandmark =
    view.level === "landmark"
      ? allProfileLandmarks.find((l) => l.id === view.landmarkId) ??
        profile.landmarks[0] ??
        null
      : null;

  const locationMapsUrl = googleMapsSearch("محافظة", profile.shortNameAr);
  const directionsMapsUrl = googleMapsDirections(profile.mapsLocationQueryAr);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030806]/92 p-0 backdrop-blur-md md:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hub-governorate-title"
      onClick={onClose}
    >
      <div
        data-hub-level={view.level}
        className={`relative flex h-full w-full max-w-[1220px] flex-col overflow-hidden bg-[#060E0C] text-[#F8F4EC] shadow-[0_30px_100px_rgba(0,0,0,0.82)] md:max-h-[94vh] md:rounded-3xl md:border md:border-[#E5B869]/30 ${
          reducedMotion ? "" : "animate-attraction-reveal"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ==================== STICKY NAVIGATION HEADER FOR LEVEL 2 & LEVEL 3 ==================== */}
        {view.level !== "overview" && (
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/12 bg-[#07130F]/95 px-4 py-3 backdrop-blur-xl sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={openLevel1}
                data-hub-back-button="true"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#E5B869]/12 px-3.5 py-1.5 text-xs font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
              >
                <BackArrow className="h-4 w-4" />
                <span>
                  {locale === "ar"
                    ? `محافظة ${profile.shortNameAr}`
                    : profile.shortNameEn}
                </span>
              </button>

              <div className="hidden min-w-0 items-center gap-1.5 truncate text-xs text-white/65 sm:flex">
                <ForwardChevron className="h-3.5 w-3.5 shrink-0 text-white/35" />
                <span className="truncate font-semibold text-[#F8F4EC]">
                  {view.level === "service" && activeServiceSpec
                    ? activeServiceSpec.title[locale]
                    : activeLandmark?.name[locale]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={locale === "ar" ? "المرشد الذكي" : "AI Guide"}
                onClick={() =>
                  onAskAi(
                    view.level === "landmark" && activeLandmark
                      ? locale === "ar"
                        ? `أخبرني عن ${activeLandmark.name.ar}`
                        : `Tell me about ${activeLandmark.name.en}`
                      : view.level === "service" && activeServiceSpec
                      ? locale === "ar"
                        ? `${activeServiceSpec.title.ar} في ${profile.shortNameAr}`
                        : `${activeServiceSpec.title.en} in ${profile.shortNameEn}`
                      : undefined
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-[#F5D9A6] transition hover:border-[#E5B869]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
                <span className="hidden sm:inline">
                  {locale === "ar" ? "المرشد الذكي" : "AI Guide"}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label={locale === "ar" ? "إغلاق" : "Close"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white transition hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#08100D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>
        )}

        {/* ==================== SCROLLABLE BODY ==================== */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
          {/* ========================================================================
              LEVEL 1 — GOVERNORATE OVERVIEW (Hero + 8 Services + Photographic Landmarks)
             ======================================================================== */}
          {view.level === "overview" && (
            <div
              key={`overview-${profile.governorateId}`}
              className={reducedMotion ? "" : "animate-attraction-reveal"}
            >
              {/* 1A. Hero Cover + Governorate Name + Very Concise Intro */}
              <div className="relative h-[320px] w-full overflow-hidden sm:h-[380px] lg:h-[430px]">
                <Image
                  src={heroConfig.heroImageDesktop}
                  alt={heroConfig.heroImageAlt[locale]}
                  fill
                  sizes="(max-width: 1220px) 100vw, 1220px"
                  quality={90}
                  priority
                  className="object-cover"
                  style={{ objectPosition: heroConfig.heroImagePosition }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,14,12,0.28) 0%, rgba(6,14,12,0.08) 42%, rgba(6,14,12,0.52) 76%, #060E0C 100%)",
                  }}
                />

                {/* Top Illustration / Photo Credit Pill */}
                {heroConfig.illustrationNotice && (
                  <div className="absolute start-4 top-4 z-20 max-w-[calc(100%-5rem)] rounded-full border border-amber-300/35 bg-black/62 px-3 py-1 text-[10px] font-medium text-amber-100 backdrop-blur-md sm:text-[11px]">
                    {locale === "ar"
                      ? "صورة فنية توضيحية معالجة (ليست توثيقاً لحالة المبنى الراهنة)"
                      : "Artistically edited illustration (not documentary site proof)"}
                  </div>
                )}

                {/* Close Button */}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={
                    locale === "ar"
                      ? "إغلاق دليل المحافظة"
                      : "Close governorate guide"
                  }
                  className="absolute end-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-md transition hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#08100D]"
                >
                  <X className="h-5 w-5" />
                </button>

                {/* Hero Bottom: Classification + Name + Very Concise Intro + Quick Map Actions */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 lg:p-10">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/45 bg-[#081511]/75 px-3.5 py-1 text-xs font-bold text-[#F5D9A6] backdrop-blur-md">
                        <Compass className="h-3.5 w-3.5 text-[#E5B869]" />
                        <span>{profile.geographicClassification[locale]}</span>
                      </span>

                      <h2
                        id="hub-governorate-title"
                        className="mt-2.5 font-arabicDisplay text-3xl font-black leading-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)] sm:text-5xl"
                      >
                        {profile.governorateId === "farasan-islands"
                          ? governorate.name[locale]
                          : locale === "ar"
                          ? `محافظة ${profile.shortNameAr}`
                          : `${profile.shortNameEn} Governorate`}
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#F8F4EC]/90 drop-shadow sm:text-base">
                        {profile.conciseSummary[locale]}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={locationMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E5B869] px-4 py-2 text-xs font-bold text-[#08100D] shadow-[0_10px_28px_rgba(229,184,105,0.28)] transition hover:bg-[#F7E0B5]"
                      >
                        <MapPin className="h-4 w-4" />
                        <span>
                          {locale === "ar" ? "موقع المحافظة" : "Governorate Map"}
                        </span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={directionsMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#12A4B5]/55 bg-[#0B3B49]/75 px-4 py-2 text-xs font-bold text-[#E6FAFC] backdrop-blur-md transition hover:bg-[#12A4B5] hover:text-[#051820]"
                      >
                        <Navigation className="h-4 w-4" />
                        <span>{locale === "ar" ? "الاتجاهات" : "Directions"}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onAskAi()}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-black/50 px-4 py-2 text-xs font-bold text-[#F8F4EC] backdrop-blur-md transition hover:border-[#E5B869] hover:text-[#F5D9A6]"
                      >
                        <Sparkles className="h-4 w-4 text-[#E5B869]" />
                        <span>
                          {locale === "ar" ? "المرشد الذكي" : "AI Guide"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Level 1 Main Body */}
              <div className="space-y-10 p-5 sm:p-8 lg:p-10">
                {/* Optional Compact Geographic & Administrative Context (e.g., Samtah centers) */}
                {(profile.geographyNote ||
                  (profile.administrativeCenters &&
                    profile.administrativeCenters.length > 0)) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B1713]/75 px-4 py-3 text-xs">
                    {profile.geographyNote && (
                      <p className="flex items-start gap-2 text-[#C7F8FC]">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6CE4F0]" />
                        <span>{profile.geographyNote[locale]}</span>
                      </p>
                    )}
                    {profile.administrativeCenters &&
                      profile.administrativeCenters.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-[#E5B869]">
                            {locale === "ar" ? "المراكز التابعة:" : "Centers:"}
                          </span>
                          {profile.administrativeCenters.map((c) => (
                            <span
                              key={c.name.en}
                              className="rounded-full border border-[#E5B869]/35 bg-[#E5B869]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5D9A6]"
                            >
                              {c.name[locale]} (
                              {locale === "ar"
                                ? `فئة ${c.classLabel === "A" ? "أ" : c.classLabel}`
                                : `Class ${c.classLabel}`}
                              )
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                )}

                {/* 1B. INTERACTIVE 8-SERVICE ICON GRID (Level 1 -> Level 2) */}
                <section aria-labelledby="hub-level1-services-heading">
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold tracking-wider text-[#E5B869]">
                        {locale === "ar"
                          ? "الخدمات والمرافق الأساسية"
                          : "Essential Services & Facilities"}
                      </span>
                      <h3
                        id="hub-level1-services-heading"
                        className="mt-1 font-arabicDisplay text-xl font-extrabold text-[#F8F4EC] sm:text-2xl"
                      >
                        {locale === "ar"
                          ? `خدمات ${profile.shortNameAr}`
                          : `${profile.shortNameEn} Services`}
                      </h3>
                    </div>
                    <span className="text-xs text-[#F8F4EC]/60">
                      {locale === "ar"
                        ? "اضغط على أي خدمة لعرض المنشآت الموثقة والمواقع والاتجاهات"
                        : "Select any service to view documented facilities & Google Maps links"}
                    </span>
                  </div>

                  {/* Responsive Grid: 2 cols Mobile, 4 cols Tablet/iPad & Desktop */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {GOVERNORATE_SERVICE_CATEGORIES.map((service) => {
                      const Icon = SERVICE_ICONS[service.id];
                      const documentedCount =
                        profile.facilitiesByService[service.id].filter(
                          (f) =>
                            f.publicListing ===
                            "named_record_with_current_status_notice"
                        ).length;

                      const iconColor =
                        service.accentTone === "rose"
                          ? "text-rose-300"
                          : service.accentTone === "marine"
                          ? "text-[#6CE4F0]"
                          : service.accentTone === "emerald"
                          ? "text-emerald-300"
                          : "text-[#F5D9A6]";

                      return (
                        <button
                          key={service.id}
                          type="button"
                          data-service-icon={service.id}
                          onClick={() => openLevel2(service.id)}
                          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0B1713]/85 p-4 text-start transition duration-300 hover:-translate-y-0.5 hover:border-[#E5B869]/65 hover:bg-[#10231C] hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-black/35 ${iconColor} transition duration-300 group-hover:scale-105 group-hover:border-[#E5B869]/50`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>

                            {documentedCount > 0 ? (
                              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                                {locale === "ar"
                                  ? `${documentedCount} موثق`
                                  : `${documentedCount} listed`}
                              </span>
                            ) : (
                              <ForwardChevron className="h-4 w-4 text-white/35 transition group-hover:text-[#E5B869]" />
                            )}
                          </div>

                          <div className="mt-3.5">
                            <div className="text-xs font-bold leading-snug text-[#F8F4EC] group-hover:text-[#F5D9A6] sm:text-sm">
                              {service.title[locale]}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#F8F4EC]/58">
                              {service.subtitle[locale]}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 1C. FAMOUS TOURIST & HISTORICAL LANDMARKS — PHOTOGRAPHIC CARDS (Level 1 -> Level 3) */}
                <section aria-labelledby="hub-level1-landmarks-heading">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-300">
                        <Landmark className="h-3.5 w-3.5" />
                        <span>
                          {locale === "ar"
                            ? "المعالم السياحية والتاريخية"
                            : "Tourist & Historical Landmarks"}
                        </span>
                      </span>
                      <h3
                        id="hub-level1-landmarks-heading"
                        className="mt-1 font-arabicDisplay text-2xl font-extrabold text-[#F8F4EC] sm:text-3xl"
                      >
                        {locale === "ar"
                          ? `أشهر المعالم في ${profile.shortNameAr}`
                          : `Signature Landmarks in ${profile.shortNameEn}`}
                      </h3>
                    </div>
                    <span className="text-xs text-[#F8F4EC]/60">
                      {locale === "ar"
                        ? "اضغط على أي معلم لفتح صفحة تفاصيله الكاملة والطرق والتحذيرات"
                        : "Select any landmark card to open its full details, roads & safety guide"}
                    </span>
                  </div>

                  {/* Photographic Cards Grid: 1 col Mobile, 2 cols iPad/Tablet, 3 cols Desktop */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {profile.landmarks.map((landmark) => {
                      const coverPhoto =
                        landmark.photos[0] ?? heroConfig.heroImageDesktop;
                      const isRestricted =
                        landmark.currentVisitorAccess ===
                        "restricted_or_unverified";

                      return (
                        <button
                          key={landmark.id}
                          type="button"
                          data-landmark-card={landmark.id}
                          onClick={() => openLevel3(landmark.id)}
                          className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0B1713]/92 text-start shadow-lg transition duration-500 hover:-translate-y-1 hover:border-[#E5B869]/65 hover:shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
                        >
                          {/* Full-Bleed Photographic Header */}
                          <div className="relative h-52 w-full overflow-hidden">
                            <Image
                              src={coverPhoto}
                              alt={landmark.name[locale]}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              quality={85}
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                              style={{
                                objectPosition:
                                  landmark.photoObjectPosition ?? "50% 45%",
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1713] via-[#0B1713]/25 to-black/20" />

                            <span className="absolute start-3 top-3 rounded-full border border-[#E5B869]/40 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold text-[#F5D9A6] backdrop-blur-md">
                              {landmark.category[locale]}
                            </span>

                            {landmark.photoBadge && (
                              <span
                                className={`absolute end-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                                  landmark.mediaNotice
                                    ? "border-amber-300/40 bg-black/65 text-amber-200"
                                    : "border-white/20 bg-black/55 text-white/85"
                                }`}
                              >
                                {landmark.photoBadge[locale]}
                              </span>
                            )}
                          </div>

                          {/* Card Editorial Copy */}
                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <h4 className="font-arabicDisplay text-lg font-bold leading-snug text-[#F8F4EC] group-hover:text-[#F5D9A6]">
                                {landmark.name[locale]}
                              </h4>
                              <div className="mt-1 flex items-center gap-1 text-[11px] text-[#F5D9A6]/75">
                                <MapPin className="h-3 w-3 shrink-0 text-[#E5B869]" />
                                <span className="truncate">
                                  {landmark.area[locale]}
                                </span>
                              </div>

                              <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#F8F4EC]/75">
                                {landmark.summary[locale]}
                              </p>

                              {isRestricted && (
                                <div className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-red-500/45 bg-red-950/55 px-2 py-1 text-[10px] font-semibold text-red-200">
                                  <AlertTriangle className="h-3 w-3 shrink-0 text-red-400" />
                                  <span>
                                    {locale === "ar"
                                      ? "حماية أثرية — إتاحة الزيارة غير مؤكدة"
                                      : "Protected — Visitor access unverified"}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-bold text-[#E5B869]">
                              <span>
                                {locale === "ar"
                                  ? "عرض تفاصيل المعلم والطرق"
                                  : "Open Landmark Details"}
                              </span>
                              <ForwardChevron className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 1D. Documented Cultural & Historical References (Non-Routable / Pending Ops — Samtah Transparency) */}
                {profile.contextRecords.length > 0 && (
                  <section className="rounded-2xl border border-white/10 bg-[#091511]/85 p-5">
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#F5D9A6]">
                      <BookOpen className="h-4 w-4 text-[#E5B869]" />
                      <span>
                        {locale === "ar"
                          ? "إرث ثقافي وسجلات تاريخية ومشاريع قيد التحقق (غير قابلة للتوجيه كوجهات مفتوحة)"
                          : "Cultural Heritage, Historical References & Pending-Verification Records (Non-Routable)"}
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {profile.contextRecords.map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          data-landmark-card={rec.id}
                          onClick={() => openLevel3(rec.id)}
                          className="group flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5 text-start transition hover:border-[#E5B869]/55"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F8F4EC] group-hover:text-[#F5D9A6]">
                              {rec.name[locale]}
                            </div>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/68">
                              {rec.summary[locale]}
                            </p>
                          </div>
                          <ForwardChevron className="mt-1 h-4 w-4 shrink-0 text-white/45 group-hover:text-[#E5B869]" />
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 1E. Contextual AI Assistant Bar */}
                <section className="rounded-2xl border border-[#E5B869]/25 bg-gradient-to-r from-[#0D2018] via-[#0B1B16] to-[#08242E] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5B869]">
                      <Sparkles className="h-4 w-4" />
                      <span>
                        {locale === "ar"
                          ? `اسأل المرشد الذكي عن ${profile.shortNameAr}`
                          : `Ask the AI Guide about ${profile.shortNameEn}`}
                      </span>
                    </div>
                    <span className="text-[10px] text-white/55">
                      {locale === "ar"
                        ? `تاريخ مراجعة البيانات: ${profile.documentaryReviewedAt}`
                        : `Data reviewed: ${profile.documentaryReviewedAt}`}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile.aiQuickPrompts[locale].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => onAskAi(q)}
                        className="rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-xs font-semibold text-[#F8F4EC]/90 transition hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#08100D]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ========================================================================
              LEVEL 2 — SERVICE FACILITIES VIEW (Documented Listings + Maps + Official Directories)
             ======================================================================== */}
          {view.level === "service" && activeServiceSpec && (
            <div
              key={`service-${profile.governorateId}-${activeServiceSpec.id}`}
              className={`space-y-6 p-5 sm:p-8 lg:p-10 ${
                reducedMotion ? "" : "animate-attraction-reveal"
              }`}
            >
              {/* Quick 8-Service Switcher Pills */}
              <div className="flex flex-wrap gap-1.5">
                {GOVERNORATE_SERVICE_CATEGORIES.map((srv) => {
                  const SrvIcon = SERVICE_ICONS[srv.id];
                  const isCurrent = srv.id === activeServiceSpec.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => openLevel2(srv.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                        isCurrent
                          ? "bg-[#E5B869] text-[#08100D]"
                          : "border border-white/12 bg-white/5 text-white/80 hover:border-[#E5B869]/55 hover:text-white"
                      }`}
                    >
                      <SrvIcon className="h-3.5 w-3.5" />
                      <span>{srv.title[locale]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Service Hero Banner */}
              {(() => {
                const ActiveIcon = SERVICE_ICONS[activeServiceSpec.id];
                const allFacilities =
                  profile.facilitiesByService[activeServiceSpec.id];
                const namedFacilities = allFacilities.filter(
                  (f) =>
                    f.publicListing === "named_record_with_current_status_notice"
                );
                const pendingFacilities = allFacilities.filter(
                  (f) =>
                    f.publicListing !== "named_record_with_current_status_notice"
                );
                const showMohDirectory =
                  activeServiceSpec.id === "hospitals" ||
                  activeServiceSpec.id === "health-centers" ||
                  activeServiceSpec.id === "pharmacies";
                const showTourismDirectory = activeServiceSpec.id === "hotels";

                return (
                  <>
                    <div className="rounded-3xl border border-[#E5B869]/30 bg-gradient-to-r from-[#0D2018] via-[#0A1814] to-[#08222C] p-5 sm:p-7">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex max-w-2xl items-start gap-3.5">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E5B869]/40 bg-[#E5B869]/15 text-[#F5D9A6]">
                            <ActiveIcon className="h-6 w-6" />
                          </span>
                          <div>
                            <span className="text-xs font-bold text-[#E5B869]">
                              {locale === "ar"
                                ? `دليل خدمات محافظة ${profile.shortNameAr}`
                                : `${profile.shortNameEn} Services Directory`}
                            </span>
                            <h2
                              id="hub-governorate-title"
                              className="mt-1 font-arabicDisplay text-2xl font-black text-white sm:text-3xl"
                            >
                              {activeServiceSpec.title[locale]} —{" "}
                              {locale === "ar"
                                ? profile.shortNameAr
                                : profile.shortNameEn}
                            </h2>
                            <p className="mt-2 text-xs leading-relaxed text-[#F8F4EC]/80 sm:text-sm">
                              {activeServiceSpec.id === "hospitals"
                                ? locale === "ar"
                                  ? "تُعرض سجلات المستشفيات الموثقة بالاسم مع فصلها عن مراكز الرعاية الأولية. لا يُفترض توفر الطوارئ على مدار الساعة دون تحقق مباشر (للطوارئ: ٩٩٧، وللاستفسارات الصحية: ٩٣٧)."
                                  : "Documented hospital records separated from primary care clinics. Never assume 24/7 emergency care without direct confirmation (Emergency: 997, MOH: 937)."
                                : activeServiceSpec.id === "health-centers"
                                ? locale === "ar"
                                  ? "تعمل مراكز الرعاية الصحية الأولية بساعات دوام محددة وتختلف عن المستشفيات. يُنصح بالتحقق من المواعيد والمنشآت العاملة عبر تطبيق «صحتي» أو الخريطة التفاعلية لوزارة الصحة."
                                  : "Primary health centers operate on scheduled hours and differ from hospitals. Verify active centers and hours via Sehhaty or the official MOH interactive map."
                                : activeServiceSpec.id === "hotels"
                                ? locale === "ar"
                                  ? "لا نعرض أسماء فنادق أو شقق فندقية أو تقييمات غير موثقة رسمياً. يمكنك التحقق من المنشآت المرخصة عبر وزارة السياحة أو البحث الاسترشادي على خرائط Google."
                                  : "We never fabricate hotel names, phone numbers, or ratings. Verify licensed properties via the Ministry of Tourism portal or indicative Google Maps search."
                                : locale === "ar"
                                ? `تُعرض أدناه المنشآت الموثقة ضمن قسم «${activeServiceSpec.title.ar}» في نطاق محافظة ${profile.shortNameAr}، مع رابط بحث استرشادي مباشر على خرائط Google.`
                                : `Documented records for ${activeServiceSpec.title.en} within ${profile.shortNameEn}, paired with a scoped indicative Google Maps search.`}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {showMohDirectory && mohMapSource && (
                            <a
                              href={mohMapSource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#12A4B5]/50 bg-[#0B3B49]/75 px-4 py-2 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                            >
                              <ShieldCheck className="h-4 w-4" />
                              <span>
                                {locale === "ar"
                                  ? "الخريطة التفاعلية لوزارة الصحة"
                                  : "Official MOH Interactive Map"}
                              </span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}

                          {showTourismDirectory && tourismLicenseSource && (
                            <a
                              href={tourismLicenseSource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#12A4B5]/50 bg-[#0B3B49]/75 px-4 py-2 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                            >
                              <ShieldCheck className="h-4 w-4" />
                              <span>
                                {locale === "ar"
                                  ? "الاستعلام عن المرخصين — وزارة السياحة"
                                  : "Ministry of Tourism License Inquiry"}
                              </span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}

                          <a
                            href={googleMapsSearch(
                              activeServiceSpec.mapsQueryAr,
                              profile.shortNameAr
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E5B869] px-5 py-2 text-xs font-bold text-[#08100D] transition hover:bg-[#F7E0B5]"
                          >
                            <MapPin className="h-4 w-4" />
                            <span>
                              {locale === "ar"
                                ? "بحث استرشادي على خرائط Google"
                                : "Indicative Google Maps Search"}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Named Documented Facilities */}
                    {namedFacilities.length > 0 ? (
                      <div className="grid gap-5 md:grid-cols-2">
                        {namedFacilities.map((fac) => (
                          <ServiceFacilityCard
                            key={fac.id}
                            facility={fac}
                            locale={locale}
                            accentTone={activeServiceSpec.accentTone}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/12 bg-[#0A1612]/90 p-6 text-center">
                        <AlertCircle className="mx-auto h-7 w-7 text-[#E5B869]" />
                        <h3 className="mt-3 font-arabicDisplay text-lg font-bold text-[#F8F4EC]">
                          {locale === "ar"
                            ? `لا توجد قائمة منشآت فردية موثقة حالياً لقسم «${activeServiceSpec.title.ar}» في ${profile.shortNameAr}`
                            : `No individually verified ${activeServiceSpec.title.en.toLowerCase()} listings are onboarded yet for ${profile.shortNameEn}`}
                        </h3>
                        <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-white/75">
                          {locale === "ar"
                            ? "نلتزم بعدم اختلاق أسماء منشآت أو أرقام تواصل أو ساعات عمل أو تقييمات غير موثقة. يمكنك استعراض النتائج الحية عبر خرائط Google ضمن نطاق المحافظة أو الرجوع للدليل الرسمي أعلاه."
                            : "We never invent venue names, phone numbers, opening hours, or ratings. Use the scoped Google Maps search or official government directory above for live results."}
                        </p>
                      </div>
                    )}

                    {/* Strictly Separated Historically-Mentioned / Pending Operational Facilities */}
                    {pendingFacilities.length > 0 && (
                      <div className="space-y-3 rounded-2xl border border-red-500/40 bg-red-950/30 p-5">
                        <div className="flex items-center gap-2 text-xs font-bold text-red-200">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                          <span>
                            {locale === "ar"
                              ? "سجلات مذكورة في تقارير سابقة — لا تُعرض كمنشآت عاملة قبل التحقق من الدليل الرسمي:"
                              : "Historically mentioned records — not presented as confirmed operating facilities pending official verification:"}
                          </span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                          {pendingFacilities.map((fac) => (
                            <ServiceFacilityCard
                              key={fac.id}
                              facility={fac}
                              locale={locale}
                              accentTone={activeServiceSpec.accentTone}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Culinary Context inside Restaurants without fabricating restaurant names */}
                    {activeServiceSpec.id === "restaurants" &&
                      profile.traditionalCuisine.length > 0 && (
                        <div className="rounded-2xl border border-[#E5B869]/25 bg-[#0B1713]/85 p-5">
                          <h4 className="font-arabicDisplay text-base font-bold text-[#F5D9A6]">
                            {locale === "ar"
                              ? "أبرز الأطباق التراثية في المطبخ الجازاني"
                              : "Signature Traditional Jazan Dishes"}
                          </h4>
                          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            {profile.traditionalCuisine.map((dish) => (
                              <div
                                key={dish.en}
                                className="rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs text-[#F8F4EC]/85"
                              >
                                • {dish[locale]}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </>
                );
              })()}
            </div>
          )}

          {/* ========================================================================
              LEVEL 3 — INDEPENDENT LANDMARK DETAIL PAGE VIEW
             ======================================================================== */}
          {view.level === "landmark" && activeLandmark && (
            <div
              key={`landmark-${activeLandmark.id}`}
              data-landmark-detail={activeLandmark.id}
              className={reducedMotion ? "" : "animate-attraction-reveal"}
            >
              {(() => {
                const landmark = activeLandmark;
                const coverPhoto =
                  landmark.photos[0] ?? heroConfig.heroImageDesktop;
                const hasVerifiedPin = landmark.exactCoordinates !== null;
                const isNamedRoutable =
                  landmark.publicListing ===
                    "named_record_with_current_status_notice" &&
                  Boolean(landmark.mapsSearchQueryAr);

                const verifiedMapsUrl = landmark.exactCoordinates
                  ? googleMapsExactCoordinates(
                      landmark.exactCoordinates.lat,
                      landmark.exactCoordinates.lng
                    )
                  : null;
                const verifiedDirectionsUrl = landmark.exactCoordinates
                  ? googleMapsDirectionsToCoordinates(
                      landmark.exactCoordinates.lat,
                      landmark.exactCoordinates.lng
                    )
                  : landmark.verifiedDirectionsUrl;
                const indicativeSearchUrl =
                  !hasVerifiedPin &&
                  isNamedRoutable &&
                  landmark.mapsSearchQueryAr
                    ? googleMapsIndicativeSearch(landmark.mapsSearchQueryAr)
                    : null;

                const visitorDistanceKm =
                  userLocation && landmark.exactCoordinates
                    ? calculateDistanceKm(userLocation, landmark.exactCoordinates)
                    : null;

                const nearbyServices = getNearbyVerifiedServicesForLandmark(
                  landmark,
                  profile
                );

                const notAvailable =
                  locale === "ar"
                    ? "غير متاح — بانتظار التحقق الميداني"
                    : "Not available — pending field verification";

                return (
                  <>
                    {/* 3A. Full-Bleed Landmark Hero Photo & Title */}
                    <div className="relative h-[280px] w-full overflow-hidden sm:h-[360px] lg:h-[420px]">
                      <Image
                        src={coverPhoto}
                        alt={
                          landmark.mediaNotice
                            ? `${landmark.name[locale]} — ${landmark.mediaNotice[locale]}`
                            : landmark.name[locale]
                        }
                        fill
                        sizes="(max-width: 1220px) 100vw, 1220px"
                        quality={90}
                        priority
                        className="object-cover"
                        style={{
                          objectPosition:
                            landmark.photoObjectPosition ?? "50% 45%",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(6,14,12,0.25) 0%, rgba(6,14,12,0.08) 44%, rgba(6,14,12,0.68) 78%, #060E0C 100%)",
                        }}
                      />

                      {landmark.photoBadge && (
                        <div className="absolute start-4 top-4 rounded-full border border-white/25 bg-black/60 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-md">
                          {landmark.photoBadge[locale]}
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[#E5B869]/45 bg-[#081511]/80 px-3 py-0.5 text-xs font-bold text-[#F5D9A6]">
                            {landmark.category[locale]}
                          </span>
                          {landmark.historicalFacts && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/55 px-3 py-0.5 text-xs font-semibold text-white/90">
                              <BookOpen className="h-3.5 w-3.5 text-[#E5B869]" />
                              <span>{landmark.historicalFacts[locale]}</span>
                            </span>
                          )}
                        </div>

                        <h2
                          id="hub-governorate-title"
                          className="mt-2.5 font-arabicDisplay text-2xl font-black leading-tight text-white drop-shadow sm:text-4xl"
                        >
                          {landmark.name[locale]}
                        </h2>

                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#F5D9A6]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E5B869]" />
                          <span>
                            {landmark.area[locale]} •{" "}
                            {locale === "ar"
                              ? `محافظة ${profile.shortNameAr}`
                              : `${profile.shortNameEn} Governorate`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 3B. Two-Column Landmark Detail Body */}
                    <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:p-10">
                      {/* Main Editorial & Field Spec Column */}
                      <div className="space-y-6 lg:col-span-7">
                        {/* Image Disclaimer (e.g. Al-Sharif Fort artistic rain illustration) */}
                        {landmark.mediaNotice && (
                          <div className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
                            <strong className="text-amber-300">
                              {locale === "ar"
                                ? "توضيح الصورة: "
                                : "Image Notice: "}
                            </strong>
                            {landmark.mediaNotice[locale]}
                          </div>
                        )}

                        {/* Concise Summary */}
                        <section className="rounded-2xl border border-white/10 bg-[#0B1713]/85 p-5">
                          <h3 className="text-xs font-bold tracking-wider text-[#E5B869]">
                            {locale === "ar"
                              ? "نبذة عن المعلم"
                              : "About This Landmark"}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#F8F4EC]/90">
                            {landmark.summary[locale]}
                          </p>
                          {landmark.scheduleNote && (
                            <p className="mt-3 rounded-xl border border-[#12A4B5]/30 bg-[#08222B]/60 p-3 text-xs leading-relaxed text-[#C7F8FC]">
                              <strong className="text-[#7AEAF4]">
                                {locale === "ar"
                                  ? "المواعيد الموثقة: "
                                  : "Documented Schedule: "}
                              </strong>
                              {landmark.scheduleNote[locale]}
                            </p>
                          )}
                        </section>

                        {/* Warnings & Safety Alerts (Red Visual Emphasis) */}
                        <section
                          aria-label={
                            locale === "ar"
                              ? "التحذيرات وتنبيهات السلامة"
                              : "Warnings & Safety Alerts"
                          }
                          className="rounded-2xl border border-red-500/55 bg-red-950/45 p-5 shadow-[0_8px_28px_rgba(220,38,38,0.16)]"
                        >
                          <div className="flex items-center gap-2 text-sm font-bold text-red-400">
                            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                            <span>
                              {locale === "ar"
                                ? "التحذيرات وتنبيهات السلامة"
                                : "Warnings & Safety Alerts"}
                            </span>
                          </div>
                          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-red-100">
                            {landmark.safetyWarnings.map((warn, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                                <span>{warn[locale]}</span>
                              </li>
                            ))}
                          </ul>
                        </section>

                        {/* Road Condition, 4x4, Best Season, Accessibility & Visiting Details */}
                        <section className="grid gap-3.5 sm:grid-cols-2">
                          {/* Road & 4x4 */}
                          <div className="rounded-2xl border border-white/10 bg-[#0B1713]/85 p-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#E5B869]">
                              <Car className="h-4 w-4" />
                              <span>
                                {locale === "ar"
                                  ? "حالة الطريق والدفع الرباعي"
                                  : "Road Condition & 4x4"}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#F8F4EC]/85">
                              {landmark.roadCondition
                                ? landmark.roadCondition[locale]
                                : notAvailable}
                            </p>
                            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[11px] font-semibold">
                              <span className="text-white/65">
                                {locale === "ar" ? "الدفع الرباعي:" : "4x4 Vehicle:"}
                              </span>
                              <span
                                className={
                                  landmark.requires4x4 === true
                                    ? "text-amber-300"
                                    : landmark.requires4x4 === false
                                    ? "text-emerald-300"
                                    : "text-white/70"
                                }
                              >
                                {landmark.requires4x4 === true
                                  ? locale === "ar"
                                    ? "مطلوب / يُنصح به بشدة"
                                    : "Required / Strongly Advised"
                                  : landmark.requires4x4 === false
                                  ? locale === "ar"
                                    ? "غير مطلوب"
                                    : "Not required"
                                  : locale === "ar"
                                  ? "غير متاح"
                                  : "Not available"}
                              </span>
                            </div>
                          </div>

                          {/* Best Season & Visiting Time */}
                          <div className="rounded-2xl border border-white/10 bg-[#0B1713]/85 p-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {locale === "ar"
                                  ? "أفضل موسم ووقت للزيارة"
                                  : "Best Season & Visiting Time"}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#F8F4EC]/85">
                              <strong>
                                {locale === "ar" ? "الموسم: " : "Season: "}
                              </strong>
                              {landmark.bestSeason
                                ? landmark.bestSeason[locale]
                                : notAvailable}
                            </p>
                            <p className="mt-1.5 flex items-start gap-1 text-xs text-white/75">
                              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                              <span>
                                <strong>
                                  {locale === "ar" ? "الأوقات: " : "Hours: "}
                                </strong>
                                {landmark.visitingHours
                                  ? landmark.visitingHours[locale]
                                  : notAvailable}
                              </span>
                            </p>
                          </div>

                          {/* Wheelchair & Disability Accessibility */}
                          <div className="rounded-2xl border border-white/10 bg-[#0B1713]/85 p-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#6CE4F0]">
                              <Accessibility className="h-4 w-4" />
                              <span>
                                {locale === "ar"
                                  ? "إمكانية الوصول لذوي الإعاقة"
                                  : "Disability Accessibility"}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#F8F4EC]/85">
                              {landmark.wheelchairAccessibility
                                ? landmark.wheelchairAccessibility[locale]
                                : notAvailable}
                            </p>
                          </div>

                          {/* Entry Fees & Facilities */}
                          <div className="rounded-2xl border border-white/10 bg-[#0B1713]/85 p-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#F5D9A6]">
                              <Ticket className="h-4 w-4" />
                              <span>
                                {locale === "ar"
                                  ? "رسوم الدخول والمرافق"
                                  : "Entry Fee & Facilities"}
                              </span>
                            </div>
                            <p className="mt-2 text-xs text-[#F8F4EC]/85">
                              <strong>
                                {locale === "ar" ? "الرسوم: " : "Entry Fee: "}
                              </strong>
                              {landmark.entryFee
                                ? landmark.entryFee[locale]
                                : notAvailable}
                            </p>
                            {landmark.services && (
                              <p className="mt-1.5 text-xs text-white/75">
                                {landmark.services[locale]}
                              </p>
                            )}
                          </div>
                        </section>

                        {/* Nearby Services Actually Verified & Sorted by Distance */}
                        <section
                          aria-labelledby="landmark-nearby-services-heading"
                          className="rounded-2xl border border-white/12 bg-[#0A1714]/90 p-5"
                        >
                          <h3
                            id="landmark-nearby-services-heading"
                            className="font-arabicDisplay text-base font-bold text-[#F8F4EC]"
                          >
                            {locale === "ar"
                              ? "الخدمات القريبة فعلياً من المعلم (مرتبة حسب المسافة)"
                              : "Verified Nearby Services (Sorted by Distance)"}
                          </h3>

                          {nearbyServices.length > 0 ? (
                            <div className="mt-3 space-y-2.5">
                              {nearbyServices.map(({ facility, distanceKm }) => (
                                <div
                                  key={facility.id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-xs"
                                >
                                  <div>
                                    <div className="font-bold text-white">
                                      {facility.name[locale]}
                                    </div>
                                    <div className="text-[11px] text-white/65">
                                      {facility.locationLabel[locale]}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
                                      {distanceKm.toFixed(1)}{" "}
                                      {locale === "ar" ? "كم" : "km"}
                                    </span>
                                    {facility.exactCoordinates && (
                                      <a
                                        href={googleMapsDirectionsToCoordinates(
                                          facility.exactCoordinates.lat,
                                          facility.exactCoordinates.lng
                                        )}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-full border border-[#12A4B5]/45 bg-[#0B3B49]/60 px-3 py-1 text-[11px] font-bold text-[#C7F8FC] hover:bg-[#12A4B5] hover:text-[#051820]"
                                      >
                                        <Navigation className="h-3 w-3" />
                                        <span>
                                          {locale === "ar"
                                            ? "الاتجاهات"
                                            : "Directions"}
                                        </span>
                                      </a>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="mt-3 space-y-3">
                              <p className="rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-white/75">
                                {locale === "ar"
                                  ? "لا تتوفر حالياً منشآت خدمية بإحداثيات دقيقة موثقة لحساب المسافات الفعلية وترتيبها حول هذا المعلم (نمتنع عن عرض مسافات تقديرية غير موثقة). يمكنك البحث الاسترشادي عن الخدمات القريبة أو استعراض خدمات المحافظة أدناه:"
                                  : "No service facilities currently have verified exact coordinates to calculate and sort real distances around this landmark (we never display fabricated distances). Use the indicative nearby searches or browse governorate services below:"}
                              </p>

                              {/* Scoped Nearby Quick Search Pills + Level 2 Jumps */}
                              <div className="flex flex-wrap gap-2">
                                {GOVERNORATE_SERVICE_CATEGORIES.map((srv) => {
                                  const SrvIcon = SERVICE_ICONS[srv.id];
                                  return (
                                    <button
                                      key={srv.id}
                                      type="button"
                                      onClick={() => openLevel2(srv.id)}
                                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-[#F8F4EC]/90 transition hover:border-[#E5B869] hover:text-[#F5D9A6]"
                                    >
                                      <SrvIcon className="h-3.5 w-3.5 text-[#E5B869]" />
                                      <span>{srv.title[locale]}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </section>

                        {/* Documentary Sources & Separate Dates */}
                        <section className="rounded-2xl border border-white/10 bg-black/25 p-4 text-[11px] text-white/65">
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                            <span>
                              <strong>
                                {locale === "ar"
                                  ? "مراجعة المصادر المكتبية: "
                                  : "Documentary Review: "}
                              </strong>
                              <bdi dir="ltr">{landmark.documentaryReviewedAt}</bdi>
                            </span>
                            <span>
                              <strong>
                                {locale === "ar"
                                  ? "التحقق الميداني: "
                                  : "Field Verification: "}
                              </strong>
                              {landmark.fieldVerifiedAt ??
                                (locale === "ar"
                                  ? "لم يتم بعد"
                                  : "Not yet verified")}
                            </span>
                          </div>
                          {landmark.sourceLinks.length > 0 ? (
                            <div className="border-t border-white/10 pt-2.5">
                              <SourceCitationsList
                                sources={landmark.sourceLinks}
                                locale={locale}
                              />
                            </div>
                          ) : (
                            <div className="border-t border-white/10 pt-2 text-[10px]">
                              {landmark.source[locale]}
                            </div>
                          )}
                        </section>
                      </div>

                      {/* Sticky Side Action Column: Visitor Geolocation Distance + Google Maps Directions */}
                      <aside className="space-y-4 lg:col-span-5">
                        {/* Visitor Geolocation Consent Card */}
                        <div className="rounded-2xl border border-[#12A4B5]/35 bg-[#071A21]/90 p-5">
                          <div className="flex items-center gap-2 text-xs font-bold text-[#6CE4F0]">
                            <LocateFixed className="h-4 w-4" />
                            <span>
                              {locale === "ar"
                                ? "المسافة ومدة الوصول من موقعك"
                                : "Distance & ETA from Your Location"}
                            </span>
                          </div>

                          <p className="mt-2 text-xs leading-relaxed text-[#F8F4EC]/80">
                            {geoStatus === "granted" ? (
                              visitorDistanceKm !== null ? (
                                <span className="text-emerald-200">
                                  {locale === "ar"
                                    ? `المسافة المباشرة من موقعك إلى الإحداثيات الموثقة: ${visitorDistanceKm.toFixed(
                                        1
                                      )} كم. افتح خرائط Google لحساب مدة القيادة الفعلية وفق حالة المرور.`
                                    : `Direct distance from your location to verified coordinates: ${visitorDistanceKm.toFixed(
                                        1
                                      )} km. Open Google Maps for live driving ETA.`}
                                </span>
                              ) : locale === "ar" ? (
                                "تم استلام موافقتك وتحديد موقعك بنجاح، لكن الإحداثيات الدقيقة لهذا المعلم غير موثقة حالياً؛ لذلك نمتنع عن عرض مسافة قيادة أو مدة وصول تقديرية غير مؤكدة."
                              ) : (
                                "Your location consent is active, but exact pin coordinates for this landmark are not yet verified; we do not estimate unverified driving distances or ETA."
                              )
                            ) : geoStatus === "denied" ? (
                              locale === "ar"
                                ? "لم يتم منح إذن الموقع؛ يمكنك فتح الموقع عبر خرائط Google مباشرة لحساب المسار والمدة."
                                : "Location permission was declined; open Google Maps directly to compute route & ETA."
                            ) : geoStatus === "unsupported" ? (
                              locale === "ar"
                                ? "المتصفح الحالي لا يدعم خدمة تحديد الموقع الجغرافي."
                                : "Geolocation is not supported in this browser."
                            ) : locale === "ar" ? (
                              "بعد موافقتك على تحديد موقعك، يُعرض البُعد الفعلي للمعالم ذات الإحداثيات الموثقة دون أي أرقام تقديرية غير مؤكدة."
                            ) : (
                              "With your location consent, real distance is computed for landmarks with verified coordinates — zero guessed distances or ETA."
                            )}
                          </p>

                          {landmark.sourceReportedDistanceNote && (
                            <p className="mt-2.5 rounded-xl border border-white/10 bg-black/30 p-2.5 text-[11px] text-[#F5D9A6]/85">
                              <Info className="me-1 inline h-3.5 w-3.5 text-[#E5B869]" />
                              {landmark.sourceReportedDistanceNote[locale]}
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={handleRequestUserLocation}
                            disabled={geoStatus === "requesting"}
                            className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#12A4B5]/50 bg-[#12A4B5]/15 px-4 py-2.5 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820] disabled:opacity-60"
                          >
                            <LocateFixed className="h-4 w-4" />
                            <span>
                              {geoStatus === "requesting"
                                ? locale === "ar"
                                  ? "جاري تحديد موقعك..."
                                  : "Locating..."
                                : geoStatus === "granted"
                                ? locale === "ar"
                                  ? "تحديث موقعي الحالي"
                                  : "Refresh My Location"
                                : locale === "ar"
                                ? "أوافق على تحديد موقعي لحساب المسافة"
                                : "Allow My Location for Distance"}
                            </span>
                          </button>
                        </div>

                        {/* Google Maps Directions / Indicative Search Box */}
                        <div className="rounded-2xl border border-[#E5B869]/35 bg-[#0D1A15]/95 p-5">
                          <h3 className="text-xs font-bold text-[#E5B869]">
                            {locale === "ar"
                              ? "الموقع والاتجاهات عبر خرائط Google"
                              : "Location & Google Maps Directions"}
                          </h3>

                          <div className="mt-2 text-[11px] text-white/70">
                            <strong>
                              {locale === "ar"
                                ? "الإحداثيات الدقيقة: "
                                : "Exact Coordinates: "}
                            </strong>
                            {landmark.exactCoordinates ? (
                              <bdi dir="ltr" className="font-mono text-emerald-300">
                                {landmark.exactCoordinates.lat.toFixed(5)},{" "}
                                {landmark.exactCoordinates.lng.toFixed(5)}
                              </bdi>
                            ) : (
                              <span>
                                {locale === "ar"
                                  ? "غير متاحة حالياً (نطاق عام فقط)"
                                  : "Not available (general area only)"}
                              </span>
                            )}
                          </div>

                          <div className="mt-4 space-y-2.5">
                            {verifiedMapsUrl && verifiedDirectionsUrl ? (
                              <>
                                <a
                                  href={verifiedDirectionsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#E5B869] px-4 py-2.5 text-xs font-bold text-[#08100D] shadow-[0_10px_28px_rgba(229,184,105,0.28)] transition hover:bg-[#F7E0B5]"
                                >
                                  <Navigation className="h-4 w-4" />
                                  <span>
                                    {locale === "ar"
                                      ? "الاتجاهات عبر خرائط Google"
                                      : "Directions via Google Maps"}
                                  </span>
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                                <a
                                  href={verifiedMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F8F4EC] transition hover:border-[#E5B869]"
                                >
                                  <MapPin className="h-4 w-4 text-[#E5B869]" />
                                  <span>
                                    {locale === "ar"
                                      ? "عرض الدبوس الموثق"
                                      : "View Verified Pin"}
                                  </span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </>
                            ) : indicativeSearchUrl ? (
                              <>
                                <a
                                  href={indicativeSearchUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#E5B869] px-4 py-2.5 text-xs font-bold text-[#08100D] shadow-[0_10px_28px_rgba(229,184,105,0.25)] transition hover:bg-[#F7E0B5]"
                                >
                                  <Navigation className="h-4 w-4 shrink-0" />
                                  <span>
                                    {locale === "ar"
                                      ? "الاتجاهات والبحث عبر خرائط Google (استرشادي)"
                                      : "Open on Google Maps (Indicative Search)"}
                                  </span>
                                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                </a>
                                <p className="text-[10px] leading-relaxed text-amber-200/80">
                                  {locale === "ar"
                                    ? "تنبيه: هذا رابط بحث استرشادي باسم المعلم والمحافظة وليس إحداثية ميدانية موثقة بعد."
                                    : "Notice: Indicative search by landmark & governorate name; exact pin coordinates are pending verification."}
                                </p>
                              </>
                            ) : (
                              <div className="rounded-xl border border-white/10 bg-black/30 p-3.5 text-center text-xs leading-relaxed text-white/70">
                                {locale === "ar"
                                  ? "محتوى ثقافي أو تاريخي مرجعي غير قابل للتوجيه كنقطة زيارة مفتوحة قبل التحقق الميداني."
                                  : "Cultural/historical reference only — map routing withheld pending field verification."}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Contextual AI Button for this Landmark */}
                        <button
                          type="button"
                          onClick={() =>
                            onAskAi(
                              locale === "ar"
                                ? `أخبرني عن ${landmark.name.ar} في ${profile.shortNameAr}`
                                : `Tell me about ${landmark.name.en} in ${profile.shortNameEn}`
                            )
                          }
                          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#E5B869]/35 bg-gradient-to-r from-[#0D2018] to-[#08242E] px-4 py-3 text-xs font-bold text-[#F5D9A6] transition hover:border-[#E5B869] hover:brightness-110"
                        >
                          <Sparkles className="h-4 w-4 text-[#E5B869]" />
                          <span>
                            {locale === "ar"
                              ? `اسأل المرشد الذكي عن هذا المعلم`
                              : `Ask AI Guide About This Landmark`}
                          </span>
                        </button>
                      </aside>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
