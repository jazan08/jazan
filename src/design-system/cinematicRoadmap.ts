import { RegionId } from "@/data/jazanData";

/**
 * Future Cinematic Production Architecture Registry
 * --------------------------------------------------
 * Structural hooks prepared for upcoming phases without introducing
 * new animations yet:
 *  - 4 Heritage Characters (Mountain, Tihama, Coast + reserved 4th Farasan Island character)
 *  - Full-bleed cinematic videos & macro cutaways (coffee, jasmine, seashells)
 *  - Realistic animated character loops (WebM / image sequence)
 *  - Scroll-driven parallax & zoom transition metadata
 *  - Natural environmental soundscapes per biome
 */

export type HeritageSlotId =
  | "mountain-boy"
  | "tihama-girl"
  | "coastal-child"
  | "farasan-guide";

export interface HeritageCharacterSlot {
  id: HeritageSlotId;
  regionId: RegionId;
  status: "active" | "reserved_future";
  stillImageSrc?: string;
  fullBodyTransparentSrc?: string;
  futureAnimatedWebmSrc?: string;
  futureImageSequenceDir?: string;
}

export interface BiomeCinematicSlot {
  regionId: RegionId;
  posterImageSrc: string;
  futureHeroVideoSrc?: string;
  futureMacroClipSlot: {
    subject: "khawlani-coffee" | "arabian-jasmine" | "red-sea-shells" | "coral-caustics";
    videoSrc?: string;
  };
  futureTransitionCue: "cloud-descent" | "golden-sweep" | "tidal-glide" | "submerge-zoom";
  futureAmbientAudioSlot: {
    labelAr: string;
    labelEn: string;
    audioSrc?: string;
  };
}

export const HERITAGE_CHARACTER_SLOTS: HeritageCharacterSlot[] = [
  {
    id: "mountain-boy",
    regionId: "mountains",
    status: "active",
    stillImageSrc: "/images/char-mountain-boy.jpg",
    fullBodyTransparentSrc: "/assets/characters/full-body/mountain-boy.png",
  },
  {
    id: "tihama-girl",
    regionId: "tihama",
    status: "active",
    stillImageSrc: "/images/char-tihama-girl.jpg",
    fullBodyTransparentSrc: "/assets/characters/full-body/tihama-girl.png",
  },
  {
    id: "coastal-child",
    regionId: "coast",
    status: "active",
    stillImageSrc: "/images/char-coastal-child.jpg",
    fullBodyTransparentSrc: "/assets/characters/full-body/coastal-child.png",
  },
  {
    id: "farasan-guide",
    regionId: "farasan",
    status: "active",
    stillImageSrc: "/images/char-farasan-fisherman.jpg",
  },
];

export const BIOME_CINEMATIC_SLOTS: Record<RegionId, BiomeCinematicSlot> = {
  mountains: {
    regionId: "mountains",
    posterImageSrc: "/images/mountains-fayfa.jpg",
    futureMacroClipSlot: { subject: "khawlani-coffee" },
    futureTransitionCue: "cloud-descent",
    futureAmbientAudioSlot: {
      labelAr: "نسيم المرتفعات وأصوات الجبال",
      labelEn: "Highland breeze & mountain ambience",
    },
  },
  tihama: {
    regionId: "tihama",
    posterImageSrc: "/images/tihama-jasmine.jpg",
    futureMacroClipSlot: { subject: "arabian-jasmine" },
    futureTransitionCue: "golden-sweep",
    futureAmbientAudioSlot: {
      labelAr: "همس بساتين تهامة والنخيل",
      labelEn: "Tihama orchards & palm breeze",
    },
  },
  coast: {
    regionId: "coast",
    posterImageSrc: "/images/coast-redsea.jpg",
    futureMacroClipSlot: { subject: "red-sea-shells" },
    futureTransitionCue: "tidal-glide",
    futureAmbientAudioSlot: {
      labelAr: "أمواج البحر الأحمر الهادئة",
      labelEn: "Gentle Red Sea shoreline surf",
    },
  },
  farasan: {
    regionId: "farasan",
    posterImageSrc: "/images/farasan-islands.jpg",
    futureMacroClipSlot: { subject: "coral-caustics" },
    futureTransitionCue: "submerge-zoom",
    futureAmbientAudioSlot: {
      labelAr: "أعماق جزر فرسان والمياه الفيروزية",
      labelEn: "Farasan turquoise waters & reef ambience",
    },
  },
};
