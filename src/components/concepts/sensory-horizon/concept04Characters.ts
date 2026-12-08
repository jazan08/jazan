import { CharacterAssetId } from "@/config/characterAssets";

export interface Concept04CharacterConfig {
  id: CharacterAssetId;
  /** Dedicated transparent full-body PNG exclusively for Concept 04 (keeps Concepts 01–03, 05, 06 untouched) */
  fullBodySrc: string;
  breathDurationSec: number;
  groundShadowClass: string;
  alt: {
    ar: string;
    en: string;
  };
  costumeNote: {
    ar: string;
    en: string;
  };
}

export const CONCEPT04_CHARACTER_ASSETS: Record<
  CharacterAssetId,
  Concept04CharacterConfig
> = {
  "mountain-boy": {
    id: "mountain-boy",
    fullBodySrc: "/assets/characters/concept04/mountain-boy.png",
    breathDurationSec: 5.8,
    groundShadowClass: "w-44 sm:w-56",
    alt: {
      ar: "سلمان — فتى الجبال بزي جازان الجبلي المعتمد (العصابة الجبلية بالأعشاب العطرية والأزهار، القميص والوشاح الأسود، الحزام الجلدي المرصّع بالفضة والجنبية الجبلية، المصنف الأسود المخطط بالأبيض والحاشية الحمراء)",
      en: "Salman — Mountain boy in approved Jazan highland attire (aromatic herb & floral crown, black shirt & scarf, silver-studded leather belt with traditional Janbiya, and Al-Musannaf black-and-white striped izaar with crimson hem)",
    },
    costumeNote: {
      ar: "المصنف الجبلي الأسود المخطط بالأبيض وحاشية حمراء، الحزام الجلدي المرصّع بالفضة والجنبية الجبلية، والقميص الأسود وعصابة الأعشاب والأزهار",
      en: "Al-Musannaf striped mountain izaar with crimson hem, silver-studded leather belt & traditional Janbiya, black shirt & scarf, and mountain herb-floral crown",
    },
  },
  "tihama-girl": {
    id: "tihama-girl",
    fullBodySrc: "/assets/characters/concept04/tihama-girl.png",
    breathDurationSec: 6.2,
    groundShadowClass: "w-48 sm:w-60",
    alt: {
      ar: "جود — فتاة تهامة بالزي التهامي المعتمد (الثوب المخملي الكحلي المطرز بالذهبي، الطرحة الشفافة المطرزة، العضية وكبش الفل الأبيض، والحلي الذهبية التقليدية)",
      en: "Joud — Tihama girl in approved midnight-navy velvet gold-embroidered dress, sheer gold-bordered veil, Al-Udiyah jasmine dome crown, Kabsh Full garland, traditional gold coin jewelry, and fresh jasmine blossoms",
    },
    costumeNote: {
      ar: "الثوب التهامي الكحلي المخملي المطرز بالذهبي، الطرحة المطرزة، العضية وكبش الفل الجازاني الأبيض، والحلي الذهبية",
      en: "Midnight-navy velvet dress with gold embroidery, sheer embroidered veil, Al-Udiyah & Kabsh Full jasmine garlands, and traditional gold coin jewelry",
    },
  },
  "coastal-child": {
    id: "coastal-child",
    fullBodySrc: "/assets/characters/concept04/coastal-child.png",
    breathDurationSec: 5.4,
    groundShadowClass: "w-44 sm:w-56",
    alt: {
      ar: "ريان — فتى الساحل دون عمامة بالقميص الأبيض المرفوع الأكمام والإزار الساحلي الكاروهات الأزرق والأبيض والصندل الجلدي، حاملاً أصداف البحر الأحمر",
      en: "Rayan — Bareheaded coastal boy without a turban in rolled-sleeve white shirt, coastal blue-and-white plaid woven izaar, leather sandals, holding Red Sea seashells",
    },
    costumeNote: {
      ar: "قميص أبيض بأكمام مطوية دون عمامة، إزار ساحلي كاروهات أزرق وأبيض، صندل جلدي، وأصداف البحر الأحمر",
      en: "Bareheaded in rolled-sleeve white shirt, blue-and-white plaid coastal izaar, leather sandals & Red Sea seashells",
    },
  },
};
