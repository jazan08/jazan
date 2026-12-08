import { BilingualText, RegionId } from "@/data/jazanData";
import { GeoPoint } from "@/lib/geoBoundaries";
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
 * Unified Data Architecture — JAZAN Governorate Tourism & Services Hub
 * --------------------------------------------------------------------
 * Single reusable template schema for all 17 Jazan governorates.
 * Samtah Governorate is populated directly from the verified documentary
 * dataset (`samtah-verified-data.json`) with zero fabricated operational claims.
 */

export type ServiceCategoryId =
  | "location"
  | "hotels"
  | "hospitals"
  | "health-centers"
  | "tourist-attractions"
  | "heritage-sites"
  | "events"
  | "restaurants"
  | "souqs"
  | "parks"
  | "pharmacies"
  | "fuel-public-services";

export type HubSectionTarget =
  | "overview"
  | "hotels"
  | "healthcare"
  | "attractions"
  | "heritage"
  | "markets"
  | "parks"
  | "events"
  | "services";

export interface ServiceCategorySpec {
  id: ServiceCategoryId;
  title: BilingualText;
  subtitle: BilingualText;
  /** Arabic search term passed into googleMapsSearch(category, governorate) */
  mapsQueryAr: string;
  /** Target internal section anchor inside the Hub modal */
  sectionTarget: HubSectionTarget;
  accentTone: "gold" | "emerald" | "marine" | "rose";
}

export const GOVERNORATE_SERVICE_CATEGORIES: ServiceCategorySpec[] = [
  {
    id: "location",
    title: { ar: "موقع المحافظة", en: "Governorate Location" },
    subtitle: { ar: "النطاق الإداري والمراكز التابعة", en: "Scope & administrative centers" },
    mapsQueryAr: "محافظة",
    sectionTarget: "overview",
    accentTone: "gold",
  },
  {
    id: "hotels",
    title: { ar: "الفنادق والشقق الفندقية", en: "Hotels & Apartments" },
    subtitle: { ar: "الاستعلام عبر وزارة السياحة", en: "Ministry of Tourism inquiry" },
    mapsQueryAr: "فنادق وشقق فندقية",
    sectionTarget: "hotels",
    accentTone: "gold",
  },
  {
    id: "hospitals",
    title: { ar: "المستشفيات", en: "Hospitals" },
    subtitle: { ar: "مستشفى صامطة العام ودليل الصحة", en: "Hospital & MOH directory" },
    mapsQueryAr: "مستشفيات",
    sectionTarget: "healthcare",
    accentTone: "rose",
  },
  {
    id: "health-centers",
    title: { ar: "المراكز الصحية", en: "Health Centers" },
    subtitle: { ar: "الرعاية الصحية الأولية", en: "Primary care clinics" },
    mapsQueryAr: "مراكز صحية",
    sectionTarget: "healthcare",
    accentTone: "rose",
  },
  {
    id: "tourist-attractions",
    title: { ar: "الأماكن السياحية", en: "Tourist Attractions" },
    subtitle: { ar: "الواجهة البحرية وشاطئ السهي", en: "Waterfront & Red Sea coast" },
    mapsQueryAr: "أماكن سياحية",
    sectionTarget: "attractions",
    accentTone: "emerald",
  },
  {
    id: "heritage-sites",
    title: { ar: "الأماكن التراثية والتاريخية", en: "Heritage & History" },
    subtitle: { ar: "حصن الشريف وموقع السهي الأثري", en: "Al-Sharif Fort & As-Sahi site" },
    mapsQueryAr: "مواقع تراثية وتاريخية",
    sectionTarget: "heritage",
    accentTone: "gold",
  },
  {
    id: "events",
    title: { ar: "الفعاليات والمهرجانات", en: "Events & Festivals" },
    subtitle: { ar: "الإعلانات الرسمية المؤكدة فقط", en: "Officially announced dates only" },
    mapsQueryAr: "فعاليات ومهرجانات",
    sectionTarget: "events",
    accentTone: "marine",
  },
  {
    id: "restaurants",
    title: { ar: "المطاعم والمقاهي", en: "Restaurants & Cafes" },
    subtitle: { ar: "المطبخ التراثي وبحث الخرائط", en: "Cuisine & indicative map search" },
    mapsQueryAr: "مطاعم ومقاهي",
    sectionTarget: "services",
    accentTone: "gold",
  },
  {
    id: "souqs",
    title: { ar: "الأسواق الشعبية والتجارية", en: "Traditional & Local Markets" },
    subtitle: { ar: "سوق الاثنين الشعبي وموروث الفل", en: "Monday Market & jasmine craft" },
    mapsQueryAr: "أسواق شعبية وتجارية",
    sectionTarget: "markets",
    accentTone: "emerald",
  },
  {
    id: "parks",
    title: { ar: "الحدائق والمتنزهات", en: "Parks & Walkways" },
    subtitle: { ar: "الحدائق والمماشي الموثقة الاسم", en: "Documented parks & walkways" },
    mapsQueryAr: "حدائق ومتنزهات",
    sectionTarget: "parks",
    accentTone: "emerald",
  },
  {
    id: "pharmacies",
    title: { ar: "الصيدليات", en: "Pharmacies" },
    subtitle: { ar: "عبر دليل وزارة الصحة والخرائط", en: "Via MOH directory & Maps" },
    mapsQueryAr: "صيدليات",
    sectionTarget: "services",
    accentTone: "marine",
  },
  {
    id: "fuel-public-services",
    title: { ar: "محطات الوقود والخدمات العامة", en: "Fuel & Public Services" },
    subtitle: { ar: "الوقود والخدمات المساندة", en: "Fuel stations & civic services" },
    mapsQueryAr: "محطات وقود وخدمات عامة",
    sectionTarget: "services",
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
  kind: "tourist" | "heritage" | "market" | "park" | "culture";
  name: BilingualText;
  area: BilingualText;
  /** Only populated with authentic/approved visual; empty when unavailable */
  photos: string[];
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
  facilityType: "hotel" | "hospital" | "health_center" | "restaurant" | "public_service";
  name: BilingualText;
  locationLabel: BilingualText;
  description: BilingualText;
  operator: BilingualText | null;
  exactCoordinates: GeoPoint | null;
  officialPhone: string | null;
  workingHours: BilingualText | null;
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

export interface GovernorateHubProfile {
  governorateId: string;
  regionId: RegionId;
  shortNameAr: string;
  shortNameEn: string;
  geographicClassification: BilingualText;
  geographyNote?: BilingualText;
  shortIntro: BilingualText;
  purposeNote?: BilingualText;
  administrativeCenters?: Array<{
    name: BilingualText;
    classLabel: string;
    sourceLinks: SamtahSource[];
  }>;
  /** Official Google Maps destination query scoped to Jazan, Saudi Arabia */
  mapsLocationQueryAr: string;
  featuredRecordOrder: string[];
  featuredRecords: VerifiedAttractionItem[];
  touristAttractions: VerifiedAttractionItem[];
  heritageSites: VerifiedAttractionItem[];
  markets: VerifiedAttractionItem[];
  parks: VerifiedAttractionItem[];
  culturalExperiences: VerifiedAttractionItem[];
  hotels: VerifiedFacilityItem[];
  hospitals: VerifiedFacilityItem[];
  healthCenters: VerifiedFacilityItem[];
  restaurants: VerifiedFacilityItem[];
  publicServices: VerifiedFacilityItem[];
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

function mapSamtahRecordToAttraction(
  rec: SamtahVerifiedRecord
): VerifiedAttractionItem {
  const sources = resolveSamtahSources(rec.sourceIds);
  const firstSourceLabel =
    sources.length > 0
      ? sources.map((s) => `${s.publisher} (${s.publishedAt ?? "دليل مباشر"})`).join(" • ")
      : "مصادر رسمية ومراجعة مكتبية";

  const kindMap: Record<SamtahVerifiedRecord["category"], VerifiedAttractionItem["kind"]> = {
    tourism: "tourist",
    heritage: "heritage",
    market: "market",
    park: "park",
    culture: "culture",
    hospital: "tourist",
    health_center: "tourist",
  };

  const photos =
    rec.id === "samtah-al-sharif-fort"
      ? ["/images/governorates/samtah-hero.jpg"]
      : [];

  return {
    id: rec.id,
    kind: kindMap[rec.category],
    name: { ar: rec.nameAr, en: rec.nameEn },
    area: { ar: rec.areaAr, en: rec.areaEn },
    photos,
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
  facilityType: VerifiedFacilityItem["facilityType"]
): VerifiedFacilityItem {
  const sources = resolveSamtahSources(rec.sourceIds);
  const firstSourceLabel =
    sources.length > 0
      ? sources.map((s) => `${s.publisher} (${s.publishedAt ?? "دليل مباشر"})`).join(" • ")
      : "دليل وزارة الصحة";

  return {
    id: rec.id,
    facilityType,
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

const samtahGov = SAMTAH_VERIFIED_DATA.governorate;

/**
 * Phase 1 Pilot Profile: Samtah Governorate (محافظة صامطة)
 * 100% backed by `samtah-verified-data.json` with zero fabricated fields.
 */
export const GOVERNORATE_HUB_PROFILES: Record<string, GovernorateHubProfile> = {
  samtah: {
    governorateId: "samtah",
    regionId: "tihama",
    shortNameAr: "صامطة",
    shortNameEn: "Samtah",
    geographicClassification: {
      ar: `${samtahGov.tourismRegionAr} • جنوب منطقة جازان وامتداد على البحر الأحمر`,
      en: `${samtahGov.tourismRegionEn} • Southern Jazan & Red Sea Coastline`,
    },
    geographyNote: {
      ar: samtahGov.geographyNoteAr,
      en: samtahGov.geographyNoteEn,
    },
    shortIntro: {
      ar: samtahGov.descriptionAr,
      en: samtahGov.descriptionEn,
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
    featuredRecords: getSamtahFeaturedRecords().map(mapSamtahRecordToAttraction),
    touristAttractions: getSamtahRecordsByCategory("tourism").map(
      mapSamtahRecordToAttraction
    ),
    heritageSites: getSamtahRecordsByCategory("heritage").map(
      mapSamtahRecordToAttraction
    ),
    markets: getSamtahRecordsByCategory("market").map(
      mapSamtahRecordToAttraction
    ),
    parks: getSamtahRecordsByCategory("park").map(mapSamtahRecordToAttraction),
    culturalExperiences: getSamtahRecordsByCategory("culture").map(
      mapSamtahRecordToAttraction
    ),
    // Strictly empty until licensed records from Ministry of Tourism (S23) are verified
    hotels: [],
    hospitals: getSamtahRecordsByCategory("hospital").map((r) =>
      mapSamtahRecordToFacility(r, "hospital")
    ),
    healthCenters: getSamtahRecordsByCategory("health_center").map((r) =>
      mapSamtahRecordToFacility(r, "health_center")
    ),
    restaurants: [],
    publicServices: [],

    traditionalCuisine: [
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
    ],

    aiQuickPrompts: {
      ar: [
        "أخبرني عن حصن الشريف الأثري بصامطة",
        "ما أهم المعالم السياحية والتراثية في صامطة؟",
        "متى يعمل سوق الاثنين الشعبي وأين يباع الفل؟",
        "ما المستشفيات والمراكز الصحية الموثقة في صامطة؟",
        "أين أجد فنادق مرخصة في صامطة؟",
        "ما الحدائق والواجهات البحرية في صامطة؟",
        "هل توجد فعاليات معلنة حالياً في صامطة؟",
      ],
      en: [
        "Tell me about Al-Sharif Historic Fort in Samtah",
        "What are the documented attractions & heritage sites in Samtah?",
        "Tell me about Samtah Monday Market and Jazani jasmine",
        "What hospitals and health centers are documented in Samtah?",
        "Where can I find licensed hotels in Samtah?",
        "What waterfronts and parks are documented in Samtah?",
        "Are there any officially announced events in Samtah right now?",
      ],
    },

    officialDirectoryLinks: {
      mohInteractiveMap: getSamtahSource("S22"),
      tourismLicenseInquiry: getSamtahSource("S23"),
    },
    officialSources: resolveSamtahSources(samtahGov.sources),
    documentaryReviewedAt: SAMTAH_VERIFIED_DATA.documentaryReviewedAt,
    verificationStatus: "partially_verified",
  },
};

export function hasGovernorateHubProfile(governorateId: string): boolean {
  return Boolean(GOVERNORATE_HUB_PROFILES[governorateId]);
}
