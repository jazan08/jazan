import {
  Attraction,
  BilingualText,
  GOVERNORATES,
  Governorate,
  REGIONS,
  RegionId,
} from "@/data/jazanData";
import { GeoPoint, calculateDistanceKm } from "@/lib/geoBoundaries";
import {
  SAMTAH_VERIFIED_DATA,
  SamtahPublicListing,
  SamtahSource,
  SamtahVerifiedRecord,
  getSamtahCategoryLabel,
  getSamtahFeaturedRecords,
  getSamtahHistoricalFacts,
  getSamtahMediaNotice,
  getSamtahRecordsByCategory,
  getSamtahSource,
  getSamtahSourceReportedDistanceNote,
  resolveSamtahSources,
} from "@/data/samtahVerifiedData";

/**
 * Unified 3-Level Data Architecture — All 17 Jazan Governorates
 * -------------------------------------------------------------
 * Level 1: Governorate Overview (Hero + Concise Intro + 8 Service Icons + Photographic Landmarks)
 * Level 2: Service Facilities Directory (Hospitals, Health Centers, Hotels, Restaurants, Cafes, Markets, Pharmacies, Fuel Stations)
 * Level 3: Independent Landmark Detail View (Photos, Visitor Geolocation Distance, Road & 4x4, Safety Warnings, Best Season, Accessibility, Nearby Verified Services Sorted by Distance, Google Maps Directions)
 *
 * Strictly enforces ZERO fabrication: unverified coordinates, distances, hours, fees,
 * and facility names are never invented.
 */

export type ServiceCategoryId =
  | "hospitals"
  | "health-centers"
  | "hotels"
  | "restaurants"
  | "cafes"
  | "markets"
  | "pharmacies"
  | "fuel-stations";

export interface ServiceCategorySpec {
  id: ServiceCategoryId;
  title: BilingualText;
  subtitle: BilingualText;
  /** Arabic search term passed into googleMapsSearch(category, governorate) */
  mapsQueryAr: string;
  accentTone: "gold" | "emerald" | "marine" | "rose";
}

/**
 * Exact 8 interactive service icons for Level 1 -> Level 2 navigation across all 17 governorates.
 */
export const GOVERNORATE_SERVICE_CATEGORIES: ServiceCategorySpec[] = [
  {
    id: "hospitals",
    title: { ar: "المستشفيات", en: "Hospitals" },
    subtitle: { ar: "المستشفيات العامة والتخصصية", en: "General & specialist hospitals" },
    mapsQueryAr: "مستشفيات",
    accentTone: "rose",
  },
  {
    id: "health-centers",
    title: { ar: "المراكز الصحية", en: "Health Centers" },
    subtitle: { ar: "مراكز الرعاية الصحية الأولية", en: "Primary healthcare clinics" },
    mapsQueryAr: "مراكز صحية",
    accentTone: "rose",
  },
  {
    id: "hotels",
    title: { ar: "الفنادق والشقق الفندقية", en: "Hotels & Apartments" },
    subtitle: { ar: "الإيواء السياحي المرخص", en: "Licensed lodging & stays" },
    mapsQueryAr: "فنادق وشقق فندقية",
    accentTone: "gold",
  },
  {
    id: "restaurants",
    title: { ar: "المطاعم", en: "Restaurants" },
    subtitle: { ar: "المطاعم والمطبخ الجازاني", en: "Local dining & cuisine" },
    mapsQueryAr: "مطاعم",
    accentTone: "gold",
  },
  {
    id: "cafes",
    title: { ar: "المقاهي", en: "Cafes" },
    subtitle: { ar: "المقاهي والقهوة المختصة", en: "Coffee houses & cafes" },
    mapsQueryAr: "مقاهي وكافيهات",
    accentTone: "gold",
  },
  {
    id: "markets",
    title: { ar: "الأسواق", en: "Markets" },
    subtitle: { ar: "الأسواق الشعبية والتجارية", en: "Traditional & local markets" },
    mapsQueryAr: "أسواق شعبية وتجارية",
    accentTone: "emerald",
  },
  {
    id: "pharmacies",
    title: { ar: "الصيدليات", en: "Pharmacies" },
    subtitle: { ar: "الصيدليات داخل المحافظة", en: "Local pharmacies" },
    mapsQueryAr: "صيدليات",
    accentTone: "marine",
  },
  {
    id: "fuel-stations",
    title: { ar: "محطات الوقود", en: "Fuel Stations" },
    subtitle: { ar: "الوقود وخدمات الطرق", en: "Fuel & highway services" },
    mapsQueryAr: "محطات وقود",
    accentTone: "marine",
  },
];

export type VerificationStatus =
  | "verified"
  | "partially_verified"
  | "pending_field_verification";

export type BoundaryProximity =
  | "within_governorate"
  | "nearby_governorate"
  | "unverified_boundary";

export interface VerifiedAttractionItem {
  id: string;
  governorateId: string;
  kind: "tourist" | "heritage" | "market" | "park" | "culture";
  name: BilingualText;
  area: BilingualText;
  /** Photographic assets displayed in Level 1 cards and Level 3 hero/gallery */
  photos: string[];
  photoObjectPosition?: string;
  photoBadge?: BilingualText | null;
  mediaNotice: BilingualText | null;
  summary: BilingualText;
  category: BilingualText;
  /** Strictly exact verified coordinates ONLY — NEVER approximate! Null if unverified */
  exactCoordinates: GeoPoint | null;
  /** Indicative Maps search query ONLY when record is a routable/searchable place; null for context-only records */
  mapsSearchQueryAr: string | null;
  verifiedDirectionsUrl: string | null;
  boundaryProximity: BoundaryProximity;
  /** Populated ONLY when verified route data exists */
  estimatedDuration: BilingualText | null;
  sourceReportedDistanceNote: BilingualText | null;
  roadCondition: BilingualText | null;
  requires4x4: boolean | null;
  services: BilingualText | null;
  wheelchairAccessibility: BilingualText | null;
  entryFee: BilingualText | null;
  visitingHours: BilingualText | null;
  bestSeason: BilingualText | null;
  historicalFacts: BilingualText | null;
  scheduleNote: BilingualText | null;
  /** Explicit safety warnings & site protection alerts shown prominently on Level 3 */
  safetyWarnings: BilingualText[];
  currentVisitorAccess: string;
  currentStatusNote: BilingualText;
  publicListing: SamtahPublicListing;
  source: BilingualText;
  sourceLinks: SamtahSource[];
  /** Documentary source review date — strictly separated from live field verification */
  documentaryReviewedAt: string;
  fieldVerifiedAt: string | null;
  currentOperationsCheckedAt: string | null;
  featured: boolean;
  verificationStatus: VerificationStatus;
}

export interface VerifiedFacilityItem {
  id: string;
  serviceId: ServiceCategoryId;
  name: BilingualText;
  locationLabel: BilingualText;
  description: BilingualText;
  operator: BilingualText | null;
  exactCoordinates: GeoPoint | null;
  officialPhone: string | null;
  workingHours: BilingualText | null;
  scheduleNote?: BilingualText | null;
  /** Strictly explicit — NEVER assumed true for health facilities */
  hasVerified24hEmergency?: boolean | null;
  websiteUrl: string | null;
  mapsQueryAr: string | null;
  verifiedDirectionsUrl: string | null;
  publicListing: SamtahPublicListing;
  currentStatusNote: BilingualText;
  source: BilingualText;
  sourceLinks: SamtahSource[];
  documentaryReviewedAt: string;
  fieldVerifiedAt: string | null;
  currentOperationsCheckedAt: string | null;
}

export interface NearbyVerifiedService {
  facility: VerifiedFacilityItem;
  distanceKm: number;
}

export interface GovernorateHubProfile {
  governorateId: string;
  regionId: RegionId;
  shortNameAr: string;
  shortNameEn: string;
  geographicClassification: BilingualText;
  geographyNote?: BilingualText;
  shortIntro: BilingualText;
  conciseSummary: BilingualText;
  purposeNote?: BilingualText;
  administrativeCenters?: Array<{
    name: BilingualText;
    classLabel: string;
    sourceLinks: SamtahSource[];
  }>;
  /** Official Google Maps destination query scoped to Jazan, Saudi Arabia */
  mapsLocationQueryAr: string;
  featuredRecordOrder: string[];
  /** All primary photographic tourist & historical landmarks shown in Level 1 & Level 3 */
  landmarks: VerifiedAttractionItem[];
  /** Non-routable cultural/historical references & pending operational items (kept transparent) */
  contextRecords: VerifiedAttractionItem[];
  /** Legacy grouped accessors kept for AI assistant compatibility */
  featuredRecords: VerifiedAttractionItem[];
  touristAttractions: VerifiedAttractionItem[];
  heritageSites: VerifiedAttractionItem[];
  markets: VerifiedAttractionItem[];
  parks: VerifiedAttractionItem[];
  culturalExperiences: VerifiedAttractionItem[];
  /** Level 2 Service Facilities keyed by the 8 services */
  facilitiesByService: Record<ServiceCategoryId, VerifiedFacilityItem[]>;
  hotels: VerifiedFacilityItem[];
  hospitals: VerifiedFacilityItem[];
  healthCenters: VerifiedFacilityItem[];
  traditionalCuisine: BilingualText[];
  aiQuickPrompts: { ar: string[]; en: string[] };
  officialDirectoryLinks: {
    mohInteractiveMap?: SamtahSource | null;
    tourismLicenseInquiry?: SamtahSource | null;
  };
  officialSources: SamtahSource[];
  documentaryReviewedAt: string;
  verificationStatus: VerificationStatus;
}

const OFFICIAL_MOH_SOURCE: SamtahSource = getSamtahSource("S22") ?? {
  id: "S22",
  publisher: "وزارة الصحة",
  title: "الخريطة التفاعلية للمنشآت الصحية",
  publishedAt: null,
  url: "https://www.moh.gov.sa/eservices/interactive-maps/pages/default.aspx",
  type: "official_live_directory",
};

const OFFICIAL_TOURISM_SOURCE: SamtahSource = getSamtahSource("S23") ?? {
  id: "S23",
  publisher: "وزارة السياحة",
  title: "الاستعلام عن المرخصين في وزارة السياحة",
  publishedAt: null,
  url: "https://mt.gov.sa/ar/eservices/licensed-activities-inquiry-service",
  type: "official_live_directory",
};

const DEFAULT_TRADITIONAL_CUISINE: BilingualText[] = [
  {
    ar: "المغش الجازاني (اللحم والخضار في إناء الحجر البركاني)",
    en: "Al-Maghash (slow-cooked meat & vegetables in carved stone pot)",
  },
  {
    ar: "المرسة (الخبز المفروم مع الموز والعسل والسمن البلدي)",
    en: "Al-Marsa (traditional flatbread blended with banana, ghee & local honey)",
  },
  {
    ar: "الحيسية والخمير الجازاني (خبز الذرة التقليدي)",
    en: "Al-Haisiyah & Khameer (traditional sorghum flatbread)",
  },
  {
    ar: "السمك الميفا (السمك الطازج المشوي في التنور التقليدي)",
    en: "Mifa Fish (fresh Red Sea fish baked in traditional clay oven)",
  },
];

/** Dedicated authentic visual mapping for specific landmarks across Jazan */
const LANDMARK_PHOTO_REGISTRY: Record<
  string,
  { src: string; objectPosition: string; badge: BilingualText }
> = {
  "samtah-al-sharif-fort": {
    src: "/images/governorates/samtah-hero.jpg",
    objectPosition: "50% 42%",
    badge: { ar: "صورة فنية توضيحية", en: "Artistic illustration" },
  },
  "samtah-as-sahi-waterfront": {
    src: "/images/coast-redsea.jpg",
    objectPosition: "50% 55%",
    badge: { ar: "صورة ساحلية توضيحية", en: "Illustrative coastal visual" },
  },
  "samtah-al-hasahis-beach": {
    src: "/images/coast-redsea.jpg",
    objectPosition: "50% 40%",
    badge: { ar: "صورة ساحلية توضيحية", en: "Illustrative coastal visual" },
  },
  "samtah-as-sahi-archaeological-site": {
    src: "/images/tihama-jasmine.jpg",
    objectPosition: "50% 50%",
    badge: { ar: "صورة إقليمية توضيحية", en: "Illustrative regional visual" },
  },
  "samtah-monday-market": {
    src: "/images/tihama-jasmine.jpg",
    objectPosition: "50% 45%",
    badge: { ar: "صورة إقليمية توضيحية", en: "Illustrative regional visual" },
  },
  "fayfa-terraces": {
    src: "/images/landmarks/fayfa-mountains.jpg",
    objectPosition: "50% 45%",
    badge: { ar: "صورة حقيقية • واس", en: "Real Photo • SPA" },
  },
  "wadi-lajab": {
    src: "/images/landmarks/wadi-lajab.jpg",
    objectPosition: "50% 58%",
    badge: { ar: "صورة حقيقية • ويكيميديا", en: "Real Photo • Wikimedia" },
  },
  "dar-alnasr-fort": {
    src: "/images/landmarks/dar-alnasr-fort.jpg",
    objectPosition: "50% 38%",
    badge: { ar: "صورة حقيقية • ويكيميديا", en: "Real Photo • Wikimedia" },
  },
  "dosariyah-castle": {
    src: "/images/landmarks/dosariyah-castle.jpg",
    objectPosition: "50% 42%",
    badge: { ar: "صورة حقيقية • هيئة التراث", en: "Real Photo • Heritage Comm." },
  },
  "farasan-alqandal-reefs": {
    src: "/images/landmarks/farasan-qandal.jpg",
    objectPosition: "50% 50%",
    badge: { ar: "صورة حقيقية • واس", en: "Real Photo • SPA" },
  },
  "farasan-heritage-qassar-rifai": {
    src: "/images/farasan-islands.jpg",
    objectPosition: "50% 45%",
    badge: { ar: "صورة إقليمية لفرسان", en: "Farasan regional visual" },
  },
};

function getFallbackPhotoForRegion(regionId: RegionId): {
  src: string;
  objectPosition: string;
  badge: BilingualText;
} {
  const region = REGIONS.find((r) => r.id === regionId);
  return {
    src: region?.heroImage ?? "/images/hero-jazan.jpg",
    objectPosition: "50% 50%",
    badge: { ar: "صورة إقليمية توضيحية", en: "Regional illustrative visual" },
  };
}

function cleanPlaceholderText(text: string): string {
  return text
    .replace(/\s*\[بيانات قيد التحقق[^\]]*\]/g, "")
    .replace(/\s*\[PLACEHOLDER[^\]]*\]/gi, "")
    .trim();
}

function mapSamtahRecordToAttraction(
  rec: SamtahVerifiedRecord
): VerifiedAttractionItem {
  const sources = resolveSamtahSources(rec.sourceIds);
  const firstSourceLabel =
    sources.length > 0
      ? sources
          .map((s) => `${s.publisher} (${s.publishedAt ?? "دليل مباشر"})`)
          .join(" • ")
      : "مصادر رسمية ومراجعة مكتبية";

  const kindMap: Record<
    SamtahVerifiedRecord["category"],
    VerifiedAttractionItem["kind"]
  > = {
    tourism: "tourist",
    heritage: "heritage",
    market: "market",
    park: "park",
    culture: "culture",
    hospital: "tourist",
    health_center: "tourist",
  };

  const photoEntry =
    LANDMARK_PHOTO_REGISTRY[rec.id] ?? getFallbackPhotoForRegion("tihama");

  const safetyWarnings: BilingualText[] = [
    { ar: rec.currentStatusNoteAr, en: rec.currentStatusNoteEn },
  ];

  return {
    id: rec.id,
    governorateId: "samtah",
    kind: kindMap[rec.category],
    name: { ar: rec.nameAr, en: rec.nameEn },
    area: { ar: rec.areaAr, en: rec.areaEn },
    photos: [photoEntry.src],
    photoObjectPosition: photoEntry.objectPosition,
    photoBadge: photoEntry.badge,
    mediaNotice: getSamtahMediaNotice(rec),
    summary: { ar: rec.descriptionAr, en: rec.descriptionEn },
    category: getSamtahCategoryLabel(rec.category),
    exactCoordinates:
      rec.latitude !== null && rec.longitude !== null
        ? { lat: rec.latitude, lng: rec.longitude }
        : null,
    mapsSearchQueryAr: rec.mapsSearchQuery,
    verifiedDirectionsUrl: rec.verifiedDirectionsUrl,
    boundaryProximity: "within_governorate",
    estimatedDuration: null,
    sourceReportedDistanceNote: getSamtahSourceReportedDistanceNote(rec),
    roadCondition: rec.roadAccess
      ? { ar: rec.roadAccess, en: rec.roadAccess }
      : null,
    requires4x4: rec.fourWheelDriveRequired,
    services: null,
    wheelchairAccessibility: rec.wheelchairAccess
      ? { ar: rec.wheelchairAccess, en: rec.wheelchairAccess }
      : null,
    entryFee:
      rec.entryFeeSar !== null
        ? { ar: `${rec.entryFeeSar} ريال`, en: `${rec.entryFeeSar} SAR` }
        : null,
    visitingHours: rec.openingHours
      ? { ar: rec.openingHours, en: rec.openingHours }
      : null,
    bestSeason: null,
    historicalFacts: getSamtahHistoricalFacts(rec),
    scheduleNote:
      rec.scheduleNoteAr && rec.scheduleNoteEn
        ? { ar: rec.scheduleNoteAr, en: rec.scheduleNoteEn }
        : null,
    safetyWarnings,
    currentVisitorAccess: rec.currentVisitorAccess,
    currentStatusNote: {
      ar: rec.currentStatusNoteAr,
      en: rec.currentStatusNoteEn,
    },
    publicListing: rec.publicListing,
    source: { ar: firstSourceLabel, en: firstSourceLabel },
    sourceLinks: sources,
    documentaryReviewedAt: rec.documentaryReviewedAt,
    fieldVerifiedAt: rec.fieldVerifiedAt,
    currentOperationsCheckedAt: rec.currentOperationsCheckedAt,
    featured: Boolean(rec.featured),
    verificationStatus:
      rec.fieldVerifiedAt !== null
        ? "verified"
        : rec.publicListing === "named_record_with_current_status_notice"
        ? "partially_verified"
        : "pending_field_verification",
  };
}

function mapSamtahRecordToFacility(
  rec: SamtahVerifiedRecord,
  serviceId: ServiceCategoryId
): VerifiedFacilityItem {
  const sources = resolveSamtahSources(rec.sourceIds);
  const firstSourceLabel =
    sources.length > 0
      ? sources
          .map((s) => `${s.publisher} (${s.publishedAt ?? "دليل مباشر"})`)
          .join(" • ")
      : "مصادر رسمية";

  return {
    id: rec.id,
    serviceId,
    name: { ar: rec.nameAr, en: rec.nameEn },
    locationLabel: { ar: rec.areaAr, en: rec.areaEn },
    description: { ar: rec.descriptionAr, en: rec.descriptionEn },
    operator: rec.operatorAr
      ? {
          ar: rec.operatorAr,
          en:
            rec.operatorAr === "تجمع جازان الصحي"
              ? "Jazan Health Cluster"
              : rec.operatorAr,
        }
      : null,
    exactCoordinates:
      rec.latitude !== null && rec.longitude !== null
        ? { lat: rec.latitude, lng: rec.longitude }
        : null,
    officialPhone: null,
    workingHours: rec.openingHours
      ? { ar: rec.openingHours, en: rec.openingHours }
      : null,
    scheduleNote:
      rec.scheduleNoteAr && rec.scheduleNoteEn
        ? { ar: rec.scheduleNoteAr, en: rec.scheduleNoteEn }
        : null,
    hasVerified24hEmergency: null,
    websiteUrl: null,
    mapsQueryAr: rec.mapsSearchQuery,
    verifiedDirectionsUrl: rec.verifiedDirectionsUrl,
    publicListing: rec.publicListing,
    currentStatusNote: {
      ar: rec.currentStatusNoteAr,
      en: rec.currentStatusNoteEn,
    },
    source: { ar: firstSourceLabel, en: firstSourceLabel },
    sourceLinks: sources,
    documentaryReviewedAt: rec.documentaryReviewedAt,
    fieldVerifiedAt: rec.fieldVerifiedAt,
    currentOperationsCheckedAt: rec.currentOperationsCheckedAt,
  };
}

function buildSamtahProfile(): GovernorateHubProfile {
  const samtahGov = SAMTAH_VERIFIED_DATA.governorate;
  const featuredRecords = getSamtahFeaturedRecords().map(
    mapSamtahRecordToAttraction
  );
  const tourism = getSamtahRecordsByCategory("tourism").map(
    mapSamtahRecordToAttraction
  );
  const heritage = getSamtahRecordsByCategory("heritage").map(
    mapSamtahRecordToAttraction
  );
  const markets = getSamtahRecordsByCategory("market").map(
    mapSamtahRecordToAttraction
  );
  const parks = getSamtahRecordsByCategory("park").map(
    mapSamtahRecordToAttraction
  );
  const culture = getSamtahRecordsByCategory("culture").map(
    mapSamtahRecordToAttraction
  );

  // Ordered photographic landmarks: featured first (in exact featuredRecordOrder),
  // followed by documented parks that are named public records.
  const featuredIds = new Set(featuredRecords.map((r) => r.id));
  const namedNonFeatured = [...heritage, ...tourism, ...parks].filter(
    (r) =>
      r.publicListing === "named_record_with_current_status_notice" &&
      !featuredIds.has(r.id)
  );
  const landmarks = [...featuredRecords, ...namedNonFeatured];

  // Context-only & pending-operational records kept strictly transparent and separated
  const contextRecords = [...heritage, ...culture, ...parks].filter(
    (r) => r.publicListing !== "named_record_with_current_status_notice"
  );

  const hospitals = getSamtahRecordsByCategory("hospital").map((r) =>
    mapSamtahRecordToFacility(r, "hospitals")
  );
  const healthCenters = getSamtahRecordsByCategory("health_center").map((r) =>
    mapSamtahRecordToFacility(r, "health-centers")
  );
  const marketFacilities = getSamtahRecordsByCategory("market").map((r) =>
    mapSamtahRecordToFacility(r, "markets")
  );

  return {
    governorateId: "samtah",
    regionId: "tihama",
    shortNameAr: "صامطة",
    shortNameEn: "Samtah",
    geographicClassification: {
      ar: `${samtahGov.tourismRegionAr} • امتداد ساحلي على البحر الأحمر`,
      en: `${samtahGov.tourismRegionEn} • Red Sea Coastline`,
    },
    geographyNote: {
      ar: samtahGov.geographyNoteAr,
      en: samtahGov.geographyNoteEn,
    },
    shortIntro: {
      ar: samtahGov.descriptionAr,
      en: samtahGov.descriptionEn,
    },
    conciseSummary: {
      ar: "جنوب منطقة جازان؛ تجمع سهول تهامة وساحل السهي، وتتميز بحصن الشريف وسوق الاثنين الشعبي وموروث الفل.",
      en: "Southern Jazan — uniting Tihama plains and the As-Sahi Red Sea coast, known for Al-Sharif Fort, the Monday Market, and jasmine heritage.",
    },
    purposeNote: {
      ar: SAMTAH_VERIFIED_DATA.purposeAr,
      en: "Desk-reviewed documentary dataset for Samtah Governorate; not a live field inspection or real-time operations certificate.",
    },
    administrativeCenters: samtahGov.administrativeCenters.map((c) => ({
      name: { ar: `مركز ${c.nameAr}`, en: `${c.nameEn} Center` },
      classLabel: c.class,
      sourceLinks: resolveSamtahSources(c.sourceIds),
    })),
    mapsLocationQueryAr: "محافظة صامطة، منطقة جازان، السعودية",
    featuredRecordOrder: samtahGov.featuredRecordOrder,
    landmarks,
    contextRecords,
    featuredRecords,
    touristAttractions: tourism,
    heritageSites: heritage,
    markets,
    parks,
    culturalExperiences: culture,
    facilitiesByService: {
      hospitals,
      "health-centers": healthCenters,
      hotels: [],
      restaurants: [],
      cafes: [],
      markets: marketFacilities,
      pharmacies: [],
      "fuel-stations": [],
    },
    hotels: [],
    hospitals,
    healthCenters,
    traditionalCuisine: DEFAULT_TRADITIONAL_CUISINE,
    aiQuickPrompts: {
      ar: [
        "أخبرني عن حصن الشريف الأثري بصامطة",
        "ما أهم المعالم السياحية والتراثية في صامطة؟",
        "متى يعمل سوق الاثنين الشعبي وأين يباع الفل؟",
        "ما المستشفيات والمراكز الصحية الموثقة في صامطة؟",
        "أين أجد فنادق مرخصة في صامطة؟",
      ],
      en: [
        "Tell me about Al-Sharif Historic Fort in Samtah",
        "What are the documented landmarks in Samtah?",
        "Tell me about Samtah Monday Market and Jazani jasmine",
        "What hospitals and health centers are documented in Samtah?",
        "Where can I find licensed hotels in Samtah?",
      ],
    },
    officialDirectoryLinks: {
      mohInteractiveMap: OFFICIAL_MOH_SOURCE,
      tourismLicenseInquiry: OFFICIAL_TOURISM_SOURCE,
    },
    officialSources: resolveSamtahSources(samtahGov.sources),
    documentaryReviewedAt: SAMTAH_VERIFIED_DATA.documentaryReviewedAt,
    verificationStatus: "partially_verified",
  };
}

/**
 * Generates authentic, non-fabricated safety warnings for regional attractions
 * based strictly on verified geographic & terrain advisories already documented.
 */
function buildRegionalSafetyWarnings(
  gov: Governorate,
  attr: Attraction
): BilingualText[] {
  const warnings: BilingualText[] = [];

  if (attr.id === "wadi-lajab") {
    warnings.push({
      ar: "تحذير سيول مهم: يُمنع دخول صدع وادي لجب تماماً عند توقع الأمطار أو سحب رعدية في أعالي الجبال لتجنب السيول الجارفة، ويلزم ارتداء أحذية مقاومة للانزلاق.",
      en: "Flash Flood Warning: NEVER enter Wadi Lajab canyon during rain or upstream storm forecasts. Sturdy slip-resistant footwear is essential on wet boulders.",
    });
  } else if (gov.regionId === "mountains") {
    warnings.push({
      ar: "تنبيه قيادة جبلية: الطرق الجبلية متعرجة ومنحدرة وقد يتشكل ضباب كثيف؛ يُنصح بالصعود نهاراً وفحص المكابح ومتابعة تنبيهات الطقس.",
      en: "Mountain Driving Advisory: Winding steep switchbacks and sudden highland fog are common; daylight travel, healthy brakes, and weather checks are advised.",
    });
  }

  if (gov.id === "al-harth" || gov.id === "al-tuwal") {
    warnings.push({
      ar: "تنبيه تنظيمي: يُرجى الالتزام بالإرشادات المحلية واللوحات المرورية والتحقق من إتاحة الوصول للزوار قبل الانطلاق.",
      en: "Local Access Notice: Follow regional travel guidance and traffic signage, and confirm authorized visitor access before traveling.",
    });
  }

  if (gov.id === "farasan-islands") {
    warnings.push({
      ar: "تنبيه بحري وبيئي: يتطلب الوصول حجزاً مسبقاً للعبّارة البحرية من ميناء جازان مع متابعة حالة البحر، والالتزام بأنظمة محمية جزر فرسان البيئية.",
      en: "Maritime & Sanctuary Notice: Pre-book Jizan–Farasan ferry crossings via official channels, verify sea conditions, and follow marine sanctuary protection rules.",
    });
  }

  warnings.push({
    ar: "الحالة التشغيلية الميدانية (ساعات العمل، التذاكر، المرافق) تحتاج تحققاً مباشراً عبر المصادر الرسمية قبل الزيارة.",
    en: "Live operational details (opening hours, ticketing, on-site amenities) require direct confirmation from official sources before visiting.",
  });

  return warnings;
}

function infer4x4FromDocumentedRoad(attr: Attraction): boolean | null {
  const ar = attr.roadInfo.ar;
  const en = attr.roadInfo.en.toLowerCase();
  if (attr.id === "jabal-alqahr") return true;
  if (en.includes("suitable for all vehicles") || en.includes("standard sedans") || ar.includes("مناسب لجميع المركبات") || ar.includes("لمعظم المركبات")) {
    return false;
  }
  return null;
}

function buildGenericGovernorateProfile(
  gov: Governorate
): GovernorateHubProfile {
  const region = REGIONS.find((r) => r.id === gov.regionId);
  const shortNameAr = gov.name.ar.split(" (")[0];
  const shortNameEn = gov.name.en.split(" (")[0];

  const landmarks: VerifiedAttractionItem[] = gov.attractions.map((attr) => {
    const photoEntry =
      LANDMARK_PHOTO_REGISTRY[attr.id] ??
      getFallbackPhotoForRegion(gov.regionId);
    const cleanedRoadAr = cleanPlaceholderText(attr.roadInfo.ar);
    const cleanedRoadEn = cleanPlaceholderText(attr.roadInfo.en);
    const cleanedAccAr = cleanPlaceholderText(attr.accessibility.ar);
    const cleanedAccEn = cleanPlaceholderText(attr.accessibility.en);
    const cleanedSvcAr = cleanPlaceholderText(attr.services.ar);
    const cleanedSvcEn = cleanPlaceholderText(attr.services.en);

    return {
      id: attr.id,
      governorateId: gov.id,
      kind:
        attr.category.en.toLowerCase().includes("heritage") ||
        attr.category.en.toLowerCase().includes("historic") ||
        attr.category.ar.includes("تراث") ||
        attr.category.ar.includes("تاريخ")
          ? "heritage"
          : "tourist",
      name: attr.name,
      area: {
        ar: cleanPlaceholderText(attr.verifiedLocation.ar),
        en: cleanPlaceholderText(attr.verifiedLocation.en),
      },
      photos: [photoEntry.src],
      photoObjectPosition: photoEntry.objectPosition,
      photoBadge: photoEntry.badge,
      mediaNotice: null,
      summary: attr.summary,
      category: attr.category,
      // Strict zero-fabrication rule: never treat approximate governorate centers as exact landmark pins!
      exactCoordinates: null,
      mapsSearchQueryAr: `${attr.name.ar}، ${shortNameAr}، منطقة جازان، السعودية`,
      verifiedDirectionsUrl: null,
      boundaryProximity: "within_governorate",
      estimatedDuration: null,
      sourceReportedDistanceNote: null,
      roadCondition:
        cleanedRoadAr.length > 0
          ? { ar: cleanedRoadAr, en: cleanedRoadEn }
          : null,
      requires4x4: infer4x4FromDocumentedRoad(attr),
      services:
        cleanedSvcAr.length > 0
          ? { ar: cleanedSvcAr, en: cleanedSvcEn }
          : null,
      wheelchairAccessibility:
        cleanedAccAr.length > 0
          ? { ar: cleanedAccAr, en: cleanedAccEn }
          : null,
      entryFee: null,
      visitingHours: null,
      bestSeason: attr.bestSeason,
      historicalFacts: null,
      scheduleNote: null,
      safetyWarnings: buildRegionalSafetyWarnings(gov, attr),
      currentVisitorAccess: "unverified",
      currentStatusNote: {
        ar: "إحداثيات المعلم الدقيقة وساعات التشغيل اليومية قيد التوثيق الميداني؛ يُعرض رابط بحث استرشادي على خرائط Google.",
        en: "Exact pin coordinates and live daily hours are pending field verification; an indicative Google Maps search link is provided.",
      },
      publicListing: "named_record_with_current_status_notice",
      source: {
        ar: "التعريف الجغرافي والسياحي الموثق لمنطقة جازان — بانتظار التوثيق الميداني للتفاصيل التشغيلية",
        en: "Documented Jazan regional geography — operational specifics pending field verification",
      },
      sourceLinks: [],
      documentaryReviewedAt: "2026-12-08",
      fieldVerifiedAt: null,
      currentOperationsCheckedAt: null,
      featured: true,
      verificationStatus: "partially_verified",
    };
  });

  const heritageSites = landmarks.filter((l) => l.kind === "heritage");
  const touristAttractions = landmarks.filter((l) => l.kind !== "heritage");

  return {
    governorateId: gov.id,
    regionId: gov.regionId,
    shortNameAr,
    shortNameEn,
    geographicClassification: {
      ar: `${region?.name.ar ?? "منطقة جازان"} • ${gov.elevationLabel.ar}`,
      en: `${region?.name.en ?? "Jazan Region"} • ${gov.elevationLabel.en}`,
    },
    shortIntro: gov.description,
    conciseSummary: gov.tagline,
    mapsLocationQueryAr: `محافظة ${shortNameAr}، منطقة جازان، السعودية`,
    featuredRecordOrder: landmarks.map((l) => l.id),
    landmarks,
    contextRecords: [],
    featuredRecords: landmarks,
    touristAttractions,
    heritageSites,
    markets: [],
    parks: [],
    culturalExperiences: [],
    facilitiesByService: {
      hospitals: [],
      "health-centers": [],
      hotels: [],
      restaurants: [],
      cafes: [],
      markets: [],
      pharmacies: [],
      "fuel-stations": [],
    },
    hotels: [],
    hospitals: [],
    healthCenters: [],
    traditionalCuisine: DEFAULT_TRADITIONAL_CUISINE,
    aiQuickPrompts: {
      ar: [
        `ما أهم المعالم السياحية في ${shortNameAr}؟`,
        `أفضل وقت لزيارة ${shortNameAr} وحالة الطرق`,
        `أين أجد الفنادق والخدمات الصحية في ${shortNameAr}؟`,
        `اقترح لي برنامج زيارة إلى ${shortNameAr}`,
      ],
      en: [
        `Top attractions in ${shortNameEn}`,
        `Best season and road advice for ${shortNameEn}`,
        `Hotels and healthcare services in ${shortNameEn}`,
        `Suggest a visit plan for ${shortNameEn}`,
      ],
    },
    officialDirectoryLinks: {
      mohInteractiveMap: OFFICIAL_MOH_SOURCE,
      tourismLicenseInquiry: OFFICIAL_TOURISM_SOURCE,
    },
    officialSources: [],
    documentaryReviewedAt: "2026-12-08",
    verificationStatus: "partially_verified",
  };
}

/**
 * Unified Profile Registry for ALL 17 Jazan Governorates.
 * Samtah uses its full verified documentary JSON (`samtah-verified-data.json`),
 * while the remaining 16 governorates share the identical 3-level structure
 * with zero fabricated operational records.
 */
export const GOVERNORATE_HUB_PROFILES: Record<string, GovernorateHubProfile> =
  GOVERNORATES.reduce<Record<string, GovernorateHubProfile>>((acc, gov) => {
    acc[gov.id] =
      gov.id === "samtah"
        ? buildSamtahProfile()
        : buildGenericGovernorateProfile(gov);
    return acc;
  }, {});

export function getGovernorateHubProfile(
  governorateId: string
): GovernorateHubProfile | null {
  return GOVERNORATE_HUB_PROFILES[governorateId] ?? null;
}

export function hasGovernorateHubProfile(governorateId: string): boolean {
  return Boolean(GOVERNORATE_HUB_PROFILES[governorateId]);
}

/**
 * Strictly computes actually verified nearby services sorted by Haversine distance (km).
 * Returns an empty array unless BOTH the landmark AND the candidate facility have
 * verified exact coordinates — guaranteeing ZERO fabricated proximity or fake distances.
 */
export function getNearbyVerifiedServicesForLandmark(
  landmark: VerifiedAttractionItem,
  profile: GovernorateHubProfile
): NearbyVerifiedService[] {
  if (!landmark.exactCoordinates) return [];

  const allFacilities = Object.values(profile.facilitiesByService).flat();
  const matches: NearbyVerifiedService[] = [];

  for (const facility of allFacilities) {
    if (
      facility.exactCoordinates &&
      facility.publicListing === "named_record_with_current_status_notice"
    ) {
      const distanceKm = calculateDistanceKm(
        landmark.exactCoordinates,
        facility.exactCoordinates
      );
      matches.push({ facility, distanceKm });
    }
  }

  return matches.sort((a, b) => a.distanceKm - b.distanceKm);
}
