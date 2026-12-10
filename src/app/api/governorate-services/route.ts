import { NextRequest, NextResponse } from "next/server";
import {
  ADMINISTRATIVE_BOUNDARIES,
  BOUNDARIES_DATASET_METADATA,
  getPlacesLocationRestrictionRectangle,
} from "@/lib/geoBoundaries";
import {
  SERVICE_PLACES_QUERY_CONFIG,
  fetchVerifiedGovernorateServiceShortlist,
} from "@/lib/placesFilter";
import { ServiceCategoryId } from "@/data/governorateHubData";

export const dynamic = "force-dynamic";

function isValidServiceId(value: string): value is ServiceCategoryId {
  return value in SERVICE_PLACES_QUERY_CONFIG;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode");
  const apiKey =
    process.env.GOOGLE_PLACES_API_KEY?.trim() ||
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    "";

  // Lightweight configuration health probe (zero external network calls)
  if (mode === "status") {
    return NextResponse.json({
      placesApiConfigured: Boolean(apiKey),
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
        messageEn: "Requested governorate is not registered in the GeoJSON boundary layer.",
      },
      { status: 400 }
    );
  }

  if (!isValidServiceId(serviceId)) {
    return NextResponse.json(
      {
        status: "invalid_service",
        messageAr: "فئة الخدمة المطلوبة غير مدعومة.",
        messageEn: "Requested service category is not supported.",
      },
      { status: 400 }
    );
  }

  if (!apiKey) {
    return NextResponse.json(
      {
        status: "api_key_required",
        governorateId,
        serviceId,
        boundaryLoaded: true,
        boundarySource: boundary.source,
        locationRestriction: getPlacesLocationRestrictionRectangle(governorateId),
        messageAr:
          `الحدود الإدارية (GeoJSON) وتصفية Point-in-Polygon مفعّلة لـ${boundary.officialNameAr}، ويلزم إضافة مفتاح GOOGLE_PLACES_API_KEY في .env.local لجلب Place IDs وفتح خرائط Google عبر map_action=shortlist دون خلطها بالمحافظات المجاورة.`,
        messageEn:
          `Official GeoJSON boundary & Point-in-Polygon filtering are ready for ${boundary.officialNameEn}. Set GOOGLE_PLACES_API_KEY in .env.local to fetch verified Place IDs and open Google Maps via map_action=shortlist.`,
      },
      { status: 503 }
    );
  }

  try {
    const result = await fetchVerifiedGovernorateServiceShortlist(
      governorateId,
      serviceId,
      apiKey
    );

    if (result.shortlistUrl && shouldRedirect) {
      return NextResponse.redirect(result.shortlistUrl, { status: 302 });
    }

    const excludedByGovernorate: Record<string, number> = {};
    for (const ex of result.excludedOutsidePlaces) {
      const key = ex.actualGovernorateId ?? "outside_jazan_or_no_coords";
      excludedByGovernorate[key] = (excludedByGovernorate[key] ?? 0) + 1;
    }

    if (result.placeIds.length === 0) {
      return NextResponse.json(
        {
          status: "no_verified_places_in_boundary",
          governorateId,
          serviceId,
          totalFetched: result.totalFetched,
          insideCount: 0,
          excludedOutsideCount: result.excludedOutsidePlaces.length,
          excludedByGovernorate,
          boundarySource: result.boundarySource,
          messageAr: `لم تُعثر على منشآت مطابقة داخل الحدود الإدارية لـ${boundary.officialNameAr} بعد تطبيق تصفية Point-in-Polygon (تم استبعاد ${result.excludedOutsidePlaces.length} منشأة خارج الحدود).`,
          messageEn: `No verified places matched inside ${boundary.officialNameEn} boundaries after Point-in-Polygon filtering (${result.excludedOutsidePlaces.length} outside-boundary results excluded).`,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      status: "ok",
      governorateId,
      serviceId,
      shortlistUrl: result.shortlistUrl,
      placeIds: result.placeIds,
      insideCount: result.insidePlaces.length,
      excludedOutsideCount: result.excludedOutsidePlaces.length,
      excludedByGovernorate,
      insidePlaces: result.insidePlaces,
      boundarySource: result.boundarySource,
      fetchedAt: result.fetchedAt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown Places API error";
    return NextResponse.json(
      {
        status: "places_api_error",
        governorateId,
        serviceId,
        messageAr:
          "تعذر جلب المنشآت المصفّاة حالياً من Google Places API؛ لا يُعرض بحث نصي عام كبديل محصور جغرافياً.",
        messageEn:
          "Unable to fetch polygon-filtered places from Google Places API right now; general text search is not substituted as a geographically bounded result.",
        detail: message,
      },
      { status: 502 }
    );
  }
}
