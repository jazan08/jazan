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
    heroImageDesktop: "/images/mountains-fayfa.jpg",
    heroImageMobile: "/images/mountains-fayfa.jpg",
    heroImageAlt: { ar: "مدرجات فيفاء الجبلية", en: "Fayfa mountain terraces" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية لمرتفعات فيفاء", en: "Fayfa highlands photography" },
    isDedicatedHero: false,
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
    heroImageDesktop: "/images/mountains-fayfa.jpg",
    heroImageMobile: "/images/mountains-fayfa.jpg",
    heroImageAlt: { ar: "مرتفعات وأودية الريث", en: "Al-Rayth canyons and mountains" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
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
    heroImageDesktop: "/images/tihama-jasmine.jpg",
    heroImageMobile: "/images/tihama-jasmine.jpg",
    heroImageAlt: { ar: "بساتين أبو عريش وتهامة", en: "Abu Arish Tihama groves" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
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
    heroImageDesktop: "/images/coast-redsea.jpg",
    heroImageMobile: "/images/coast-redsea.jpg",
    heroImageAlt: { ar: "واجهة مدينة جيزان البحرية", en: "Jizan Red Sea waterfront" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة إقليمية مؤقتة بانتظار الصورة المخصصة للمحافظة", en: "Regional fallback awaiting dedicated governorate photo" },
    isDedicatedHero: false,
  },
  "farasan-islands": {
    governorateId: "farasan-islands",
    heroImageDesktop: "/images/farasan-islands.jpg",
    heroImageMobile: "/images/farasan-islands.jpg",
    heroImageAlt: { ar: "جزر فرسان والشعاب المرجانية", en: "Farasan Islands coral sanctuary" },
    heroImagePosition: "50% 50%",
    heroImageSource: { ar: "صورة جزر فرسان", en: "Farasan Islands visual" },
    isDedicatedHero: false,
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
