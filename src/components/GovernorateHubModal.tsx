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
  ServiceCategoryId,
  VerifiedAttractionItem,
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
import { GeoPoint, calculateDistanceKm } from "@/lib/geoMath";
import {
  SamtahSource,
  getLocalizedPublisherName,
} from "@/data/samtahVerifiedData";

interface GovernorateHubModalProps {
  governorate: Governorate | null;
  /** Optional landmark ID to open directly in Landmark Detail View (e.g., from Featured Attractions or AI Guide) */
  initialLandmarkId?: string | null;
  locale: Locale;
  reducedMotion: boolean;
  onClose: () => void;
  onAskAi: (prompt?: string) => void;
}

type HubViewState =
  | { level: "overview" }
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

export function GovernorateHubModal({
  governorate,
  initialLandmarkId = null,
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
  const [placesApiReady, setPlacesApiReady] = useState<boolean | null>(null);
  const [serviceStatusNotice, setServiceStatusNotice] = useState<{
    tone: "info" | "error";
    text: string;
  } | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Lightweight status probe to check if GOOGLE_PLACES_API_KEY is active on the server
  useEffect(() => {
    if (!governorate) return;
    let active = true;
    setServiceStatusNotice(null);
    fetch("/api/governorate-services?mode=status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { placesApiConfigured?: boolean } | null) => {
        if (active && data) {
          setPlacesApiReady(Boolean(data.placesApiConfigured));
        }
      })
      .catch(() => {
        if (active) setPlacesApiReady(false);
      });
    return () => {
      active = false;
    };
  }, [governorate]);

  // Sync initial view whenever governorate or deep-link landmark changes
  useEffect(() => {
    if (!governorate) return;
    if (initialLandmarkId) {
      setView({ level: "landmark", landmarkId: initialLandmarkId });
    } else {
      setView({ level: "overview" });
    }
  }, [governorate, initialLandmarkId]);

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
  const openLevel3 = (landmarkId: string) =>
    setView({ level: "landmark", landmarkId });

  const governorateMapsLabelAr =
    profile.governorateId === "farasan-islands"
      ? "جزر فرسان"
      : `محافظة ${profile.shortNameAr}`;

  const buildShortlistEndpoint = (
    serviceId: ServiceCategoryId,
    redirect = true
  ) =>
    `/api/governorate-services?governorateId=${encodeURIComponent(
      profile.governorateId
    )}&serviceId=${encodeURIComponent(serviceId)}${
      redirect ? "&redirect=1" : ""
    }`;

  const handleServiceCardClick = async (
    e: React.MouseEvent<HTMLAnchorElement>,
    serviceId: ServiceCategoryId
  ) => {
    // When Places API key is configured on the server, let the native <a target="_blank">
    // hit `/api/governorate-services?...&redirect=1` directly for instant 302 redirect
    // to `https://www.google.com/maps/@?api=1&map_action=shortlist&place_ids=...`
    // (zero popup blockers on desktop & native Maps app launch on mobile!).
    if (placesApiReady === true) {
      setServiceStatusNotice(null);
      return;
    }

    // If Places API key is not configured yet (or still probing), check JSON status
    // cleanly without substituting an unbounded general text search.
    e.preventDefault();
    try {
      const res = await fetch(buildShortlistEndpoint(serviceId, false));
      const data = (await res.json()) as {
        status?: string;
        shortlistUrl?: string;
        messageAr?: string;
        messageEn?: string;
      };
      if (data.status === "ok" && data.shortlistUrl) {
        setPlacesApiReady(true);
        setServiceStatusNotice(null);
        window.open(data.shortlistUrl, "_blank", "noopener,noreferrer");
        return;
      }
      setServiceStatusNotice({
        tone: data.status === "no_verified_places_in_boundary" ? "info" : "error",
        text:
          locale === "ar"
            ? data.messageAr ??
              "يلزم تفعيل GOOGLE_PLACES_API_KEY لفتح قائمة المنشآت المصفّاة داخل حدود المحافظة عبر map_action=shortlist."
            : data.messageEn ??
              "GOOGLE_PLACES_API_KEY is required to fetch polygon-filtered Place IDs and open Google Maps via map_action=shortlist.",
      });
    } catch {
      setServiceStatusNotice({
        tone: "error",
        text:
          locale === "ar"
            ? "تعذر الاتصال بخدمة التصفية الجغرافية؛ لا يُستخدم البحث النصي العام كبديل محصور جغرافياً."
            : "Could not reach the geospatial filter endpoint; general text search is not used as a bounded substitute.",
      });
    }
  };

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

  const activeLandmark =
    view.level === "landmark"
      ? allProfileLandmarks.find((l) => l.id === view.landmarkId) ??
        profile.landmarks[0] ??
        null
      : null;

  const locationMapsUrl = googleMapsSearch("", governorateMapsLabelAr);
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
                  {activeLandmark?.name[locale]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={locale === "ar" ? "المرشد الذكي" : "AI Guide"}
                onClick={() =>
                  onAskAi(
                    activeLandmark
                      ? locale === "ar"
                        ? `أخبرني عن ${activeLandmark.name.ar}`
                        : `Tell me about ${activeLandmark.name.en}`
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
                        ? "فتح مباشر على خرائط Google بمنشآت مصفّاة داخل الحدود الإدارية (GeoJSON + Point-in-Polygon)"
                        : "Direct Google Maps shortlist filtered strictly inside official GeoJSON governorate boundaries"}
                    </span>
                  </div>

                  {serviceStatusNotice && (
                    <div
                      role="status"
                      data-service-status-notice="true"
                      className={`mb-4 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                        serviceStatusNotice.tone === "error"
                          ? "border-red-500/45 bg-red-950/40 text-red-100"
                          : "border-[#E5B869]/40 bg-[#E5B869]/10 text-[#F5D9A6]"
                      }`}
                    >
                      {serviceStatusNotice.text}
                    </div>
                  )}

                  {/* Responsive Grid: 2 cols Mobile, 4 cols Tablet/iPad & Desktop — Direct Polygon-Filtered Shortlist Links */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {GOVERNORATE_SERVICE_CATEGORIES.map((service) => {
                      const Icon = SERVICE_ICONS[service.id];
                      const shortlistEndpoint = buildShortlistEndpoint(
                        service.id,
                        true
                      );

                      const iconColor =
                        service.accentTone === "rose"
                          ? "text-rose-300"
                          : service.accentTone === "marine"
                          ? "text-[#6CE4F0]"
                          : service.accentTone === "emerald"
                          ? "text-emerald-300"
                          : "text-[#F5D9A6]";

                      return (
                        <a
                          key={service.id}
                          href={shortlistEndpoint}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => handleServiceCardClick(e, service.id)}
                          data-service-icon={service.id}
                          data-service-governorate={profile.governorateId}
                          aria-label={
                            locale === "ar"
                              ? `${service.title.ar} داخل حدود ${governorateMapsLabelAr} — فتح عبر Google Maps Shortlist`
                              : `${service.title.en} inside ${profile.shortNameEn} boundaries — Open Google Maps Shortlist`
                          }
                          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0B1713]/85 p-4 text-start transition duration-300 hover:-translate-y-0.5 hover:border-[#E5B869]/65 hover:bg-[#10231C] hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-black/35 ${iconColor} transition duration-300 group-hover:scale-105 group-hover:border-[#E5B869]/50`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>

                            <ExternalLink
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0 text-white/45 transition duration-300 group-hover:text-[#E5B869]"
                            />
                          </div>

                          <div className="mt-3.5">
                            <div className="text-xs font-bold leading-snug text-[#F8F4EC] group-hover:text-[#F5D9A6] sm:text-sm">
                              {service.title[locale]}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#F8F4EC]/58">
                              {service.subtitle[locale]}
                            </div>
                          </div>
                        </a>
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
              INDEPENDENT LANDMARK DETAIL PAGE VIEW (Remains inside the website)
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

                              {/* Direct Polygon-Filtered Google Maps Shortlist Chips for Nearby Services */}
                              {serviceStatusNotice && (
                                <div
                                  role="status"
                                  className="rounded-xl border border-red-500/45 bg-red-950/40 px-3.5 py-2.5 text-xs leading-relaxed text-red-100"
                                >
                                  {serviceStatusNotice.text}
                                </div>
                              )}
                              <div className="flex flex-wrap gap-2">
                                {GOVERNORATE_SERVICE_CATEGORIES.map((srv) => {
                                  const SrvIcon = SERVICE_ICONS[srv.id];
                                  return (
                                    <a
                                      key={srv.id}
                                      href={buildShortlistEndpoint(srv.id, true)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) =>
                                        handleServiceCardClick(e, srv.id)
                                      }
                                      data-nearby-service-link={srv.id}
                                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-[#F8F4EC]/90 transition hover:border-[#E5B869] hover:text-[#F5D9A6]"
                                    >
                                      <SrvIcon className="h-3.5 w-3.5 text-[#E5B869]" />
                                      <span>{srv.title[locale]}</span>
                                      <ExternalLink
                                        aria-hidden="true"
                                        className="h-3 w-3 opacity-60"
                                      />
                                    </a>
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
