/**
 * Lightweight client-safe geospatial math & GeoJSON Point-in-Polygon primitives.
 * Keeps browser bundles fast by isolating the 447 KB official ADM2 GeoJSON polygons
 * strictly in server-side `geoBoundaries.ts`.
 */

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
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
  if (!isPointInRing(point, polygonRings[0])) return false;
  for (let i = 1; i < polygonRings.length; i++) {
    if (isPointInRing(point, polygonRings[i])) return false;
  }
  return true;
}

/**
 * Great-circle Haversine distance in kilometers between two exact points.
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
