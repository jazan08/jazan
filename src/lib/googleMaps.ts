/**
 * Centralized Google Maps Link Generators — JAZAN Tourism & Services Hub
 * ----------------------------------------------------------------------
 * Works seamlessly on desktop browsers and launches Google Maps natively
 * on iOS & Android smartphones without requiring a paid Google Maps API key.
 */

export function googleMapsSearch(
  category: string,
  governorate: string
): string {
  const query = [
    category,
    governorate,
    "منطقة جازان",
    "المملكة العربية السعودية",
  ]
    .filter(Boolean)
    .join(" ");

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query
  )}`;
}

export function googleMapsDirections(destination: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    destination
  )}`;
}

/**
 * Generates a scoped destination string anchored to the governorate and region
 * so directions never confuse identically named locations outside Jazan.
 */
export function buildGovernorateDestination(
  governorateNameAr: string,
  placeNameAr?: string
): string {
  return [placeNameAr, governorateNameAr, "منطقة جازان", "السعودية"]
    .filter(Boolean)
    .join("، ");
}

/**
 * Generates an exact coordinate destination URL ONLY when verified exact
 * coordinates are explicitly provided.
 */
export function googleMapsExactCoordinates(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function googleMapsDirectionsToCoordinates(
  lat: number,
  lng: number
): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/**
 * Generates an indicative Google Maps search URL from a pre-scoped query string
 * when exact verified coordinates / Place ID are not yet available.
 * Deduplicates consecutive identical comma-separated segments cleanly.
 */
export function googleMapsIndicativeSearch(rawQuery: string): string {
  const segments = rawQuery
    .split(/[،,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const deduped: string[] = [];
  for (const seg of segments) {
    if (deduped[deduped.length - 1] !== seg) {
      deduped.push(seg);
    }
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    deduped.join("، ")
  )}`;
}

/**
 * Official Google Maps URLs Shortlist generator (`map_action=shortlist`).
 * Opens Google Maps directly with ONLY geographically verified Place IDs
 * (up to Google's maximum of 20 Place IDs and <= 2,048 total URL characters).
 */
export function googleMapsShortlist(placeIds: string[]): string {
  const baseUrl =
    "https://www.google.com/maps/@?api=1&map_action=shortlist&place_ids=";
  const maxUrlLength = 2048;
  const uniqueIds = Array.from(
    new Set(placeIds.map((id) => id.trim()).filter(Boolean))
  ).slice(0, 20);

  if (uniqueIds.length === 0) return "";

  const accepted: string[] = [];
  for (const id of uniqueIds) {
    const encoded = encodeURIComponent(id);
    const candidate = `${baseUrl}${[...accepted, encoded].join(",")}`;
    if (candidate.length > maxUrlLength) break;
    accepted.push(encoded);
  }

  return accepted.length > 0 ? `${baseUrl}${accepted.join(",")}` : "";
}
