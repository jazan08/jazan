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
  Mountain,
  Landmark,
  Calendar,
  Utensils,
  ShoppingBag,
  Trees,
  Pill,
  Fuel,
  ShieldCheck,
  AlertCircle,
  Car,
  Accessibility,
  Clock,
  Ticket,
  LocateFixed,
  Phone,
  Globe,
  Archive,
  Compass,
} from "lucide-react";
import { Governorate, Locale } from "@/data/jazanData";
import {
  GOVERNORATE_HUB_PROFILES,
  GOVERNORATE_SERVICE_CATEGORIES,
  GovernorateHubProfile,
  ServiceCategoryId,
  VerifiedAttractionItem,
} from "@/data/governorateHubData";
import { getGovernorateHero } from "@/data/governorateHeroes";
import {
  EventCategory,
  OFFICIAL_EVENT_SOURCES,
  classifyEventLifecycle,
  getGovernorateEventsByCategory,
} from "@/data/jazanEvents";
import {
  buildGovernorateDestination,
  googleMapsDirections,
  googleMapsDirectionsToCoordinates,
  googleMapsExactCoordinates,
  googleMapsSearch,
} from "@/lib/googleMaps";
import {
  ADMINISTRATIVE_BOUNDARIES,
  GeoPoint,
  calculateDistanceKm,
  isPointInsideAdministrativeBoundary,
} from "@/lib/geoBoundaries";

interface GovernorateHubModalProps {
  governorate: Governorate | null;
  locale: Locale;
  reducedMotion: boolean;
  onClose: () => void;
  onAskAi: (prompt?: string) => void;
}

const CATEGORY_ICONS: Record<
  ServiceCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  location: MapPin,
  hotels: Building2,
  hospitals: Hospital,
  "health-centers": Stethoscope,
  "tourist-attractions": Mountain,
  "heritage-sites": Landmark,
  events: Calendar,
  restaurants: Utensils,
  souqs: ShoppingBag,
  parks: Trees,
  pharmacies: Pill,
  "fuel-public-services": Fuel,
};

function AttractionCard({
  item,
  profile,
  locale,
  userLocation,
}: {
  item: VerifiedAttractionItem;
  profile: GovernorateHubProfile;
  locale: Locale;
  userLocation: GeoPoint | null;
}) {
  const boundary = ADMINISTRATIVE_BOUNDARIES[profile.governorateId];
  const containment =
    item.exactCoordinates && boundary
      ? isPointInsideAdministrativeBoundary(item.exactCoordinates, boundary)
      : "boundary_pending_geojson";

  const distanceKm =
    userLocation && item.exactCoordinates
      ? calculateDistanceKm(userLocation, item.exactCoordinates)
      : null;

  const mapsUrl = item.exactCoordinates
    ? googleMapsExactCoordinates(
        item.exactCoordinates.lat,
        item.exactCoordinates.lng
      )
    : googleMapsSearch(item.mapsSearchQueryAr, profile.shortNameAr);

  const directionsUrl = item.exactCoordinates
    ? googleMapsDirectionsToCoordinates(
        item.exactCoordinates.lat,
        item.exactCoordinates.lng
      )
    : googleMapsDirections(
        buildGovernorateDestination(profile.shortNameAr, item.name.ar)
      );

  const pendingLabel =
    locale === "ar" ? "بانتظار التوثيق الميداني" : "Pending official verification";

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0B1713]/90 text-[#F8F4EC] shadow-lg transition hover:border-[#E5B869]/45">
      {/* Authentic Photo Strip (Rendered ONLY when verified/approved photo exists) */}
      {item.photos.length > 0 && (
        <div className="relative h-48 w-full overflow-hidden border-b border-white/10">
          <Image
            src={item.photos[0]}
            alt={item.name[locale]}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            quality={85}
            className="object-cover"
            style={{ objectPosition: "50% 42%" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1713] via-transparent to-black/20" />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Badges */}
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-[#E5B869]/35 bg-[#E5B869]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5D9A6]">
              {item.category[locale]}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              {containment === "inside_governorate"
                ? locale === "ar"
                  ? "داخل حدود المحافظة (موثق)"
                  : "Inside Governorate (Verified)"
                : item.boundaryProximity === "within_governorate"
                ? locale === "ar"
                  ? `ضمن نطاق ${profile.shortNameAr}`
                  : `Within ${profile.shortNameEn}`
                : locale === "ar"
                ? "قريب من المحافظة"
                : "Nearby Governorate"}
            </span>
          </div>

          <h4 className="font-arabicDisplay text-lg font-bold text-[#F8F4EC]">
            {item.name[locale]}
          </h4>
          <p className="mt-2 text-xs leading-relaxed text-[#F8F4EC]/78">
            {item.summary[locale]}
          </p>

          {/* Structured Transparent Spec Grid (Zero Guesswork) */}
          <div className="mt-4 grid gap-2 rounded-xl border border-white/10 bg-black/30 p-3.5 text-[11px] sm:grid-cols-2">
            <div>
              <span className="font-semibold text-[#E5B869]">
                {locale === "ar" ? "الإحداثيات الدقيقة: " : "Exact Coordinates: "}
              </span>
              {item.exactCoordinates ? (
                <bdi dir="ltr" className="font-mono text-emerald-300">
                  {item.exactCoordinates.lat.toFixed(5)},{" "}
                  {item.exactCoordinates.lng.toFixed(5)}
                </bdi>
              ) : (
                <span className="text-white/60">{pendingLabel}</span>
              )}
            </div>

            <div>
              <span className="font-semibold text-[#E5B869]">
                {locale === "ar" ? "المسافة والمدة: " : "Distance & ETA: "}
              </span>
              {distanceKm !== null ? (
                <span className="text-teal-200">
                  {distanceKm.toFixed(1)} {locale === "ar" ? "كم" : "km"}
                  {item.estimatedDuration
                    ? ` • ${item.estimatedDuration[locale]}`
                    : ""}
                </span>
              ) : (
                <span className="text-white/60">
                  {locale === "ar"
                    ? "تُحسب عبر خرائط Google أو عند توثيق الإحداثيات"
                    : "Calculated via Google Maps once exact pin is verified"}
                </span>
              )}
            </div>

            <div className="flex items-start gap-1.5">
              <Car className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5B869]" />
              <span>
                <strong>{locale === "ar" ? "الطريق: " : "Road: "}</strong>
                {item.roadCondition ? item.roadCondition[locale] : pendingLabel}
                {item.requires4x4 !== null && (
                  <>
                    {" • "}
                    <strong>{locale === "ar" ? "دفع رباعي: " : "4x4: "}</strong>
                    {item.requires4x4
                      ? locale === "ar"
                        ? "مطلوب"
                        : "Required"
                      : locale === "ar"
                      ? "غير مطلوب"
                      : "Not required"}
                  </>
                )}
              </span>
            </div>

            <div className="flex items-start gap-1.5">
              <Accessibility className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#12A4B5]" />
              <span>
                <strong>{locale === "ar" ? "ذوو الإعاقة: " : "Accessibility: "}</strong>
                {item.wheelchairAccessibility
                  ? item.wheelchairAccessibility[locale]
                  : pendingLabel}
              </span>
            </div>

            <div className="flex items-start gap-1.5">
              <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <span>
                <strong>{locale === "ar" ? "رسوم الدخول: " : "Entry Fee: "}</strong>
                {item.entryFee ? item.entryFee[locale] : pendingLabel}
              </span>
            </div>

            <div className="flex items-start gap-1.5">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>
                <strong>{locale === "ar" ? "أوقات الزيارة: " : "Hours: "}</strong>
                {item.visitingHours ? item.visitingHours[locale] : pendingLabel}
              </span>
            </div>

            <div className="sm:col-span-2">
              <span className="font-semibold text-[#E5B869]">
                {locale === "ar" ? "الخدمات والمرافق: " : "Facilities: "}
              </span>
              <span className="text-white/75">
                {item.services ? item.services[locale] : pendingLabel}
              </span>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[10px] text-white/55">
              <span>
                <strong>{locale === "ar" ? "أفضل موسم: " : "Best Season: "}</strong>
                {item.bestSeason ? item.bestSeason[locale] : pendingLabel}
              </span>
              <span>
                <strong>{locale === "ar" ? "آخر تحقق: " : "Last verified: "}</strong>
                <bdi dir="ltr">{item.lastVerifiedDate}</bdi>
              </span>
            </div>

            <div className="sm:col-span-2 text-[10px] text-white/55">
              <strong>{locale === "ar" ? "المصدر: " : "Source: "}</strong>
              {item.source[locale]}
            </div>
          </div>
        </div>

        {/* Google Maps & Directions Actions */}
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E5B869]/40 bg-[#E5B869]/15 px-3 py-2 text-xs font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>{locale === "ar" ? "خرائط Google" : "Google Maps"}</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#12A4B5]/40 bg-[#0B3B49]/55 px-3 py-2 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>{locale === "ar" ? "الاتجاهات" : "Directions"}</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function GovernorateHubModal({
  governorate,
  locale,
  reducedMotion,
  onClose,
  onAskAi,
}: GovernorateHubModalProps) {
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategoryId>("tourist-attractions");
  const [activeEventTab, setActiveEventTab] = useState<EventCategory>("current");
  const [userLocation, setUserLocation] = useState<GeoPoint | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const hotelsRef = useRef<HTMLElement | null>(null);
  const healthcareRef = useRef<HTMLElement | null>(null);
  const attractionsRef = useRef<HTMLElement | null>(null);
  const heritageRef = useRef<HTMLElement | null>(null);
  const eventsRef = useRef<HTMLElement | null>(null);
  const categoryDetailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!governorate) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [governorate, onClose]);

  if (!governorate) return null;

  const profile = GOVERNORATE_HUB_PROFILES[governorate.id];
  if (!profile) return null;

  const heroConfig = getGovernorateHero(governorate.id);
  const selectedCategorySpec =
    GOVERNORATE_SERVICE_CATEGORIES.find((c) => c.id === activeCategory) ??
    GOVERNORATE_SERVICE_CATEGORIES[0];

  const handleRequestUserLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoMessage(
        locale === "ar"
          ? "المتصفح لا يدعم تحديد الموقع تلقائياً."
          : "Geolocation is not supported in this browser."
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoMessage(
          locale === "ar"
            ? "تم تفعيل موقعك لحساب المسافات للمعالم ذات الإحداثيات الدقيقة."
            : "Your location is active for calculating distances to verified coordinates."
        );
      },
      () => {
        setGeoMessage(
          locale === "ar"
            ? "لم يتم منح إذن الموقع؛ يمكنك استخدام زر الاتجاهات على خرائط Google مباشرة."
            : "Location permission declined; use Google Maps Directions directly."
        );
      },
      { timeout: 8000 }
    );
  };

  const handleCategoryClick = (cat: (typeof GOVERNORATE_SERVICE_CATEGORIES)[number]) => {
    setActiveCategory(cat.id);
    const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";
    if (cat.sectionTarget === "hotels") {
      hotelsRef.current?.scrollIntoView({ behavior, block: "start" });
    } else if (cat.sectionTarget === "healthcare") {
      healthcareRef.current?.scrollIntoView({ behavior, block: "start" });
    } else if (cat.sectionTarget === "attractions") {
      attractionsRef.current?.scrollIntoView({ behavior, block: "start" });
    } else if (cat.sectionTarget === "heritage") {
      heritageRef.current?.scrollIntoView({ behavior, block: "start" });
    } else if (cat.sectionTarget === "events") {
      eventsRef.current?.scrollIntoView({ behavior, block: "start" });
    } else {
      categoryDetailRef.current?.scrollIntoView({ behavior, block: "nearest" });
    }
  };

  const eventsInTab = getGovernorateEventsByCategory(
    profile.governorateId,
    activeEventTab
  );

  const eventTabs: Array<{ id: EventCategory; label: { ar: string; en: string } }> = [
    { id: "today", label: { ar: "فعاليات اليوم", en: "Today" } },
    { id: "current", label: { ar: "الفعاليات الحالية", en: "Current" } },
    { id: "upcoming", label: { ar: "الفعاليات القادمة", en: "Upcoming" } },
    { id: "seasonal", label: { ar: "المهرجانات الموسمية", en: "Seasonal" } },
    { id: "heritage_cultural", label: { ar: "تراثية وثقافية", en: "Heritage & Culture" } },
    { id: "family", label: { ar: "عائلية", en: "Family" } },
    { id: "archive", label: { ar: "الأرشيف", en: "Archive" } },
  ];

  const locationMapsUrl = googleMapsSearch("محافظة", profile.shortNameAr);
  const directionsMapsUrl = googleMapsDirections(profile.mapsLocationQueryAr);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-0 backdrop-blur-md sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hub-governorate-title"
      onClick={onClose}
    >
      <div
        className={`relative flex h-full w-full max-w-[1220px] flex-col overflow-hidden bg-[#060E0C] text-[#F8F4EC] shadow-[0_30px_100px_rgba(0,0,0,0.8)] sm:max-h-[94vh] sm:rounded-3xl sm:border sm:border-[#E5B869]/30 ${
          reducedMotion ? "" : "animate-attraction-reveal"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Full Governorate Hub Container */}
        <div className="flex-1 overflow-y-auto">
          {/* ==================== 1. CINEMATIC GOVERNORATE HERO (SECTION 13) ==================== */}
          <div className="relative h-[360px] w-full overflow-hidden sm:h-[430px] lg:h-[480px]">
            {/* Lazy-loaded ONLY when this Governorate Hub opens; Next.js auto-serves WebP/AVIF */}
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

            {/* Soft Bottom Merge Gradient ONLY — preserves vibrant sky, heritage masonry & white jasmine! */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,14,12,0.22) 0%, rgba(6,14,12,0.02) 44%, rgba(6,14,12,0.34) 76%, #060E0C 100%)",
              }}
            />

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={locale === "ar" ? "إغلاق دليل المحافظة" : "Close governorate guide"}
              className="absolute end-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-md transition hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#08100D]"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Hero Bottom Title, Classification & Primary Map Actions */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 lg:p-10">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/45 bg-[#081511]/70 px-3.5 py-1 text-xs font-bold text-[#F5D9A6] backdrop-blur-md">
                    <Compass className="h-3.5 w-3.5 text-[#E5B869]" />
                    <span>{profile.geographicClassification[locale]}</span>
                  </span>

                  <h2
                    id="hub-governorate-title"
                    className="mt-3 font-arabicDisplay text-4xl font-black leading-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)] sm:text-5xl lg:text-6xl"
                  >
                    {locale === "ar"
                      ? `محافظة ${profile.shortNameAr}`
                      : `${profile.shortNameEn} Governorate`}
                  </h2>

                  <p className="mt-1.5 font-arabicSerif text-lg text-[#F5D9A6] drop-shadow sm:text-xl">
                    {governorate.tagline[locale]}
                  </p>
                </div>

                {/* Primary Google Maps & Directions Hero Buttons */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={locationMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E5B869] px-5 py-2.5 text-xs font-bold text-[#08100D] shadow-[0_10px_30px_rgba(229,184,105,0.3)] transition hover:bg-[#F7E0B5] sm:text-sm"
                  >
                    <MapPin className="h-4 w-4" />
                    <span>
                      {locale === "ar"
                        ? "موقع المحافظة على خرائط Google"
                        : "Governorate on Google Maps"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <a
                    href={directionsMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#12A4B5]/55 bg-[#0B3B49]/75 px-5 py-2.5 text-xs font-bold text-[#E6FAFC] backdrop-blur-md transition hover:bg-[#12A4B5] hover:text-[#051820] sm:text-sm"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>
                      {locale === "ar" ? "الاتجاهات من موقعي" : "Directions from Me"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onAskAi()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-black/50 px-4 py-2.5 text-xs font-bold text-[#F8F4EC] backdrop-blur-md transition hover:border-[#E5B869] hover:text-[#F5D9A6] sm:text-sm"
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

          {/* ==================== MAIN CONTENT BODY ==================== */}
          <div className="space-y-12 p-5 sm:p-8 lg:p-10">
            {/* Concise Intro + Boundary Clarity & Optional User Geolocation */}
            <section className="grid gap-4 rounded-2xl border border-white/10 bg-[#0B1713]/75 p-5 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <p className="text-sm leading-relaxed text-[#F8F4EC]/88 sm:text-base">
                  {profile.shortIntro[locale]}
                </p>
                <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#F5D9A6]/80">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5B869]" />
                  <span>
                    {locale === "ar"
                      ? `جميع روابط البحث مرتبطة حصراً بمحافظة ${profile.shortNameAr} ومنطقة جازان، مع مراعاة أن نتائج البحث العامة في خرائط Google استرشادية وقد تشمل مواقع قريبة خارج الحدود الإدارية الدقيقة.`
                      : `All search links are scoped to ${profile.shortNameEn}, Jazan Region. General Google Maps searches are indicative and may include nearby results outside exact administrative borders.`}
                  </span>
                </p>
              </div>

              <div className="flex flex-col items-start gap-2 lg:col-span-4 lg:items-end">
                <button
                  type="button"
                  onClick={handleRequestUserLocation}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F8F4EC] transition hover:border-[#E5B869] hover:text-[#F5D9A6]"
                >
                  <LocateFixed className="h-4 w-4 text-[#12A4B5]" />
                  <span>
                    {userLocation
                      ? locale === "ar"
                        ? "تم تفعيل موقعك الحالي"
                        : "Your Location Active"
                      : locale === "ar"
                      ? "تفعيل موقعي لحساب المسافة"
                      : "Enable My Location for Distance"}
                  </span>
                </button>
                {geoMessage && (
                  <p className="text-[11px] text-[#12A4B5]">{geoMessage}</p>
                )}
              </div>
            </section>

            {/* ==================== 2. 12-CATEGORY TOURISM & SERVICES GRID ==================== */}
            <section aria-labelledby="hub-services-grid-title">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="text-xs font-bold tracking-wider text-[#E5B869]">
                    {locale === "ar"
                      ? "الدليل السياحي والخدمي الشامل"
                      : "Tourism & Services Directory"}
                  </span>
                  <h3
                    id="hub-services-grid-title"
                    className="mt-1 font-arabicDisplay text-2xl font-extrabold text-[#F8F4EC] sm:text-3xl"
                  >
                    {locale === "ar"
                      ? `خدمات ومعالم محافظة ${profile.shortNameAr}`
                      : `${profile.shortNameEn} Services & Categories`}
                  </h3>
                </div>
                <span className="text-xs text-[#F8F4EC]/60">
                  {locale === "ar"
                    ? "اختر أي قسم لاستعراض البيانات الموثقة أو البحث على خرائط Google"
                    : "Select any category for verified listings or Google Maps search"}
                </span>
              </div>

              {/* Responsive Grid: 2 columns Mobile, 3 columns Tablet, 4 columns Desktop */}
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {GOVERNORATE_SERVICE_CATEGORIES.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat.id];
                  const isActive = activeCategory === cat.id;
                  const iconColor =
                    cat.accentTone === "rose"
                      ? "text-rose-300"
                      : cat.accentTone === "marine"
                      ? "text-[#6CE4F0]"
                      : cat.accentTone === "emerald"
                      ? "text-emerald-300"
                      : "text-[#F5D9A6]";

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat)}
                      aria-pressed={isActive}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 text-start transition duration-300 ${
                        isActive
                          ? "border-[#E5B869] bg-[#10241C] shadow-[0_10px_30px_rgba(229,184,105,0.16)]"
                          : "border-white/12 bg-[#0B1713]/80 hover:-translate-y-0.5 hover:border-[#E5B869]/55 hover:bg-[#0E1E18]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-black/35 ${iconColor} transition group-hover:scale-105`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 text-white/35 transition group-hover:text-[#E5B869]" />
                      </div>

                      <div className="mt-3.5">
                        <div className="text-xs font-bold leading-snug text-[#F8F4EC] sm:text-sm">
                          {cat.title[locale]}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#F8F4EC]/60">
                          {cat.subtitle[locale]}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Category Action Bar (Verified Count + Direct Scoped Google Maps Link) */}
              <div
                ref={categoryDetailRef}
                className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5B869]/35 bg-gradient-to-r from-[#0D2018] via-[#0A1814] to-[#08222C] p-4 sm:p-5"
              >
                <div>
                  <div className="text-xs font-bold text-[#E5B869]">
                    {selectedCategorySpec.title[locale]} —{" "}
                    {locale === "ar"
                      ? `محافظة ${profile.shortNameAr}`
                      : profile.shortNameEn}
                  </div>
                  <p className="mt-1 text-xs text-[#F8F4EC]/80">
                    {selectedCategorySpec.id === "tourist-attractions"
                      ? locale === "ar"
                        ? `يتوفر ${profile.touristAttractions.length} سجل سياحي موثق مبدئياً أدناه، ويمكنك فتح المزيد مباشرة على خرائط Google.`
                        : `${profile.touristAttractions.length} documented entries shown below, plus live Google Maps exploration.`
                      : selectedCategorySpec.id === "heritage-sites"
                      ? locale === "ar"
                        ? `يتوفر ${profile.heritageSites.length} سجل تراثي أدناه مع التوثيق، وزر للبحث الموسع على خرائط Google.`
                        : `${profile.heritageSites.length} heritage entries below, plus expanded Google Maps search.`
                      : locale === "ar"
                      ? "البيانات التفصيلية للمنشآت داخل هذا القسم قيد التوثيق الرسمي؛ يمكنك الاستعراض الفوري عبر خرائط Google ضمن نطاق المحافظة."
                      : "Verified facility records for this category are being onboarded; explore live scoped results on Google Maps."}
                  </p>
                </div>

                <a
                  href={googleMapsSearch(
                    selectedCategorySpec.mapsQueryAr,
                    profile.shortNameAr
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E5B869] px-5 py-2.5 text-xs font-bold text-[#08100D] transition hover:bg-[#F7E0B5]"
                >
                  <MapPin className="h-4 w-4" />
                  <span>
                    {locale === "ar"
                      ? "عرض المزيد على خرائط Google"
                      : "View More on Google Maps"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </section>

            {/* ==================== 3. TOURIST ATTRACTIONS SECTION ==================== */}
            <section ref={attractionsRef} className="scroll-mt-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-300">
                    {locale === "ar" ? "الأماكن السياحية" : "Tourist Attractions"}
                  </span>
                  <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                    {locale === "ar"
                      ? `أهم المعالم السياحية في ${profile.shortNameAr}`
                      : `Top Tourist Attractions in ${profile.shortNameEn}`}
                  </h3>
                </div>
                <a
                  href={googleMapsSearch("أماكن سياحية", profile.shortNameAr)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F5D9A6] transition hover:border-[#E5B869]"
                >
                  <span>
                    {locale === "ar" ? "استكشاف المزيد على الخريطة" : "Explore More on Maps"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {profile.touristAttractions.map((item) => (
                  <AttractionCard
                    key={item.id}
                    item={item}
                    profile={profile}
                    locale={locale}
                    userLocation={userLocation}
                  />
                ))}
              </div>
            </section>

            {/* ==================== 4. HERITAGE & HISTORICAL SITES SECTION ==================== */}
            <section ref={heritageRef} className="scroll-mt-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#E5B869]">
                    {locale === "ar" ? "التراث والتاريخ" : "Heritage & History"}
                  </span>
                  <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                    {locale === "ar"
                      ? `أبرز المواقع التراثية في ${profile.shortNameAr}`
                      : `Heritage & Historical Landmarks in ${profile.shortNameEn}`}
                  </h3>
                </div>
                <a
                  href={googleMapsSearch("مواقع تراثية وتاريخية", profile.shortNameAr)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F5D9A6] transition hover:border-[#E5B869]"
                >
                  <span>
                    {locale === "ar" ? "مواقع تراثية على خرائط Google" : "Heritage on Google Maps"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {profile.heritageSites.map((item) => (
                  <AttractionCard
                    key={item.id}
                    item={item}
                    profile={profile}
                    locale={locale}
                    userLocation={userLocation}
                  />
                ))}
              </div>
            </section>

            {/* ==================== 5. DEDICATED HOTELS & SERVICED APARTMENTS (SECTION 06) ==================== */}
            <section ref={hotelsRef} className="scroll-mt-6">
              <div className="rounded-3xl border border-[#E5B869]/25 bg-[#0A1713]/90 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E5B869]/40 bg-[#E5B869]/15 text-[#F5D9A6]">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-arabicDisplay text-xl font-extrabold sm:text-2xl">
                        {locale === "ar"
                          ? `الفنادق والشقق الفندقية في ${profile.shortNameAr}`
                          : `Hotels & Serviced Apartments in ${profile.shortNameEn}`}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#F8F4EC]/75">
                        {locale === "ar"
                          ? "لا نعرض أسماء فنادق أو أرقاماً أو تقييمات غير موثقة رسمياً. عند استكمال ربط القائمة المرخصة من وزارة السياحة ستظهر هنا مع أرقام التواصل وساعات العمل."
                          : "We never fabricate hotel names, phone numbers, or ratings. Verified Ministry of Tourism lodging records will appear here once onboarded."}
                      </p>
                    </div>
                  </div>

                  <a
                    href={googleMapsSearch("فنادق وشقق فندقية", profile.shortNameAr)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E5B869] px-5 py-2.5 text-xs font-bold text-[#08100D] transition hover:bg-[#F7E0B5]"
                  >
                    <MapPin className="h-4 w-4" />
                    <span>
                      {locale === "ar"
                        ? "البحث عن الفنادق في خرائط Google"
                        : "Search Hotels on Google Maps"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                {profile.hotels.length > 0 && (
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {profile.hotels.map((hotel) => (
                      <div
                        key={hotel.id}
                        className="rounded-2xl border border-white/10 bg-black/30 p-4 text-xs"
                      >
                        <div className="font-bold text-white">{hotel.name[locale]}</div>
                        <div className="mt-1 text-white/75">{hotel.locationLabel[locale]}</div>
                        {hotel.officialPhone && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-[#F5D9A6]">
                            <Phone className="h-3.5 w-3.5" />
                            <bdi dir="ltr">{hotel.officialPhone}</bdi>
                          </div>
                        )}
                        {hotel.websiteUrl && (
                          <a
                            href={hotel.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-teal-300 underline"
                          >
                            <Globe className="h-3 w-3" />
                            <span>{locale === "ar" ? "الموقع الرسمي" : "Official Website"}</span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* ==================== 6. DEDICATED HEALTHCARE: HOSPITALS VS HEALTH CENTERS (SECTION 06) ==================== */}
            <section ref={healthcareRef} className="scroll-mt-6">
              <div className="mb-4">
                <span className="text-xs font-bold text-rose-300">
                  {locale === "ar" ? "الرعاية الصحية والخدمات الطبية" : "Healthcare Services"}
                </span>
                <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                  {locale === "ar"
                    ? `المستشفيات والمراكز الصحية في ${profile.shortNameAr}`
                    : `Hospitals & Primary Health Centers in ${profile.shortNameEn}`}
                </h3>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {/* Hospitals Card (Strictly Separated from Health Centers) */}
                <div className="flex flex-col justify-between rounded-2xl border border-rose-400/25 bg-[#120D10]/85 p-5">
                  <div>
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/15 text-rose-300">
                        <Hospital className="h-5 w-5" />
                      </span>
                      <div>
                        <h4 className="font-arabicDisplay text-base font-bold">
                          {locale === "ar" ? "المستشفيات" : "Hospitals"}
                        </h4>
                        <span className="text-[11px] text-rose-200/75">
                          {locale === "ar"
                            ? "المستشفيات العامة والخاصة داخل نطاق صامطة"
                            : "General & private hospitals in Samtah"}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-white/75">
                      {locale === "ar"
                        ? "لم تُدرج بعد بيانات منشآت موثقة بشكل مباشر داخل الدليل. يُرجى التحقق من توفر أقسام الطوارئ وساعات العمل مباشرةً من الجهة الصحية؛ وفي الحالات الطارئة الاتصال بالهلال الأحمر (٩٩٧) أو وزارة الصحة (٩٣٧)."
                        : "Verified facility records are pending direct onboarding. Do not assume 24/7 emergency care without confirming directly; for emergencies in Saudi Arabia call 997 or MOH 937."}
                    </p>
                  </div>

                  <a
                    href={googleMapsSearch("مستشفيات", profile.shortNameAr)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-400 hover:text-stone-950"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar"
                        ? "البحث عن المستشفيات في خرائط Google"
                        : "Search Hospitals on Google Maps"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Primary Health Centers Card (Distinct from Hospitals) */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#12A4B5]/30 bg-[#081920]/85 p-5">
                  <div>
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#12A4B5]/40 bg-[#12A4B5]/15 text-[#7AEAF4]">
                        <Stethoscope className="h-5 w-5" />
                      </span>
                      <div>
                        <h4 className="font-arabicDisplay text-base font-bold">
                          {locale === "ar"
                            ? "المراكز الصحية (الرعاية الأولية)"
                            : "Primary Health Centers"}
                        </h4>
                        <span className="text-[11px] text-[#7AEAF4]/80">
                          {locale === "ar"
                            ? "مراكز الرعاية الصحية الأولية"
                            : "Primary healthcare clinics"}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-white/75">
                      {locale === "ar"
                        ? "تعمل مراكز الرعاية الصحية الأولية وفق ساعات دوام محددة وتختلف عن المستشفيات ولا يُفترض تقديمها لخدمات الطوارئ على مدار الساعة. يُنصح بالتحقق من المواعيد عبر تطبيق «صحتي» أو ٩٣٧."
                        : "Primary health centers operate on scheduled clinic hours, differ from hospitals, and should not be assumed to offer 24/7 emergency services. Confirm live schedules via Sehhaty or 937."}
                    </p>
                  </div>

                  <a
                    href={googleMapsSearch("مراكز صحية", profile.shortNameAr)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-[#12A4B5]/45 bg-[#12A4B5]/15 px-4 py-2.5 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar"
                        ? "البحث عن المراكز الصحية في خرائط Google"
                        : "Search Health Centers on Google Maps"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </section>

            {/* ==================== 7. INDEPENDENT EVENTS & FESTIVALS SYSTEM (SECTION 07) ==================== */}
            <section ref={eventsRef} className="scroll-mt-6">
              <div className="rounded-3xl border border-[#12A4B5]/25 bg-[#07161C]/90 p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6CE4F0]">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        {locale === "ar"
                          ? "نظام الفعاليات والمهرجانات الموثق"
                          : "Verified Events & Festivals Calendar"}
                      </span>
                    </span>
                    <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold">
                      {locale === "ar"
                        ? `فعاليات ومهرجانات محافظة ${profile.shortNameAr}`
                        : `${profile.shortNameEn} Events & Festivals`}
                    </h3>
                  </div>
                </div>

                {/* 7 Category Tabs including automatic Archive */}
                <div
                  role="tablist"
                  className="mb-5 flex flex-wrap gap-2"
                >
                  {eventTabs.map((tab) => {
                    const active = activeEventTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveEventTab(tab.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-[#E5B869] text-[#08100D]"
                            : "border border-white/15 bg-white/5 text-white/80 hover:border-[#E5B869]/50 hover:text-white"
                        }`}
                      >
                        {tab.id === "archive" && <Archive className="h-3 w-3" />}
                        <span>{tab.label[locale]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Events List or Honest Empty State */}
                {eventsInTab.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-black/30 p-5 text-center">
                    <p className="text-sm font-bold text-[#F5D9A6]">
                      {activeEventTab === "archive"
                        ? locale === "ar"
                          ? "لا توجد فعاليات منتهية مؤرشفة حالياً."
                          : "No archived past events recorded yet."
                        : locale === "ar"
                        ? `لا توجد فعاليات معلنة ومؤكدة حالياً في هذا التصنيف لمحافظة ${profile.shortNameAr}.`
                        : `No officially confirmed events are currently active in this category for ${profile.shortNameEn}.`}
                    </p>
                    <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-white/70">
                      {locale === "ar"
                        ? "لا نعرض المهرجانات الموسمية كفعاليات قائمة دون إعلان رسمي بمواعيد مؤكدة. تابع الإعلانات الرسمية عبر القنوات المعتمدة أدناه:"
                        : "Seasonal festivals are never listed as active without an official date announcement. Check official channels below:"}
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {eventsInTab.map((ev) => {
                      const lifecycle = classifyEventLifecycle(ev);
                      return (
                        <article
                          key={ev.id}
                          className="overflow-hidden rounded-2xl border border-white/12 bg-black/35"
                        >
                          <div className="relative h-36 w-full">
                            <Image
                              src={ev.image}
                              alt={ev.name[locale]}
                              fill
                              sizes="(max-width: 768px) 100vw, 45vw"
                              className="object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                            <span className="absolute start-3 top-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-bold text-[#F5D9A6] backdrop-blur-md">
                              {lifecycle === "unscheduled_seasonal"
                                ? locale === "ar"
                                  ? "موسمي — بانتظار الإعلان الرسمي للمواعيد"
                                  : "Seasonal — Awaiting Official Dates"
                                : lifecycle === "ended"
                                ? locale === "ar"
                                  ? "منتهية (أرشيف)"
                                  : "Ended (Archived)"
                                : locale === "ar"
                                ? "مؤكدة رسمياً"
                                : "Officially Confirmed"}
                            </span>
                          </div>

                          <div className="space-y-2 p-4 text-xs">
                            <h4 className="font-arabicDisplay text-base font-bold text-white">
                              {ev.name[locale]}
                            </h4>
                            <div className="text-white/75">
                              <strong>{locale === "ar" ? "الجهة المنظمة: " : "Organizer: "}</strong>
                              {ev.organizer[locale]}
                            </div>
                            <div className="text-white/75">
                              <strong>{locale === "ar" ? "التاريخ والوقت: " : "Date & Time: "}</strong>
                              {ev.startDate && ev.endDate
                                ? `${ev.startDate} → ${ev.endDate} • ${ev.timeLabel[locale]}`
                                : ev.timeLabel[locale]}
                            </div>
                            <div className="text-white/75">
                              <strong>{locale === "ar" ? "الموقع: " : "Venue: "}</strong>
                              {ev.locationLabel[locale]}
                            </div>
                            <div className="text-white/75">
                              <strong>{locale === "ar" ? "الدخول / الحجز: " : "Entry / Booking: "}</strong>
                              {ev.entryFeeOrBooking[locale]}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px]">
                              <a
                                href={ev.officialSourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[#E5B869] hover:underline"
                              >
                                <span>{ev.officialSourceName[locale]}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={googleMapsDirections(ev.directionsQuery)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[#6CE4F0] hover:underline"
                              >
                                <Navigation className="h-3 w-3" />
                                <span>{locale === "ar" ? "الاتجاهات" : "Directions"}</span>
                              </a>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Official Authoritative Event Sources Row */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4 text-xs">
                  <span className="font-semibold text-white/70">
                    {locale === "ar" ? "المصادر الرسمية للفعاليات:" : "Official Event Sources:"}
                  </span>
                  {OFFICIAL_EVENT_SOURCES.map((src) => (
                    <a
                      key={src.id}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-[#F5D9A6] transition hover:border-[#E5B869] hover:bg-white/10"
                    >
                      <span>{src.name[locale]}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            </section>

            {/* ==================== 8. CONTEXTUAL AI GUIDE BANNER (SECTION 08) ==================== */}
            <section className="rounded-3xl border border-[#E5B869]/30 bg-gradient-to-r from-[#0D2018] via-[#0B1B16] to-[#08242E] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5B869]">
                    <Sparkles className="h-4 w-4" />
                    <span>
                      {locale === "ar"
                        ? `المرشد السياحي الذكي — سياق محافظة ${profile.shortNameAr}`
                        : `Smart Tourism Guide — ${profile.shortNameEn} Context`}
                    </span>
                  </div>
                  <h3 className="mt-1 font-arabicDisplay text-xl font-extrabold sm:text-2xl">
                    {locale === "ar"
                      ? `اسأل المرشد عن ${profile.shortNameAr}`
                      : `Ask the AI Guide about ${profile.shortNameEn}`}
                  </h3>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {profile.aiQuickPrompts[locale].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onAskAi(q)}
                    className="rounded-full border border-white/15 bg-black/35 px-3.5 py-2 text-xs font-semibold text-[#F8F4EC]/90 transition hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#08100D]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
