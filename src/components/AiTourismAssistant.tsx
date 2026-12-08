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
} from "lucide-react";
import {
  GOVERNORATES,
  Governorate,
  Locale,
  REGIONS,
} from "@/data/jazanData";

interface Message {
  id: string;
  role: "assistant" | "user";
  text: string;
  relatedGovernorates?: Governorate[];
}

interface AiTourismAssistantProps {
  locale: Locale;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  externalPrompt?: string | null;
  onConsumeExternalPrompt?: () => void;
  onSelectGovernorate: (gov: Governorate) => void;
}

function generateAssistantReply(
  query: string,
  fallbackLocale: Locale
): { text: string; relatedGovernorates: Governorate[] } {
  const isArabic = /[\u0600-\u06FF]/.test(query) || (fallbackLocale === "ar" && !/[a-zA-Z]{4,}/.test(query));
  const q = query.toLowerCase();

  // Direct governorate match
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
    const region = REGIONS.find((r) => r.id === primary.regionId);
    const firstAttr = primary.attractions[0];
    if (isArabic) {
      return {
        text:
          `خيار رائع! تقع «${primary.name.ar}» ضمن ${region?.name.ar} (${primary.elevationLabel.ar}).\n\n` +
          `• أبرز معلم: ${firstAttr.name.ar} — ${firstAttr.summary.ar}\n` +
          `• أفضل وقت للزيارة: ${firstAttr.bestSeason.ar}\n` +
          `• الطرق والوصول: ${firstAttr.roadInfo.ar}\n\n` +
          `يمكنك النقر على بطاقة المحافظة أدناه لعرض تفاصيل الخدمات وإمكانية الوصول والبيانات قيد التحقق.`,
        relatedGovernorates: matchedGovs.slice(0, 3),
      };
    }
    return {
      text:
        `Great choice! ${primary.name.en} belongs to Jazan's ${region?.name.en} (${primary.elevationLabel.en}).\n\n` +
        `• Highlight: ${firstAttr.name.en} — ${firstAttr.summary.en}\n` +
        `• Best Season: ${firstAttr.bestSeason.en}\n` +
        `• Road & Access: ${firstAttr.roadInfo.en}\n\n` +
        `Click the governorate chip below to inspect full verified locations, services, and [PLACEHOLDER] operational notes.`,
      relatedGovernorates: matchedGovs.slice(0, 3),
    };
  }

  // Itinerary / 3 days / plan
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
      GOVERNORATES.find((g) => g.id === "abu-arish")!,
      GOVERNORATES.find((g) => g.id === "farasan-islands")!,
    ];
    return {
      text: isArabic
        ? "إليك مسار مقترح لثلاثة أيام استثنائية في جازان (الأفضل بين أكتوبر وأبريل):\n\n" +
          "• اليوم ١ (الجبال والبن): الانطلاق صباحاً إلى فيفاء والداير للاستمتاع بالمدرجات الضبابية ومزارع البن الخولاني (أو مغامرة وادي لجب في الريث في الأيام الجافة).\n" +
          "• اليوم ٢ (تهامة والساحل): جولة بين بساتين أبو عريش وأسواق الفل في ضمد أو صامطة، ثم الغروب في قلعة الدوسرية والقرية التراثية بمدينة جيزان.\n" +
          "• اليوم ٣ (جزر فرسان): الإبحار بالعبارة من ميناء جازان لاستكشاف غابة القندل والشعاب الفيروزية وقرية القصار وبيت الرفاعي.\n\n" +
          "[ملاحظة نموذج أولي: تحقق من مواعيد العبارة والطقس عبر المنصات الرسمية قبل الحجز.]"
        : "Here is a curated 3-day Jazan journey (ideal between October and April):\n\n" +
          "• Day 1 (Highlands & Coffee): Morning ascent to Fayfa and Al-Dayer for misty emerald terraces and Khawlani coffee farms (or dry-weather canyon exploration at Wadi Lajab in Al-Rayth).\n" +
          "• Day 2 (Tihama & Coast): Visit Abu Arish orchards & evening Arabian jasmine markets, followed by sunset at Dosariyah Castle and Jazan Heritage Village.\n" +
          "• Day 3 (Farasan Islands): Morning ferry from Jizan Port to explore Al-Qandal mangroves, turquoise coral reefs, Al-Qassar Village, and Beit Al-Rifai.\n\n" +
          "[Prototype Note: Verify live ferry schedules and local opening hours via official portals before departure.]",
      relatedGovernorates: picks,
    };
  }

  // Coffee / mountains
  if (
    q.includes("coffee") ||
    q.includes("mountain") ||
    q.includes("lajab") ||
    query.includes("بن") ||
    query.includes("قهوة") ||
    query.includes("جبل") ||
    query.includes("لجب")
  ) {
    const picks = GOVERNORATES.filter((g) => g.regionId === "mountains").slice(0, 4);
    return {
      text: isArabic
        ? "تُعد المرتفعات الجبلية في جازان (الداير، فيفاء، الريث، العيدابي، العارضة، وهروب) موطن البن الخولاني السعودي وعسل السدر والمدرجات المعلقة في السحاب. يُنصح بالصعود نهاراً وبمركبة مجهزة للمنحدرات الجبلية، وتجنب وادي لجب عند توقع هطول الأمطار."
        : "Jazan's highlands (Al-Dayer, Fayfa, Al-Rayth, Al-Eidabi, Al-Aridah, and Harub) are the heartland of Saudi Khawlani coffee, Sidr honey, and cloud-draped stone terraces. Daylight mountain driving is advised, and never enter Wadi Lajab during rain forecasts.",
      relatedGovernorates: picks,
    };
  }

  // Jasmine / Tihama / food
  if (
    q.includes("jasmine") ||
    q.includes("tihama") ||
    q.includes("mango") ||
    query.includes("فل") ||
    query.includes("تهامة") ||
    query.includes("مانجو")
  ) {
    const picks = GOVERNORATES.filter((g) => g.regionId === "tihama").slice(0, 4);
    return {
      text: isArabic
        ? "في سهول تهامة (أبو عريش، ضمد، صامطة، أحد المسارحة، الطوال، والحرث) يفوح عبق الفل الجازاني وتزدهر بساتين المانجو في الربيع. لا تفوّت أسواق الفل المسائية والمطبخ الجازاني الأصيل كالمغش والمرسة."
        : "Across the fertile Tihama plains (Abu Arish, Damad, Samtah, Ahad Al-Masarihah, Al-Tuwal, and Al-Harth), fragrant white Arabian jasmine (Full) and tropical mango orchards thrive. Visit evening jasmine souqs and sample traditional Maghash and Marsa dishes.",
      relatedGovernorates: picks,
    };
  }

  // Sea / islands / diving / beaches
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
        ? "ساحل جازان وجزر فرسان يقدمان تجربة بحرية استثنائية على البحر الأحمر: شواطئ الشقيق وبيش الذهبية، سواحل القرم في صبيا، القرية التراثية بجيزان، وأرخبيل فرسان بشعابه المرجانية وغابة القندل وبيت الرفاعي (الوصول عبر العبارة من ميناء جازان مع الحجز المسبق)."
        : "Jazan's Red Sea coast and Farasan Islands offer golden beaches at Al-Shuqaiq and Baish, coastal mangroves in Sabya, Jizan's Corniche and Heritage Village, and the protected coral reefs and Al-Qandal mangroves of Farasan (reached by ferry from Jizan Port with advance booking).",
      relatedGovernorates: picks,
    };
  }

  // Default welcoming guidance
  return {
    text: isArabic
      ? "أهلاً بك في مرشد جازان الذكي (نموذج تفاعلي متعدد اللغات)! يمكنني مساعدتك في استكشاف المحافظات الجبلية الست، وسهول تهامة الست، والمحافظات الساحلية الأربع، وجزر فرسان. اسألني عن: خطة ٣ أيام، مزارع البن في الداير، فيفاء، وادي لجب، الفل الجازاني، أو العبارة إلى فرسان."
      : "Welcome to the Jazan AI Tourism Guide (multilingual interactive prototype)! Ask me about a 3-day itinerary, Khawlani coffee in Al-Dayer, Fayfa cloud terraces, Wadi Lajab safety, Tihama jasmine markets, Red Sea beaches, or the ferry to Farasan Islands.",
    relatedGovernorates: [
      GOVERNORATES.find((g) => g.id === "fayfa")!,
      GOVERNORATES.find((g) => g.id === "abu-arish")!,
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
}: AiTourismAssistantProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        locale === "ar"
          ? "مرحباً بك في جازان! أنا مرشدك السياحي الذكي (نموذج أولي). اسألني بالعربية أو الإنجليزية عن الجبال، البن الخولاني، تهامة، الشواطئ، أو جزر فرسان."
          : "Welcome to Jazan! I am your multilingual AI tourism guide prototype. Ask me in English or Arabic about mountain coffee terraces, Tihama jasmine heritage, Red Sea beaches, or Farasan Islands.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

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

    const reply = generateAssistantReply(trimmed, locale);
    const botMsg: Message = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: reply.text,
      relatedGovernorates: reply.relatedGovernorates,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!overrideText) setInput("");
  };

  const quickPrompts =
    locale === "ar"
      ? [
          "خطة ٣ أيام في جازان",
          "مزارع البن في الداير وفيفاء",
          "كيف أزور جزر فرسان؟",
          "أسواق الفل في تهامة",
        ]
      : [
          "3-day Jazan itinerary",
          "Khawlani coffee & Fayfa",
          "Farasan Islands ferry & reefs",
          "Tihama jasmine & heritage",
        ];

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="fixed bottom-5 end-5 z-40 flex items-center gap-2.5 rounded-full border border-emerald-400/40 bg-[#0A1815]/95 px-4 py-3 text-sm font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-xl transition hover:scale-105 hover:border-amber-300"
          aria-label={
            locale === "ar"
              ? "افتح مرشد جازان السياحي الذكي"
              : "Open Jazan AI Tourism Assistant"
          }
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-stone-950">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">
            {locale === "ar" ? "مرشد جازان الذكي" : "Jazan AI Guide"}
          </span>
        </button>
      )}

      {/* Assistant Panel */}
      {isOpen && (
        <aside
          aria-label={
            locale === "ar" ? "مرشد جازان الذكي" : "Jazan AI Tourism Guide"
          }
          className="fixed bottom-4 end-4 z-50 flex h-[540px] max-h-[82vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0A1311]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-emerald-950/90 to-teal-950/80 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-emerald-400 text-stone-950">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold">
                    {locale === "ar" ? "مرشد جازان الذكي" : "Jazan AI Concierge"}
                  </h3>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-amber-200">
                    {locale === "ar" ? "نموذج أولي" : "Prototype"}
                  </span>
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
                  className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-amber-400 font-medium text-stone-950"
                      : "border border-white/10 bg-white/[0.06] text-white/90"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.relatedGovernorates && msg.relatedGovernorates.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.relatedGovernorates.map((gov) => (
                      <button
                        key={gov.id}
                        type="button"
                        onClick={() => onSelectGovernorate(gov)}
                        className="inline-flex items-center gap-1 rounded-full border border-teal-400/35 bg-teal-500/15 px-2.5 py-1 text-[11px] font-semibold text-teal-200 transition hover:bg-teal-400 hover:text-stone-950"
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

          {/* Quick Suggestion Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-3 py-2.5">
            {quickPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSend(p)}
                className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/80 transition hover:border-amber-300 hover:text-amber-200"
              >
                <Compass className="me-1 inline h-3 w-3 text-emerald-300" />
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
                locale === "ar"
                  ? "اسأل عن فيفاء، فرسان، البن الخولاني..."
                  : "Ask about Fayfa, Farasan, Khawlani coffee..."
              }
              className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder-white/45 outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              aria-label={locale === "ar" ? "إرسال" : "Send"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-stone-950 transition hover:bg-amber-300"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
