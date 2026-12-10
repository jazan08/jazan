import {
  ADMINISTRATIVE_BOUNDARIES,
  findContainingGovernorateId,
  getPlacesLocationRestrictionRectangle,
  isPointInsideAdministrativeBoundary,
} from "@/lib/geoBoundaries";
import { googleMapsShortlist } from "@/lib/googleMaps";
import { ServiceCategoryId } from "@/data/governorateHubData";

/**
 * Geospatial Places API (New) + Point-in-Polygon Filtering Engine
 * ---------------------------------------------------------------
 * Solves cross-governorate leakage (e.g., Baish, Damad, or Jizan facilities
 * appearing when browsing Sabya) by:
 *  1. Restricting Google Places API `searchText` to the governorate's exact
 *     GeoJSON bounding rectangle (`locationRestriction.rectangle`).
 *  2. Running strict Point-in-Polygon verification on every returned place's
 *     exact `location.latitude` / `location.longitude` against the governorate's
 *     verified ADM2 GeoJSON polygon.
 *  3. Excluding every facility outside the administrative polygon.
 *  4. Building a direct Google Maps `map_action=shortlist` URL strictly from
 *     the verified inside-polygon Place IDs (max 20).
 */

export interface PlacesApiCandidate {
  id: string;
  displayName?: { text?: string; languageCode?: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  types?: string[];
}

export interface VerifiedInsidePlace {
  placeId: string;
  name: string;
  lat: number;
  lng: number;
  formattedAddress?: string;
}

export interface ExcludedOutsidePlace {
  placeId: string;
  name: string;
  lat: number;
  lng: number;
  actualGovernorateId: string | null;
}

export interface ServicePlacesFilterResult {
  governorateId: string;
  serviceId: ServiceCategoryId;
  boundarySource: string;
  totalFetched: number;
  insidePlaces: VerifiedInsidePlace[];
  excludedOutsidePlaces: ExcludedOutsidePlace[];
  placeIds: string[];
  shortlistUrl: string;
  fetchedAt: string;
}

interface PlacesServiceQueryConfig {
  textQueryAr: string;
  includedType: string;
  strictTypeFiltering: boolean;
}

export const SERVICE_PLACES_QUERY_CONFIG: Record<
  ServiceCategoryId,
  PlacesServiceQueryConfig
> = {
  hospitals: {
    textQueryAr: "مستشفى",
    includedType: "hospital",
    strictTypeFiltering: true,
  },
  "health-centers": {
    textQueryAr: "مركز صحي رعاية صحية أولية",
    includedType: "medical_clinic",
    strictTypeFiltering: false,
  },
  hotels: {
    textQueryAr: "فندق شقق فندقية",
    includedType: "lodging",
    strictTypeFiltering: true,
  },
  restaurants: {
    textQueryAr: "مطعم",
    includedType: "restaurant",
    strictTypeFiltering: true,
  },
  cafes: {
    textQueryAr: "مقهى كافيه",
    includedType: "cafe",
    strictTypeFiltering: true,
  },
  markets: {
    textQueryAr: "سوق تجاري سوق شعبي",
    includedType: "shopping_mall",
    strictTypeFiltering: false,
  },
  pharmacies: {
    textQueryAr: "صيدلية",
    includedType: "pharmacy",
    strictTypeFiltering: true,
  },
  "fuel-stations": {
    textQueryAr: "محطة وقود",
    includedType: "gas_station",
    strictTypeFiltering: true,
  },
};

/**
 * Pure Point-in-Polygon filter over Places API candidates for a target governorate.
 * Strictly drops any candidate without exact coordinates or lying outside the
 * governorate's verified GeoJSON polygon.
 */
export function filterPlacesInsideGovernorate(
  candidates: PlacesApiCandidate[],
  governorateId: string,
  serviceId: ServiceCategoryId
): ServicePlacesFilterResult {
  const boundary = ADMINISTRATIVE_BOUNDARIES[governorateId];
  if (!boundary) {
    throw new Error(`No verified GeoJSON boundary found for governorate: ${governorateId}`);
  }

  const seenIds = new Set<string>();
  const insidePlaces: VerifiedInsidePlace[] = [];
  const excludedOutsidePlaces: ExcludedOutsidePlace[] = [];

  for (const place of candidates) {
    const placeId = place.id?.trim();
    if (!placeId || seenIds.has(placeId)) continue;
    seenIds.add(placeId);

    const lat = place.location?.latitude;
    const lng = place.location?.longitude;
    const name = place.displayName?.text ?? placeId;

    // Never accept a facility without verified coordinates
    if (typeof lat !== "number" || typeof lng !== "number") {
      excludedOutsidePlaces.push({
        placeId,
        name,
        lat: NaN,
        lng: NaN,
        actualGovernorateId: null,
      });
      continue;
    }

    const containment = isPointInsideAdministrativeBoundary(
      { lat, lng },
      boundary
    );

    if (containment === "inside_governorate") {
      insidePlaces.push({
        placeId,
        name,
        lat,
        lng,
        formattedAddress: place.formattedAddress,
      });
    } else {
      excludedOutsidePlaces.push({
        placeId,
        name,
        lat,
        lng,
        actualGovernorateId: findContainingGovernorateId({ lat, lng }),
      });
    }
  }

  const placeIds = insidePlaces.slice(0, 20).map((p) => p.placeId);
  const shortlistUrl = googleMapsShortlist(placeIds);

  return {
    governorateId,
    serviceId,
    boundarySource: boundary.source,
    totalFetched: seenIds.size,
    insidePlaces,
    excludedOutsidePlaces,
    placeIds,
    shortlistUrl,
    fetchedAt: new Date().toISOString(),
  };
}

// In-memory TTL cache (6 hours) to keep repeat requests instantaneous & cost-efficient
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const placesCache = new Map<
  string,
  { expiresAt: number; result: ServicePlacesFilterResult }
>();

/**
 * Fetches candidate facilities from Google Places API (New) using `locationRestriction`
 * bounded by the governorate's exact GeoJSON polygon, filters strictly via Point-in-Polygon,
 * and returns a `map_action=shortlist` URL containing ONLY inside-governorate Place IDs.
 */
export async function fetchVerifiedGovernorateServiceShortlist(
  governorateId: string,
  serviceId: ServiceCategoryId,
  apiKey: string,
  options?: { bypassCache?: boolean }
): Promise<ServicePlacesFilterResult> {
  const cacheKey = `${governorateId}::${serviceId}`;
  const now = Date.now();
  if (!options?.bypassCache) {
    const cached = placesCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.result;
    }
  }

  const boundary = ADMINISTRATIVE_BOUNDARIES[governorateId];
  const rectangle = getPlacesLocationRestrictionRectangle(governorateId);
  const queryCfg = SERVICE_PLACES_QUERY_CONFIG[serviceId];

  if (!boundary || !rectangle || !queryCfg) {
    throw new Error(
      `Invalid governorate (${governorateId}) or service (${serviceId})`
    );
  }

  const allCandidates: PlacesApiCandidate[] = [];
  let pageToken: string | undefined;

  // Fetch up to 3 pages (60 raw places) inside the bounding box so neighboring
  // cities occupying rectangle corners never starve genuine inside-polygon results.
  for (let page = 0; page < 3; page++) {
    const body: Record<string, unknown> = {
      textQuery: `${queryCfg.textQueryAr} ${boundary.officialNameAr}`,
      languageCode: "ar",
      regionCode: "SA",
      pageSize: 20,
      includedType: queryCfg.includedType,
      strictTypeFiltering: queryCfg.strictTypeFiltering,
      locationRestriction: {
        rectangle,
      },
    };
    if (pageToken) {
      body.pageToken = pageToken;
    }

    const res = await fetch(
      "https://places.googleapis.com/v1/places:searchText",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.location,places.formattedAddress,places.types,nextPageToken",
        },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(
        `Google Places API error (${res.status}): ${errText.slice(0, 300)}`
      );
    }

    const json = (await res.json()) as {
      places?: PlacesApiCandidate[];
      nextPageToken?: string;
    };

    if (Array.isArray(json.places)) {
      allCandidates.push(...json.places);
    }

    // Stop early if we already have >= 20 verified inside-polygon places
    const partial = filterPlacesInsideGovernorate(
      allCandidates,
      governorateId,
      serviceId
    );
    if (partial.insidePlaces.length >= 20 || !json.nextPageToken) {
      placesCache.set(cacheKey, {
        expiresAt: now + CACHE_TTL_MS,
        result: partial,
      });
      return partial;
    }

    pageToken = json.nextPageToken;
  }

  const finalResult = filterPlacesInsideGovernorate(
    allCandidates,
    governorateId,
    serviceId
  );
  placesCache.set(cacheKey, {
    expiresAt: now + CACHE_TTL_MS,
    result: finalResult,
  });
  return finalResult;
}
