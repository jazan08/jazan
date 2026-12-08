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
  const query = [category, governorate, "منطقة جازان", "السعودية"]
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
