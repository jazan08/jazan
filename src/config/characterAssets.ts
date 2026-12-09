/**
 * Organized Character Asset Library Manifest
 * ------------------------------------------
 * To replace generated placeholder characters with your original character library:
 *   1. Drop transparent PNG or WebP files into:
 *      `public/assets/characters/full-body/`
 *      using the exact filenames below (or update `fullBodySrc` here).
 *   2. Set `isGeneratedPlaceholder: false` and update `sourceCredit` once replaced.
 *
 * See `public/assets/characters/README.md` for framing, scale, and alpha guidelines.
 */

export type CharacterAssetId =
  | "mountain-boy"
  | "tihama-girl"
  | "coastal-child"
  | "farasan-fisherman";

export interface CharacterAssetConfig {
  id: CharacterAssetId;
  /** Transparent full-body cutout integrated directly into Concept 06 environments */
  fullBodySrc: string;
  /** Editorial 3:4 portrait preserved for Concepts 01–05 */
  portraitSrc: string;
  /** Recommended authoring dimensions for replacement artwork */
  recommendedSpec: string;
  /** Marks whether this asset is a temporary generated concept visual */
  isGeneratedPlaceholder: boolean;
  /** Optional fine vertical anchor tuning in pixels */
  anchorOffsetY: number;
  /** Subtle ambient shadow width underneath character feet */
  groundShadowClass: string;
  /** Visual scale tuning relative to viewport height */
  heightClass: string;
  /** Natural ambient breathing animation duration in seconds */
  breathDurationSec: number;
  /** Descriptive alt text (AR & EN) */
  alt: {
    ar: string;
    en: string;
  };
}

export const CHARACTER_ASSET_LIBRARY: Record<
  CharacterAssetId,
  CharacterAssetConfig
> = {
  "mountain-boy": {
    id: "mountain-boy",
    fullBodySrc: "/assets/characters/full-body/mountain-boy.png",
    portraitSrc: "/images/char-mountain-boy.jpg",
    recommendedSpec: "1000x1600px transparent PNG or WebP, feet aligned to bottom 4%",
    isGeneratedPlaceholder: false,
    anchorOffsetY: 0,
    groundShadowClass: "w-44 sm:w-56",
    heightClass: "h-[52vh] sm:h-[64vh] lg:h-[78vh] max-h-[760px]",
    breathDurationSec: 5.8,
    alt: {
      ar: "سلمان — فتى الجبال بزي جازان الجبلي المعتمد (العصابة الجبلية بالأعشاب العطرية والأزهار، القميص والوشاح الأسود، الحزام الجلدي المرصّع بالفضة والجنبية الجبلية، المصنف الأسود المخطط بالأبيض والحاشية الحمراء)",
      en: "Salman — Mountain boy in approved Jazan highland attire (aromatic herb & floral crown, black shirt & scarf, silver-studded leather belt with traditional Janbiya, and Al-Musannaf black-and-white striped izaar with crimson hem)",
    },
  },
  "tihama-girl": {
    id: "tihama-girl",
    fullBodySrc: "/assets/characters/full-body/tihama-girl.png",
    portraitSrc: "/images/char-tihama-girl.jpg",
    recommendedSpec: "1000x1600px transparent PNG or WebP, dress hem aligned to bottom 4%",
    isGeneratedPlaceholder: true,
    anchorOffsetY: 0,
    groundShadowClass: "w-48 sm:w-60",
    heightClass: "h-[52vh] sm:h-[64vh] lg:h-[78vh] max-h-[760px]",
    breathDurationSec: 6.2,
    alt: {
      ar: "جود — فتاة تهامة بالزي التهامي المعتمد (الثوب المخملي الكحلي المطرز بالذهبي، الطرحة الشفافة المطرزة، العضية وكبش الفل الأبيض، والحلي الذهبية التقليدية)",
      en: "Joud — Tihama girl in approved midnight-navy velvet gold-embroidered dress, sheer embroidered veil, Al-Udiyah jasmine crown, Kabsh Full garland, traditional gold coin jewelry, and white jasmine blossoms",
    },
  },
  "coastal-child": {
    id: "coastal-child",
    fullBodySrc: "/assets/characters/full-body/coastal-child.png",
    portraitSrc: "/images/char-coastal-child.jpg",
    recommendedSpec: "1000x1600px transparent PNG or WebP, feet aligned to bottom 4%",
    isGeneratedPlaceholder: false,
    anchorOffsetY: 0,
    groundShadowClass: "w-44 sm:w-56",
    heightClass: "h-[50vh] sm:h-[62vh] lg:h-[76vh] max-h-[740px]",
    breathDurationSec: 5.4,
    alt: {
      ar: "ريان — فتى الساحل بالقميص القطني الأبيض والإزار الساحلي المخطط بالأخضر والأبيض وعصابة الرأس الخفيفة يجمع أصداف البحر الأحمر في سلة السعف على الشاطئ",
      en: "Rayan — Coastal boy in white cotton tee, traditional green-and-white plaid coastal izaar, and light headband gathering Red Sea seashells into a woven palm basket on the shore",
    },
  },
  "farasan-fisherman": {
    id: "farasan-fisherman",
    fullBodySrc: "/images/char-farasan-fisherman.jpg",
    portraitSrc: "/images/char-farasan-fisherman.jpg",
    recommendedSpec: "3:4 high-resolution maritime portrait",
    isGeneratedPlaceholder: false,
    anchorOffsetY: 0,
    groundShadowClass: "w-48 sm:w-60",
    heightClass: "h-[52vh] sm:h-[64vh] lg:h-[78vh] max-h-[760px]",
    breathDurationSec: 5.8,
    alt: {
      ar: "بدر — صياد جزر فرسان يرمي شبكة الصيد اليدوية من مقدمة قارب خشبي تراثي في البحر الأحمر عند الغروب",
      en: "Badr — Farasan Islands fisherman casting a traditional fishing net from the bow of a wooden Red Sea boat at sunset",
    },
  },
};
