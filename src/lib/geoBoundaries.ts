/**
 * Administrative Boundaries & Point-in-Polygon Verification Engine
 * ----------------------------------------------------------------
 * Prepared to ingest official GeoJSON administrative boundaries for all
 * Jazan Region governorates (e.g., from GASGI / Ministry of Interior).
 *
 * Strictly distinguishes:
 *  - Locations verified INSIDE official governorate boundaries
 *  - Locations verified NEARBY (outside administrative borders)
 *  - Unverified / pending official GeoJSON boundaries
 */

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** Standard GeoJSON ring: array of [lng, lat] pairs */
export type GeoJsonLinearRing = [number, number][];

export interface GeoJsonPolygonGeometry {
  type: "Polygon";
  coordinates: GeoJsonLinearRing[];
}

export interface GeoJsonMultiPolygonGeometry {
  type: "MultiPolygon";
  coordinates: GeoJsonLinearRing[][];
}

export type AdministrativeGeometry =
  | GeoJsonPolygonGeometry
  | GeoJsonMultiPolygonGeometry;

export interface AdministrativeBoundary {
  governorateId: string;
  officialNameAr: string;
  officialNameEn: string;
  /** Official GeoJSON geometry — null until official authoritative shapefile/GeoJSON is imported */
  geometry: AdministrativeGeometry | null;
  source: string;
  verificationStatus: "verified_official_geojson" | "pending_official_geojson";
  lastUpdated: string;
}

export type BoundaryContainmentStatus =
  | "inside_governorate"
  | "nearby_outside_governorate"
  | "boundary_pending_geojson";

/**
 * Ray-casting Point-in-Polygon check against a single GeoJSON linear ring ([lng, lat]).
 */
export function isPointInRing(
  point: GeoPoint,
  ring: GeoJsonLinearRing
): boolean {
  let inside = false;
  const x = point.lng;
  const y = point.lat;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

/**
 * Checks whether a geographic coordinate lies inside a GeoJSON Polygon
 * (accounting for outer shell and any interior holes).
 */
export function isPointInPolygon(
  point: GeoPoint,
  polygonRings: GeoJsonLinearRing[]
): boolean {
  if (polygonRings.length === 0) return false;
  // Must be inside outer ring
  if (!isPointInRing(point, polygonRings[0])) return false;
  // Must NOT be inside any inner hole rings
  for (let i = 1; i < polygonRings.length; i++) {
    if (isPointInRing(point, polygonRings[i])) return false;
  }
  return true;
}

/**
 * Evaluates Point-in-Polygon containment for Polygon or MultiPolygon administrative boundaries.
 */
export function isPointInsideAdministrativeBoundary(
  point: GeoPoint,
  boundary: AdministrativeBoundary
): BoundaryContainmentStatus {
  if (!boundary.geometry) {
    return "boundary_pending_geojson";
  }

  if (boundary.geometry.type === "Polygon") {
    return isPointInPolygon(point, boundary.geometry.coordinates)
      ? "inside_governorate"
      : "nearby_outside_governorate";
  }

  for (const poly of boundary.geometry.coordinates) {
    if (isPointInPolygon(point, poly)) {
      return "inside_governorate";
    }
  }
  return "nearby_outside_governorate";
}

/**
 * Great-circle Haversine distance in kilometers between two exact points.
 * Used ONLY when the visitor explicitly grants Geolocation permission AND
 * the attraction has verified exact coordinates.
 */
export function calculateDistanceKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Registry of Administrative Boundaries for Jazan Governorates.
 * Official GeoJSON polygons from authoritative Saudi mapping agencies (GASGI)
 * can be dropped directly into `geometry` without changing UI code.
 */
export const ADMINISTRATIVE_BOUNDARIES: Record<string, AdministrativeBoundary> =
  {
    samtah: {
      governorateId: "samtah",
      officialNameAr: "محافظة صامطة",
      officialNameEn: "Samtah Governorate",
      geometry: null,
      source: "بانتظار استيراد ملف الحدود الإدارية الرسمي (GeoJSON — الهيئة العامة للمساحة والمعلومات الجيومكانية)",
      verificationStatus: "pending_official_geojson",
      lastUpdated: "2026-12-08",
    },
  };
