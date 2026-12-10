import rawRegistry from "@/data/verifiedServicePlaceIds.json";
import {
  GOVERNORATE_SERVICE_CATEGORIES,
  ServiceCategoryId,
} from "@/data/governorateHubData";
import {
  ADMINISTRATIVE_BOUNDARIES,
  findContainingGovernorateId,
  isPointInsideAdministrativeBoundary,
} from "@/lib/geoBoundaries";
import { googleMapsSearch, googleMapsShortlist } from "@/lib/googleMaps";

/**
 * 100% Free Pre-Verified Google Maps Shortlist & GeoJSON Point-in-Polygon Engine
 * ------------------------------------------------------------------------------
 * Zero paid APIs, zero API keys, zero billing.
 *
 * For every governorate + service category:
 *  1. Loads any pre-verified Place IDs from `verifiedServicePlaceIds.json`.
 *  2. Verifies each entry's coordinates via exact Point-in-Polygon against the
 *     governorate's official ADM2 GeoJSON boundary, rejecting any outside facility.
 *  3. If >= 1 verified inside-boundary Place ID exists -> generates a FREE direct
 *     Google Maps Shortlist URL (`map_action=shortlist&place_ids=...`).
 *  4. Otherwise -> generates a FREE advisory Google Maps Search URL scoped to the
 *     governorate name, clearly marked as advisory (may include neighboring areas).
 */

export interface VerifiedServicePlaceRecord {
  placeId: string;
  nameAr: string;
  nameEn: string;
  lat: number;
  lng: number;
  source?: string;
  verifiedAt?: string;
}

export interface RejectedOutsideServicePlace {
  placeId: string;
  nameAr: string;
  nameEn: string;
  lat: number;
  lng: number;
  actualGovernorateId: string | null;
}

export type ServiceResolutionMode = "verified_shortlist" | "advisory_search";

export interface ResolvedGovernorateServiceLink {
  governorateId: string;
  serviceId: ServiceCategoryId;
  mode: ServiceResolutionMode;
  url: string;
  placeIds: string[];
  verifiedInsideCount: number;
  excludedOutsideCount: number;
  insidePlaces: VerifiedServicePlaceRecord[];
  excludedOutsidePlaces: RejectedOutsideServicePlace[];
  boundarySource: string;
  advisoryNoteAr: string;
  advisoryNoteEn: string;
}

type RegistryShape = {
  governorates: Record<
    string,
    Partial<Record<ServiceCategoryId, VerifiedServicePlaceRecord[]>>
  >;
};

const registry = rawRegistry as unknown as RegistryShape;

const SERVICE_MAP = Object.fromEntries(
  GOVERNORATE_SERVICE_CATEGORIES.map((s) => [s.id, s])
) as Record<ServiceCategoryId, (typeof GOVERNORATE_SERVICE_CATEGORIES)[number]>;

export const VALID_SERVICE_IDS = Object.keys(SERVICE_MAP) as ServiceCategoryId[];

export function isValidServiceCategoryId(
  value: string
): value is ServiceCategoryId {
  return value in SERVICE_MAP;
}

/**
 * Pure Point-in-Polygon verification for pre-verified service Place ID records.
 * Strictly keeps ONLY records with valid Place IDs and coordinates inside the
 * governorate's official GeoJSON administrative polygon.
 */
export function filterVerifiedServicePlacesForGovernorate(
  records: VerifiedServicePlaceRecord[],
  governorateId: string
): {
  insidePlaces: VerifiedServicePlaceRecord[];
  excludedOutsidePlaces: RejectedOutsideServicePlace[];
  placeIds: string[];
  shortlistUrl: string;
} {
  const boundary = ADMINISTRATIVE_BOUNDARIES[governorateId];
  if (!boundary) {
    throw new Error(
      `No verified GeoJSON boundary found for governorate: ${governorateId}`
    );
  }

  const seenIds = new Set<string>();
  const insidePlaces: VerifiedServicePlaceRecord[] = [];
  const excludedOutsidePlaces: RejectedOutsideServicePlace[] = [];

  for (const record of records) {
    const placeId = record.placeId?.trim();
    if (!placeId || seenIds.has(placeId)) continue;
    seenIds.add(placeId);

    const { lat, lng } = record;
    if (
      typeof lat !== "number" ||
      typeof lng !== "number" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng)
    ) {
      excludedOutsidePlaces.push({
        placeId,
        nameAr: record.nameAr,
        nameEn: record.nameEn,
        lat: NaN,
        lng: NaN,
        actualGovernorateId: null,
      });
      continue;
    }

    const status = isPointInsideAdministrativeBoundary({ lat, lng }, boundary);
    if (status === "inside_governorate") {
      insidePlaces.push({ ...record, placeId });
    } else {
      excludedOutsidePlaces.push({
        placeId,
        nameAr: record.nameAr,
        nameEn: record.nameEn,
        lat,
        lng,
        actualGovernorateId: findContainingGovernorateId({ lat, lng }),
      });
    }
  }

  const placeIds = insidePlaces.slice(0, 20).map((p) => p.placeId);
  const shortlistUrl = googleMapsShortlist(placeIds);

  return {
    insidePlaces,
    excludedOutsidePlaces,
    placeIds,
    shortlistUrl,
  };
}

/**
 * Resolves a single governorate + service category to either:
 *  - `verified_shortlist`: FREE Google Maps Shortlist (`map_action=shortlist`)
 *    containing strictly inside-boundary verified Place IDs.
 *  - `advisory_search`: FREE Google Maps Search scoped by governorate name,
 *    clearly disclosed as advisory (may include neighboring areas).
 */
export function resolveGovernorateServiceLink(
  governorateId: string,
  serviceId: ServiceCategoryId
): ResolvedGovernorateServiceLink {
  const boundary = ADMINISTRATIVE_BOUNDARIES[governorateId];
  const serviceMeta = SERVICE_MAP[serviceId];

  if (!boundary || !serviceMeta) {
    throw new Error(
      `Invalid governorate (${governorateId}) or service (${serviceId})`
    );
  }

  const configuredRecords =
    registry.governorates?.[governorateId]?.[serviceId] ?? [];

  const filtered = filterVerifiedServicePlacesForGovernorate(
    configuredRecords,
    governorateId
  );

  if (filtered.placeIds.length > 0 && filtered.shortlistUrl) {
    return {
      governorateId,
      serviceId,
      mode: "verified_shortlist",
      url: filtered.shortlistUrl,
      placeIds: filtered.placeIds,
      verifiedInsideCount: filtered.insidePlaces.length,
      excludedOutsideCount: filtered.excludedOutsidePlaces.length,
      insidePlaces: filtered.insidePlaces,
      excludedOutsidePlaces: filtered.excludedOutsidePlaces,
      boundarySource: boundary.source,
      advisoryNoteAr: `قائمة موثقة تضم ${filtered.placeIds.length} منشأة متحقق من وقوعها داخل الحدود الإدارية لـ${boundary.officialNameAr} (خرائط Google المجانية — Shortlist).`,
      advisoryNoteEn: `Verified shortlist of ${filtered.placeIds.length} facilities confirmed inside ${boundary.officialNameEn} administrative boundaries (free Google Maps Shortlist).`,
    };
  }

  const advisoryUrl = googleMapsSearch(
    serviceMeta.mapsQueryAr,
    boundary.officialNameAr
  );

  return {
    governorateId,
    serviceId,
    mode: "advisory_search",
    url: advisoryUrl,
    placeIds: [],
    verifiedInsideCount: 0,
    excludedOutsideCount: filtered.excludedOutsidePlaces.length,
    insidePlaces: [],
    excludedOutsidePlaces: filtered.excludedOutsidePlaces,
    boundarySource: boundary.source,
    advisoryNoteAr: `بحث مجاني استرشادي في خرائط Google باسم ${boundary.officialNameAr} — قد تشمل النتائج منشآت في المحافظات المجاورة لحين استكمال قائمة Place IDs الموثقة.`,
    advisoryNoteEn: `Free advisory Google Maps search for ${boundary.officialNameEn} — results may include nearby governorates until a verified Place IDs shortlist is added.`,
  };
}

/**
 * Resolves all 8 service categories for a governorate at once (zero network calls).
 */
export function resolveAllServicesForGovernorate(
  governorateId: string
): Record<
  ServiceCategoryId,
  {
    mode: ServiceResolutionMode;
    url: string;
    verifiedInsideCount: number;
    advisoryNoteAr: string;
    advisoryNoteEn: string;
  }
> {
  const entries = VALID_SERVICE_IDS.map((serviceId) => {
    const resolved = resolveGovernorateServiceLink(governorateId, serviceId);
    return [
      serviceId,
      {
        mode: resolved.mode,
        url: resolved.url,
        verifiedInsideCount: resolved.verifiedInsideCount,
        advisoryNoteAr: resolved.advisoryNoteAr,
        advisoryNoteEn: resolved.advisoryNoteEn,
      },
    ] as const;
  });

  return Object.fromEntries(entries) as Record<
    ServiceCategoryId,
    {
      mode: ServiceResolutionMode;
      url: string;
      verifiedInsideCount: number;
      advisoryNoteAr: string;
      advisoryNoteEn: string;
    }
  >;
}
