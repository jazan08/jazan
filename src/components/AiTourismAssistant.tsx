"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Send,
  X,
  MapPin,
  Compass,
  Bot,
  Globe,
  ExternalLink,
} from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  Locale,
  REGIONS,
} from "@/data/jazanData";
import {
  GOVERNORATE_HUB_PROFILES,
  GovernorateHubProfile,
} from "@/data/governorateHubData";
import {
  SAMTAH_AL_SHARIF_FORT,
  SAMTAH_VERIFIED_DATA,
  getLocalizedPublisherName,
  getSamtahFeaturedRecords,
  getSamtahRecordById,
  getSamtahRecordsByCategory,
  getSamtahSource,
  resolveSamtahSources,
} from "@/data/samtahVerifiedData";
import { getGovernorateEventsByCategory } from "@/data/jazanEvents";
import {
  googleMapsIndicativeSearch,
  googleMapsSearch,
} from "@/lib/googleMaps";

interface ExternalActionLink {
  label: string;
  url: string;
}

interface Message {
  id: string;
  role: "assistant" | "user";
  text: string;
  relatedGovernorates?: Array<{ gov: Governorate; focusRecordId?: string }>;
  externalLinks?: ExternalActionLink[];
}

interface AiTourismAssistantProps {
  locale: Locale;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  externalPrompt?: string | null;
  onConsumeExternalPrompt?: () => void;
  onSelectGovernorate: (gov: Governorate, focusRecordId?: string) => void;
  activeGovernorateContext?: Governorate | null;
  hideLauncher?: boolean;
}

function buildSourceLinks(
  sourceIds: string[],
  isArabic: boolean,
  maxLinks = 3
): ExternalActionLink[] {
  const locale: Locale = isArabic ? "ar" : "en";
  return resolveSamtahSources(sourceIds)
    .slice(0, maxLinks)
    .map((src) => ({
      label: `${isArabic ? "المصدر" : "Source"}: ${getLocalizedPublisherName(
        src.publisher,
        locale
      )}${src.publishedAt ? ` (${src.publishedAt})` : ""}`,
      url: src.url,
    }));
}

function generateVerifiedSamtahReply(
  query: string,
  profile: GovernorateHubProfile,
  isArabic: boolean
): {
  text: string;
  externalLinks?: ExternalActionLink[];
  focusRecordId?: string;
} {
  const q = query.toLowerCase();
  const govAr = profile.shortNameAr;
  const govEn = profile.shortNameEn;
  const reviewDate = SAMTAH_VERIFIED_DATA.documentaryReviewedAt;
  const mohSource = getSamtahSource("S22");
  const tourismSource = getSamtahSource("S23");

  // 1. Al-Sharif Historic Fort (حصن الشريف / حصن صامطة / قلعة صامطة)
  if (
    q.includes("sharif") ||
    q.includes("fort") ||
    q.includes("castle") ||
    query.includes("حصن") ||
    query.includes("الشريف") ||
    query.includes("قلعة صامطة")
  ) {
    const fort = SAMTAH_AL_SHARIF_FORT;
    const links: ExternalActionLink[] = [
      ...buildSourceLinks(fort.sourceIds, isArabic, 3),
    ];
    if (fort.mapsSearchQuery) {
      links.push({
        label: isArabic
          ? "بحث استرشادي لحصن الشريف (ليس موقعاً موثقاً)"
          : "Indicative Maps Search: Al-Sharif Fort (Not Verified Pin)",
        url: googleMapsIndicativeSearch(fort.mapsSearchQuery),
      });
    }

    return {
      focusRecordId: fort.id,
      text: isArabic
        ? `${fort.nameAr} (${fort.areaAr}):\n\n` +
          `• التوثيق التاريخي: ${fort.descriptionAr}\n` +
          `• الحالة والتنبيه: ${fort.currentStatusNoteAr}\n` +
          `• الإحداثيات الدقيقة، أوقات الزيارة، ورسوم الدخول: غير متاحة حالياً (مراجعة المصادر المكتبية: ${reviewDate} — لم يتم التحقق الميداني بعد).`
        : `${fort.nameEn} (${fort.areaEn}):\n\n` +
          `• Historical record: ${fort.descriptionEn}\n` +
          `• Protection & access notice: ${fort.currentStatusNoteEn}\n` +
          `• Exact coordinates, opening hours, entry fees & road/wheelchair access: Not available (documentary source review: ${reviewDate}; field verification not yet performed).`,
      externalLinks: links,
    };
  }

  // 2. Hotels & Accommodation (فنادق / شقق / إيواء)
  if (
    q.includes("hotel") ||
    q.includes("stay") ||
    q.includes("accommodation") ||
    q.includes("apartment") ||
    query.includes("فندق") ||
    query.includes("فنادق") ||
    query.includes("شقق") ||
    query.includes("سكن") ||
    query.includes("إيواء")
  ) {
    const links: ExternalActionLink[] = [];
    if (tourismSource) {
      links.push({
        label: isArabic
          ? "الاستعلام عن المرخصين — وزارة السياحة"
          : "Ministry of Tourism Licensed Activities Inquiry",
        url: tourismSource.url,
      });
    }
    links.push({
      label: isArabic
        ? `بحث استرشادي: فنادق وشقق فندقية في ${govAr}`
        : `Indicative Maps Search: Hotels in ${govEn}`,
      url: googleMapsSearch("فنادق وشقق فندقية", govAr),
    });

    return {
      text: isArabic
        ? `لا تتوفر قائمة فنادق أو وحدات إيواء مرخصة ومؤكدة في هذه المراجعة المكتبية لمحافظة ${govAr}، ونمتنع عن إدراج أسماء أو أرقام أو تقييمات غير موثقة.\n\n` +
          `للتحقق من المنشآت المرخصة فعلياً، استخدم خدمة الاستعلام الرسمية في وزارة السياحة أو البحث الاسترشادي على خرائط Google أدناه:`
        : `No licensed hotels or serviced apartments were confirmed in this documentary review for ${govEn}, and we do not fabricate property names, phone numbers, or ratings.\n\n` +
          `Please verify licensed accommodations through the official Ministry of Tourism inquiry service or use the indicative Google Maps search below:`,
      externalLinks: links,
    };
  }

  // 3. Hospitals, Primary Health Centers & Pharmacies
  if (
    q.includes("health") ||
    q.includes("clinic") ||
    q.includes("hospital") ||
    q.includes("pharmacy") ||
    q.includes("pharmacies") ||
    query.includes("مركز صحي") ||
    query.includes("مراكز صحية") ||
    query.includes("مستشف") ||
    query.includes("صحي") ||
    query.includes("صيدل")
  ) {
    const hosp = getSamtahRecordById("samtah-general-hospital")!;
    const phc = getSamtahRecordById("samtah-primary-healthcare-center")!;
    const pendingCenters = getSamtahRecordsByCategory("health_center").filter(
      (c) => c.publicListing === "pending_current_operational_verification"
    );
    const pendingListAr = pendingCenters.map((c) => c.nameAr).join("، ");
    const pendingListEn = pendingCenters.map((c) => c.nameEn).join(", ");

    const links: ExternalActionLink[] = [];
    if (mohSource) {
      links.push({
        label: isArabic
          ? "الخريطة التفاعلية للمنشآت الصحية — وزارة الصحة"
          : "Ministry of Health Interactive Facilities Map",
        url: mohSource.url,
      });
    }
    links.push(
      ...buildSourceLinks(["S18", "S20"], isArabic, 2),
      {
        label: isArabic
          ? "بحث استرشادي: مستشفيات صامطة"
          : "Indicative Search: Hospitals in Samtah",
        url: googleMapsSearch("مستشفيات", govAr),
      },
      {
        label: isArabic
          ? "بحث استرشادي: المراكز الصحية بصامطة"
          : "Indicative Search: Health Centers in Samtah",
        url: googleMapsSearch("مراكز صحية", govAr),
      }
    );

    return {
      focusRecordId: hosp.id,
      text: isArabic
        ? `المنشآت الصحية الموثقة الاسم في المراجعة المكتبية لمحافظة ${govAr}:\n\n` +
          `• المستشفيات: ${hosp.nameAr} (${hosp.operatorAr ?? "تجمع جازان الصحي"}) — ${hosp.currentStatusNoteAr}\n` +
          `• مراكز الرعاية الأولية: ${phc.nameAr} — ${phc.currentStatusNoteAr}\n` +
          `• مراكز مذكورة في تقارير سابقة بانتظار التحقق التشغيلي (${pendingListAr}): لا تُعرض كمنشآت عاملة حالياً قبل التأكد من دليل وزارة الصحة.\n` +
          `• الصيدليات: لا توجد قائمة صيدليات محدثة موثقة في هذه المراجعة.\n\n` +
          `ملاحظة: لا نعرض أرقام هواتف أو ساعات عمل أو ادعاء طوارئ ٢٤ ساعة دون تحقق مباشر (للطوارئ: ٩٩٧، وللاستفسارات والمواعيد: ٩٣٧ أو تطبيق صحتي ودليل وزارة الصحة أدناه).`
        : `Documented healthcare records in the ${govEn} documentary review:\n\n` +
          `• Hospitals: ${hosp.nameEn} (Jazan Health Cluster) — ${hosp.currentStatusNoteEn}\n` +
          `• Primary Health Centers: ${phc.nameEn} — ${phc.currentStatusNoteEn}\n` +
          `• Historically mentioned centers pending live verification (${pendingListEn}): not presented as confirmed operating clinics until verified in the MOH directory.\n` +
          `• Pharmacies: No current named pharmacy list is verified in this review.\n\n` +
          `Note: Phone numbers, opening hours, and 24/7 emergency availability are not assumed. For emergencies call 997, or call 937 / check Sehhaty and the official MOH map below.`,
      externalLinks: links,
    };
  }

  // 4. Monday Market & Jasmine Cultural Heritage (سوق الاثنين / الفل)
  if (
    q.includes("market") ||
    q.includes("souq") ||
    q.includes("monday") ||
    q.includes("jasmine") ||
    q.includes("full") ||
    query.includes("سوق") ||
    query.includes("الاثنين") ||
    query.includes("الفل")
  ) {
    const market = getSamtahRecordById("samtah-monday-market")!;
    const jasmine = getSamtahRecordById("samtah-jasmine-cultural-experience")!;
    const links: ExternalActionLink[] = [
      ...buildSourceLinks([...market.sourceIds, ...jasmine.sourceIds], isArabic, 3),
    ];
    if (market.mapsSearchQuery) {
      links.push({
        label: isArabic
          ? "بحث استرشادي: سوق الاثنين الشعبي (ليس موقعاً موثقاً)"
          : "Indicative Search: Samtah Monday Market (Not Verified Pin)",
        url: googleMapsIndicativeSearch(market.mapsSearchQuery),
      });
    }

    return {
      focusRecordId: market.id,
      text: isArabic
        ? `الأسواق وموروث الفل في محافظة ${govAr}:\n\n` +
          `• ${market.nameAr} (${market.areaAr}): ${market.descriptionAr}\n` +
          `  — المواعيد: ${market.scheduleNoteAr}\n` +
          `  — الحالة: ${market.currentStatusNoteAr}\n\n` +
          `• ${jasmine.nameAr}: ${jasmine.descriptionAr}\n` +
          `  — توضيح: ${jasmine.currentStatusNoteAr}`
        : `Traditional Market & Jasmine Culture in ${govEn}:\n\n` +
          `• ${market.nameEn} (${market.areaEn}): ${market.descriptionEn}\n` +
          `  — Schedule note: ${market.scheduleNoteEn}\n` +
          `  — Status: ${market.currentStatusNoteEn}\n\n` +
          `• ${jasmine.nameEn}: ${jasmine.descriptionEn}\n` +
          `  — Clarification: ${jasmine.currentStatusNoteEn}`,
      externalLinks: links,
    };
  }

  // 5. Waterfronts, Beaches, As-Sahi Archaeological Site & Parks
  if (
    q.includes("sahi") ||
    q.includes("waterfront") ||
    q.includes("beach") ||
    q.includes("hasahis") ||
    q.includes("park") ||
    q.includes("walkway") ||
    q.includes("boulevard") ||
    query.includes("السهي") ||
    query.includes("الواجهة") ||
    query.includes("شاطئ") ||
    query.includes("الحصاحيص") ||
    query.includes("حديق") ||
    query.includes("حدائق") ||
    query.includes("ممشى") ||
    query.includes("بوليفارد")
  ) {
    const waterfront = getSamtahRecordById("samtah-as-sahi-waterfront")!;
    const beach = getSamtahRecordById("samtah-al-hasahis-beach")!;
    const archSite = getSamtahRecordById("samtah-as-sahi-archaeological-site")!;
    const namedParks = getSamtahRecordsByCategory("park").filter(
      (p) => p.publicListing === "named_record_with_current_status_notice"
    );
    const pendingPark = getSamtahRecordById("samtah-municipal-boulevard");

    const parksTextAr = namedParks
      .map((p) => `• ${p.nameAr} (${p.areaAr}): ${p.descriptionAr}`)
      .join("\n");
    const parksTextEn = namedParks
      .map((p) => `• ${p.nameEn} (${p.areaEn}): ${p.descriptionEn}`)
      .join("\n");

    const links: ExternalActionLink[] = [
      ...buildSourceLinks(["S06", "S09", "S13", "S14"], isArabic, 3),
    ];
    if (waterfront.mapsSearchQuery) {
      links.push({
        label: isArabic
          ? "بحث استرشادي: الواجهة البحرية بالسهي"
          : "Indicative Search: As-Sahi Waterfront",
        url: googleMapsIndicativeSearch(waterfront.mapsSearchQuery),
      });
    }

    return {
      focusRecordId: waterfront.id,
      text: isArabic
        ? `الواجهات البحرية والشواطئ والحدائق الموثقة في محافظة ${govAr} (تطل المحافظة على البحر الأحمر عبر مركز السهي):\n\n` +
          `• ${waterfront.nameAr}: ${waterfront.descriptionAr} (${waterfront.currentStatusNoteAr})\n` +
          `• ${beach.nameAr}: ${beach.descriptionAr} (${beach.currentStatusNoteAr})\n` +
          `• ${archSite.nameAr}: ${archSite.descriptionAr} (${archSite.currentStatusNoteAr})\n\n` +
          `الحدائق والمماشي الموثقة الاسم:\n${parksTextAr}\n` +
          (pendingPark
            ? `• ملاحظة: ${pendingPark.nameAr} مشروع بلدي ورد في تقرير 2021 ويحتاج تأكيد التشغيل الحالي من البلدية قبل عرضه كخدمة جاهزة.\n`
            : "") +
          `\nالإحداثيات الدقيقة وساعات العمل والرسوم غير متاحة حالياً وتحتاج تحققاً ميدانياً.`
        : `Documented Waterfronts, Beaches & Parks in ${govEn} (extends to the Red Sea via As-Sahi center):\n\n` +
          `• ${waterfront.nameEn}: ${waterfront.descriptionEn} (${waterfront.currentStatusNoteEn})\n` +
          `• ${beach.nameEn}: ${beach.descriptionEn} (${beach.currentStatusNoteEn})\n` +
          `• ${archSite.nameEn}: ${archSite.descriptionEn} (${archSite.currentStatusNoteEn})\n\n` +
          `Documented Parks & Walkways:\n${parksTextEn}\n` +
          (pendingPark
            ? `• Note: ${pendingPark.nameEn} was named in a 2021 SPA report and requires municipal confirmation before being presented as an operating service.\n`
            : "") +
          `\nExact coordinates, opening hours, and entry fees are not available and require field verification.`,
      externalLinks: links,
    };
  }

  // 6. Educational & Historical Context (القرعاوي / المعهد العلمي)
  if (
    q.includes("qarawi") ||
    q.includes("institute") ||
    q.includes("scientific") ||
    q.includes("education") ||
    query.includes("القرعاوي") ||
    query.includes("المعهد العلمي") ||
    query.includes("الإرث العلمي")
  ) {
    const institute = getSamtahRecordById("samtah-scientific-institute-history")!;
    const qarawi = getSamtahRecordById("samtah-al-qarawi-house")!;

    return {
      focusRecordId: institute.id,
      text: isArabic
        ? `الإرث العلمي والتاريخي الموثق في محافظة ${govAr} (للسياق التاريخي فقط — ليست وجهات مفتوحة للزيارة):\n\n` +
          `• ${institute.nameAr}: ${institute.descriptionAr} (${institute.currentStatusNoteAr})\n\n` +
          `• ${qarawi.nameAr}: ${qarawi.descriptionAr} (${qarawi.currentStatusNoteAr})`
        : `Documented Educational & Historical Heritage in ${govEn} (Historical Context Only — Not Open Visitor Attractions):\n\n` +
          `• ${institute.nameEn}: ${institute.descriptionEn} (${institute.currentStatusNoteEn})\n\n` +
          `• ${qarawi.nameEn}: ${qarawi.descriptionEn} (${qarawi.currentStatusNoteEn})`,
      externalLinks: buildSourceLinks(["S03", "S16", "S17"], isArabic, 3),
    };
  }

  // 7. Restaurants & Traditional Cuisine
  if (
    q.includes("food") ||
    q.includes("dish") ||
    q.includes("cuisine") ||
    q.includes("restaurant") ||
    q.includes("cafe") ||
    query.includes("أكلات") ||
    query.includes("مطعم") ||
    query.includes("مطاعم") ||
    query.includes("مقاهي") ||
    query.includes("شعبية") ||
    query.includes("مطبخ")
  ) {
    const dishes = profile.traditionalCuisine
      .map((d) => `• ${isArabic ? d.ar : d.en}`)
      .join("\n");
    return {
      text: isArabic
        ? `من أشهر الأكلات الشعبية الجازانية الأصيلة في محافظة ${govAr}:\n\n${dishes}\n\n` +
          `ملاحظة: أسماء ومواقع المطاعم والمقاهي الفردية في ${govAr} غير موثقة في هذه المراجعة المكتبية وتحتاج تحققاً مستقلاً؛ يمكنك استخدام البحث الاسترشادي أدناه:`
        : `Traditional Jazan dishes associated with ${govEn}:\n\n${dishes}\n\n` +
          `Note: Individual restaurant and cafe names/locations in ${govEn} require separate verification; use the indicative Google Maps search below:`,
      externalLinks: [
        {
          label: isArabic
            ? `بحث استرشادي: مطاعم ومقاهي ${govAr}`
            : `Indicative Search: Restaurants & Cafes in ${govEn}`,
          url: googleMapsSearch("مطاعم ومقاهي", govAr),
        },
      ],
    };
  }

  // 8. Events & Festivals
  if (
    q.includes("event") ||
    q.includes("festival") ||
    query.includes("فعالي") ||
    query.includes("مهرجان")
  ) {
    const activeEvents = getGovernorateEventsByCategory(
      profile.governorateId,
      "current"
    );
    if (activeEvents.length === 0) {
      return {
        text: isArabic
          ? `لا توجد فعاليات معلنة ومؤكدة بتواريخ مستقبلية محددة حالياً في سجل محافظة ${govAr}. نعتمد فقط الإعلانات الرسمية الصادرة عن روح السعودية وإمارة منطقة جازان وأمانة المنطقة دون عرض مهرجانات موسمية كفعاليات قائمة قبل تأكيد موعدها.`
          : `There are currently no officially announced events with confirmed future dates recorded for ${govEn}. Only officially confirmed programs from Visit Saudi, the Jazan Emirate, and Jazan Municipality are published as active.`,
        externalLinks: [
          {
            label: isArabic
              ? "فعاليات جازان على روح السعودية"
              : "Jazan Events on Visit Saudi",
            url: "https://www.visitsaudi.com/ar/see-do/destinations/jazan",
          },
          {
            label: isArabic ? "إمارة منطقة جازان" : "Emirate of Jazan Region",
            url: "https://www.jazan.gov.sa",
          },
        ],
      };
    }
  }

  // 9. Default Verified Samtah Summary / Top Attractions / Family Trip / What to visit
  const featured = getSamtahFeaturedRecords();
  const featuredListAr = featured
    .map((r, i) => {
      const accessTag =
        r.currentVisitorAccess === "restricted_or_unverified"
          ? " (معلم أثري — إتاحة الزيارة غير مؤكدة)"
          : " (حالة التشغيل تحتاج تحققاً محلياً)";
      return `${i + 1}. ${r.nameAr} — ${r.areaAr}${accessTag}`;
    })
    .join("\n");

  const featuredListEn = featured
    .map((r, i) => {
      const accessTag =
        r.currentVisitorAccess === "restricted_or_unverified"
          ? " (Protected heritage — visitor access unverified)"
          : " (Current operations require local verification)";
      return `${i + 1}. ${r.nameEn} — ${r.areaEn}${accessTag}`;
    })
    .join("\n");

  return {
    focusRecordId: SAMTAH_AL_SHARIF_FORT.id,
    text: isArabic
      ? `أبرز المعالم الموثقة في محافظة ${govAr} (تجمع سهول تهامة وامتداداً ساحلياً على البحر الأحمر عبر مركز السهي، ويتبعها مركزا القفل والسهي):\n\n` +
        `${featuredListAr}\n\n` +
        `• تنبيه مهم: حصن الشريف وموقع السهي الأثري موقعان محميان ولا يُدعى لدخول مبانٍ متصدعة أو مناطق تنقيب دون تأكيد رسمي.\n` +
        `• الإحداثيات الدقيقة، أوقات العمل، رسوم الدخول، والفنادق المرخصة غير مؤكدة في هذه المراجعة المكتبية (${reviewDate}) ولا تُفترض تلقائياً.`
      : `Top documented records in ${govEn} Governorate (combining Tihama plains with a Red Sea coast via As-Sahi center; administrative centers: Al-Qufl & As-Sahi):\n\n` +
        `${featuredListEn}\n\n` +
        `• Important notice: Al-Sharif Fort and As-Sahi Archaeological Site are protected heritage sites; do not enter damaged/fenced structures or excavations without official confirmation.\n` +
        `• Exact coordinates, opening hours, entry fees, and licensed hotels are not confirmed in this documentary review (${reviewDate}) and are never assumed.`,
    externalLinks: [
      ...buildSourceLinks(["S01", "S02", "S24"], isArabic, 3),
      {
        label: isArabic
          ? `بحث استرشادي: معالم محافظة ${govAr}`
          : `Indicative Maps Search: ${govEn}`,
        url: googleMapsSearch("أماكن سياحية", govAr),
      },
    ],
  };
}

function queryReferencesSamtah(query: string): boolean {
  const q = query.toLowerCase();
  return (
    q.includes("samtah") ||
    q.includes("sharif") ||
    q.includes("as-sahi") ||
    q.includes("sahi") ||
    q.includes("hasahis") ||
    q.includes("qarawi") ||
    q.includes("al-qufl") ||
    query.includes("صامطة") ||
    query.includes("حصن الشريف") ||
    query.includes("حصن صامطة") ||
    query.includes("قلعة صامطة") ||
    query.includes("السهي") ||
    query.includes("الحصاحيص") ||
    query.includes("سوق الاثنين") ||
    query.includes("القرعاوي") ||
    query.includes("شهداء الوطن") ||
    query.includes("الخارش") ||
    query.includes("الركوبة") ||
    query.includes("الدغارير") ||
    query.includes("القفل")
  );
}

function generateAssistantReply(
  query: string,
  fallbackLocale: Locale,
  activeGovContext?: Governorate | null
): {
  text: string;
  relatedGovernorates: Array<{ gov: Governorate; focusRecordId?: string }>;
  externalLinks?: ExternalActionLink[];
} {
  const isArabic =
    /[\u0600-\u06FF]/.test(query) ||
    (fallbackLocale === "ar" && !/[a-zA-Z]{4,}/.test(query));
  const q = query.toLowerCase();
  const samtahGov = GOVERNORATES.find((g) => g.id === "samtah")!;
  const samtahProfile = GOVERNORATE_HUB_PROFILES.samtah;

  // 1. Check Samtah Verified Context (either active Samtah modal OR explicit Samtah/landmark mention)
  if (activeGovContext?.id === "samtah" || queryReferencesSamtah(query)) {
    const reply = generateVerifiedSamtahReply(query, samtahProfile, isArabic);
    return {
      text: reply.text,
      relatedGovernorates: [
        { gov: samtahGov, focusRecordId: reply.focusRecordId },
      ],
      externalLinks: reply.externalLinks,
    };
  }

  // 1B. Contextual service queries for any other active governorate (zero fabrication)
  if (activeGovContext && activeGovContext.id !== "samtah") {
    const activeProfile = GOVERNORATE_HUB_PROFILES[activeGovContext.id];
    if (activeProfile) {
      const govAr = activeProfile.shortNameAr;
      const govEn = activeProfile.shortNameEn;
      const mohSource = activeProfile.officialDirectoryLinks.mohInteractiveMap;
      const tourismSource =
        activeProfile.officialDirectoryLinks.tourismLicenseInquiry;

      if (
        q.includes("hotel") ||
        q.includes("stay") ||
        query.includes("فندق") ||
        query.includes("فنادق") ||
        query.includes("شقق")
      ) {
        const links: ExternalActionLink[] = [];
        if (tourismSource) {
          links.push({
            label: isArabic
              ? "الاستعلام عن المرخصين — وزارة السياحة"
              : "Ministry of Tourism License Lookup",
            url: tourismSource.url,
          });
        }
        links.push({
          label: isArabic
            ? `بحث استرشادي: فنادق ${govAr}`
            : `Indicative Search: Hotels in ${govEn}`,
          url: googleMapsSearch("فنادق وشقق فندقية", govAr),
        });
        return {
          text: isArabic
            ? `لا توجد قائمة فنادق مرخصة موثقة حالياً داخل دليل محافظة ${govAr}، ونمتنع عن اختلاق الأسماء أو التقييمات. تحقق من المنشآت المرخصة عبر وزارة السياحة أو البحث الاسترشادي أدناه:`
            : `No licensed hotels are individually onboarded yet for ${govEn}. Verify licensed lodging via the Ministry of Tourism portal or indicative Google Maps search below:`,
          relatedGovernorates: [{ gov: activeGovContext }],
          externalLinks: links,
        };
      }

      if (
        q.includes("hospital") ||
        q.includes("health") ||
        q.includes("clinic") ||
        q.includes("pharmacy") ||
        query.includes("مستشف") ||
        query.includes("صحي") ||
        query.includes("صيدل")
      ) {
        const links: ExternalActionLink[] = [];
        if (mohSource) {
          links.push({
            label: isArabic
              ? "الخريطة التفاعلية لوزارة الصحة"
              : "Official MOH Interactive Map",
            url: mohSource.url,
          });
        }
        links.push(
          {
            label: isArabic ? `مستشفيات ${govAr}` : `Hospitals in ${govEn}`,
            url: googleMapsSearch("مستشفيات", govAr),
          },
          {
            label: isArabic
              ? `المراكز الصحية في ${govAr}`
              : `Health Centers in ${govEn}`,
            url: googleMapsSearch("مراكز صحية", govAr),
          }
        );
        return {
          text: isArabic
            ? `لم تُدرج بعد قائمة منشآت صحية فردية موثقة لمحافظة ${govAr}. للتحقق من المستشفيات والمراكز الصحية والصيدليات العاملة استخدم الخريطة التفاعلية لوزارة الصحة أو تطبيق صحتي (للطوارئ: ٩٩٧، وللاستفسارات: ٩٣٧).`
            : `Individual healthcare facilities for ${govEn} are pending verification. Check active hospitals, health centers, and pharmacies via the official MOH interactive map or Sehhaty (Emergency: 997, MOH: 937).`,
          relatedGovernorates: [{ gov: activeGovContext }],
          externalLinks: links,
        };
      }
    }
  }

  // 2. Direct match for other governorates (untouched behavior)
  const matchedGovs = GOVERNORATES.filter(
    (g) =>
      g.id !== "samtah" &&
      (q.includes(g.name.en.toLowerCase().split(" (")[0]) ||
        q.includes(g.id.replace(/-/g, " ")) ||
        query.includes(g.name.ar.split(" (")[0]) ||
        g.attractions.some(
          (a) =>
            q.includes(a.name.en.toLowerCase().slice(0, 8)) ||
            query.includes(a.name.ar.slice(0, 6))
        ))
  );

  if (matchedGovs.length > 0) {
    const primary = matchedGovs[0];
    const region = REGIONS.find((r) => r.id === primary.regionId);
    const firstAttr = primary.attractions[0];
    if (isArabic) {
      return {
        text:
          `تقع «${primary.name.ar}» ضمن ${region?.name.ar} (${primary.elevationLabel.ar}).\n\n` +
          `• أبرز معلم: ${firstAttr.name.ar} — ${firstAttr.summary.ar}\n` +
          `• أفضل وقت للزيارة: ${firstAttr.bestSeason.ar}\n` +
          `• الطرق والوصول: ${firstAttr.roadInfo.ar}\n\n` +
          `يمكنك فتح دليل المحافظة أدناه لاستعراض المعالم والخدمات وروابط الخرائط.`,
        relatedGovernorates: matchedGovs.slice(0, 3).map((gov) => ({ gov })),
        externalLinks: [
          {
            label: `فتح ${primary.name.ar.split(" (")[0]} على خرائط Google`,
            url: googleMapsSearch("محافظة", primary.name.ar.split(" (")[0]),
          },
        ],
      };
    }
    return {
      text:
        `${primary.name.en} belongs to Jazan's ${region?.name.en} (${primary.elevationLabel.en}).\n\n` +
        `• Highlight: ${firstAttr.name.en} — ${firstAttr.summary.en}\n` +
        `• Best Season: ${firstAttr.bestSeason.en}\n` +
        `• Road & Access: ${firstAttr.roadInfo.en}\n\n` +
        `Open the governorate guide below for attractions, services, and Google Maps links.`,
      relatedGovernorates: matchedGovs.slice(0, 3).map((gov) => ({ gov })),
      externalLinks: [
        {
          label: `Open ${primary.name.en.split(" (")[0]} on Google Maps`,
          url: googleMapsSearch("محافظة", primary.name.ar.split(" (")[0]),
        },
      ],
    };
  }

  // 3. Itinerary / 3 days / plan
  if (
    q.includes("itinerary") ||
    q.includes("day") ||
    q.includes("plan") ||
    query.includes("خطة") ||
    query.includes("أيام") ||
    query.includes("برنامج")
  ) {
    const picks = [
      { gov: GOVERNORATES.find((g) => g.id === "fayfa")! },
      { gov: GOVERNORATES.find((g) => g.id === "al-rayth")! },
      { gov: samtahGov, focusRecordId: SAMTAH_AL_SHARIF_FORT.id },
      { gov: GOVERNORATES.find((g) => g.id === "farasan-islands")! },
    ];
    return {
      text: isArabic
        ? "مسار مقترح لثلاثة أيام في منطقة جازان (الأفضل بين أكتوبر وأبريل):\n\n" +
          "• اليوم ١ (الجبال والبن): فيفاء والداير للاستمتاع بالمدرجات الضبابية ومزارع البن الخولاني (أو وادي لجب في الأيام الجافة).\n" +
          "• اليوم ٢ (تهامة والساحل): استكشاف إرث صامطة الموثق (حصن الشريف كشاهد عمراني تاريخي، سوق الاثنين الشعبي، الواجهة البحرية بمركز السهي، وموروث الفل) وأبو عريش، ثم جيزان.\n" +
          "• اليوم ٣ (جزر فرسان): الإبحار بالعبارة من ميناء جازان نحو غابة القندل والشعاب المرجانية وقرية القصار وبيت الرفاعي.\n\n" +
          "يرجى التحقق من مواعيد العبارة وإتاحة المواقع والطقس عبر المصادر الرسمية قبل الانطلاق."
        : "Curated 3-day Jazan journey (ideal between October and April):\n\n" +
          "• Day 1 (Highlands & Coffee): Fayfa & Al-Dayer terraces and Khawlani coffee farms (or Wadi Lajab on dry days).\n" +
          "• Day 2 (Tihama & Coast): Explore Samtah's documented heritage (Al-Sharif Fort as a historic landmark, Monday traditional market, As-Sahi Waterfront & jasmine culture) and Abu Arish, then Jizan.\n" +
          "• Day 3 (Farasan Islands): Ferry from Jizan Port to Al-Qandal mangroves, coral reefs, Al-Qassar, and Beit Al-Rifai.\n\n" +
          "Verify live ferry schedules, site visitor access, and weather alerts via official portals before traveling.",
      relatedGovernorates: picks,
    };
  }

  // 4. Coffee / mountains
  if (
    q.includes("coffee") ||
    q.includes("mountain") ||
    q.includes("lajab") ||
    query.includes("بن") ||
    query.includes("قهوة") ||
    query.includes("جبل") ||
    query.includes("لجب")
  ) {
    const picks = GOVERNORATES.filter((g) => g.regionId === "mountains")
      .slice(0, 4)
      .map((gov) => ({ gov }));
    return {
      text: isArabic
        ? "تُعد المرتفعات الجبلية في جازان (الداير، فيفاء، الريث، العيدابي، العارضة، وهروب) موطن البن الخولاني السعودي وعسل السدر والمدرجات المعلقة في السحاب. يُنصح بالصعود نهاراً وتجنب وادي لجب عند توقع الأمطار."
        : "Jazan's highlands (Al-Dayer, Fayfa, Al-Rayth, Al-Eidabi, Al-Aridah, Harub) are the ancestral home of Saudi Khawlani coffee, Sidr honey, and cloud-draped stone terraces. Daylight driving is advised, and avoid Wadi Lajab during rain.",
      relatedGovernorates: picks,
    };
  }

  // 5. Jasmine / Tihama
  if (
    q.includes("jasmine") ||
    q.includes("tihama") ||
    q.includes("mango") ||
    query.includes("فل") ||
    query.includes("تهامة") ||
    query.includes("مانجو")
  ) {
    const picks = GOVERNORATES.filter((g) => g.regionId === "tihama")
      .slice(0, 4)
      .map((gov) => ({ gov }));
    return {
      text: isArabic
        ? "في سهول تهامة (صامطة، أبو عريش، ضمد، أحد المسارحة، الطوال، والحرث) يحضر الفل الجازاني وبساتين المانجو والأسواق الشعبية. انقر على «صامطة» أدناه لاستعراض السجلات الموثقة لحصن الشريف وسوق الاثنين ومركز السهي."
        : "Across Tihama (Samtah, Abu Arish, Damad, Ahad Al-Masarihah, Al-Tuwal, Al-Harth), Jazani jasmine, mango groves, and traditional markets flourish. Open Samtah below for verified records on Al-Sharif Fort, Monday Market, and As-Sahi.",
      relatedGovernorates: picks,
    };
  }

  // 6. Sea / Farasan
  if (
    q.includes("sea") ||
    q.includes("island") ||
    q.includes("dive") ||
    q.includes("ferry") ||
    q.includes("beach") ||
    query.includes("بحر") ||
    query.includes("فرسان") ||
    query.includes("غوص") ||
    query.includes("شاطئ") ||
    query.includes("عبارة")
  ) {
    const picks = GOVERNORATES.filter(
      (g) => g.regionId === "farasan" || g.regionId === "coast"
    )
      .slice(0, 4)
      .map((gov) => ({ gov }));
    return {
      text: isArabic
        ? "ساحل جازان وجزر فرسان يقدمان تجربة بحرية استثنائية على البحر الأحمر: شواطئ الشقيق وبيش، سواحل صبيا، القرية التراثية بجيزان، الواجهة البحرية وشاطئ الحصاحيص بمركز السهي التابع لصامطة، وأرخبيل فرسان بشعابه المرجانية وغابة القندل وبيت الرفاعي."
        : "Jazan's Red Sea coast and Farasan Islands offer Al-Shuqaiq and Baish beaches, Sabya shores, Jizan Heritage Village, As-Sahi Waterfront & Al-Hasahis Beach in Samtah, and Farasan's coral reefs, Al-Qandal mangroves, and Beit Al-Rifai.",
      relatedGovernorates: picks,
    };
  }

  // Default helpful response
  return {
    text: isArabic
      ? "أهلاً بك في المرشد السياحي الذكي لمنطقة جازان! أقرأ السجلات الموثقة مباشرة (بما فيها حصن الشريف، الواجهة البحرية بالسهي، سوق الاثنين الشعبي، والخدمات الصحية في صامطة) وأصرّح بعدم توفر البيانات غير المؤكدة بدل اختلاقها."
      : "Welcome to the Jazan AI Tourism Guide! I read verified documentary records directly (including Al-Sharif Fort, As-Sahi Waterfront, Monday Market, and Samtah healthcare listings) and transparently state when live data is unavailable.",
    relatedGovernorates: [
      { gov: samtahGov, focusRecordId: SAMTAH_AL_SHARIF_FORT.id },
      { gov: GOVERNORATES.find((g) => g.id === "fayfa")! },
      { gov: GOVERNORATES.find((g) => g.id === "jizan")! },
      { gov: GOVERNORATES.find((g) => g.id === "farasan-islands")! },
    ],
  };
}

export function AiTourismAssistant({
  locale,
  isOpen,
  onOpenChange,
  externalPrompt,
  onConsumeExternalPrompt,
  onSelectGovernorate,
  activeGovernorateContext = null,
  hideLauncher = false,
}: AiTourismAssistantProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        locale === "ar"
          ? "مرحباً بك في جازان! أنا مرشدك السياحي الذكي المرتبط بالبيانات الموثقة. اسألني بالعربية أو الإنجليزية عن حصن الشريف، معالم صامطة، الفنادق، المنشآت الصحية، أو أي محافظة في جازان."
          : "Welcome to Jazan! I am your verified-data multilingual tourism guide. Ask me in English or Arabic about Al-Sharif Fort, Samtah landmarks, licensed hotels, healthcare facilities, or any Jazan governorate.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeHubProfile = activeGovernorateContext
    ? GOVERNORATE_HUB_PROFILES[activeGovernorateContext.id] ?? null
    : null;

  // Keep the welcome message aligned if the visitor switches UI language before chatting
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === "welcome"
          ? {
              ...m,
              text:
                locale === "ar"
                  ? "مرحباً بك في جازان! أنا مرشدك السياحي الذكي المرتبط بالبيانات الموثقة. اسألني بالعربية أو الإنجليزية عن حصن الشريف، معالم صامطة، الفنادق، المنشآت الصحية، أو أي محافظة في جازان."
                  : "Welcome to Jazan! I am your verified-data multilingual tourism guide. Ask me in English or Arabic about Al-Sharif Fort, Samtah landmarks, licensed hotels, healthcare facilities, or any Jazan governorate.",
            }
          : m
      )
    );
  }, [locale]);

  useEffect(() => {
    if (externalPrompt) {
      handleSend(externalPrompt);
      onConsumeExternalPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onOpenChange]);

  const handleSend = (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const reply = generateAssistantReply(
      trimmed,
      locale,
      activeGovernorateContext
    );
    const botMsg: Message = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: reply.text,
      relatedGovernorates: reply.relatedGovernorates,
      externalLinks: reply.externalLinks,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!overrideText) setInput("");
  };

  const quickPrompts = activeHubProfile
    ? activeHubProfile.aiQuickPrompts[locale].slice(0, 5)
    : locale === "ar"
    ? [
        "أخبرني عن حصن الشريف الأثري بصامطة",
        "ما أهم المعالم الموثقة في صامطة؟",
        "خطة ٣ أيام في جازان",
        "كيف أزور جزر فرسان؟",
      ]
    : [
        "Tell me about Al-Sharif Historic Fort in Samtah",
        "Documented landmarks in Samtah",
        "3-day Jazan itinerary",
        "Farasan Islands ferry & reefs",
      ];

  return (
    <>
      {/* Floating Launcher Button (Hidden while Governorate modal/drawer is open to avoid overlap) */}
      {!isOpen && !hideLauncher && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="fixed bottom-5 end-5 z-[55] flex items-center gap-2.5 rounded-full border border-[#E5B869]/45 bg-[#0A1815]/95 px-4 py-3 text-sm font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-xl transition hover:scale-105 hover:border-[#E5B869]"
          aria-label={
            locale === "ar"
              ? "افتح مرشد جازان السياحي الذكي"
              : "Open Jazan AI Tourism Assistant"
          }
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#E5B869] to-[#12A4B5] text-stone-950">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">
            {activeHubProfile
              ? locale === "ar"
                ? `مرشد ${activeHubProfile.shortNameAr}`
                : `${activeHubProfile.shortNameEn} Guide`
              : locale === "ar"
              ? "مرشد جازان الذكي"
              : "Jazan AI Guide"}
          </span>
        </button>
      )}

      {/* Assistant Panel */}
      {isOpen && (
        <aside
          aria-label={
            locale === "ar" ? "مرشد جازان الذكي" : "Jazan AI Tourism Guide"
          }
          className="fixed bottom-4 end-4 z-[60] flex h-[560px] max-h-[84vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-[#E5B869]/30 bg-[#081310]/96 text-white shadow-[0_24px_80px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#0D241B] to-[#082B36] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E5B869] to-[#12A4B5] text-stone-950">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-sm font-bold">
                    {locale === "ar" ? "مرشد جازان الذكي" : "Jazan AI Guide"}
                  </h3>
                  {activeHubProfile && (
                    <span className="rounded-full bg-[#E5B869]/20 px-2 py-0.5 text-[10px] font-bold text-[#F5D9A6]">
                      {locale === "ar"
                        ? `سياق: ${activeHubProfile.shortNameAr}`
                        : `Context: ${activeHubProfile.shortNameEn}`}
                    </span>
                  )}
                </div>
                <p className="flex items-center gap-1 text-[11px] text-white/65">
                  <Globe className="h-3 w-3" />
                  <span>العربية • English</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={locale === "ar" ? "إغلاق المساعد" : "Close Assistant"}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[92%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#E5B869] font-medium text-[#08100D]"
                      : "border border-white/10 bg-white/[0.06] text-white/92"
                  }`}
                >
                  {msg.text}
                </div>

                {/* Safe External Official Sources & Indicative Google Maps Links */}
                {msg.externalLinks && msg.externalLinks.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.externalLinks.map((lnk) => (
                      <a
                        key={`${lnk.url}-${lnk.label}`}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5B869]/45 bg-[#E5B869]/15 px-3 py-1 text-[11px] font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        <span>{lnk.label}</span>
                      </a>
                    ))}
                  </div>
                )}

                {msg.relatedGovernorates &&
                  msg.relatedGovernorates.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.relatedGovernorates.map(({ gov, focusRecordId }) => (
                        <button
                          key={`${gov.id}-${focusRecordId ?? "gov"}`}
                          type="button"
                          onClick={() => onSelectGovernorate(gov, focusRecordId)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#12A4B5]/40 bg-[#0B3B49]/45 px-2.5 py-1 text-[11px] font-semibold text-[#A7F3FA] transition hover:bg-[#12A4B5] hover:text-[#051820]"
                        >
                          <MapPin className="h-3 w-3" />
                          <span>{gov.name[locale].split(" (")[0]}</span>
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>

          {/* Contextual Quick Suggestion Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-3 py-2.5">
            {quickPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSend(p)}
                className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/85 transition hover:border-[#E5B869] hover:text-[#F5D9A6]"
              >
                <Compass className="me-1 inline h-3 w-3 text-[#E5B869]" />
                {p}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-black/40 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                activeHubProfile
                  ? locale === "ar"
                    ? `اسأل عن حصن الشريف، السهي، المنشآت الصحية...`
                    : `Ask about Al-Sharif Fort, As-Sahi, clinics...`
                  : locale === "ar"
                  ? "اسأل عن حصن الشريف، صامطة، فيفاء، فرسان..."
                  : "Ask about Al-Sharif Fort, Samtah, Fayfa, Farasan..."
              }
              className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder-white/45 outline-none focus:border-[#E5B869]"
            />
            <button
              type="submit"
              aria-label={locale === "ar" ? "إرسال" : "Send"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5B869] text-[#08100D] transition hover:bg-[#F7E0B5]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
