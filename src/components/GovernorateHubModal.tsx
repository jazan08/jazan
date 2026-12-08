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
  AlertTriangle,
  Car,
  Accessibility,
  Clock,
  Ticket,
  LocateFixed,
  Archive,
  Compass,
  BookOpen,
  FileText,
  Info,
} from "lucide-react";
import { Governorate, Locale } from "@/data/jazanData";
import {
  GOVERNORATE_HUB_PROFILES,
  GOVERNORATE_SERVICE_CATEGORIES,
  GovernorateHubProfile,
  ServiceCategoryId,
  VerifiedAttractionItem,
  VerifiedFacilityItem,
} from "@/data/governorateHubData";
import { getGovernorateHero } from "@/data/governorateHeroes";
import {
  EventCategory,
  OFFICIAL_EVENT_SOURCES,
  classifyEventLifecycle,
  getGovernorateEventsByCategory,
} from "@/data/jazanEvents";
import {
  googleMapsDirections,
  googleMapsDirectionsToCoordinates,
  googleMapsExactCoordinates,
  googleMapsIndicativeSearch,
  googleMapsSearch,
} from "@/lib/googleMaps";
import {
  ADMINISTRATIVE_BOUNDARIES,
  GeoPoint,
  calculateDistanceKm,
  isPointInsideAdministrativeBoundary,
} from "@/lib/geoBoundaries";
import {
  SamtahSource,
  getLocalizedPublisherName,
} from "@/data/samtahVerifiedData";

interface GovernorateHubModalProps {
  governorate: Governorate | null;
  focusRecordId?: string | null;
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
      <div className="text-[10px] font-bold text-[#E5B869]">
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
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2 py-1 text-[10px] text-[#F8F4EC]/85 transition hover:border-[#E5B869]/60 hover:text-[#F5D9A6]"
          >
            <FileText className="h-3 w-3 shrink-0 text-[#E5B869]" />
            <span className="max-w-[210px] truncate">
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

function getStatusBadgeMeta(
  item: VerifiedAttractionItem,
  locale: Locale
): { text: string; className: string } {
  if (item.currentVisitorAccess === "restricted_or_unverified") {
    return {
      text:
        locale === "ar"
          ? "حماية أثرية — إتاحة الزيارة غير مؤكدة"
          : "Protected Heritage — Access Unverified",
      className: "border-amber-400/45 bg-amber-500/15 text-amber-200",
    };
  }
  if (item.currentVisitorAccess === "unverified_works_announced") {
    return {
      text:
        locale === "ar"
          ? "أُعلن بدء مشروع — الافتتاح غير مؤكد"
          : "Works Announced — Opening Unverified",
      className: "border-amber-400/40 bg-amber-500/15 text-amber-200",
    };
  }
  if (item.publicListing === "cultural_content_only") {
    return {
      text:
        locale === "ar"
          ? "تجربة ثقافية عامة (ليست موقعاً منفرداً)"
          : "Cultural Content Only (No Single Pin)",
      className: "border-[#12A4B5]/40 bg-[#12A4B5]/15 text-[#9FF2FA]",
    };
  }
  if (item.publicListing === "historical_context_only") {
    return {
      text:
        locale === "ar"
          ? "سياق تاريخي وعلمي فقط"
          : "Historical & Educational Context Only",
      className: "border-white/25 bg-white/10 text-white/85",
    };
  }
  if (
    item.publicListing === "historical_context_only_pending_field_verification"
  ) {
    return {
      text:
        locale === "ar"
          ? "ذكر تاريخي — بانتظار التحقق الميداني"
          : "Historical Context — Pending Field Verification",
      className: "border-white/25 bg-white/10 text-white/80",
    };
  }
  if (item.publicListing === "pending_current_operational_verification") {
    return {
      text:
        locale === "ar"
          ? "بانتظار التحقق التشغيلي الحالي"
          : "Pending Current Operational Verification",
      className: "border-amber-400/40 bg-amber-500/15 text-amber-200",
    };
  }
  return {
    text:
      locale === "ar"
        ? "سجل موثق الاسم — الحالة الراهنة غير مؤكدة"
        : "Documented Record — Live Status Unverified",
    className: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
  };
}

function AttractionCard({
  item,
  profile,
  locale,
  userLocation,
  isHighlighted = false,
}: {
  item: VerifiedAttractionItem;
  profile: GovernorateHubProfile;
  locale: Locale;
  userLocation: GeoPoint | null;
  isHighlighted?: boolean;
}) {
  const boundary = ADMINISTRATIVE_BOUNDARIES[profile.governorateId];
  const containment =
    item.exactCoordinates && boundary
      ? isPointInsideAdministrativeBoundary(item.exactCoordinates, boundary)
      : "boundary_pending_geojson";

  // Strictly compute distance ONLY when exact verified coordinates exist
  const distanceKm =
    userLocation && item.exactCoordinates
      ? calculateDistanceKm(userLocation, item.exactCoordinates)
      : null;

  const hasVerifiedPin = item.exactCoordinates !== null;
  const isNamedSearchable =
    item.publicListing === "named_record_with_current_status_notice" &&
    Boolean(item.mapsSearchQueryAr);

  const verifiedMapsUrl = item.exactCoordinates
    ? googleMapsExactCoordinates(
        item.exactCoordinates.lat,
        item.exactCoordinates.lng
      )
    : null;

  const verifiedDirectionsUrl = item.exactCoordinates
    ? googleMapsDirectionsToCoordinates(
        item.exactCoordinates.lat,
        item.exactCoordinates.lng
      )
    : item.verifiedDirectionsUrl;

  const indicativeSearchUrl =
    !hasVerifiedPin && isNamedSearchable && item.mapsSearchQueryAr
      ? googleMapsIndicativeSearch(item.mapsSearchQueryAr)
      : null;

  const notAvailable = locale === "ar" ? "غير متاح" : "Not available";
  const badge = getStatusBadgeMeta(item, locale);
  const isProtectionAlert =
    item.currentVisitorAccess === "restricted_or_unverified" ||
    item.publicListing === "pending_current_operational_verification";

  return (
    <article
      data-hub-record-id={item.id}
      className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#0B1713]/92 text-[#F8F4EC] shadow-lg transition ${
        isHighlighted
          ? "border-[#E5B869] ring-2 ring-[#E5B869]/40"
          : "border-white/12 hover:border-[#E5B869]/45"
      }`}
    >
      {/* Visual Strip (with explicit artistic illustration notice when applicable) */}
      {item.photos.length > 0 && (
        <div className="relative h-52 w-full overflow-hidden border-b border-white/10">
          <Image
            src={item.photos[0]}
            alt={
              item.mediaNotice
                ? `${item.name[locale]} — ${item.mediaNotice[locale]}`
                : item.name[locale]
            }
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            quality={85}
            className="object-cover"
            style={{ objectPosition: "50% 42%" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1713] via-transparent to-black/25" />
          {item.mediaNotice && (
            <div className="absolute inset-x-3 bottom-2.5 rounded-lg border border-amber-300/35 bg-black/70 px-2.5 py-1.5 text-[10px] leading-snug text-amber-100 backdrop-blur-md">
              <strong className="text-amber-300">
                {locale === "ar" ? "توضيح الصورة: " : "Image Notice: "}
              </strong>
              {item.mediaNotice[locale]}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Badges */}
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-[#E5B869]/35 bg-[#E5B869]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5D9A6]">
              {item.category[locale]}
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${badge.className}`}
            >
              {isProtectionAlert ? (
                <AlertTriangle className="h-3 w-3 shrink-0" />
              ) : (
                <ShieldCheck className="h-3 w-3 shrink-0" />
              )}
              <span>{badge.text}</span>
            </span>
          </div>

          <h4 className="font-arabicDisplay text-lg font-bold text-[#F8F4EC]">
            {item.name[locale]}
          </h4>

          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#F5D9A6]/85">
            <MapPin className="h-3 w-3 shrink-0 text-[#E5B869]" />
            <span>
              {item.area[locale]} •{" "}
              {containment === "inside_governorate"
                ? locale === "ar"
                  ? "داخل حدود المحافظة (موثق)"
                  : "Inside Governorate (Verified)"
                : locale === "ar"
                ? `محافظة ${profile.shortNameAr}`
                : `${profile.shortNameEn} Governorate`}
            </span>
          </div>

          {/* Documented Historical Build Dates (e.g., Al-Sharif Fort 1249 AH / 1834 CE) */}
          {item.historicalFacts && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#E5B869]/30 bg-[#E5B869]/10 px-2.5 py-1 text-[11px] font-semibold text-[#F5D9A6]">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#E5B869]" />
              <span>{item.historicalFacts[locale]}</span>
            </div>
          )}

          <p className="mt-2.5 text-xs leading-relaxed text-[#F8F4EC]/82">
            {item.summary[locale]}
          </p>

          {/* Documented Schedule Note (e.g., Monday Market) */}
          {item.scheduleNote && (
            <div className="mt-3 rounded-xl border border-[#12A4B5]/30 bg-[#08222B]/60 p-3 text-[11px] leading-relaxed text-[#C7F8FC]">
              <strong className="text-[#7AEAF4]">
                {locale === "ar" ? "ملاحظة المواعيد الموثقة: " : "Documented Schedule Note: "}
              </strong>
              {item.scheduleNote[locale]}
            </div>
          )}

          {/* Source-Reported Reference Distance (Strictly NOT Driving Distance) */}
          {item.sourceReportedDistanceNote && (
            <div className="mt-3 rounded-xl border border-white/12 bg-white/[0.04] p-2.5 text-[11px] leading-relaxed text-[#F8F4EC]/80">
              <Info className="me-1 inline h-3.5 w-3.5 text-[#E5B869]" />
              {item.sourceReportedDistanceNote[locale]}
            </div>
          )}

          {/* Current Status / Heritage Protection Notice */}
          <div
            className={`mt-3 rounded-xl border p-3 text-[11px] leading-relaxed ${
              isProtectionAlert
                ? "border-amber-400/35 bg-amber-500/10 text-amber-100"
                : "border-white/10 bg-black/30 text-[#F8F4EC]/78"
            }`}
          >
            <strong
              className={
                isProtectionAlert ? "text-amber-300" : "text-[#E5B869]"
              }
            >
              {locale === "ar" ? "تنبيه الحالة الحالية: " : "Current Status Notice: "}
            </strong>
            {item.currentStatusNote[locale]}
          </div>

          {/* Structured Transparent Spec Grid (Zero Guesswork — null stays Not Available) */}
          <div className="mt-3.5 grid gap-2 rounded-xl border border-white/10 bg-black/30 p-3.5 text-[11px] sm:grid-cols-2">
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
                <span className="text-white/60">
                  {locale === "ar" ? "غير متاح (نطاق عام فقط)" : "Not available (general area only)"}
                </span>
              )}
            </div>

            <div>
              <span className="font-semibold text-[#E5B869]">
                {locale === "ar" ? "مسافة القيادة: " : "Driving Distance: "}
              </span>
              {distanceKm !== null ? (
                <span className="text-teal-200">
                  {distanceKm.toFixed(1)} {locale === "ar" ? "كم" : "km"}
                  {item.estimatedDuration
                    ? ` • ${item.estimatedDuration[locale]}`
                    : ""}
                </span>
              ) : (
                <span className="text-white/60">{notAvailable}</span>
              )}
            </div>

            <div className="flex items-start gap-1.5">
              <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <span>
                <strong>{locale === "ar" ? "رسوم الدخول: " : "Entry Fee: "}</strong>
                <span className="text-white/70">
                  {item.entryFee ? item.entryFee[locale] : notAvailable}
                </span>
              </span>
            </div>

            <div className="flex items-start gap-1.5">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>
                <strong>{locale === "ar" ? "أوقات الزيارة: " : "Hours: "}</strong>
                <span className="text-white/70">
                  {item.visitingHours ? item.visitingHours[locale] : notAvailable}
                </span>
              </span>
            </div>

            <div className="flex items-start gap-1.5">
              <Car className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5B869]" />
              <span>
                <strong>{locale === "ar" ? "الطريق والدفع الرباعي: " : "Road & 4x4: "}</strong>
                <span className="text-white/70">
                  {item.roadCondition ? item.roadCondition[locale] : notAvailable}
                  {item.requires4x4 !== null && (
                    <>
                      {" • "}
                      {item.requires4x4
                        ? locale === "ar"
                          ? "دفع رباعي مطلوب"
                          : "4x4 required"
                        : locale === "ar"
                        ? "دفع رباعي غير مطلوب"
                        : "4x4 not required"}
                    </>
                  )}
                </span>
              </span>
            </div>

            <div className="flex items-start gap-1.5">
              <Accessibility className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#12A4B5]" />
              <span>
                <strong>{locale === "ar" ? "ذوو الإعاقة: " : "Wheelchair Access: "}</strong>
                <span className="text-white/70">
                  {item.wheelchairAccessibility
                    ? item.wheelchairAccessibility[locale]
                    : notAvailable}
                </span>
              </span>
            </div>

            {/* Strictly Separate Documentary Review Date vs Field Verification Date */}
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[10px] text-white/60">
              <span>
                <strong>
                  {locale === "ar" ? "مراجعة المصدر المكتبية: " : "Documentary Review: "}
                </strong>
                <bdi dir="ltr">{item.documentaryReviewedAt}</bdi>
              </span>
              <span>
                <strong>
                  {locale === "ar" ? "التحقق الميداني: " : "Field Verification: "}
                </strong>
                {item.fieldVerifiedAt ? (
                  <bdi dir="ltr">{item.fieldVerifiedAt}</bdi>
                ) : locale === "ar" ? (
                  "لم يتم بعد"
                ) : (
                  "Not yet verified"
                )}
              </span>
            </div>

            {/* Clickable Published Sources */}
            <div className="sm:col-span-2 border-t border-white/10 pt-2">
              <SourceCitationsList sources={item.sourceLinks} locale={locale} />
            </div>
          </div>
        </div>

        {/* Strictly Compliant Routing / Indicative Search Actions */}
        <div className="mt-4">
          {verifiedMapsUrl && verifiedDirectionsUrl ? (
            <div className="flex flex-wrap gap-2">
              <a
                href={verifiedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E5B869]/40 bg-[#E5B869]/15 px-3 py-2 text-xs font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "موقع موثق على الخرائط" : "Verified Map Pin"}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={verifiedDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#12A4B5]/40 bg-[#0B3B49]/55 px-3 py-2 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "الاتجاهات" : "Directions"}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ) : indicativeSearchUrl ? (
            <a
              href={indicativeSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5B869]/40 bg-[#E5B869]/12 px-3.5 py-2.5 text-xs font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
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
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-center text-[11px] text-white/60">
              {item.publicListing === "pending_current_operational_verification"
                ? locale === "ar"
                  ? "لا يُنشر توجيه خرائط قبل التحقق من الوضع التشغيلي الحالي."
                  : "Map routing withheld pending current operational verification."
                : locale === "ar"
                ? "محتوى ثقافي / تاريخي غير قابل للتوجيه كنقطة زيارة مفردة."
                : "Cultural / historical context only — not a routable single destination."}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function HealthcareFacilityCard({
  facility,
  locale,
  accent,
}: {
  facility: VerifiedFacilityItem;
  locale: Locale;
  accent: "rose" | "marine";
}) {
  const isPendingOps =
    facility.publicListing === "pending_current_operational_verification";
  const indicativeUrl =
    !isPendingOps && facility.mapsQueryAr
      ? googleMapsIndicativeSearch(facility.mapsQueryAr)
      : null;

  return (
    <div
      data-hub-record-id={facility.id}
      className={`rounded-2xl border p-4 text-xs ${
        isPendingOps
          ? "border-amber-400/25 bg-black/35"
          : accent === "rose"
          ? "border-rose-400/25 bg-black/35"
          : "border-[#12A4B5]/25 bg-black/35"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h5 className="font-arabicDisplay text-sm font-bold text-white">
            {facility.name[locale]}
          </h5>
          <div className="mt-0.5 text-[11px] text-white/65">
            {facility.locationLabel[locale]}
            {facility.operator ? ` • ${facility.operator[locale]}` : ""}
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
            isPendingOps
              ? "border border-amber-400/35 bg-amber-500/15 text-amber-200"
              : "border border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
          }`}
        >
          {isPendingOps
            ? locale === "ar"
              ? "ذكر تاريخي — بانتظار التحقق"
              : "Historical — Pending Check"
            : locale === "ar"
            ? "اسم موثق"
            : "Documented Name"}
        </span>
      </div>

      <p className="mt-2 leading-relaxed text-white/80">
        {facility.description[locale]}
      </p>

      <div className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-[11px] leading-relaxed text-amber-100/90">
        <strong className="text-amber-300">
          {locale === "ar" ? "تنبيه التشغيل: " : "Operations Notice: "}
        </strong>
        {facility.currentStatusNote[locale]}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-white/55">
        <span>
          <strong>{locale === "ar" ? "الهاتف والساعات: " : "Phone & Hours: "}</strong>
          {locale === "ar" ? "غير متاح — يُتحقق من دليل وزارة الصحة" : "Not available — verify via MOH directory"}
        </span>
        <span>
          <strong>{locale === "ar" ? "مراجعة المصادر: " : "Reviewed: "}</strong>
          <bdi dir="ltr">{facility.documentaryReviewedAt}</bdi>
        </span>
      </div>

      <div className="mt-2.5 border-t border-white/10 pt-2">
        <SourceCitationsList sources={facility.sourceLinks} locale={locale} />
      </div>

      {indicativeUrl && (
        <a
          href={indicativeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-bold transition ${
            accent === "rose"
              ? "border-rose-400/40 bg-rose-500/12 text-rose-200 hover:bg-rose-400 hover:text-stone-950"
              : "border-[#12A4B5]/40 bg-[#12A4B5]/12 text-[#C7F8FC] hover:bg-[#12A4B5] hover:text-[#051820]"
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          <span>
            {locale === "ar"
              ? "بحث استرشادي على خرائط Google (ليس موقعاً موثقاً)"
              : "Indicative Google Maps Search (Not a Verified Pin)"}
          </span>
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}

export function GovernorateHubModal({
  governorate,
  focusRecordId = null,
  locale,
  reducedMotion,
  onClose,
  onAskAi,
}: GovernorateHubModalProps) {
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategoryId>("heritage-sites");
  const [activeEventTab, setActiveEventTab] = useState<EventCategory>("current");
  const [userLocation, setUserLocation] = useState<GeoPoint | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [highlightedRecordId, setHighlightedRecordId] = useState<string | null>(
    focusRecordId
  );

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const overviewRef = useRef<HTMLElement | null>(null);
  const heritageRef = useRef<HTMLElement | null>(null);
  const attractionsRef = useRef<HTMLElement | null>(null);
  const marketsRef = useRef<HTMLElement | null>(null);
  const parksRef = useRef<HTMLElement | null>(null);
  const hotelsRef = useRef<HTMLElement | null>(null);
  const healthcareRef = useRef<HTMLElement | null>(null);
  const servicesRef = useRef<HTMLElement | null>(null);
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

  useEffect(() => {
    setHighlightedRecordId(focusRecordId);
    if (!governorate || !focusRecordId) return;
    const timer = window.setTimeout(() => {
      const target = scrollContainerRef.current?.querySelector<HTMLElement>(
        `[data-hub-record-id="${focusRecordId}"]`
      );
      target?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [governorate, focusRecordId, reducedMotion]);

  if (!governorate) return null;

  const profile = GOVERNORATE_HUB_PROFILES[governorate.id];
  if (!profile) return null;

  const heroConfig = getGovernorateHero(governorate.id);
  const selectedCategorySpec =
    GOVERNORATE_SERVICE_CATEGORIES.find((c) => c.id === activeCategory) ??
    GOVERNORATE_SERVICE_CATEGORIES[0];

  const scrollToRecord = (recordId: string) => {
    setHighlightedRecordId(recordId);
    const target = scrollContainerRef.current?.querySelector<HTMLElement>(
      `[data-hub-record-id="${recordId}"]`
    );
    target?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center",
    });
  };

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
            ? "تم تفعيل موقعك، ولن تُحسب مسافات القيادة إلا للمعالم التي تتوفر لها إحداثيات دقيقة موثقة."
            : "Your location is active. Driving distances are only computed for landmarks with verified exact coordinates."
        );
      },
      () => {
        setGeoMessage(
          locale === "ar"
            ? "لم يتم منح إذن الموقع؛ يمكنك استخدام البحث الاسترشادي على خرائط Google."
            : "Location permission declined; you can use indicative Google Maps search links."
        );
      },
      { timeout: 8000 }
    );
  };

  const handleCategoryClick = (
    cat: (typeof GOVERNORATE_SERVICE_CATEGORIES)[number]
  ) => {
    setActiveCategory(cat.id);
    const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";
    const sectionMap: Record<string, React.RefObject<HTMLElement | null>> = {
      overview: overviewRef,
      heritage: heritageRef,
      attractions: attractionsRef,
      markets: marketsRef,
      parks: parksRef,
      hotels: hotelsRef,
      healthcare: healthcareRef,
      events: eventsRef,
      services: servicesRef,
    };
    const ref = sectionMap[cat.sectionTarget];
    if (ref?.current) {
      ref.current.scrollIntoView({ behavior, block: "start" });
    } else {
      categoryDetailRef.current?.scrollIntoView({ behavior, block: "nearest" });
    }
  };

  // Separate named records vs historical/context-only vs pending-operational records cleanly
  const namedHeritage = profile.heritageSites.filter(
    (r) => r.publicListing === "named_record_with_current_status_notice"
  );
  const historicalContextHeritage = profile.heritageSites.filter(
    (r) => r.publicListing !== "named_record_with_current_status_notice"
  );

  const namedParks = profile.parks.filter(
    (r) => r.publicListing === "named_record_with_current_status_notice"
  );
  const pendingParks = profile.parks.filter(
    (r) => r.publicListing !== "named_record_with_current_status_notice"
  );

  const namedHealthCenters = profile.healthCenters.filter(
    (r) => r.publicListing === "named_record_with_current_status_notice"
  );
  const pendingHealthCenters = profile.healthCenters.filter(
    (r) => r.publicListing !== "named_record_with_current_status_notice"
  );

  const eventsInTab = getGovernorateEventsByCategory(
    profile.governorateId,
    activeEventTab
  );

  const eventTabs: Array<{
    id: EventCategory;
    label: { ar: string; en: string };
  }> = [
    { id: "today", label: { ar: "فعاليات اليوم", en: "Today" } },
    { id: "current", label: { ar: "الفعاليات الحالية", en: "Current" } },
    { id: "upcoming", label: { ar: "الفعاليات القادمة", en: "Upcoming" } },
    { id: "seasonal", label: { ar: "المهرجانات الموسمية", en: "Seasonal" } },
    {
      id: "heritage_cultural",
      label: { ar: "تراثية وثقافية", en: "Heritage & Culture" },
    },
    { id: "family", label: { ar: "عائلية", en: "Family" } },
    { id: "archive", label: { ar: "الأرشيف", en: "Archive" } },
  ];

  const locationMapsUrl = googleMapsSearch("محافظة", profile.shortNameAr);
  const directionsMapsUrl = googleMapsDirections(profile.mapsLocationQueryAr);
  const mohMapSource = profile.officialDirectoryLinks.mohInteractiveMap;
  const tourismLicenseSource =
    profile.officialDirectoryLinks.tourismLicenseInquiry;

  const getCategoryStatusText = (catId: ServiceCategoryId): string => {
    switch (catId) {
      case "heritage-sites":
        return locale === "ar"
          ? `يعرض ${namedHeritage.length} معلم أثري موثق الاسم (حصن الشريف وموقع السهي الأثري) مع تنبيهات الحماية، بالإضافة إلى سجل تاريخي مرجعي.`
          : `Shows ${namedHeritage.length} documented heritage records (Al-Sharif Fort & As-Sahi Archaeological Site) with protection notices, plus historical context.`;
      case "tourist-attractions":
        return locale === "ar"
          ? `يعرض ${profile.touristAttractions.length} وجهة ساحلية موثقة الاسم في مركز السهي التابع لمحافظة صامطة.`
          : `Shows ${profile.touristAttractions.length} documented coastal destinations in As-Sahi center within Samtah Governorate.`;
      case "souqs":
        return locale === "ar"
          ? `يعرض سوق الاثنين الشعبي بصامطة كسجل سوق مسماة، إضافة إلى المحتوى الثقافي العام عن الفل الجازاني.`
          : `Shows Samtah Monday Traditional Market as a named market record, plus cultural heritage content on Jazani jasmine.`;
      case "parks":
        return locale === "ar"
          ? `يعرض ${namedParks.length} حدائق ومماشٍ موثقة الاسم مع فصل المشاريع البلدية التي تحتاج تحققاً تشغيلياً.`
          : `Shows ${namedParks.length} documented parks & walkways, separating municipal projects pending operational verification.`;
      case "hospitals":
        return locale === "ar"
          ? `يعرض سجل مستشفى صامطة العام (تجمع جازان الصحي) مع رابط الخريطة التفاعلية لوزارة الصحة.`
          : `Shows Samtah General Hospital (Jazan Health Cluster) alongside the official Ministry of Health interactive map.`;
      case "health-centers":
        return locale === "ar"
          ? `يعرض مركز الرعاية الصحية الأولية بصامطة، مع فصل المراكز المذكورة تاريخياً حتى التحقق منها في دليل وزارة الصحة.`
          : `Shows Samtah Primary Healthcare Center, clearly separating historically mentioned clinics pending MOH confirmation.`;
      case "hotels":
        return locale === "ar"
          ? "لم تؤكد قائمة فنادق مرخصة في هذه المراجعة المكتبية؛ يُنصح بالاستعلام عبر خدمة التراخيص بوزارة السياحة أو البحث الاسترشادي."
          : "No licensed hotels were confirmed in this documentary review; use the Ministry of Tourism licensing inquiry or indicative Maps search.";
      case "pharmacies":
        return locale === "ar"
          ? "لا توجد قائمة صيدليات محدثة موثقة في هذه المراجعة؛ يُنصح بدليل وزارة الصحة التفاعلي أو البحث الاسترشادي."
          : "No current named pharmacy list is verified in this review; check the official MOH directory or indicative Maps search.";
      case "restaurants":
        return locale === "ar"
          ? "تحتاج أسماء ومواقع المطاعم والمقاهي الفردية إلى تحقق مستقل؛ يمكنك استعراض الأكلات الشعبية أو البحث الاسترشادي."
          : "Individual restaurant and cafe names/locations require separate verification; explore traditional dishes or indicative Maps search.";
      case "events":
        return locale === "ar"
          ? "تُنشر فقط الفعاليات المعلنة رسمياً بتواريخ مؤكدة عبر روح السعودية وإمارة وأمانة منطقة جازان."
          : "Only officially announced events with confirmed dates are listed as active.";
      default:
        return locale === "ar"
          ? "البيانات التفصيلية للمنشآت قيد التوثيق الميداني؛ يمكنك استخدام البحث الاسترشادي على خرائط Google ضمن نطاق محافظة صامطة."
          : "Detailed operational listings are pending verification; use the indicative Google Maps search scoped to Samtah Governorate.";
    }
  };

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
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
          {/* ==================== 1. CINEMATIC GOVERNORATE HERO ==================== */}
          <div className="relative h-[360px] w-full overflow-hidden sm:h-[430px] lg:h-[480px]">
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

            {/* Preserved Soft Bottom Merge Gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,14,12,0.24) 0%, rgba(6,14,12,0.04) 44%, rgba(6,14,12,0.38) 76%, #060E0C 100%)",
              }}
            />

            {/* Artistic Illustration Caption Pill */}
            {heroConfig.illustrationNotice && (
              <div className="absolute start-4 top-4 z-20 max-w-[calc(100%-5rem)] rounded-full border border-amber-300/35 bg-black/60 px-3 py-1 text-[10px] font-medium text-amber-100 backdrop-blur-md sm:text-[11px]">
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

            {/* Hero Bottom Title, Classification & Primary Map Actions */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 lg:p-10">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/45 bg-[#081511]/75 px-3.5 py-1 text-xs font-bold text-[#F5D9A6] backdrop-blur-md">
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
                      {locale === "ar"
                        ? "الاتجاهات من موقعي"
                        : "Directions from Me"}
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
            {/* Overview, Administrative Centers, Geography Note & Documentary Review Scope */}
            <section
              ref={overviewRef}
              className="scroll-mt-6 space-y-4 rounded-2xl border border-white/10 bg-[#0B1713]/75 p-5"
            >
              <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
                <div className="space-y-3 lg:col-span-8">
                  <p className="text-sm leading-relaxed text-[#F8F4EC]/90 sm:text-base">
                    {profile.shortIntro[locale]}
                  </p>

                  {profile.geographyNote && (
                    <p className="flex items-start gap-2 rounded-xl border border-[#12A4B5]/25 bg-[#08222C]/55 p-3 text-xs leading-relaxed text-[#C7F8FC]">
                      <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#6CE4F0]" />
                      <span>{profile.geographyNote[locale]}</span>
                    </p>
                  )}

                  {/* Administrative Centers */}
                  {profile.administrativeCenters &&
                    profile.administrativeCenters.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs font-bold text-[#E5B869]">
                          {locale === "ar"
                            ? "المراكز الإدارية التابعة:"
                            : "Administrative Centers:"}
                        </span>
                        {profile.administrativeCenters.map((center) => (
                          <span
                            key={center.name.en}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/35 bg-[#E5B869]/10 px-3 py-1 text-xs font-semibold text-[#F5D9A6]"
                          >
                            <span>{center.name[locale]}</span>
                            <span className="rounded bg-black/35 px-1.5 py-0.5 text-[10px] text-white/80">
                              {locale === "ar"
                                ? `فئة ${center.classLabel === "A" ? "أ" : center.classLabel}`
                                : `Class ${center.classLabel}`}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                </div>

                <div className="flex flex-col items-start gap-2.5 lg:col-span-4 lg:items-end">
                  <div className="w-full rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-100">
                    <div className="font-bold text-amber-300">
                      {locale === "ar"
                        ? "نطاق التوثيق المعتمد"
                        : "Verification Scope"}
                    </div>
                    <div className="mt-1">
                      {locale === "ar"
                        ? `تاريخ المراجعة المكتبية للمصادر: `
                        : `Documentary source review: `}
                      <bdi dir="ltr" className="font-mono font-bold">
                        {profile.documentaryReviewedAt}
                      </bdi>
                    </div>
                    <div className="mt-0.5 text-amber-100/85">
                      {locale === "ar"
                        ? "التحقق الميداني وساعات التشغيل اللحظية: لم يتم بعد (ليست شهادة زيارة ميدانية)."
                        : "Live field & operational check: Not yet performed (not a live operations certificate)."}
                    </div>
                  </div>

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
                        ? "تفعيل موقعي للمعالم الموثقة الإحداثيات"
                        : "Enable Location for Verified Pins"}
                    </span>
                  </button>
                  {geoMessage && (
                    <p className="text-[11px] text-[#6CE4F0]">{geoMessage}</p>
                  )}
                </div>
              </div>

              <div className="border-t border-white/10 pt-3">
                <p className="flex items-start gap-1.5 text-xs text-[#F5D9A6]/80">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5B869]" />
                  <span>
                    {locale === "ar"
                      ? `جميع روابط البحث مرتبطة حصراً بمحافظة ${profile.shortNameAr} ومنطقة جازان، وتُعرض بصفة «بحث استرشادي» حتى توثيق الإحداثيات الدقيقة وPlace ID من مصادر رسمية.`
                      : `All search links are scoped to ${profile.shortNameEn}, Jazan Region and labeled as indicative searches until exact coordinates and Place IDs are officially verified.`}
                  </span>
                </p>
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
                    ? "اختر أي قسم لاستعراض السجلات الموثقة أو البحث الاسترشادي"
                    : "Select any category for documented records or indicative search"}
                </span>
              </div>

              {/* Responsive Grid: 2 Mobile, 3 Tablet, 4 Desktop */}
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

              {/* Active Category Action Bar */}
              <div
                ref={categoryDetailRef}
                className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5B869]/35 bg-gradient-to-r from-[#0D2018] via-[#0A1814] to-[#08222C] p-4 sm:p-5"
              >
                <div className="max-w-2xl">
                  <div className="text-xs font-bold text-[#E5B869]">
                    {selectedCategorySpec.title[locale]} —{" "}
                    {locale === "ar"
                      ? `محافظة ${profile.shortNameAr}`
                      : profile.shortNameEn}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#F8F4EC]/82">
                    {getCategoryStatusText(selectedCategorySpec.id)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedCategorySpec.id === "hotels" &&
                    tourismLicenseSource && (
                      <a
                        href={tourismLicenseSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#12A4B5]/50 bg-[#0B3B49]/70 px-4 py-2.5 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>
                          {locale === "ar"
                            ? "الاستعلام عن المرخصين (وزارة السياحة)"
                            : "Ministry of Tourism License Lookup"}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  {(selectedCategorySpec.id === "hospitals" ||
                    selectedCategorySpec.id === "health-centers" ||
                    selectedCategorySpec.id === "pharmacies") &&
                    mohMapSource && (
                      <a
                        href={mohMapSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#12A4B5]/50 bg-[#0B3B49]/70 px-4 py-2.5 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>
                          {locale === "ar"
                            ? "الخريطة التفاعلية لوزارة الصحة"
                            : "MOH Interactive Health Map"}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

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
                        ? "بحث استرشادي على خرائط Google"
                        : "Indicative Google Maps Search"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </section>

            {/* ==================== 2B. FEATURED RECORD ORDER QUICK-JUMP BAR ==================== */}
            {profile.featuredRecords.length > 0 && (
              <section
                aria-label={
                  locale === "ar"
                    ? "ترتيب أبرز المعالم الموثقة في صامطة"
                    : "Featured Documented Records in Samtah"
                }
                className="rounded-2xl border border-[#E5B869]/25 bg-[#091612]/90 p-4 sm:p-5"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#E5B869]">
                    {locale === "ar"
                      ? "أبرز المعالم الموثقة في محافظة صامطة (اضغط للانتقال إلى السجل):"
                      : "Featured Documented Landmarks in Samtah (Click to Jump):"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.featuredRecords.map((rec, idx) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => scrollToRecord(rec.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        highlightedRecordId === rec.id
                          ? "border-[#E5B869] bg-[#E5B869] text-[#08100D]"
                          : "border-white/15 bg-white/5 text-[#F8F4EC] hover:border-[#E5B869]/70 hover:text-[#F5D9A6]"
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">
                        0{idx + 1}
                      </span>
                      <span>{rec.name[locale]}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* ==================== 3. HERITAGE & ARCHAEOLOGICAL SITES (AL-SHARIF FORT FIRST) ==================== */}
            <section ref={heritageRef} className="scroll-mt-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#E5B869]">
                    {locale === "ar"
                      ? "التراث والآثار (حصن الشريف في المقدمة)"
                      : "Heritage & Archaeology (Al-Sharif Fort Featured)"}
                  </span>
                  <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                    {locale === "ar"
                      ? `أبرز المواقع التراثية والأثرية في ${profile.shortNameAr}`
                      : `Heritage & Archaeological Landmarks in ${profile.shortNameEn}`}
                  </h3>
                </div>
                <a
                  href={googleMapsSearch(
                    "مواقع تراثية وتاريخية",
                    profile.shortNameAr
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F5D9A6] transition hover:border-[#E5B869]"
                >
                  <span>
                    {locale === "ar"
                      ? "بحث استرشادي للتراث على الخرائط"
                      : "Indicative Heritage Map Search"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {namedHeritage.map((item) => (
                  <AttractionCard
                    key={item.id}
                    item={item}
                    profile={profile}
                    locale={locale}
                    userLocation={userLocation}
                    isHighlighted={highlightedRecordId === item.id}
                  />
                ))}
              </div>

              {/* Strictly separated historical-only references pending field verification */}
              {historicalContextHeritage.length > 0 && (
                <div className="mt-5 rounded-2xl border border-white/10 bg-[#091310]/85 p-4 sm:p-5">
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold text-white/80">
                    <BookOpen className="h-4 w-4 text-[#E5B869]" />
                    <span>
                      {locale === "ar"
                        ? "إشارات تاريخية مرجعية (لا تُعرض كوجهات مفتوحة قبل التحقق الميداني)"
                        : "Historical Context References (Not Open Visitor Destinations — Pending Field Verification)"}
                    </span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {historicalContextHeritage.map((item) => (
                      <AttractionCard
                        key={item.id}
                        item={item}
                        profile={profile}
                        locale={locale}
                        userLocation={userLocation}
                        isHighlighted={highlightedRecordId === item.id}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* ==================== 4. COASTAL & TOURIST ATTRACTIONS (AS-SAHI COAST) ==================== */}
            <section ref={attractionsRef} className="scroll-mt-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-300">
                    {locale === "ar"
                      ? "الأماكن السياحية والامتداد الساحلي (مركز السهي)"
                      : "Tourist Attractions & Red Sea Coast (As-Sahi Center)"}
                  </span>
                  <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                    {locale === "ar"
                      ? `الواجهات البحرية والشواطئ الموثقة في ${profile.shortNameAr}`
                      : `Documented Waterfronts & Beaches in ${profile.shortNameEn}`}
                  </h3>
                </div>
                <a
                  href={googleMapsSearch("أماكن سياحية", profile.shortNameAr)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F5D9A6] transition hover:border-[#E5B869]"
                >
                  <span>
                    {locale === "ar"
                      ? "بحث استرشادي على الخرائط"
                      : "Indicative Maps Search"}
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
                    isHighlighted={highlightedRecordId === item.id}
                  />
                ))}
              </div>
            </section>

            {/* ==================== 5. TRADITIONAL MARKETS & CULTURAL / EDUCATIONAL HERITAGE ==================== */}
            <section ref={marketsRef} className="scroll-mt-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#E5B869]">
                    {locale === "ar"
                      ? "الأسواق الشعبية والموروث الثقافي والعلمي"
                      : "Traditional Markets & Cultural Heritage"}
                  </span>
                  <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                    {locale === "ar"
                      ? `سوق الاثنين الشعبي وموروث الفل والعلم في ${profile.shortNameAr}`
                      : `Monday Traditional Market, Jasmine & Educational Heritage in ${profile.shortNameEn}`}
                  </h3>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {profile.markets.map((item) => (
                  <AttractionCard
                    key={item.id}
                    item={item}
                    profile={profile}
                    locale={locale}
                    userLocation={userLocation}
                    isHighlighted={highlightedRecordId === item.id}
                  />
                ))}
                {profile.culturalExperiences.map((item) => (
                  <AttractionCard
                    key={item.id}
                    item={item}
                    profile={profile}
                    locale={locale}
                    userLocation={userLocation}
                    isHighlighted={highlightedRecordId === item.id}
                  />
                ))}
              </div>
            </section>

            {/* ==================== 6. PARKS & WALKWAYS ==================== */}
            <section ref={parksRef} className="scroll-mt-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-300">
                    {locale === "ar"
                      ? "الحدائق والمتنزهات والمماشي"
                      : "Parks, Green Spaces & Walkways"}
                  </span>
                  <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                    {locale === "ar"
                      ? `الحدائق والمماشي الموثقة في ${profile.shortNameAr}`
                      : `Documented Parks & Walkways in ${profile.shortNameEn}`}
                  </h3>
                </div>
                <a
                  href={googleMapsSearch(
                    "حدائق ومتنزهات",
                    profile.shortNameAr
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F5D9A6] transition hover:border-[#E5B869]"
                >
                  <span>
                    {locale === "ar"
                      ? "بحث استرشادي للحدائق على الخرائط"
                      : "Indicative Parks Search"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {namedParks.map((item) => (
                  <AttractionCard
                    key={item.id}
                    item={item}
                    profile={profile}
                    locale={locale}
                    userLocation={userLocation}
                    isHighlighted={highlightedRecordId === item.id}
                  />
                ))}
              </div>

              {pendingParks.length > 0 && (
                <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-4 sm:p-5">
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold text-amber-200">
                    <AlertTriangle className="h-4 w-4 text-amber-300" />
                    <span>
                      {locale === "ar"
                        ? "مشاريع بلدية مذكورة في التقارير — بانتظار التحقق التشغيلي الحالي (لا تُعرض كخدمات جاهزة بعد)"
                        : "Municipal Projects Named in Reports — Pending Current Operational Confirmation"}
                    </span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {pendingParks.map((item) => (
                      <AttractionCard
                        key={item.id}
                        item={item}
                        profile={profile}
                        locale={locale}
                        userLocation={userLocation}
                        isHighlighted={highlightedRecordId === item.id}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* ==================== 7. DEDICATED HOTELS & SERVICED APARTMENTS (MINISTRY OF TOURISM S23) ==================== */}
            <section ref={hotelsRef} className="scroll-mt-6">
              <div className="rounded-3xl border border-[#E5B869]/25 bg-[#0A1713]/90 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex max-w-2xl items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E5B869]/40 bg-[#E5B869]/15 text-[#F5D9A6]">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-arabicDisplay text-xl font-extrabold sm:text-2xl">
                        {locale === "ar"
                          ? `الفنادق والشقق الفندقية في ${profile.shortNameAr}`
                          : `Hotels & Serviced Apartments in ${profile.shortNameEn}`}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#F8F4EC]/78">
                        {locale === "ar"
                          ? "لم تُوثق قائمة فنادق أو وحدات إيواء مرخصة في هذه المراجعة المكتبية، ولا نعرض أسماء أو أرقاماً أو تقييمات غير موثقة. استخدم خدمة الاستعلام الرسمية عن المرخصين في وزارة السياحة أو البحث الاسترشادي على خرائط Google."
                          : "No licensed lodging properties were confirmed in this documentary review, and we never fabricate hotel names, phone numbers, or ratings. Use the official Ministry of Tourism licensed activities inquiry or indicative Google Maps search."}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {tourismLicenseSource && (
                      <a
                        href={tourismLicenseSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#12A4B5]/50 bg-[#0B3B49]/75 px-4 py-2.5 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>
                          {locale === "ar"
                            ? "الاستعلام عن المرخصين — وزارة السياحة"
                            : "Ministry of Tourism License Lookup"}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a
                      href={googleMapsSearch(
                        "فنادق وشقق فندقية",
                        profile.shortNameAr
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E5B869] px-5 py-2.5 text-xs font-bold text-[#08100D] transition hover:bg-[#F7E0B5]"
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
            </section>

            {/* ==================== 8. DEDICATED HEALTHCARE: HOSPITALS VS PRIMARY HEALTH CENTERS ==================== */}
            <section ref={healthcareRef} className="scroll-mt-6">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-rose-300">
                    {locale === "ar"
                      ? "الرعاية الصحية والخدمات الطبية"
                      : "Healthcare Services"}
                  </span>
                  <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold sm:text-3xl">
                    {locale === "ar"
                      ? `المستشفيات والمراكز الصحية في ${profile.shortNameAr}`
                      : `Hospitals & Primary Health Centers in ${profile.shortNameEn}`}
                  </h3>
                </div>
                {mohMapSource && (
                  <a
                    href={mohMapSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#12A4B5]/45 bg-[#0B3B49]/70 px-4 py-2 text-xs font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar"
                        ? "الخريطة التفاعلية لوزارة الصحة (الدليل المباشر)"
                        : "Official MOH Interactive Health Map"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {/* Hospitals Column */}
                <div className="flex flex-col justify-between rounded-2xl border border-rose-400/25 bg-[#120D10]/85 p-5">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/15 text-rose-300">
                        <Hospital className="h-5 w-5" />
                      </span>
                      <div>
                        <h4 className="font-arabicDisplay text-base font-bold">
                          {locale === "ar" ? "المستشفيات" : "Hospitals"}
                        </h4>
                        <span className="text-[11px] text-rose-200/75">
                          {locale === "ar"
                            ? "سجلات المستشفيات الموثقة الاسم • لا يُفترض توفر الطوارئ ٢٤ ساعة دون تحقق مباشر"
                            : "Documented hospital records • Do not assume 24/7 emergency without direct check"}
                        </span>
                      </div>
                    </div>

                    {profile.hospitals.map((hosp) => (
                      <HealthcareFacilityCard
                        key={hosp.id}
                        facility={hosp}
                        locale={locale}
                        accent="rose"
                      />
                    ))}

                    <p className="text-[11px] leading-relaxed text-white/70">
                      {locale === "ar"
                        ? "للحالات الطارئة في المملكة اتصل بالهلال الأحمر (٩٩٧)، وللاستفسارات الصحية والأقسام العاملة اتصل بوزارة الصحة (٩٣٧) أو راجع دليل وزارة الصحة المباشر."
                        : "For emergencies in Saudi Arabia call 997; for active departments and inquiries call MOH 937 or check the official MOH live directory."}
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
                        ? "بحث استرشادي للمستشفيات في صامطة"
                        : "Indicative Search: Hospitals in Samtah"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Primary Health Centers Column */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#12A4B5]/30 bg-[#081920]/85 p-5">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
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
                            ? "مراكز رعاية أولية منفصلة عن المستشفيات — راجع ساعاتها في تطبيق «صحتي» أو دليل وزارة الصحة"
                            : "Primary clinics distinct from hospitals — verify live hours via Sehhaty or MOH directory"}
                        </span>
                      </div>
                    </div>

                    {namedHealthCenters.map((hc) => (
                      <HealthcareFacilityCard
                        key={hc.id}
                        facility={hc}
                        locale={locale}
                        accent="marine"
                      />
                    ))}

                    {pendingHealthCenters.length > 0 && (
                      <div className="space-y-3 rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span>
                            {locale === "ar"
                              ? "مراكز مذكورة في تقارير سابقة — لا تُعرض كمنشآت عاملة قبل التحقق من دليل وزارة الصحة:"
                              : "Historically mentioned centers — not listed as confirmed operating facilities pending MOH verification:"}
                          </span>
                        </div>
                        {pendingHealthCenters.map((hc) => (
                          <HealthcareFacilityCard
                            key={hc.id}
                            facility={hc}
                            locale={locale}
                            accent="marine"
                          />
                        ))}
                      </div>
                    )}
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
                        ? "بحث استرشادي للمراكز الصحية في صامطة"
                        : "Indicative Search: Health Centers in Samtah"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </section>

            {/* ==================== 9. PHARMACIES, RESTAURANTS & PUBLIC SERVICES (HONEST UNVERIFIED DIRECTORY) ==================== */}
            <section ref={servicesRef} className="scroll-mt-6">
              <div className="mb-4">
                <span className="text-xs font-bold text-[#6CE4F0]">
                  {locale === "ar"
                    ? "الخدمات المساندة والمطاعم والصيدليات"
                    : "Pharmacies, Dining & Public Services"}
                </span>
                <h3 className="mt-1 font-arabicDisplay text-2xl font-extrabold">
                  {locale === "ar"
                    ? `خدمات أخرى في محافظة ${profile.shortNameAr}`
                    : `Additional Services in ${profile.shortNameEn}`}
                </h3>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {/* Pharmacies */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0A1715]/90 p-5">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F8F4EC]">
                      <Pill className="h-4 w-4 text-[#6CE4F0]" />
                      <span>{locale === "ar" ? "الصيدليات" : "Pharmacies"}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/75">
                      {locale === "ar"
                        ? "لا تتوفر قائمة صيدليات محدثة موثقة بالأسماء في هذه المراجعة المكتبية. يُنصح بالتحقق من الخريطة التفاعلية لوزارة الصحة أو البحث الاسترشادي."
                        : "No current named pharmacy list is verified in this documentary review. Check the official MOH interactive map or indicative Google Maps search."}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-col gap-2">
                    {mohMapSource && (
                      <a
                        href={mohMapSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#12A4B5]/40 bg-[#12A4B5]/12 px-3 py-2 text-[11px] font-bold text-[#C7F8FC] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>
                          {locale === "ar"
                            ? "دليل وزارة الصحة"
                            : "MOH Interactive Map"}
                        </span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <a
                      href={googleMapsSearch("صيدليات", profile.shortNameAr)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold text-[#F5D9A6] transition hover:border-[#E5B869]"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>
                        {locale === "ar"
                          ? "بحث استرشادي للصيدليات"
                          : "Indicative Pharmacies Search"}
                      </span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {/* Restaurants & Cafes */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0A1715]/90 p-5">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F8F4EC]">
                      <Utensils className="h-4 w-4 text-[#E5B869]" />
                      <span>
                        {locale === "ar"
                          ? "المطاعم والمقاهي"
                          : "Restaurants & Cafes"}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/75">
                      {locale === "ar"
                        ? "أسماء ومواقع المطاعم والمقاهي الفردية تحتاج تحققاً مستقلاً؛ ومن أبرز أطباق المطبخ الجازاني التراثي: المغش، المرسة، الحيسية، والسمك الميفا."
                        : "Individual restaurant and cafe names/locations require separate verification. Signature traditional Jazan dishes include Al-Maghash, Al-Marsa, Al-Haisiyah, and Mifa Fish."}
                    </p>
                  </div>
                  <a
                    href={googleMapsSearch("مطاعم ومقاهي", profile.shortNameAr)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5B869]/40 bg-[#E5B869]/12 px-3 py-2 text-[11px] font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar"
                        ? "بحث استرشادي للمطاعم والمقاهي"
                        : "Indicative Dining Search"}
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {/* Fuel & Public Services */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0A1715]/90 p-5">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F8F4EC]">
                      <Fuel className="h-4 w-4 text-[#6CE4F0]" />
                      <span>
                        {locale === "ar"
                          ? "محطات الوقود والخدمات العامة"
                          : "Fuel & Public Services"}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/75">
                      {locale === "ar"
                        ? "لم تُوثق قائمة محطات وقود محددة في هذه المراجعة؛ استخدم البحث الاسترشادي المرتبط بنطاق محافظة صامطة."
                        : "Specific fuel stations are not listed in this review; use the indicative search scoped to Samtah Governorate."}
                    </p>
                  </div>
                  <a
                    href={googleMapsSearch(
                      "محطات وقود وخدمات عامة",
                      profile.shortNameAr
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold text-[#F5D9A6] transition hover:border-[#E5B869]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar"
                        ? "بحث استرشادي لمحطات الوقود"
                        : "Indicative Fuel Stations Search"}
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </section>

            {/* ==================== 10. INDEPENDENT EVENTS & FESTIVALS SYSTEM ==================== */}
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
                <div role="tablist" className="mb-5 flex flex-wrap gap-2">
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
                        {tab.id === "archive" && (
                          <Archive className="h-3 w-3" />
                        )}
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
                        ? `لا توجد فعاليات معلنة ومؤكدة بتواريخ مستقبلية حالياً في هذا التصنيف لمحافظة ${profile.shortNameAr}.`
                        : `No officially confirmed events with exact dates are currently listed in this category for ${profile.shortNameEn}.`}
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
                              <strong>
                                {locale === "ar"
                                  ? "الجهة المنظمة: "
                                  : "Organizer: "}
                              </strong>
                              {ev.organizer[locale]}
                            </div>
                            <div className="text-white/75">
                              <strong>
                                {locale === "ar"
                                  ? "التاريخ والوقت: "
                                  : "Date & Time: "}
                              </strong>
                              {ev.startDate && ev.endDate
                                ? `${ev.startDate} → ${ev.endDate} • ${ev.timeLabel[locale]}`
                                : ev.timeLabel[locale]}
                            </div>
                            <div className="text-white/75">
                              <strong>
                                {locale === "ar" ? "الموقع: " : "Venue: "}
                              </strong>
                              {ev.locationLabel[locale]}
                            </div>
                            <div className="text-white/75">
                              <strong>
                                {locale === "ar"
                                  ? "الدخول / الحجز: "
                                  : "Entry / Booking: "}
                              </strong>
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
                                <span>
                                  {locale === "ar"
                                    ? "نطاق المحافظة"
                                    : "Governorate Area"}
                                </span>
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
                    {locale === "ar"
                      ? "المصادر الرسمية للفعاليات:"
                      : "Official Event Sources:"}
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

            {/* ==================== 11. CONTEXTUAL AI GUIDE BANNER ==================== */}
            <section className="rounded-3xl border border-[#E5B869]/30 bg-gradient-to-r from-[#0D2018] via-[#0B1B16] to-[#08242E] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5B869]">
                    <Sparkles className="h-4 w-4" />
                    <span>
                      {locale === "ar"
                        ? `المرشد السياحي الذكي — مرتبط بالبيانات الموثقة لمحافظة ${profile.shortNameAr}`
                        : `Smart Tourism Guide — Linked to Verified ${profile.shortNameEn} Records`}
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

            {/* ==================== 12. GOVERNORATE DOCUMENTARY SOURCES SUMMARY ==================== */}
            {profile.officialSources.length > 0 && (
              <section className="rounded-2xl border border-white/10 bg-black/25 p-4 sm:p-5">
                <SourceCitationsList
                  sources={profile.officialSources}
                  locale={locale}
                />
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
