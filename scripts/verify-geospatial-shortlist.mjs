import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const boundariesPath = path.resolve(
  "src/data/jazanGovernorateBoundaries.geojson.json"
);
const fc = JSON.parse(fs.readFileSync(boundariesPath, "utf8"));

const boundaries = Object.fromEntries(
  fc.features.map((f) => [f.properties.governorateId, f])
);

function isPointInRing(point, ring) {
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

function isPointInFeature(point, feature) {
  const { minLat, maxLat, minLng, maxLng } = feature.properties.bbox;
  if (
    point.lat < minLat ||
    point.lat > maxLat ||
    point.lng < minLng ||
    point.lng > maxLng
  ) {
    return false;
  }
  const polys =
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates;
  return polys.some(
    (poly) =>
      isPointInRing(point, poly[0]) &&
      !poly.slice(1).some((hole) => isPointInRing(point, hole))
  );
}

function findContainingGov(point) {
  for (const [id, feat] of Object.entries(boundaries)) {
    if (isPointInFeature(point, feat)) return id;
  }
  return null;
}

function googleMapsShortlist(placeIds) {
  const unique = Array.from(new Set(placeIds.filter(Boolean))).slice(0, 20);
  return `https://www.google.com/maps/@?api=1&map_action=shortlist&place_ids=${unique
    .map(encodeURIComponent)
    .join(",")}`;
}

// ==================== TEST 1: SABYA FIRST (STRICT EXCLUSION OF BAISH, DAMAD, JIZAN) ====================
console.log("=== TEST 1: SABYA HOSPITALS POINT-IN-POLYGON FILTER ===");
const sabyaFeature = boundaries.sabya;
assert.ok(sabyaFeature, "Sabya GeoJSON boundary must exist");

const mixedPlacesFromRectangle = [
  { id: "ChIJSabyaGenHosp001", name: "مستشفى صبيا العام", lat: 17.1525, lng: 42.6251 },
  { id: "ChIJSabyaClinic002", name: "مركز صحي صبيا", lat: 17.1489, lng: 42.6288 },
  { id: "ChIJSabyaCoast003", name: "مركز صحي الجعافرة (صبيا)", lat: 17.175, lng: 42.485 },
  { id: "ChIJBaishGenHosp001", name: "مستشفى بيش العام (بيش)", lat: 17.3762, lng: 42.5364 },
  { id: "ChIJDamadGenHosp001", name: "مستشفى ضمد العام (ضمد)", lat: 17.1072, lng: 42.7731 },
  { id: "ChIJJizanGenHosp001", name: "مستشفى جيزان العام (جيزان)", lat: 16.8892, lng: 42.5511 },
  { id: "ChIJAbuArishHosp001", name: "مستشفى أبو عريش العام (أبو عريش)", lat: 16.9685, lng: 42.8321 },
];

const kept = [];
const excluded = [];
for (const place of mixedPlacesFromRectangle) {
  if (isPointInFeature({ lat: place.lat, lng: place.lng }, sabyaFeature)) {
    kept.push(place);
  } else {
    excluded.push({ ...place, actualGov: findContainingGov(place) });
  }
}

assert.deepEqual(
  kept.map((p) => p.id),
  ["ChIJSabyaGenHosp001", "ChIJSabyaClinic002", "ChIJSabyaCoast003"],
  "Only genuine Sabya places should pass Point-in-Polygon"
);
assert.deepEqual(
  excluded.map((p) => `${p.id}:${p.actualGov}`),
  [
    "ChIJBaishGenHosp001:baish",
    "ChIJDamadGenHosp001:damad",
    "ChIJJizanGenHosp001:jizan",
    "ChIJAbuArishHosp001:abu-arish",
  ],
  "Baish, Damad, Jizan, and Abu Arish facilities must be strictly excluded from Sabya"
);

const shortlistUrl = googleMapsShortlist(kept.map((p) => p.id));
assert.ok(
  shortlistUrl.startsWith(
    "https://www.google.com/maps/@?api=1&map_action=shortlist&place_ids="
  ),
  "Shortlist URL must use official map_action=shortlist syntax"
);
assert.ok(!shortlistUrl.includes("Baish"), "No Baish Place ID in Sabya shortlist");
assert.ok(!shortlistUrl.includes("Damad"), "No Damad Place ID in Sabya shortlist");
assert.ok(!shortlistUrl.includes("Jizan"), "No Jizan Place ID in Sabya shortlist");

console.log("PASS Sabya kept:", kept.map((p) => p.name).join(" | "));
console.log(
  "PASS Sabya excluded:",
  excluded.map((p) => `${p.name} -> [${p.actualGov}]`).join(" | ")
);
console.log("PASS Shortlist URL:", shortlistUrl);

// ==================== TEST 2: ALL 17 JAZAN GOVERNORATES COVERAGE & ISOLATION ====================
console.log("\n=== TEST 2: ALL 17 JAZAN GOVERNORATES GEOJSON BOUNDARIES ===");
const referencePoints = {
  "al-dayer": { lat: 17.34, lng: 43.13 },
  fayfa: { lat: 17.26, lng: 43.11 },
  "al-aridah": { lat: 17.04, lng: 43.07 },
  "al-eidabi": { lat: 17.24, lng: 42.94 },
  "al-rayth": { lat: 17.6, lng: 42.87 },
  harub: { lat: 17.43, lng: 42.87 },
  "abu-arish": { lat: 16.97, lng: 42.83 },
  damad: { lat: 17.11, lng: 42.77 },
  "ahad-al-masarihah": { lat: 16.71, lng: 42.95 },
  "al-harth": { lat: 16.76, lng: 43.18 },
  "al-tuwal": { lat: 16.54, lng: 42.96 },
  samtah: { lat: 16.6, lng: 42.94 },
  "al-darb": { lat: 17.72, lng: 42.25 },
  baish: { lat: 17.38, lng: 42.54 },
  sabya: { lat: 17.15, lng: 42.625 },
  jizan: { lat: 16.889, lng: 42.551 },
  "farasan-islands": { lat: 16.702, lng: 42.118 },
};

assert.equal(Object.keys(boundaries).length, 17, "All 17 governorates must exist");
for (const [govId, pt] of Object.entries(referencePoints)) {
  const feat = boundaries[govId];
  assert.ok(feat, `Missing boundary for ${govId}`);
  assert.equal(
    isPointInFeature(pt, feat),
    true,
    `Reference point for ${govId} must be inside its own polygon`
  );
  // Ensure no OTHER governorate claims this point
  for (const [otherId, otherFeat] of Object.entries(boundaries)) {
    if (otherId === govId) continue;
    assert.equal(
      isPointInFeature(pt, otherFeat),
      false,
      `Point for ${govId} must NOT leak into ${otherId}`
    );
  }
}

console.log("PASS 17/17 governorates verified with 0 cross-governorate leakage!");
