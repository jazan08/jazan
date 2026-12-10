import { NextRequest, NextResponse } from "next/server";
import {
  ADMINISTRATIVE_BOUNDARIES,
  BOUNDARIES_DATASET_METADATA,
} from "@/lib/geoBoundaries";
import {
  isValidServiceCategoryId,
  resolveAllServicesForGovernorate,
  resolveGovernorateServiceLink,
} from "@/lib/verifiedServiceShortlist";

export const dynamic = "force-dynamic";

/**
 * 100% Free Governorate Services Redirect & Status Endpoint
 * ---------------------------------------------------------
 * Zero external API calls, zero API keys, zero billing.
 *
 * - GET /api/governorate-services?mode=status
 *     Returns dataset status (17 verified GeoJSON boundaries, free mode).
 * - GET /api/governorate-services?governorateId=<id>
 *     Returns resolved links & modes (`verified_shortlist` or `advisory_search`)
 *     for all 8 service categories of the governorate.
 * - GET /api/governorate-services?governorateId=<id>&serviceId=<srv>[&redirect=1]
 *     Verifies pre-verified Place IDs against the governorate's GeoJSON polygon
 *     and redirects directly (302) to either:
 *       • Free Google Maps Shortlist (`map_action=shortlist&place_ids=...`), or
 *       • Free advisory Google Maps Search scoped by governorate name.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode");

  if (mode === "status") {
    return NextResponse.json({
      billingMode: "free_zero_api_key",
      verifiedGovernorateCount: Object.keys(ADMINISTRATIVE_BOUNDARIES).length,
      boundarySource: BOUNDARIES_DATASET_METADATA.source,
      boundaryLicense: BOUNDARIES_DATASET_METADATA.license,
    });
  }

  const governorateId = (searchParams.get("governorateId") ?? "").trim();
  const serviceId = (searchParams.get("serviceId") ?? "").trim();
  const shouldRedirect = searchParams.get("redirect") === "1";

  const boundary = ADMINISTRATIVE_BOUNDARIES[governorateId];
  if (!boundary) {
    return NextResponse.json(
      {
        status: "invalid_governorate",
        messageAr: "المحافظة المطلوبة غير مسجلة في طبقة الحدود الإدارية.",
        messageEn:
          "Requested governorate is not registered in the GeoJSON boundary layer.",
      },
      { status: 400 }
    );
  }

  // Governorate-level summary for all 8 service categories
  if (!serviceId) {
    const services = resolveAllServicesForGovernorate(governorateId);
    const verifiedCategoryCount = Object.values(services).filter(
      (s) => s.mode === "verified_shortlist"
    ).length;

    return NextResponse.json({
      status: "ok",
      billingMode: "free_zero_api_key",
      governorateId,
      verifiedCategoryCount,
      totalCategoryCount: Object.keys(services).length,
      boundarySource: boundary.source,
      services,
    });
  }

  if (!isValidServiceCategoryId(serviceId)) {
    return NextResponse.json(
      {
        status: "invalid_service",
        messageAr: "فئة الخدمة المطلوبة غير مدعومة.",
        messageEn: "Requested service category is not supported.",
      },
      { status: 400 }
    );
  }

  const resolved = resolveGovernorateServiceLink(governorateId, serviceId);

  if (shouldRedirect) {
    return NextResponse.redirect(resolved.url, { status: 302 });
  }

  return NextResponse.json({
    status: "ok",
    billingMode: "free_zero_api_key",
    ...resolved,
  });
}
