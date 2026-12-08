import { BilingualText, RegionId } from "@/data/jazanData";
import { GeoPoint } from "@/lib/geoBoundaries";

/**
 * Unified Data Architecture — JAZAN Governorate Tourism & Services Hub
 * --------------------------------------------------------------------
 * Single reusable template schema for all 17 Jazan governorates.
 * Onboarding any additional governorate requires ONLY adding a data entry
 * to `GOVERNORATE_HUB_PROFILES` — zero component rewriting needed.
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

export interface ServiceCategorySpec {
  id: ServiceCategoryId;
  title: BilingualText;
  subtitle: BilingualText;
  /** Arabic search term passed into googleMapsSearch(category, governorate) */
  mapsQueryAr: string;
  /** Target internal section anchor inside the Hub modal */
  sectionTarget: "overview" | "hotels" | "healthcare" | "attractions" | "heritage" | "events" | "services";
  accentTone: "gold" | "emerald" | "marine" | "rose";
}

export const GOVERNORATE_SERVICE_CATEGORIES: ServiceCategorySpec[] = [
  {
    id: "location",
    title: { ar: "موقع المحافظة", en: "Governorate Location" },
    subtitle: { ar: "الخريطة والاتجاهات الرسمية", en: "Map & directions" },
    mapsQueryAr: "محافظة",
    sectionTarget: "overview",
    accentTone: "gold",
  },
  {
    id: "hotels",
    title: { ar: "الفنادق والشقق الفندقية", en: "Hotels & Apartments" },
    subtitle: { ar: "خيارات الإقامة والإيواء", en: "Lodging & stays" },
    mapsQueryAr: "فنادق وشقق فندقية",
    sectionTarget: "hotels",
    accentTone: "gold",
  },
  {
    id: "hospitals",
    title: { ar: "المستشفيات", en: "Hospitals" },
    subtitle: { ar: "المستشفيات العامة والخاصة", en: "General & private hospitals" },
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
    subtitle: { ar: "وجهات وتجارب المحافظة", en: "Local destinations" },
    mapsQueryAr: "أماكن سياحية",
    sectionTarget: "attractions",
    accentTone: "emerald",
  },
  {
    id: "heritage-sites",
    title: { ar: "الأماكن التراثية والتاريخية", en: "Heritage & History" },
    subtitle: { ar: "العمارة والموروث الأصيل", en: "Architecture & heritage" },
    mapsQueryAr: "مواقع تراثية وتاريخية",
    sectionTarget: "heritage",
    accentTone: "gold",
  },
  {
    id: "events",
    title: { ar: "الفعاليات والمهرجانات", en: "Events & Festivals" },
    subtitle: { ar: "البرامج الموسمية والثقافية", en: "Seasonal & cultural calendar" },
    mapsQueryAr: "فعاليات ومهرجانات",
    sectionTarget: "events",
    accentTone: "marine",
  },
  {
    id: "restaurants",
    title: { ar: "المطاعم والمقاهي", en: "Restaurants & Cafes" },
    subtitle: { ar: "المطبخ الجازاني والمقاهي", en: "Local cuisine & coffee" },
    mapsQueryAr: "مطاعم ومقاهي",
    sectionTarget: "services",
    accentTone: "gold",
  },
  {
    id: "souqs",
    title: { ar: "الأسواق الشعبية والتجارية", en: "Traditional & Local Souqs" },
    subtitle: { ar: "أسواق الفل والتسوق", en: "Jasmine souqs & markets" },
    mapsQueryAr: "أسواق شعبية وتجارية",
    sectionTarget: "services",
    accentTone: "emerald",
  },
  {
    id: "parks",
    title: { ar: "الحدائق والمتنزهات", en: "Parks & Promenades" },
    subtitle: { ar: "متنزهات العائلات والطبيعة", en: "Family parks & greens" },
    mapsQueryAr: "حدائق ومتنزهات",
    sectionTarget: "services",
    accentTone: "emerald",
  },
  {
    id: "pharmacies",
    title: { ar: "الصيدليات", en: "Pharmacies" },
    subtitle: { ar: "الصيدليات داخل المحافظة", en: "Local pharmacies" },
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
  kind: "tourist" | "heritage";
  name: BilingualText;
  /** Only populated with authentic verified photos; null when real site photo is pending */
  photos: string[];
  summary: BilingualText;
  category: BilingualText;
  /** Strictly exact verified coordinates ONLY — NEVER approximate! Null if unverified */
  exactCoordinates: GeoPoint | null;
  mapsSearchQueryAr: string;
  boundaryProximity: BoundaryProximity;
  /** Populated ONLY when verified route data exists */
  estimatedDuration: BilingualText | null;
  roadCondition: BilingualText | null;
  requires4x4: boolean | null;
  services: BilingualText | null;
  wheelchairAccessibility: BilingualText | null;
  entryFee: BilingualText | null;
  visitingHours: BilingualText | null;
  bestSeason: BilingualText | null;
  source: BilingualText;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
}

export interface VerifiedFacilityItem {
  id: string;
  facilityType: "hotel" | "hospital" | "health_center" | "restaurant" | "public_service";
  name: BilingualText;
  locationLabel: BilingualText;
  exactCoordinates: GeoPoint | null;
  officialPhone: string | null;
  workingHours: BilingualText | null;
  /** Strictly explicit — NEVER assumed true for health facilities */
  hasVerified24hEmergency?: boolean | null;
  websiteUrl: string | null;
  mapsQueryAr: string;
  source: BilingualText;
  lastVerifiedDate: string;
}

export interface GovernorateHubProfile {
  governorateId: string;
  regionId: RegionId;
  shortNameAr: string;
  shortNameEn: string;
  geographicClassification: BilingualText;
  shortIntro: BilingualText;
  /** Official Google Maps destination query scoped to Jazan, Saudi Arabia */
  mapsLocationQueryAr: string;
  touristAttractions: VerifiedAttractionItem[];
  heritageSites: VerifiedAttractionItem[];
  hotels: VerifiedFacilityItem[];
  hospitals: VerifiedFacilityItem[];
  healthCenters: VerifiedFacilityItem[];
  restaurants: VerifiedFacilityItem[];
  publicServices: VerifiedFacilityItem[];
  traditionalCuisine: BilingualText[];
  aiQuickPrompts: { ar: string[]; en: string[] };
  officialSources: Array<{ name: BilingualText; url: string }>;
  verificationStatus: VerificationStatus;
  lastUpdated: string;
}

/**
 * Phase 1 Pilot Profile: Samtah Governorate (محافظة صامطة)
 * Strictly adheres to zero fabrication — unverified operational records remain
 * empty arrays with transparent verification messaging and scoped Google Maps actions.
 */
export const GOVERNORATE_HUB_PROFILES: Record<string, GovernorateHubProfile> = {
  samtah: {
    governorateId: "samtah",
    regionId: "tihama",
    shortNameAr: "صامطة",
    shortNameEn: "Samtah",
    geographicClassification: {
      ar: "محافظات تهامة • جنوب منطقة جازان",
      en: "Tihama Plains • Southern Jazan Region",
    },
    shortIntro: {
      ar: "حاضرة ثقافية وعلمية عريقة في جنوب سهول تهامة بمنطقة جازان، تُعرف بأسواق الفل الجازاني المسائية، والعمارة التراثية الأصيلة، والمطبخ الجازاني التقليدي، وقربها من الساحل الجنوبي.",
      en: "A storied cultural and scholarly hub in southern Tihama, Jazan Region — celebrated for its evening Arabian jasmine markets, traditional architecture, authentic Jazan cuisine, and welcoming heritage.",
    },
    mapsLocationQueryAr: "محافظة صامطة، منطقة جازان، السعودية",

    touristAttractions: [
      {
        id: "samtah-jasmine-markets",
        kind: "tourist",
        name: {
          ar: "أسواق الفل الجازاني المسائية بصامطة",
          en: "Samtah Evening Arabian Jasmine (Full) Markets",
        },
        photos: [],
        summary: {
          ar: "تجربة ثقافية وحسية فريدة تنشط في المساء، حيث تُعرض عقود وكباش الفل الجازاني الأبيض المنسوج يدوياً إلى جانب النباتات العطرية التقليدية.",
          en: "A vibrant cultural and sensory evening gathering where hand-threaded white Arabian jasmine (Full) garlands and fragrant regional botanicals are sold by local artisans.",
        },
        category: { ar: "تجربة ثقافية وتراث حي", en: "Living Culture & Botanical Craft" },
        exactCoordinates: null,
        mapsSearchQueryAr: "سوق الفل صامطة",
        boundaryProximity: "within_governorate",
        estimatedDuration: null,
        roadCondition: {
          ar: "طرق حضرية معبدة وممهدة داخل مدينة صامطة",
          en: "Paved urban avenues inside Samtah city",
        },
        requires4x4: false,
        services: null,
        wheelchairAccessibility: null,
        entryFee: { ar: "الدخول مفتوح (سوق عام)", en: "Open public market (no entry fee)" },
        visitingHours: null,
        bestSeason: {
          ar: "أكتوبر – أبريل (خاصة ساعات المساء)",
          en: "October – April (especially evening hours)",
        },
        source: {
          ar: "التعريف الثقافي العام لمحافظة صامطة — بانتظار التوثيق الميداني للموقع والإحداثيات الدقيقة",
          en: "General Samtah cultural documentation — pending exact site coordinates & hours verification",
        },
        lastVerifiedDate: "2026-12-08",
        verificationStatus: "partially_verified",
      },
      {
        id: "samtah-parks-corridor",
        kind: "tourist",
        name: {
          ar: "الحدائق العامة ومتنزهات العائلات بصامطة",
          en: "Samtah Municipal Parks & Family Promenades",
        },
        photos: [],
        summary: {
          ar: "مساحات خضراء ومماشٍ عائلية داخل النطاق الحضري لمحافظة صامطة تناسب التنزه المسائي في الأجواء المعتدلة.",
          en: "Green municipal parks and family walking areas within Samtah suited for pleasant evening strolls during mild winter months.",
        },
        category: { ar: "تنزه عائلي", en: "Family Leisure & Parks" },
        exactCoordinates: null,
        mapsSearchQueryAr: "حدائق ومتنزهات صامطة",
        boundaryProximity: "within_governorate",
        estimatedDuration: null,
        roadCondition: {
          ar: "طرق حضرية معبدة مناسبة لجميع المركبات",
          en: "Paved urban streets accessible to standard sedans",
        },
        requires4x4: false,
        services: null,
        wheelchairAccessibility: null,
        entryFee: { ar: "مجاني (حدائق عامة)", en: "Free public parks" },
        visitingHours: null,
        bestSeason: { ar: "نوفمبر – مارس", en: "November – March" },
        source: {
          ar: "بلدية محافظة صامطة — بانتظار استكمال قائمة الحدائق الموثقة بالإحداثيات",
          en: "Samtah Municipality — awaiting full verified park coordinate directory",
        },
        lastVerifiedDate: "2026-12-08",
        verificationStatus: "partially_verified",
      },
    ],

    heritageSites: [
      {
        id: "samtah-traditional-architecture",
        kind: "heritage",
        name: {
          ar: "المباني التراثية والإرث العمراني في محافظة صامطة",
          en: "Traditional Masonry & Architectural Heritage of Samtah",
        },
        photos: ["/images/governorates/samtah-hero.jpg"],
        summary: {
          ar: "تحتضن صامطة شواهد عمرانية تقليدية مبنية بالطوب المحروق والحجر والطين المحلي، تعكس تاريخ الاستقرار العمراني والحركة العلمية والثقافية في جنوب تهامة. (لا يُنسب المبنى المصوّر إلى معلم محدد قبل استكمال توثيق اسمه وموقعه رسمياً).",
          en: "Samtah preserves historic brick, stone, and earthen architectural landmarks reflecting centuries of cultural and scholarly heritage in southern Tihama. (The photographed structure is intentionally left unnamed pending official heritage registry verification).",
        },
        category: { ar: "تراث عمراني وتاريخي", en: "Architectural & Historical Heritage" },
        exactCoordinates: null,
        mapsSearchQueryAr: "مواقع تراثية وتاريخية صامطة",
        boundaryProximity: "within_governorate",
        estimatedDuration: null,
        roadCondition: null,
        requires4x4: null,
        services: null,
        wheelchairAccessibility: null,
        entryFee: null,
        visitingHours: null,
        bestSeason: { ar: "نوفمبر – مارس", en: "November – March" },
        source: {
          ar: "أرشيف الصور المعتمدة — بانتظار التوثيق الرسمي لهوية المبنى وإحداثياته من هيئة التراث",
          en: "Approved photograph archive — awaiting official Heritage Commission naming & exact coordinates",
        },
        lastVerifiedDate: "2026-12-08",
        verificationStatus: "pending_field_verification",
      },
      {
        id: "samtah-scholarly-cultural-legacy",
        kind: "heritage",
        name: {
          ar: "الإرث العلمي والثقافي والأسواق التراثية بصامطة",
          en: "Scholarly Legacy & Traditional Souq Heritage of Samtah",
        },
        photos: [],
        summary: {
          ar: "اشتهرت محافظة صامطة تاريخياً بحركتها العلمية والأدبية ومجالسها الثقافية وحرفها اليدوية التهامية الأصيلة من فخار وسعف ونباتات عطرية.",
          en: "Historically renowned across Jazan for its scholarly schools, literary circles, and authentic Tihama craftsmanship in pottery, palm weaving, and botanicals.",
        },
        category: { ar: "تراث ثقافي وحرفي", en: "Cultural & Artisan Heritage" },
        exactCoordinates: null,
        mapsSearchQueryAr: "سوق صامطة الشعبي",
        boundaryProximity: "within_governorate",
        estimatedDuration: null,
        roadCondition: {
          ar: "طرق معبدة داخل مركز محافظة صامطة",
          en: "Paved roads inside central Samtah",
        },
        requires4x4: false,
        services: null,
        wheelchairAccessibility: null,
        entryFee: null,
        visitingHours: null,
        bestSeason: { ar: "أكتوبر – أبريل", en: "October – April" },
        source: {
          ar: "التوثيق الثقافي العام لمنطقة جازان — بانتظار إدراج المواقع المحددة وساعاتها",
          en: "General Jazan cultural documentation — awaiting specific verified venue listings",
        },
        lastVerifiedDate: "2026-12-08",
        verificationStatus: "partially_verified",
      },
    ],

    // Strictly empty until verified listings from Ministry of Tourism / Ministry of Health are ingested
    hotels: [],
    hospitals: [],
    healthCenters: [],
    restaurants: [],
    publicServices: [],

    traditionalCuisine: [
      { ar: "المغش الجازاني (اللحم والخضار في إناء الحجر البركاني)", en: "Al-Maghash (slow-cooked meat & vegetables in carved stone pot)" },
      { ar: "المرسة (الخبز المفروم مع الموز والعسل والسمن البلدي)", en: "Al-Marsa (traditional flatbread blended with banana, ghee & local honey)" },
      { ar: "الحيسية والخمير الجازاني (خبز الذرة التقليدي)", en: "Al-Haisiyah & Khameer (traditional sorghum flatbread)" },
      { ar: "السمك الميفا (السمك الطازج المشوي في التنور التقليدي)", en: "Mifa Fish (fresh Red Sea fish baked in traditional clay oven)" },
    ],

    aiQuickPrompts: {
      ar: [
        "ما أهم المعالم السياحية؟",
        "أين أقرب فندق؟",
        "أين أقرب مركز صحي؟",
        "ماذا أزور اليوم؟",
        "ما أشهر الأكلات الشعبية؟",
        "هل توجد فعاليات حالياً؟",
        "اقترح لي رحلة عائلية داخل المحافظة",
      ],
      en: [
        "What are the top attractions in Samtah?",
        "Where is the nearest hotel?",
        "Where is the nearest health center?",
        "What can I visit today?",
        "What are the signature local dishes?",
        "Are there any active events right now?",
        "Suggest a family trip inside Samtah",
      ],
    },

    officialSources: [
      {
        name: { ar: "روح السعودية (Visit Saudi)", en: "Visit Saudi" },
        url: "https://www.visitsaudi.com/ar/see-do/destinations/jazan",
      },
      {
        name: { ar: "إمارة منطقة جازان", en: "Emirate of Jazan Region" },
        url: "https://www.jazan.gov.sa",
      },
      {
        name: { ar: "أمانة منطقة جازان", en: "Jazan Region Municipality" },
        url: "https://www.jazan.sa",
      },
    ],
    verificationStatus: "partially_verified",
    lastUpdated: "2026-12-08",
  },
};

export function hasGovernorateHubProfile(governorateId: string): boolean {
  return Boolean(GOVERNORATE_HUB_PROFILES[governorateId]);
}
