import rawSamtahData from "@/data/samtah-verified-data.json";
import { BilingualText, Locale } from "@/data/jazanData";

export type SamtahPublicListing =
  | "named_record_with_current_status_notice"
  | "cultural_content_only"
  | "historical_context_only"
  | "historical_context_only_pending_field_verification"
  | "pending_current_operational_verification";

export type SamtahRecordCategory =
  | "heritage"
  | "tourism"
  | "market"
  | "culture"
  | "park"
  | "hospital"
  | "health_center";

export interface SamtahSource {
  id: string;
  publisher: string;
  title: string;
  publishedAt: string | null;
  url: string;
  type: string;
  note?: string;
}

export interface SamtahAdministrativeCenter {
  nameAr: string;
  nameEn: string;
  class: string;
  sourceIds: string[];
}

export interface SamtahVerifiedRecord {
  id: string;
  category: SamtahRecordCategory;
  nameAr: string;
  nameEn: string;
  governorateId: string;
  areaAr: string;
  areaEn: string;
  descriptionAr: string;
  descriptionEn: string;
  sourceIds: string[];
  documentaryReviewedAt: string;
  identityStatus: string;
  publicListing: SamtahPublicListing;
  locationStatus: string;
  latitude: number | null;
  longitude: number | null;
  googlePlaceId: string | null;
  mapsSearchQuery: string | null;
  verifiedDirectionsUrl: string | null;
  roadAccess: string | null;
  fourWheelDriveRequired: boolean | null;
  wheelchairAccess: string | null;
  entryFeeSar: number | null;
  openingHours: string | null;
  currentVisitorAccess: string;
  currentOperationsCheckedAt: string | null;
  fieldVerifiedAt: string | null;
  currentStatusNoteAr: string;
  currentStatusNoteEn: string;
  featured?: boolean;
  builtHijriYear?: number;
  builtGregorianYear?: number;
  restoredHijriYear?: number;
  mediaNoteAr?: string;
  sourceReportedDistanceFromSamtahKm?: number;
  distanceNoteAr?: string;
  scheduleNoteAr?: string;
  scheduleNoteEn?: string;
  operatorAr?: string;
  officialHistoricalMapReference?: {
    url: string;
    sourceId: string;
    currentRedirectVerified: boolean;
  };
}

export interface SamtahUnverifiedCategory {
  category: string;
  status: string;
  officialDirectorySourceId?: string;
}

export interface SamtahVerifiedDataset {
  $schemaVersion: string;
  purposeAr: string;
  documentaryReviewedAt: string;
  scope: string;
  governorate: {
    id: string;
    nameAr: string;
    nameEn: string;
    tourismRegionAr: string;
    tourismRegionEn: string;
    geographyNoteAr: string;
    geographyNoteEn: string;
    taglineAr: string;
    taglineEn: string;
    descriptionAr: string;
    descriptionEn: string;
    administrativeCenters: SamtahAdministrativeCenter[];
    sources: string[];
    featuredRecordOrder: string[];
  };
  records: SamtahVerifiedRecord[];
  sources: Record<string, Omit<SamtahSource, "id">>;
  integrationInstructionsAr: string[];
  unverifiedCategories: SamtahUnverifiedCategory[];
}

export const SAMTAH_VERIFIED_DATA =
  rawSamtahData as unknown as SamtahVerifiedDataset;

export function getSamtahSource(sourceId: string): SamtahSource | null {
  const src = SAMTAH_VERIFIED_DATA.sources[sourceId];
  if (!src) return null;
  return { id: sourceId, ...src };
}

export function resolveSamtahSources(sourceIds: string[]): SamtahSource[] {
  return sourceIds
    .map((id) => getSamtahSource(id))
    .filter((s): s is SamtahSource => s !== null);
}

export function getSamtahRecordById(id: string): SamtahVerifiedRecord | null {
  return SAMTAH_VERIFIED_DATA.records.find((r) => r.id === id) ?? null;
}

/**
 * Single canonical reference to Al-Sharif Historic Fort (Samtah Fort).
 * Reused across the Samtah Hub, the main Featured Attractions showcase,
 * and the AI Tourism Assistant without duplicating records.
 */
export const SAMTAH_AL_SHARIF_FORT: SamtahVerifiedRecord =
  getSamtahRecordById("samtah-al-sharif-fort")!;

export function getSamtahFeaturedRecords(): SamtahVerifiedRecord[] {
  const ordered: SamtahVerifiedRecord[] = [];
  for (const id of SAMTAH_VERIFIED_DATA.governorate.featuredRecordOrder) {
    const rec = getSamtahRecordById(id);
    if (rec) ordered.push(rec);
  }
  return ordered;
}

export function getSamtahRecordsByCategory(
  category: SamtahRecordCategory
): SamtahVerifiedRecord[] {
  return SAMTAH_VERIFIED_DATA.records.filter((r) => r.category === category);
}

export function isSamtahNamedPublicRecord(rec: SamtahVerifiedRecord): boolean {
  return rec.publicListing === "named_record_with_current_status_notice";
}

export function isSamtahContextOnlyRecord(rec: SamtahVerifiedRecord): boolean {
  return (
    rec.publicListing === "cultural_content_only" ||
    rec.publicListing === "historical_context_only" ||
    rec.publicListing === "historical_context_only_pending_field_verification"
  );
}

export function isSamtahPendingOperationalRecord(
  rec: SamtahVerifiedRecord
): boolean {
  return rec.publicListing === "pending_current_operational_verification";
}

export function getSamtahCategoryLabel(
  category: SamtahRecordCategory
): BilingualText {
  switch (category) {
    case "heritage":
      return { ar: "تراث وآثار", en: "Heritage & Archaeology" };
    case "tourism":
      return { ar: "وجهة ساحلية وسياحية", en: "Coastal & Tourism Destination" };
    case "market":
      return { ar: "سوق شعبي تقليدي", en: "Traditional Market" };
    case "culture":
      return { ar: "موروث ثقافي وعلمي", en: "Cultural & Educational Heritage" };
    case "park":
      return { ar: "حدائق ومتنزهات", en: "Parks & Walkways" };
    case "hospital":
      return { ar: "مستشفى عام", en: "General Hospital" };
    case "health_center":
      return { ar: "مركز رعاية صحية أولية", en: "Primary Healthcare Center" };
  }
}

export function getSamtahAccessBadge(
  rec: SamtahVerifiedRecord,
  locale: Locale
): { label: string; tone: "amber" | "slate" | "teal" } {
  if (rec.currentVisitorAccess === "restricted_or_unverified") {
    return {
      label:
        locale === "ar"
          ? "حماية أثرية — إتاحة الزيارة غير مؤكدة"
          : "Protected Heritage — Visitor Access Unverified",
      tone: "amber",
    };
  }
  if (rec.currentVisitorAccess === "unverified_works_announced") {
    return {
      label:
        locale === "ar"
          ? "أُعلن مشروع تطوير — الافتتاح غير مؤكد"
          : "Works Announced — Completion Unverified",
      tone: "amber",
    };
  }
  if (rec.currentVisitorAccess === "not_confirmed") {
    return {
      label:
        locale === "ar"
          ? "ذكر تاريخي — غير مؤكد للزيارة"
          : "Historical Reference — Not Confirmed for Visits",
      tone: "slate",
    };
  }
  if (rec.publicListing === "cultural_content_only") {
    return {
      label:
        locale === "ar"
          ? "محتوى ثقافي عام (ليس موقعاً منفرداً)"
          : "Cultural Experience (Not a Single POI)",
      tone: "teal",
    };
  }
  if (rec.publicListing === "historical_context_only") {
    return {
      label:
        locale === "ar"
          ? "سياق تاريخي وعلمي فقط"
          : "Historical & Educational Context Only",
      tone: "slate",
    };
  }
  if (rec.publicListing === "pending_current_operational_verification") {
    return {
      label:
        locale === "ar"
          ? "بانتظار التحقق التشغيلي الحالي"
          : "Pending Current Operational Verification",
      tone: "amber",
    };
  }
  return {
    label:
      locale === "ar"
        ? "سجل موثق الاسم — حالة التشغيل غير مؤكدة"
        : "Documented Name — Live Status Unverified",
    tone: "teal",
  };
}

export function getSamtahMediaNotice(
  rec: SamtahVerifiedRecord
): BilingualText | null {
  if (rec.id !== "samtah-al-sharif-fort") return null;
  return {
    ar: "صورة فنية توضيحية معالجة وفرها صاحب المشروع — لا تُعد دليلًا على وجود نباتات الفل بالموقع أو الحالة الإنشائية الراهنة للحصن.",
    en: "Artistically edited illustrative image provided by the project owner — not documentary evidence of jasmine plants on site or the fort's current structural condition.",
  };
}

export function getSamtahHistoricalFacts(
  rec: SamtahVerifiedRecord
): BilingualText | null {
  if (rec.builtHijriYear && rec.builtGregorianYear) {
    return {
      ar: rec.restoredHijriYear
        ? `تاريخ البناء: ${rec.builtHijriYear}هـ (${rec.builtGregorianYear}م) • تجديد البناء: ${rec.restoredHijriYear}هـ`
        : `تاريخ البناء: ${rec.builtHijriYear}هـ (${rec.builtGregorianYear}م)`,
      en: rec.restoredHijriYear
        ? `Built: ${rec.builtHijriYear} AH (${rec.builtGregorianYear} CE) • Restored: ${rec.restoredHijriYear} AH`
        : `Built: ${rec.builtHijriYear} AH (${rec.builtGregorianYear} CE)`,
    };
  }
  return null;
}

export function getSamtahSourceReportedDistanceNote(
  rec: SamtahVerifiedRecord
): BilingualText | null {
  if (!rec.sourceReportedDistanceFromSamtahKm) return null;
  return {
    ar: `ورد في المرجع مسافة تقريبية نحو ${rec.sourceReportedDistanceFromSamtahKm} كم عن صامطة (مسافة تقريبية وردت في المرجع، وليست مسافة قيادة محسوبة).`,
    en: `Source reports an approximate reference distance of ~${rec.sourceReportedDistanceFromSamtahKm} km from Samtah (documentary note only, not a calculated driving distance).`,
  };
}

const PUBLISHER_EN_MAP: Record<string, string> = {
  "سعوديبيديا — وزارة الإعلام": "Saudipedia — Ministry of Media",
  "وكالة الأنباء السعودية (واس)": "Saudi Press Agency (SPA)",
  "وكالة الأنباء السعودية، منشور في صحيفة عاجل": "SPA (republished by Ajel)",
  "صحيفة الوطن السعودية": "Al-Watan Saudi Newspaper",
  "جريدة الرياض": "Al-Riyadh Newspaper",
  "وزارة الصحة": "Ministry of Health (MOH)",
  "شركة التأمين العربية التعاونية (AICC)": "Arabian Shield / AICC Medical Network",
  "وزارة السياحة": "Ministry of Tourism",
  "منصة اعتماد — بلدية السهي": "Etimad Platform — As-Sahi Municipality",
};

export function getLocalizedPublisherName(
  publisherAr: string,
  locale: Locale
): string {
  if (locale === "ar") return publisherAr;
  return PUBLISHER_EN_MAP[publisherAr] ?? publisherAr;
}
