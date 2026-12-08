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
import { getGovernorateEventsByCategory } from "@/data/jazanEvents";
import { googleMapsSearch } from "@/lib/googleMaps";

interface ExternalActionLink {
  label: string;
  url: string;
}

interface Message {
  id: string;
  role: "assistant" | "user";
  text: string;
  relatedGovernorates?: Governorate[];
  externalLinks?: ExternalActionLink[];
}

interface AiTourismAssistantProps {
  locale: Locale;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  externalPrompt?: string | null;
  onConsumeExternalPrompt?: () => void;
  onSelectGovernorate: (gov: Governorate) => void;
  activeGovernorateContext?: Governorate | null;
  hideLauncher?: boolean;
}

function generateContextualGovernorateReply(
  query: string,
  profile: GovernorateHubProfile,
  isArabic: boolean
): {
  text: string;
  externalLinks?: ExternalActionLink[];
} | null {
  const q = query.toLowerCase();
  const govAr = profile.shortNameAr;
  const govEn = profile.shortNameEn;

  // Hotels
  if (
    q.includes("hotel") ||
    q.includes("stay") ||
    query.includes("فندق") ||
    query.includes("شقق") ||
    query.includes("سكن") ||
    query.includes("إيواء")
  ) {
    return {
      text: isArabic
        ? `لا تتوفر حالياً قائمة فنادق موثقة ومربوطة مباشرة داخل دليل محافظة ${govAr} حتى لا تُعرض أسماء أو تقييمات غير مؤكدة. يمكنك فتح نتائج الفنادق والشقق الفندقية المحدثة في ${govAr} مباشرةً عبر خرائط Google أدناه:`
        : `Verified lodging listings are not yet directly onboarded inside our ${govEn} directory (we never invent names or ratings). Open live Google Maps results for hotels & serviced apartments in ${govEn} below:`,
      externalLinks: [
        {
          label: isArabic
            ? `فنادق وشقق فندقية في ${govAr} (خرائط Google)`
            : `Hotels & Apartments in ${govEn} (Google Maps)`,
          url: googleMapsSearch("فنادق وشقق فندقية", govAr),
        },
      ],
    };
  }

  // Healthcare / Clinic / Hospital
  if (
    q.includes("health") ||
    q.includes("clinic") ||
    q.includes("hospital") ||
    query.includes("مركز صحي") ||
    query.includes("مستشف") ||
    query.includes("صحي") ||
    query.includes("صيدل")
  ) {
    return {
      text: isArabic
        ? `نُميّز في دليل ${govAr} بين المستشفيات ومراكز الرعاية الصحية الأولية، ولا تتوفر حالياً قائمة منشآت موثقة داخل التطبيق. يُرجى عدم افتراض توفر الطوارئ على مدار ٢٤ ساعة والتحقق المباشر (للطوارئ: ٩٩٧، وللاستفسارات الصحية ومواعيد المراكز: ٩٣٧ أو تطبيق صحتي).`
        : `Our ${govEn} guide separates hospitals from primary health centers and does not assume 24/7 emergency availability. For emergencies call 997, or 937 / Sehhaty for clinic hours. Browse live scoped Google Maps results below:`,
      externalLinks: [
        {
          label: isArabic
            ? `المراكز الصحية في ${govAr}`
            : `Health Centers in ${govEn}`,
          url: googleMapsSearch("مراكز صحية", govAr),
        },
        {
          label: isArabic ? `المستشفيات في ${govAr}` : `Hospitals in ${govEn}`,
          url: googleMapsSearch("مستشفيات", govAr),
        },
      ],
    };
  }

  // Traditional food / cuisine
  if (
    q.includes("food") ||
    q.includes("dish") ||
    q.includes("cuisine") ||
    q.includes("restaurant") ||
    query.includes("أكلات") ||
    query.includes("مطعم") ||
    query.includes("شعبية") ||
    query.includes("مطبخ")
  ) {
    const dishes = profile.traditionalCuisine
      .map((d) => `• ${isArabic ? d.ar : d.en}`)
      .join("\n");
    return {
      text: isArabic
        ? `من أشهر الأكلات الشعبية الجازانية الأصيلة في محافظة ${govAr}:\n\n${dishes}\n\n(لا نعرض أسماء مطاعم غير موثقة مسبقاً؛ يمكنك تصفح المطاعم والمقاهي القريبة عبر خرائط Google أدناه).`
        : `Signature traditional Jazan dishes celebrated in ${govEn}:\n\n${dishes}\n\n(Specific restaurant records are pending verification; browse local dining via Google Maps below).`,
      externalLinks: [
        {
          label: isArabic
            ? `مطاعم ومقاهي في ${govAr}`
            : `Restaurants & Cafes in ${govEn}`,
          url: googleMapsSearch("مطاعم ومقاهي", govAr),
        },
      ],
    };
  }

  // Active events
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
          ? `لا توجد حالياً فعاليات مؤكدة بمواعيد رسمية مسجّلة اليوم داخل محافظة ${govAr}. نعتمد فقط الإعلانات الرسمية الصادرة من روح السعودية وإمارة جازان وأمانة المنطقة دون عرض مهرجانات موسمية كفعاليات قائمة قبل تأكيد موعدها.`
          : `There are currently no officially confirmed active events recorded today in ${govEn}. Seasonal festivals are only listed as active once officially announced by Visit Saudi, the Jazan Emirate, or Jazan Municipality.`,
        externalLinks: [
          {
            label: isArabic
              ? "فعاليات جازان على روح السعودية"
              : "Jazan Events on Visit Saudi",
            url: "https://www.visitsaudi.com/ar/see-do/destinations/jazan",
          },
        ],
      };
    }
  }

  // Family trip / What to visit today / Top attractions inside this governorate
  if (
    q.includes("family") ||
    q.includes("today") ||
    q.includes("attraction") ||
    q.includes("visit") ||
    query.includes("عائلية") ||
    query.includes("اليوم") ||
    query.includes("معالم") ||
    query.includes("أزور")
  ) {
    const highlights = [
      ...profile.touristAttractions,
      ...profile.heritageSites,
    ]
      .slice(0, 3)
      .map((a) => `• ${isArabic ? a.name.ar : a.name.en}`)
      .join("\n");

    return {
      text: isArabic
        ? `مقترح مسار هادئ ومناسب للعائلات داخل محافظة ${govAr} استناداً إلى البيانات الموثقة المتاحة:\n\n${highlights}\n\n• يُفضّل التخطيط للزيارة في ساعات المساء خاصة بين أكتوبر وأبريل للاستمتاع بأسواق الفل والحدائق العامة.\n• ملاحظة: ساعات العمل الدقيقة للمواقع قيد التوثيق الميداني، ويمكنك فتح المواقع مباشرة على خرائط Google أدناه.`
        : `Suggested family-friendly itinerary inside ${govEn} based on documented regional highlights:\n\n${highlights}\n\n• Evening visits between October and April are ideal for jasmine markets and municipal parks.\n• Note: Exact venue hours are pending field verification; inspect live pins via Google Maps below.`,
      externalLinks: [
        {
          label: isArabic
            ? `أماكن سياحية في ${govAr}`
            : `Tourist Attractions in ${govEn}`,
          url: googleMapsSearch("أماكن سياحية", govAr),
        },
        {
          label: isArabic
            ? `حدائق ومتنزهات ${govAr}`
            : `Parks in ${govEn}`,
          url: googleMapsSearch("حدائق ومتنزهات", govAr),
        },
      ],
    };
  }

  return null;
}

function generateAssistantReply(
  query: string,
  fallbackLocale: Locale,
  activeGovContext?: Governorate | null
): {
  text: string;
  relatedGovernorates: Governorate[];
  externalLinks?: ExternalActionLink[];
} {
  const isArabic =
    /[\u0600-\u06FF]/.test(query) ||
    (fallbackLocale === "ar" && !/[a-zA-Z]{4,}/.test(query));
  const q = query.toLowerCase();

  // 1. Check active Governorate Hub Context first (e.g., Samtah)
  if (activeGovContext) {
    const hubProfile = GOVERNORATE_HUB_PROFILES[activeGovContext.id];
    if (hubProfile) {
      const ctxReply = generateContextualGovernorateReply(
        query,
        hubProfile,
        isArabic
      );
      if (ctxReply) {
        return {
          text: ctxReply.text,
          relatedGovernorates: [activeGovContext],
          externalLinks: ctxReply.externalLinks,
        };
      }
    }
  }

  // 2. Direct governorate match
  const matchedGovs = GOVERNORATES.filter(
    (g) =>
      q.includes(g.name.en.toLowerCase().split(" (")[0]) ||
      q.includes(g.id.replace(/-/g, " ")) ||
      query.includes(g.name.ar.split(" (")[0]) ||
      g.attractions.some(
        (a) =>
          q.includes(a.name.en.toLowerCase().slice(0, 8)) ||
          query.includes(a.name.ar.slice(0, 6))
      )
  );

  if (matchedGovs.length > 0) {
    const primary = matchedGovs[0];
    const hubProfile = GOVERNORATE_HUB_PROFILES[primary.id];
    if (hubProfile) {
      const ctxReply = generateContextualGovernorateReply(
        query,
        hubProfile,
        isArabic
      );
      if (ctxReply) {
        return {
          text: ctxReply.text,
          relatedGovernorates: matchedGovs.slice(0, 3),
          externalLinks: ctxReply.externalLinks,
        };
      }
    }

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
        relatedGovernorates: matchedGovs.slice(0, 3),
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
      relatedGovernorates: matchedGovs.slice(0, 3),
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
      GOVERNORATES.find((g) => g.id === "fayfa")!,
      GOVERNORATES.find((g) => g.id === "al-rayth")!,
      GOVERNORATES.find((g) => g.id === "samtah")!,
      GOVERNORATES.find((g) => g.id === "farasan-islands")!,
    ];
    return {
      text: isArabic
        ? "مسار مقترح لثلاثة أيام في منطقة جازان (الأفضل بين أكتوبر وأبريل):\n\n" +
          "• اليوم ١ (الجبال والبن): فيفاء والداير للاستمتاع بالمدرجات الضبابية ومزارع البن الخولاني (أو وادي لجب في الأيام الجافة).\n" +
          "• اليوم ٢ (تهامة والساحل): جولة في صامطة وأبو عريش لأسواق الفل والبساتين، ثم القرية التراثية وقلعة الدوسرية في جيزان.\n" +
          "• اليوم ٣ (جزر فرسان): الإبحار بالعبارة من ميناء جازان نحو غابة القندل والشعاب المرجانية وقرية القصار وبيت الرفاعي.\n\n" +
          "يرجى التحقق من مواعيد العبارة والطقس عبر المصادر الرسمية قبل الانطلاق."
        : "Curated 3-day Jazan journey (ideal between October and April):\n\n" +
          "• Day 1 (Highlands & Coffee): Fayfa & Al-Dayer terraces and Khawlani coffee farms (or Wadi Lajab on dry days).\n" +
          "• Day 2 (Tihama & Coast): Samtah & Abu Arish jasmine markets and orchards, followed by Jazan Heritage Village & Dosariyah Castle.\n" +
          "• Day 3 (Farasan Islands): Ferry from Jizan Port to Al-Qandal mangroves, coral reefs, Al-Qassar, and Beit Al-Rifai.\n\n" +
          "Verify live ferry schedules and weather alerts via official portals before traveling.",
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
    const picks = GOVERNORATES.filter((g) => g.regionId === "mountains").slice(
      0,
      4
    );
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
    const picks = GOVERNORATES.filter((g) => g.regionId === "tihama").slice(
      0,
      4
    );
    return {
      text: isArabic
        ? "في سهول تهامة (صامطة، أبو عريش، ضمد، أحد المسارحة، الطوال، والحرث) يفوح عبق الفل الجازاني وتزدهر بساتين المانجو في الربيع. انقر على «صامطة» أدناه لاستعراض الدليل السياحي والخدمي الكامل."
        : "Across Tihama (Samtah, Abu Arish, Damad, Ahad Al-Masarihah, Al-Tuwal, Al-Harth), fragrant Arabian jasmine and mango orchards flourish. Open Samtah below for the complete Tourism & Services Hub.",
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
    ).slice(0, 4);
    return {
      text: isArabic
        ? "ساحل جازان وجزر فرسان يقدمان تجربة بحرية استثنائية على البحر الأحمر: شواطئ الشقيق وبيش، سواحل القرم في صبيا، القرية التراثية بجيزان، وأرخبيل فرسان بشعابه المرجانية وغابة القندل وبيت الرفاعي."
        : "Jazan's Red Sea coast and Farasan Islands offer Al-Shuqaiq and Baish beaches, Sabya mangroves, Jizan Heritage Village, and the coral reefs, Al-Qandal mangroves, and Beit Al-Rifai of Farasan.",
      relatedGovernorates: picks,
    };
  }

  // Default helpful response
  return {
    text: isArabic
      ? "أهلاً بك في المرشد السياحي الذكي لمنطقة جازان! يمكنني مساعدتك في استكشاف المحافظات الجبلية وتهامة والساحل وجزر فرسان بناءً على البيانات الموثقة المتوفرة، وتوجيهك مباشرةً لخرائط Google للخدمات الحية."
      : "Welcome to the Jazan AI Tourism Guide! I can help you explore Jazan's Mountains, Tihama plains, Red Sea Coast, and Farasan Islands using documented local data and direct Google Maps links.",
    relatedGovernorates: [
      GOVERNORATES.find((g) => g.id === "samtah")!,
      GOVERNORATES.find((g) => g.id === "fayfa")!,
      GOVERNORATES.find((g) => g.id === "jizan")!,
      GOVERNORATES.find((g) => g.id === "farasan-islands")!,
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
          ? "مرحباً بك في جازان! أنا مرشدك السياحي الذكي. اسألني بالعربية أو الإنجليزية عن المحافظات، المعالم، الفنادق، المراكز الصحية، الأكلات الشعبية، أو الفعاليات."
          : "Welcome to Jazan! I am your multilingual tourism guide. Ask me in English or Arabic about governorates, attractions, hotels, health centers, cuisine, or events.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeHubProfile = activeGovernorateContext
    ? GOVERNORATE_HUB_PROFILES[activeGovernorateContext.id] ?? null
    : null;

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
        "خطة ٣ أيام في جازان",
        "ما أهم المعالم في صامطة؟",
        "مزارع البن في الداير وفيفاء",
        "كيف أزور جزر فرسان؟",
      ]
    : [
        "3-day Jazan itinerary",
        "Top attractions in Samtah",
        "Khawlani coffee & Fayfa",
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

                {/* Safe External Google Maps / Official Links */}
                {msg.externalLinks && msg.externalLinks.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.externalLinks.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5B869]/45 bg-[#E5B869]/15 px-3 py-1 text-[11px] font-bold text-[#F5D9A6] transition hover:bg-[#E5B869] hover:text-[#08100D]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{lnk.label}</span>
                      </a>
                    ))}
                  </div>
                )}

                {msg.relatedGovernorates && msg.relatedGovernorates.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.relatedGovernorates.map((gov) => (
                      <button
                        key={gov.id}
                        type="button"
                        onClick={() => onSelectGovernorate(gov)}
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
                    ? `اسأل عن ${activeHubProfile.shortNameAr}، الفنادق، المراكز الصحية...`
                    : `Ask about ${activeHubProfile.shortNameEn}, hotels, clinics...`
                  : locale === "ar"
                  ? "اسأل عن صامطة، فيفاء، فرسان..."
                  : "Ask about Samtah, Fayfa, Farasan..."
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
