/**
 * JAZAN — OFFICIAL CINEMATIC DESIGN SYSTEM
 * ----------------------------------------
 * Single authoritative source of truth for the official Jazan tourism
 * web platform, established on the approved Cinematic design identity.
 */

export const JAZAN_DESIGN_SYSTEM = {
  version: "1.0.0-official",

  colors: {
    brand: {
      gold: "#E5B869",
      goldWarm: "#C89552",
      goldSoft: "#F5D9A6",
      forestDeep: "#060B09",
      forestRich: "#0D2018",
      forestEmerald: "#1E4D38",
      forestTerrace: "#2D6A4F",
      marineDeep: "#061F2A",
      marineBlue: "#0B3B49",
      marineTurquoise: "#12A4B5",
      jasmineIvory: "#F8F4EC",
    },
    text: {
      primary: "#F8F4EC",
      secondary: "rgba(248, 244, 236, 0.82)",
      muted: "rgba(248, 244, 236, 0.62)",
      accentGold: "#F5D9A6",
      onGold: "#0A0F0D",
    },
    surfaces: {
      canvas: "#060B09",
      glassDark: "rgba(6, 13, 11, 0.68)",
      glassElevated: "rgba(10, 22, 18, 0.82)",
      glassMarine: "rgba(6, 31, 42, 0.74)",
      borderSubtle: "rgba(255, 255, 255, 0.14)",
      borderGold: "rgba(229, 184, 105, 0.42)",
    },
  },

  typography: {
    families: {
      arabicDisplay: "var(--font-readex), var(--font-ibm-arabic), sans-serif",
      arabicEditorial: "var(--font-amiri), serif",
      arabicBody: "var(--font-ibm-arabic), sans-serif",
      latinDisplay: "var(--font-cormorant), serif",
      monoTechnical: "var(--font-space-mono), monospace",
    },
    scale: {
      heroTitle: "text-5xl sm:text-7xl lg:text-8xl font-black leading-[1.06] tracking-tight",
      heroSubtitle: "text-2xl sm:text-4xl lg:text-5xl font-normal leading-snug",
      sectionTitle: "text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight",
      sectionSubtitle: "text-lg sm:text-2xl font-normal",
      cardTitle: "text-base sm:text-lg font-bold",
      body: "text-sm sm:text-base leading-relaxed",
      caption: "text-xs leading-relaxed",
      microLabel: "text-[11px] font-semibold tracking-wider",
    },
  },

  components: {
    buttons: {
      primaryGold:
        "inline-flex items-center justify-center gap-2 rounded-full bg-[#E5B869] px-6 py-3.5 text-sm font-bold text-[#08100D] shadow-[0_12px_34px_rgba(229,184,105,0.28)] transition duration-300 hover:bg-[#F7E0B5] active:scale-[0.98]",
      secondaryGlass:
        "inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-[#081410]/55 px-5 py-3.5 text-sm font-semibold text-[#F8F4EC] backdrop-blur-md transition duration-300 hover:border-[#E5B869]/70 hover:bg-[#0D2018]/80 active:scale-[0.98]",
      marineGlass:
        "inline-flex items-center justify-center gap-2 rounded-full border border-[#12A4B5]/45 bg-[#0B3B49]/45 px-5 py-3.5 text-sm font-semibold text-[#E6FAFC] backdrop-blur-md transition duration-300 hover:border-[#38D0E0] hover:bg-[#0E5164]/75 active:scale-[0.98]",
    },
    cards: {
      cinematicRegion:
        "group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0A1612]/70 backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-[#E5B869]/65 hover:shadow-[0_18px_48px_rgba(0,0,0,0.5)] active:scale-[0.99]",
      governoratePill:
        "group flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#07110E]/58 px-4 py-3.5 text-start backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E5B869]/75 hover:bg-[#0C1D17]/80",
    },
  },

  shadows: {
    cinematicCard: "0 18px 48px rgba(0, 0, 0, 0.48)",
    goldGlow: "0 10px 35px rgba(229, 184, 105, 0.28)",
    marineGlow: "0 10px 35px rgba(18, 164, 181, 0.24)",
  },

  gradients: {
    heroScrim:
      "linear-gradient(180deg, rgba(6,11,9,0.62) 0%, rgba(6,11,9,0.28) 45%, rgba(6,11,9,0.92) 100%)",
    biomeForest:
      "linear-gradient(180deg, rgba(6,11,9,0.74) 0%, rgba(11,26,20,0.44) 50%, rgba(6,11,9,0.92) 100%)",
    biomeMarine:
      "linear-gradient(180deg, rgba(5,25,35,0.72) 0%, rgba(8,44,58,0.46) 48%, rgba(6,11,9,0.94) 100%)",
    goldDivider:
      "linear-gradient(90deg, transparent 0%, rgba(229,184,105,0.55) 50%, transparent 100%)",
  },

  motion: {
    easeCinematic: "cubic-bezier(0.22, 1, 0.36, 1)",
    durationFastMs: 220,
    durationStandardMs: 420,
    durationCinematicMs: 850,
    reducedMotionPolicy: "Respects prefers-reduced-motion automatically + user toggle",
  },

  layout: {
    containerMaxWidth: "max-w-[1340px]",
    sectionPaddingX: "px-5 sm:px-8",
    sectionPaddingY: "py-20 sm:py-24",
    headerHeightDesktopPx: 72,
    headerHeightMobilePx: 68,
    breakpoints: {
      mobile: "360px – 767px (drawer navigation, stacked full-bleed cards)",
      tablet: "768px – 1023px (2-column grids, drawer navigation)",
      desktop: "1024px+ (full glass navbar, side chapter rail, 12-column editorial grid)",
    },
  },
} as const;
