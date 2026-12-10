import { BilingualText } from "@/data/jazanData";

/**
 * Centralized Governorate Hero Image Registry
 * -------------------------------------------
 * Allows assigning a unique, authentic hero photograph per governorate
 * without modifying any UI component.
 *
 * Next.js `<Image>` automatically optimizes every registered asset into
 * WebP / AVIF on demand and loads it lazily ONLY when the visitor opens
 * that specific governorate's page/modal.
 */

export interface GovernorateHeroConfig {
  governorateId: string;
  /** High-resolution desktop hero image path (auto-optimized to WebP/AVIF by Next.js) */
  heroImageDesktop: string;
  /** High-resolution mobile hero image path (can be tailored per viewport) */
  heroImageMobile: string;
  /** Preserved original untouched source path */
  originalAssetPath?: string;
  /** Accessible bilingual alt text — never attributing unverified building names */
  heroImageAlt: BilingualText;
  /** CSS object-position ensuring architectural focal points are never clipped */
  heroImagePosition: string;
  /** Attribution & verification metadata */
  heroImageSource: BilingualText;
  /** Optional editorial notice when the hero uses an artistically edited illustration */
  illustrationNotice?: BilingualText;
  /** Marks whether this governorate has its own dedicated custom photograph */
  isDedicatedHero: boolean;
}

export const GOVERNORATE_HERO_IMAGES: Record<string, GovernorateHeroConfig> = {
  // === PILOT GOVERNORATE: SAMTAH (Artistically edited rain illustration of Al-Sharif Fort facade & jasmine) ===
  samtah: {
    governorateId: "samtah",
    heroImageDesktop: "/images/governorates/samtah-hero.jpg",
    heroImageMobile: "/images/governorates/samtah-hero.jpg",
    originalAssetPath: "/images/governorates/originals/samtah-hero.jpg",
    heroImageAlt: {
      ar: "صورة فنية معالجة مستلهمة من واجهة حصن الشريف الأثري وأزهار الفل في محافظة صامطة وسط أجواء ماطرة — صورة توضيحية وليست توثيقاً لحالة المبنى الراهنة",
      en: "Artistically edited illustration inspired by Al-Sharif Historic Fort's facade and white jasmine blossoms in Samtah Governorate under rain — illustrative visual, not documentary proof of current site condition",
    },
    heroImagePosition: "50% 48%",
    heroImageSource: {
      ar: "صورة فنية توضيحية معالجة وفرها صاحب المشروع — لا تُعد دليلًا على وجود نباتات الفل بالموقع أو الحالة الإنشائية الراهنة لحصن الشريف",
      en: "Artistically edited illustrative image provided by the project owner — not documentary evidence of jasmine plants on site or Al-Sharif Fort's current condition",
    },
    illustrationNotice: {
      ar: "صورة فنية توضيحية معالجة مستلهمة من واجهة حصن الشريف والفل الجازاني — لا تُعد دليلًا على الحالة الإنشائية الراهنة أو وجود الفل في الموقع.",
      en: "Artistically edited illustration inspired by Al-Sharif Fort & Jazani jasmine — not documentary evidence of current structural condition or on-site flora.",
    },
    isDedicatedHero: true,
  },

  // === REGIONAL FALLBACK SLOTS READY FOR DEDICATED GOVERNORATE PHOTOS ===
  "al-dayer": {
    governorateId: "al-dayer",
    heroImageDesktop: "/images/mountains-fayfa.jpg",
    heroImageMobile: "/images/mountains-fayfa.jpg",
    heroImageAlt: { ar: "المرتفعات الجبلية في الداير", en: "Al-Dayer mountain terraces" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  fayfa: {
    governorateId: "fayfa",
    heroImageDesktop: "/images/landmarks/fayfa-mountains.jpg",
    heroImageMobile: "/images/landmarks/fayfa-mountains.jpg",
    heroImageAlt: {
      ar: "صورة حقيقية للسحاب يعانق مدرجات جبال فيفاء الخضراء — وكالة الأنباء السعودية",
      en: "Real photograph of clouds embracing Fayfa's terraced green mountains — Saudi Press Agency",
    },
    heroImagePosition: "50% 45%",
    heroImageSource: {
      ar: "صورة حقيقية — وكالة الأنباء السعودية (واس) • CC BY-SA 4.0",
      en: "Real photograph — Saudi Press Agency (SPA) • CC BY-SA 4.0",
    },
    isDedicatedHero: true,
  },
  "al-aridah": {
    governorateId: "al-aridah",
    heroImageDesktop: "/images/mountains-fayfa.jpg",
    heroImageMobile: "/images/mountains-fayfa.jpg",
    heroImageAlt: { ar: "مرتفعات العارضة", en: "Al-Aridah foothills" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "al-eidabi": {
    governorateId: "al-eidabi",
    heroImageDesktop: "/images/mountains-fayfa.jpg",
    heroImageMobile: "/images/mountains-fayfa.jpg",
    heroImageAlt: { ar: "مرتفعات العيدابي", en: "Al-Eidabi highlands" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "al-rayth": {
    governorateId: "al-rayth",
    heroImageDesktop: "/images/landmarks/wadi-lajab.jpg",
    heroImageMobile: "/images/landmarks/wadi-lajab.jpg",
    heroImageAlt: {
      ar: "صورة حقيقية لصدع وادي لجب الصخري والمياه الجارية في محافظة الريث",
      en: "Real photograph of Wadi Lajab Canyon and stream in Al-Rayth Governorate",
    },
    heroImagePosition: "50% 56%",
    heroImageSource: {
      ar: "صورة حقيقية — ويكيميديا كومنز • CC BY 4.0",
      en: "Real photograph — Wikimedia Commons • CC BY 4.0",
    },
    isDedicatedHero: true,
  },
  harub: {
    governorateId: "harub",
    heroImageDesktop: "/images/mountains-fayfa.jpg",
    heroImageMobile: "/images/mountains-fayfa.jpg",
    heroImageAlt: { ar: "جبال هروب", en: "Harub mountains" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "abu-arish": {
    governorateId: "abu-arish",
    heroImageDesktop: "/images/landmarks/dar-alnasr-fort.jpg",
    heroImageMobile: "/images/landmarks/dar-alnasr-fort.jpg",
    heroImageAlt: {
      ar: "صورة حقيقية لقلعة دار النصر التاريخية في محافظة أبو عريش",
      en: "Real photograph of historic Dar Al-Nasr Fortress in Abu Arish Governorate",
    },
    heroImagePosition: "50% 38%",
    heroImageSource: {
      ar: "صورة حقيقية — ويكيميديا كومنز • CC BY-SA 4.0",
      en: "Real photograph — Wikimedia Commons • CC BY-SA 4.0",
    },
    isDedicatedHero: true,
  },
  damad: {
    governorateId: "damad",
    heroImageDesktop: "/images/tihama-jasmine.jpg",
    heroImageMobile: "/images/tihama-jasmine.jpg",
    heroImageAlt: { ar: "سهول ومزارع ضمد", en: "Damad Tihama plains" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "ahad-al-masarihah": {
    governorateId: "ahad-al-masarihah",
    heroImageDesktop: "/images/tihama-jasmine.jpg",
    heroImageMobile: "/images/tihama-jasmine.jpg",
    heroImageAlt: { ar: "سهول أحد المسارحة", en: "Ahad Al-Masarihah plains" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "al-harth": {
    governorateId: "al-harth",
    heroImageDesktop: "/images/tihama-jasmine.jpg",
    heroImageMobile: "/images/tihama-jasmine.jpg",
    heroImageAlt: { ar: "سفوح وسهول الحرث", en: "Al-Harth foothills" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "al-tuwal": {
    governorateId: "al-tuwal",
    heroImageDesktop: "/images/tihama-jasmine.jpg",
    heroImageMobile: "/images/tihama-jasmine.jpg",
    heroImageAlt: { ar: "سهول الطوال التهامية", en: "Al-Tuwal plains" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "al-darb": {
    governorateId: "al-darb",
    heroImageDesktop: "/images/coast-redsea.jpg",
    heroImageMobile: "/images/coast-redsea.jpg",
    heroImageAlt: { ar: "سواحل الدرب والشقيق", en: "Al-Darb coastline" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  baish: {
    governorateId: "baish",
    heroImageDesktop: "/images/coast-redsea.jpg",
    heroImageMobile: "/images/coast-redsea.jpg",
    heroImageAlt: { ar: "شاطئ بيش الساحلي", en: "Baish beach" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  sabya: {
    governorateId: "sabya",
    heroImageDesktop: "/images/coast-redsea.jpg",
    heroImageMobile: "/images/coast-redsea.jpg",
    heroImageAlt: { ar: "سواحل صبيا والجعافرة", en: "Sabya coastline" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  jizan: {
    governorateId: "jizan",
    heroImageDesktop: "/images/landmarks/dosariyah-castle.jpg",
    heroImageMobile: "/images/landmarks/dosariyah-castle.jpg",
    heroImageAlt: {
      ar: "صورة حقيقية لقلعة الدوسرية التاريخية في مدينة جيزان — هيئة التراث",
      en: "Real photograph of Dosariyah Castle in Jizan City — Heritage Commission",
    },
    heroImagePosition: "50% 42%",
    heroImageSource: {
      ar: "صورة حقيقية — هيئة التراث • CC BY-SA 4.0",
      en: "Real photograph — Heritage Commission • CC BY-SA 4.0",
    },
    isDedicatedHero: true,
  },
  "farasan-islands": {
    governorateId: "farasan-islands",
    heroImageDesktop: "/images/landmarks/farasan-qandal.jpg",
    heroImageMobile: "/images/landmarks/farasan-qandal.jpg",
    heroImageAlt: {
      ar: "صورة جوية حقيقية لغابة القندل في جزر فرسان — وكالة الأنباء السعودية",
      en: "Real aerial photograph of Al-Qandal Mangrove Forest in Farasan Islands — Saudi Press Agency",
    },
    heroImagePosition: "50% 50%",
    heroImageSource: {
      ar: "صورة حقيقية — وكالة الأنباء السعودية (واس) • CC BY-SA 4.0",
      en: "Real photograph — Saudi Press Agency (SPA) • CC BY-SA 4.0",
    },
    isDedicatedHero: true,
  },
};

export function getGovernorateHero(governorateId: string): GovernorateHeroConfig {
  return (
    GOVERNORATE_HERO_IMAGES[governorateId] ?? {
      governorateId,
      heroImageDesktop: "/images/hero-jazan.jpg",
      heroImageMobile: "/images/hero-jazan.jpg",
      heroImageAlt: { ar: "منطقة جازان", en: "Jazan Region" },
      heroImagePosition: "50% 50%",
      heroImageSource: { ar: "صورة عامة لمنطقة جازان", en: "General Jazan visual" },
      isDedicatedHero: false,
    }
  );
}
