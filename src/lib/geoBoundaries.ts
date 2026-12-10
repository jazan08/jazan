import rawBoundaries from "@/data/jazanGovernorateBoundaries.geojson.json";
import {
  AdministrativeGeometry,
  BoundingBox,
  GeoPoint,
  calculateDistanceKm,
  isPointInPolygon,
  isPointInRing,
} from "@/lib/geoMath";

export type {
  AdministrativeGeometry,
  BoundingBox,
  GeoJsonLinearRing,
  GeoJsonMultiPolygonGeometry,
  GeoJsonPolygonGeometry,
  GeoPoint,
} from "@/lib/geoMath";
export { calculateDistanceKm, isPointInPolygon, isPointInRing };

/**
 * Administrative Boundaries & Point-in-Polygon Verification Engine
 * ----------------------------------------------------------------
 * Backed by official ADM2 GeoJSON polygons for all 17 Jazan governorates
 * (geoBoundaries gbOpen SAU ADM2 — OpenStreetMap administrative boundaries,
 * CC BY-SA 2.0). Zero approximate/hand-drawn boundaries.
 */

export interface AdministrativeBoundary {
  governorateId: string;
  officialNameAr: string;
  officialNameEn: string;
  sourceShapeName: string;
  shapeID: string;
  bbox: BoundingBox;
  vertexCount: number;
  geometry: AdministrativeGeometry;
  source: string;
  license: string;
  verificationStatus: "verified_official_geojson" | "pending_official_geojson";
  lastUpdated: string;
}

export type BoundaryContainmentStatus =
  | "inside_governorate"
  | "nearby_outside_governorate"
  | "boundary_pending_geojson";

interface RawBoundaryFeature {
  type: "Feature";
  properties: {
    governorateId: string;
    officialNameAr: string;
    officialNameEn: string;
    sourceShapeName: string;
    shapeID: string;
    shapeISO: string;
    bbox: BoundingBox;
    vertexCount: number;
  };
  geometry: AdministrativeGeometry;
}

interface RawBoundaryCollection {
  type: "FeatureCollection";
  metadata: {
    source: string;
    license: string;
    boundaryYearRepresented: number;
    extractedAt: string;
    governorateCount: number;
  };
  features: RawBoundaryFeature[];
}

const boundaryCollection = rawBoundaries as unknown as RawBoundaryCollection;

export const BOUNDARIES_DATASET_METADATA = boundaryCollection.metadata;

/**
 * Evaluates exact Point-in-Polygon containment for Polygon or MultiPolygon
 * administrative boundaries, using a fast bounding-box pre-filter first.
 */
export function isPointInsideAdministrativeBoundary(
  point: GeoPoint,
  boundary: AdministrativeBoundary
): BoundaryContainmentStatus {
  if (!boundary.geometry) {
    return "boundary_pending_geojson";
  }

  const { minLat, maxLat, minLng, maxLng } = boundary.bbox;
  if (
    point.lat < minLat ||
    point.lat > maxLat ||
    point.lng < minLng ||
    point.lng > maxLng
  ) {
    return "nearby_outside_governorate";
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
 * Finds which Jazan governorate polygon contains a given coordinate (if any).
 */
export function findContainingGovernorateId(point: GeoPoint): string | null {
  for (const boundary of Object.values(ADMINISTRATIVE_BOUNDARIES)) {
    if (
      isPointInsideAdministrativeBoundary(point, boundary) ===
      "inside_governorate"
    ) {
      return boundary.governorateId;
    }
  }
  return null;
}

/**
 * Registry of all 17 verified Jazan Governorate GeoJSON Administrative Boundaries.
 */
export const ADMINISTRATIVE_BOUNDARIES: Record<string, AdministrativeBoundary> =
  boundaryCollection.features.reduce<Record<string, AdministrativeBoundary>>(
    (acc, feature) => {
      const p = feature.properties;
      acc[p.governorateId] = {
        governorateId: p.governorateId,
        officialNameAr: p.officialNameAr,
        officialNameEn: p.officialNameEn,
        sourceShapeName: p.sourceShapeName,
        shapeID: p.shapeID,
        bbox: p.bbox,
        vertexCount: p.vertexCount,
        geometry: feature.geometry,
        source: boundaryCollection.metadata.source,
        license: boundaryCollection.metadata.license,
        verificationStatus: "verified_official_geojson",
        lastUpdated: boundaryCollection.metadata.extractedAt,
      };
      return acc;
    },
    {}
  );

/**
 * Returns the exact bounding rectangle derived from a governorate's verified
 * GeoJSON polygon for Google Places API `locationRestriction.rectangle`.
 */
export function getPlacesLocationRestrictionRectangle(governorateId: string): {
  low: { latitude: number; longitude: number };
  high: { latitude: number; longitude: number };
} | null {
  const boundary = ADMINISTRATIVE_BOUNDARIES[governorateId];
  if (!boundary) return null;
  return {
    low: {
      latitude: boundary.bbox.minLat,
      longitude: boundary.bbox.minLng,
    },
    high: {
      latitude: boundary.bbox.maxLat,
      longitude: boundary.bbox.maxLng,
    },
  };
}
