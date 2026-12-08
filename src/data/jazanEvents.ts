import { BilingualText } from "@/data/jazanData";

/**
 * Independent Events & Festivals Data Engine — JAZAN Region
 * ---------------------------------------------------------
 * Rules strictly enforced:
 *  1. Ended events (endDate < today) are automatically excluded from active
 *     listings and moved into the Archive bucket.
 *  2. Seasonal festivals are NEVER shown as "currently active" unless an
 *     official announcement with verified dates is registered.
 *  3. Official sources only: Visit Saudi (روح السعودية), Jazan Emirate
 *     (إمارة منطقة جازان), Jazan Municipality (أمانة منطقة جازان), and
 *     local municipalities / official organizers.
 */

export type EventCategory =
  | "today"
  | "current"
  | "upcoming"
  | "seasonal"
  | "heritage_cultural"
  | "family"
  | "archive";

export interface JazanEvent {
  id: string;
  governorateId: string;
  name: BilingualText;
  image: string;
  /** ISO YYYY-MM-DD — null if seasonal/unannounced without confirmed dates */
  startDate: string | null;
  endDate: string | null;
  timeLabel: BilingualText;
  organizer: BilingualText;
  locationLabel: BilingualText;
  directionsQuery: string;
  entryFeeOrBooking: BilingualText;
  officialSourceName: BilingualText;
  officialSourceUrl: string;
  tags: Array<"seasonal" | "heritage_cultural" | "family">;
  /** True ONLY when dates have been officially announced and confirmed */
  isOfficiallyConfirmed: boolean;
  lastUpdated: string;
}

export interface OfficialEventSourceLink {
  id: string;
  name: BilingualText;
  url: string;
}

export const OFFICIAL_EVENT_SOURCES: OfficialEventSourceLink[] = [
  {
    id: "visit-saudi",
    name: { ar: "روح السعودية (Visit Saudi)", en: "Visit Saudi (Official Portal)" },
    url: "https://www.visitsaudi.com/ar/see-do/destinations/jazan",
  },
  {
    id: "jazan-emirate",
    name: { ar: "إمارة منطقة جازان", en: "Emirate of Jazan Region" },
    url: "https://www.jazan.gov.sa",
  },
  {
    id: "jazan-municipality",
    name: { ar: "أمانة منطقة جازان", en: "Jazan Region Municipality" },
    url: "https://www.jazan.sa",
  },
];

/**
 * Verified events registry.
 * Currently contains NO fabricated active dates for Samtah; adding an officially
 * announced event here automatically activates it across all matching tabs and
 * automatically archives it once endDate passes.
 */
export const JAZAN_EVENTS: JazanEvent[] = [
  {
    id: "samtah-seasonal-winter-heritage-slot",
    governorateId: "samtah",
    name: {
      ar: "الفعاليات الشتوية والثقافية الموسمية بمحافظة صامطة",
      en: "Samtah Seasonal Winter & Cultural Heritage Programs",
    },
    image: "/images/governorates/samtah-hero.jpg",
    startDate: null,
    endDate: null,
    timeLabel: {
      ar: "تُعلن الأوقات رسمياً عند إطلاق كل موسم",
      en: "Times announced officially upon seasonal launch",
    },
    organizer: {
      ar: "أمانة منطقة جازان / بلدية محافظة صامطة والجهات المنظمة",
      en: "Jazan Municipality / Samtah Municipality & Official Organizers",
    },
    locationLabel: {
      ar: "محافظة صامطة — يُحدّد الموقع الدقيق في الإعلان الرسمي لكل فعالية",
      en: "Samtah Governorate — exact venue announced per official program",
    },
    directionsQuery: "محافظة صامطة، منطقة جازان، السعودية",
    entryFeeOrBooking: {
      ar: "يُراجع الإعلان الرسمي للجهة المنظمة",
      en: "Refer to official organizer announcement",
    },
    officialSourceName: {
      ar: "روح السعودية وأمانة منطقة جازان",
      en: "Visit Saudi & Jazan Municipality",
    },
    officialSourceUrl: "https://www.visitsaudi.com/ar/see-do/destinations/jazan",
    tags: ["seasonal", "heritage_cultural", "family"],
    isOfficiallyConfirmed: false,
    lastUpdated: "2026-12-08",
  },
];

export type EventLifecycle = "today" | "current" | "upcoming" | "ended" | "unscheduled_seasonal";

export function classifyEventLifecycle(
  event: JazanEvent,
  referenceDate: Date = new Date()
): EventLifecycle {
  if (!event.isOfficiallyConfirmed || !event.startDate || !event.endDate) {
    return "unscheduled_seasonal";
  }

  const todayIso = referenceDate.toISOString().slice(0, 10);
  if (event.endDate < todayIso) return "ended";
  if (event.startDate > todayIso) return "upcoming";
  if (event.startDate === todayIso && event.endDate === todayIso) return "today";
  return "current";
}

export function getGovernorateEventsByCategory(
  governorateId: string,
  category: EventCategory,
  referenceDate: Date = new Date()
): JazanEvent[] {
  const govEvents = JAZAN_EVENTS.filter((e) => e.governorateId === governorateId);

  return govEvents.filter((event) => {
    const status = classifyEventLifecycle(event, referenceDate);

    if (category === "archive") {
      return status === "ended";
    }
    if (category === "today") {
      return status === "today" || status === "current";
    }
    if (category === "current") {
      return status === "current" || status === "today";
    }
    if (category === "upcoming") {
      return status === "upcoming";
    }
    if (category === "seasonal") {
      return event.tags.includes("seasonal") && status !== "ended";
    }
    if (category === "heritage_cultural") {
      return event.tags.includes("heritage_cultural") && status !== "ended";
    }
    if (category === "family") {
      return event.tags.includes("family") && status !== "ended";
    }
    return false;
  });
}
