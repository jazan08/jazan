export type Locale = "ar" | "en";

export type RegionId = "mountains" | "tihama" | "coast" | "farasan";

export type ConceptId =
  | "cinematic-odyssey"
  | "living-atlas"
  | "editorial-magazine"
  | "sensory-horizon"
  | "heritage-tapestry"
  | "immersive-heritage-journey";

export interface BilingualText {
  ar: string;
  en: string;
}

export interface Attraction {
  id: string;
  name: BilingualText;
  summary: BilingualText;
  category: BilingualText;
  coordinatesLabel: string;
  locationStatus: "verified_general" | "placeholder_details";
  verifiedLocation: BilingualText;
  services: BilingualText;
  accessibility: BilingualText;
  roadInfo: BilingualText;
  bestSeason: BilingualText;
}

export interface Governorate {
  id: string;
  regionId: RegionId;
  name: BilingualText;
  tagline: BilingualText;
  description: BilingualText;
  elevationLabel: BilingualText;
  signatureElement: BilingualText;
  // Relative SVG map coordinates on Jazan schematic canvas (0..600 x 0..520)
  mapX: number;
  mapY: number;
  attractions: Attraction[];
}

export interface RegionInfo {
  id: RegionId;
  chapterNumber: { ar: string; en: string };
  name: BilingualText;
  subtitle: BilingualText;
  poeticLine: BilingualText;
  description: BilingualText;
  elevationRange: BilingualText;
  heroImage: string;
  particleType: "coffee" | "jasmine" | "seashells" | "underwater";
  accentColor: string;
  secondaryColor: string;
  characterId?:
    | "mountain-boy"
    | "tihama-girl"
    | "coastal-child"
    | "farasan-fisherman";
}

export interface HeritageCharacter {
  id:
    | "mountain-boy"
    | "tihama-girl"
    | "coastal-child"
    | "farasan-fisherman";
  regionId: RegionId;
  name: BilingualText;
  role: BilingualText;
  attireNotes: BilingualText;
  greeting: BilingualText;
  story: BilingualText;
  image: string;
  interactiveFact: BilingualText;
}

export const REGIONS: RegionInfo[] = [
  {
    id: "mountains",
    chapterNumber: { ar: "٠١", en: "01" },
    name: { ar: "المحافظات الجبلية", en: "Mountain Governorates" },
    subtitle: {
      ar: "مدرجات السحاب والبن الخولاني العريق",
      en: "Cloud Terraces & Heritage Khawlani Coffee",
    },
    poeticLine: {
      ar: "حيث يعانق الضباب قمم السروات وتزهر حبات البن على مدرجات خضراء شاهقة",
      en: "Where silver mist crowns the Sarawat peaks and heirloom Arabica cherries ripen on emerald stone terraces",
    },
    description: {
      ar: "ست محافظات جبلية شامخة — الداير، فيفاء، العارضة، العيدابي، الريث، وهروب — تجمع بين المدرجات الزراعية التاريخية، الحصون الحجرية الدائرية، الأودية العميقة مثل وادي لجب، وموطن البن الخولاني السعودي الأصيل.",
      en: "Six dramatic highland governorates — Al-Dayer, Fayfa, Al-Aridah, Al-Eidabi, Al-Rayth, and Harub — uniting ancient circular stone terraces, heritage watchtowers, dramatic canyons like Wadi Lajab, and the ancestral home of Saudi Khawlani coffee.",
    },
    elevationRange: { ar: "٨٠٠ – ٢,٠٠٠+ متر فوق سطح البحر", en: "800 – 2,000+ m elevation" },
    heroImage: "/images/mountains-fayfa.jpg",
    particleType: "coffee",
    accentColor: "#2D6A4F",
    secondaryColor: "#B07D4F",
    characterId: "mountain-boy",
  },
  {
    id: "tihama",
    chapterNumber: { ar: "٠٢", en: "02" },
    name: { ar: "محافظات تهامة", en: "Tihama Governorates" },
    subtitle: {
      ar: "سهول الفل الجازاني وبساتين المانجو والتراث الأصيل",
      en: "Arabian Jasmine Plains, Orchards & Living Heritage",
    },
    poeticLine: {
      ar: "سهول خصبة يفوح منها عطر الفل الجازاني وتروي عشتها التراثية قصص الكرم والأصالة",
      en: "Fertile golden plains perfumed by white Arabian jasmine and shaped by timeless Tihama craft and hospitality",
    },
    description: {
      ar: "ست محافظات تهامية نابضة بالحياة — أبو عريش، ضمد، أحد المسارحة، الحرث، الطوال، وصامطة — تشكل سلة الغذاء الاستوائية للمملكة وموطن زراعة الفل والمانجو والأسواق التراثية والعمارة التهامية العريقة.",
      en: "Six vibrant lowland governorates — Abu Arish, Damad, Ahad Al-Masarihah, Al-Harth, Al-Tuwal, and Samtah — forming a lush botanical heartland renowned for fragrant Arabian jasmine (Full), tropical mango groves, historic forts, and circular Al-Ushah architecture.",
    },
    elevationRange: { ar: "٣٠ – ٣٥٠ متر فوق سطح البحر", en: "30 – 350 m elevation" },
    heroImage: "/images/tihama-jasmine.jpg",
    particleType: "jasmine",
    accentColor: "#C89552",
    secondaryColor: "#F5EFE2",
    characterId: "tihama-girl",
  },
  {
    id: "coast",
    chapterNumber: { ar: "٠٣", en: "03" },
    name: { ar: "المحافظات الساحلية", en: "Coastal Governorates" },
    subtitle: {
      ar: "نسيم البحر الأحمر والنخيل وأصداف الشواطئ الذهبية",
      en: "Red Sea Horizons, Swaying Palms & Luminous Shells",
    },
    poeticLine: {
      ar: "سواحل ممتدة تحتضن موج البحر الأحمر وتجمع بين القلاع التاريخية وغابات القرم والنخيل",
      en: "Sweeping Red Sea shores where gentle surf meets palm-lined sands, coastal mangroves, and storied maritime castles",
    },
    description: {
      ar: "أربع محافظات ساحلية — الدرب، بيش، صبيا، وجيزان — ترسم واجهة المنطقة على البحر الأحمر، من شواطئ الشقيق وبيش الذهبية إلى إرث صبيا التاريخي وكورنيش جيزان وقلعة الدوسرية وبوابة الإبحار إلى فرسان.",
      en: "Four coastal governorates — Al-Darb, Baish, Sabya, and Jizan — framing the Red Sea shoreline from the broad golden beaches of Al-Shuqaiq and Baish to Sabya's coastal mangroves and Jizan's vibrant Corniche, Dosariyah Castle, and island ferry port.",
    },
    elevationRange: { ar: "٠ – ٤٠ متر على ساحل البحر الأحمر", en: "0 – 40 m Red Sea coast" },
    heroImage: "/images/coast-redsea.jpg",
    particleType: "seashells",
    accentColor: "#0E7490",
    secondaryColor: "#E09F5A",
    characterId: "coastal-child",
  },
  {
    id: "farasan",
    chapterNumber: { ar: "٠٤", en: "04" },
    name: { ar: "جزر فرسان", en: "Farasan Islands" },
    subtitle: {
      ar: "محمية بحرية فيروزية وشعاب مرجانية وتراث بحري خالد",
      en: "Turquoise Marine Sanctuary, Coral Reefs & Island Heritage",
    },
    poeticLine: {
      ar: "أرخبيل ساحر من الجزر المرجانية والمياه الكريستالية وغابات القندل والبيوت المرجانية المنقوشة",
      en: "An enchanting Red Sea archipelago of translucent turquoise lagoons, flourishing coral gardens, mangrove channels, and carved coral-stone architecture",
    },
    description: {
      ar: "أرخبيل يضم عشرات الجزر البكر في البحر الأحمر، يجمع بين الشعاب المرجانية النقية، غابة القندل الساحرة، محمية الظبي الفرساني (الإدمي)، وقرية القصار وبيت الرفاعي التراثي.",
      en: "A protected Red Sea archipelago spanning dozens of pristine coral islands, uniting crystal-clear reef diving, the serene Al-Qandal mangrove sanctuary, native Arabian gazelle habitats, Al-Qassar Heritage Village, and the ornate coral-stone Beit Al-Rifai.",
    },
    elevationRange: { ar: "٠ إلى -٣٠ متر (شعاب وبحيرات فيروزية)", en: "0 to -30 m coral lagoons" },
    heroImage: "/images/farasan-islands.jpg",
    particleType: "underwater",
    accentColor: "#0EA5B7",
    secondaryColor: "#E06D53",
    characterId: "farasan-fisherman",
  },
];

export const HERITAGE_CHARACTERS: HeritageCharacter[] = [
  {
    id: "mountain-boy",
    regionId: "mountains",
    name: { ar: "سلمان — فتى الجبال", en: "Salman — Mountain Boy" },
    role: { ar: "راوي مدرجات البن الخولاني", en: "Keeper of the Coffee Terraces" },
    attireNotes: {
      ar: "المصنف الجبلي الأسود المخطط بالأبيض وحاشية حمراء، القميص والوشاح الأسود، الحزام الجلدي المرصّع بالفضة والجنبية الجبلية، وعصابة الأعشاب العطرية والأزهار",
      en: "Traditional black-and-white striped Al-Musannaf izaar with crimson hem, matte black shirt & scarf, silver-studded leather belt with Janbiya, and aromatic highland herb-and-floral crown (isabah)",
    },
    greeting: {
      ar: "أهلاً بكم فوق السحاب! هل استنشقتم عبق البن الخولاني مع ضباب الفجر؟",
      en: "Welcome above the clouds! Have you breathed the aroma of dawn mist and ripe Khawlani coffee?",
    },
    story: {
      ar: "ينطلق سلمان كل صباح بين مدرجات فيفاء والداير ليتفقد أشجار البن الخولاني التي توارثتها الأجيال، مرشداً الزوار إلى أسرار الحصون الحجرية ومواسم الحصاد.",
      en: "Each dawn, Salman walks the terraced stone ridges of Fayfa and Al-Dayer, tending ancestral Khawlani coffee trees and guiding travelers through misty stone watchtowers.",
    },
    image: "/images/char-mountain-boy.jpg?v=3",
    interactiveFact: {
      ar: "يُزرع البن الخولاني السعودي في جبال جازان منذ مئات السنين وقد أُدرجت معارفه وممارساته في قائمة اليونسكو للتراث الثقافي غير المادي.",
      en: "Saudi Khawlani coffee cultivation in the southern highlands carries centuries of craftsmanship recognized on UNESCO's Intangible Cultural Heritage list.",
    },
  },
  {
    id: "tihama-girl",
    regionId: "tihama",
    name: { ar: "جود — فتاة تهامة", en: "Joud — Tihama Girl" },
    role: { ar: "حارسة عقود الفل الجازاني", en: "Artisan of Arabian Jasmine Garlands" },
    attireNotes: {
      ar: "الثوب التهامي المخملي الكحلي المطرز بالذهبي، الطرحة الشفافة المطرزة، العصابة السوداء مع إكليل العضية وكبش الفل الأبيض الكثيف، واللبة والحزام الذهبي بالعملات التقليدية",
      en: "Midnight-navy velvet Tihama dress with antique gold embroidery, sheer embroidered veil, Al-Udiyah jasmine dome crown, thick Kabsh Full jasmine garland, and layered traditional gold coin jewelry",
    },
    greeting: {
      ar: "مرحباً بكم في سهول الفل! في تهامة نرحب بالضيف بعبق الفل وابتسامة دافئة.",
      en: "Welcome to the jasmine plains! In Tihama, every guest is greeted with fragrant white Full blossoms and warm hospitality.",
    },
    story: {
      ar: "تنسج جود عند الأصيل عقود الفل الجازاني (الكباش والعضية) من مزارع ضمد وأبو عريش وصامطة، لتروي حكاية العلاقة العريقة بين أهل تهامة والطبيعة المزهرة.",
      en: "At golden hour, Joud weaves fragrant jasmine garlands from the fertile farms of Damad, Abu Arish, and Samtah, celebrating Tihama's botanical artistry and warm heritage.",
    },
    image: "/images/char-tihama-girl.jpg?v=2",
    interactiveFact: {
      ar: "يُعد «الفل الجازاني» رمزاً ثقافياً أصيلاً للترحيب والأفراح في منطقة جازان، وتُضفر أزهاره البيضاء يدوياً بدقة فنية عالية.",
      en: "Jazan's white Arabian jasmine (Full) is an iconic emblem of welcome and celebration, intricately hand-threaded into aromatic garlands every evening.",
    },
  },
  {
    id: "coastal-child",
    regionId: "coast",
    name: { ar: "ريان — طفل الساحل", en: "Rayan — Coastal Child" },
    role: { ar: "جامع أصداف البحر الأحمر", en: "Collector of Red Sea Seashells" },
    attireNotes: {
      ar: "قميص قطني أبيض خفيف وإزار ساحلي تقليدي مخطط بالأخضر والأبيض وعصابة قماشية خفيفة، يجمع أصداف البحر الأحمر في سلة سعف منسوجة",
      en: "Light white cotton tee, traditional green-and-white plaid woven coastal izaar, and light cloth headband, gathering Red Sea seashells into a handwoven palm basket",
    },
    greeting: {
      ar: "انظروا إلى هذه الأصداف! البحر الأحمر يهدي شواطئ جازان كنوزاً جديدة مع كل موجة.",
      en: "Look closely at these shells! Every gentle tide along Jazan's coast brings new treasures from the Red Sea.",
    },
    story: {
      ar: "يتجول ريان حافي القدمين على رمال شواطئ جيزان وبيش والدرب، يصغي لصوت الأمواج ويجمع الأصداف الطبيعية في سلة السعف مشيراً نحو الأفق حيث تلوح جزر فرسان الفيروزية.",
      en: "Barefoot along the golden shorelines of Jizan, Baish, and Al-Darb, Rayan gathers natural seashells into a woven palm basket and looks toward the turquoise horizon of the Farasan Islands.",
    },
    image: "/images/char-coastal-child.jpg?v=2",
    interactiveFact: {
      ar: "يتمتع ساحل جازان بتنوع بحري فريد يمتد لأكثر من ٢٠٠ كيلومتر على البحر الأحمر، تحفّه غابات القرم (المانغروف) وجزر مرجانية خلابة.",
      en: "Jazan's Red Sea shoreline spans over 200 km of rich marine ecosystems bordered by mangrove nurseries and pristine coral archipelagos.",
    },
  },
  {
    id: "farasan-fisherman",
    regionId: "farasan",
    name: { ar: "بدر — صياد فرسان", en: "Badr — Farasan Fisherman" },
    role: { ar: "صياد السواحل والقوارب التراثية", en: "Cast-Net Fisherman of the Archipelago" },
    attireNotes: {
      ar: "قميص قطني أبيض وإزار بحري تقليدي مخطط بالأخضر والأبيض وعصابة رأس خفيفة، يرمي شباك الصيد اليدوية من مقدمة قارب خشبي تراثي",
      en: "White cotton tee, traditional green-and-white plaid maritime izaar, and light headband, casting a traditional fishing net from the bow of a wooden Red Sea dhow",
    },
    greeting: {
      ar: "حياكم الله في جزر فرسان! مع نسيم الأصيل نرمي الشباك ونبحر بين الشعاب الفيروزية.",
      en: "Welcome to the Farasan Islands! At golden hour we cast our nets across turquoise coral waters.",
    },
    story: {
      ar: "يُبحر بدر على قارب صيد خشبي تقليدي في مياه أرخبيل فرسان الصافية، متوارثاً مهارة رمي الشباك وحكايات البحر والغوص ومواسم الصيد الأصيلة في البحر الأحمر.",
      en: "Aboard a traditional wooden fishing boat in the clear lagoons of the Farasan archipelago, Badr carries forward generations of Red Sea net-casting craft and island seafaring traditions.",
    },
    image: "/images/char-farasan-fisherman.jpg",
    interactiveFact: {
      ar: "يُعرف الصيد بالشباك اليدوية والقوارب الخشبية التقليدية كجزء أصيل من التراث البحري لجزر فرسان، إلى جانب مواسم الصيد البحري العريقة مثل موسم الحريد.",
      en: "Traditional cast-net fishing and wooden Red Sea dhows are living hallmarks of Farasan maritime heritage, alongside historic seasonal traditions such as the Al-Hareed festival.",
    },
  },
];

export const GOVERNORATES: Governorate[] = [
  // ==================== MOUNTAIN GOVERNORATES (6) ====================
  {
    id: "al-dayer",
    regionId: "mountains",
    name: { ar: "الداير (بني مالك)", en: "Al-Dayer (Bani Malik)" },
    tagline: { ar: "عاصمة البن الخولاني والحصون الحجرية", en: "Capital of Khawlani Coffee & Stone Towers" },
    description: {
      ar: "تتربع الداير في قلب القطاع الجبلي شمال شرق جازان، وتشتهر بمزارع البن الخولاني السعودي ومهرجان البن السنوي والحصون الأثرية الشاهقة على قمم جبالها.",
      en: "Nestled in Jazan's northeastern highlands, Al-Dayer is celebrated for heirloom Khawlani coffee farms, its annual Coffee Festival, and dramatic ridge-top stone fortresses.",
    },
    elevationLabel: { ar: "مرتفعات جبلية (حوالي ٩٠٠–٢,٠٠٠ م)", en: "Highlands (~900–2,000 m)" },
    signatureElement: { ar: "مزارع البن الخولاني • جبل طلان • وادي دفا", en: "Khawlani Coffee • Jabal Tallan • Wadi Dafa" },
    mapX: 472,
    mapY: 152,
    attractions: [
      {
        id: "dayer-coffee-terraces",
        name: { ar: "مدرجات البن الخولاني بالداير", en: "Al-Dayer Khawlani Coffee Terraces" },
        summary: {
          ar: "مزارع جبلية متدرجة تنتج أجود أصناف البن الخولاني العربي في أجواء ضبابية منعشة.",
          en: "Historic hillside agricultural terraces cultivating prized Saudi Khawlani Arabica coffee amidst cool highland mist.",
        },
        category: { ar: "سياحة زراعية وتراثية", en: "Agri-Heritage & Culture" },
        coordinatesLabel: "17.34° N, 43.13° E (Approx. Governorate Center)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة الداير بني مالك، القطاع الجبلي شمال شرق منطقة جازان (موقع جغرافي عام موثق؛ يرجى تأكيد إحداثيات المزرعة المستضيفة قبل الزيارة).",
          en: "Al-Dayer Bani Malik Governorate, northeastern highlands of Jazan (verified regional area; confirm individual participating farm pins before arrival).",
        },
        services: {
          ar: "ضيافة قهوة تقليدية ومبيعات موسمية خلال مهرجان البن. [بيانات قيد التحقق — تأكد من مواعيد استقبال المزارع والمرافق المتاحة عبر الجهات السياحية الرسمية]",
          en: "Traditional coffee hospitality & seasonal harvest stands. [PLACEHOLDER — Verify live farm visitor hours, guides, and restroom facilities with official local operators]",
        },
        accessibility: {
          ar: "تضاريس جبلية متدرجة تتضمن مسارات حجرية ومرتفعات. [بيانات قيد التحقق — يلزم تأكيد إمكانية الوصول للكراسي المتحركة لكل موقع على حدة]",
          en: "Steep stone-terraced mountain terrain with uneven footpaths. [PLACEHOLDER — Verify step-free/wheelchair access availability per farm site]",
        },
        roadInfo: {
          ar: "طرق إسفلتية جبلية متعرجة صاعدة من السهل نحو الداير؛ يُنصح بسيارة دفع رباعي لبعض القمم الفرعية. [بيانات قيد التحقق — راجع حالة الطرق والضباب قبل الانطلاق]",
          en: "Paved winding mountain highways ascending from the plains; 4x4 recommended for secondary ridge tracks. [PLACEHOLDER — Check live road and fog advisories before departure]",
        },
        bestSeason: { ar: "أكتوبر – مارس (موسم الحصاد والاعتدال)", en: "October – March (Harvest & cool mist)" },
      },
      {
        id: "dayer-stone-forts",
        name: { ar: "الحصون الحجرية التاريخية (قرية الثاهر / القلاع الجبلية)", en: "Historic Highland Stone Fortresses" },
        summary: {
          ar: "أبراج حجرية أسطوانية ومربعة شاهقة تجسد العمارة الجبلية الدفاعية الفريدة في جازان.",
          en: "Soaring cylindrical and square dry-stone towers showcasing the distinctive highland defensive architecture of Jazan.",
        },
        category: { ar: "تراث معماري", en: "Architectural Heritage" },
        coordinatesLabel: "17.34° N, 43.15° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "مرتفعات الداير، منطقة جازان (معالم تراثية معروفة بالمحافظة).",
          en: "Al-Dayer highlands, Jazan Region (recognized regional architectural heritage sites).",
        },
        services: {
          ar: "[بيانات قيد التحقق — تأكد من توفر مركز زوار أو مرشدين معتمدين وساعات الدخول قبل الزيارة]",
          en: "[PLACEHOLDER — Confirm official visitor center hours, certified heritage guides, and on-site amenities prior to visiting]",
        },
        accessibility: {
          ar: "مواقع أثرية مرتفعة بمدارج حجرية تقليدية؛ غير مهيأة بالكامل لذوي الحركة المحدودة. [بيانات قيد التحقق]",
          en: "Elevated heritage structures with traditional stone steps; limited step-free access. [PLACEHOLDER — Confirm latest site upgrades]",
        },
        roadInfo: {
          ar: "طرق جبلية معبدة حتى القرى الرئيسية مع منحدرات حادة. [بيانات قيد التحقق — راقب أحوال الطقس]",
          en: "Paved mountain roads to main villages with steep gradients. [PLACEHOLDER — Check current road conditions]",
        },
        bestSeason: { ar: "نوفمبر – أبريل", en: "November – April" },
      },
    ],
  },
  {
    id: "fayfa",
    regionId: "mountains",
    name: { ar: "فيفاء", en: "Fayfa" },
    tagline: { ar: "جارة القمر والمدرجات الخضراء المعلقة", en: "Neighbor of the Moon & Hanging Emerald Terraces" },
    description: {
      ar: "تُلقب فيفاء بـ«جارة القمر» لارتفاع قممها الشاهقة والتفاف مدرجاتها الخضراء الدائرية وسط بحر من السحاب والضباب والنباتات العطرية النادرة.",
      en: "Poetically called 'Neighbor of the Moon', Fayfa rises in dramatic green terraced amphitheaters veiled in drifting clouds, highland breezes, and aromatic flora.",
    },
    elevationLabel: { ar: "تصل قممها إلى ~١,٨٠٠+ م", en: "Peaks reaching ~1,800+ m" },
    signatureElement: { ar: "المدرجات الدائرية • السحاب • الإطلالات البانورامية", en: "Circular Terraces • Cloud Sea • Panoramic Ridges" },
    mapX: 468,
    mapY: 214,
    attractions: [
      {
        id: "fayfa-terraces",
        name: { ar: "قمم ومدرجات فيفاء البانورامية (العبسية / النفيعة)", en: "Fayfa Panoramic Cloud Terraces" },
        summary: {
          ar: "إطلالات شاهقة تلتقي فيها المدرجات الزراعية المتدرجة ببحر من الغيوم مع غروب وشروق استثنائيين.",
          en: "Breathtaking high-altitude viewpoints where sculpted agricultural terraces hover above drifting mountain clouds.",
        },
        category: { ar: "طبيعة وإطلالات", en: "Nature & Scenic Vistas" },
        coordinatesLabel: "17.26° N, 43.11° E (Approx. Fayfa)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة فيفاء، المرتفعات الشرقية لمنطقة جازان (إحداثيات عامة موثقة للمحافظة).",
          en: "Fayfa Governorate, eastern highlands of Jazan Region (verified governorate location).",
        },
        services: {
          ar: "مطلات عامة ومقاهٍ محلية متفرقة. [بيانات قيد التحقق — تأكد من توفر الإقامة والمطاعم وساعات العمل الموسمية]",
          en: "Scenic overlooks and local highland cafes. [PLACEHOLDER — Verify lodging, dining hours, and visitor services before travel]",
        },
        accessibility: {
          ar: "مطلات محددة على الطريق العام يمكن مشاهدتها بالمركبة؛ الممرات الجبلية شديدة الانحدار. [بيانات قيد التحقق]",
          en: "Roadside viewpoints accessible by vehicle; terrace trails are steep and stepped. [PLACEHOLDER — Confirm accessible viewing decks]",
        },
        roadInfo: {
          ar: "طرق جبلية شديدة الالتفاف والانحدار تتطلب قيادة حذرة وفرامل سليمة؛ يُنصح بالصعود نهاراً قبل اشتداد الضباب. [بيانات قيد التحقق]",
          en: "Steep, sharply winding switchback mountain roads requiring cautious driving and reliable brakes; daylight ascent strongly advised. [PLACEHOLDER — Check live traffic/weather alerts]",
        },
        bestSeason: { ar: "طوال العام (ذروة الخضرة بعد أمطار الصيف والشتاء المعتدل)", en: "Year-round (Peak greenery post-monsoon & cool winter)" },
      },
    ],
  },
  {
    id: "al-aridah",
    regionId: "mountains",
    name: { ar: "العارضة", en: "Al-Aridah" },
    tagline: { ar: "بحيرة سد وادي جازان والعيون الحارة", en: "Wadi Jazan Dam Lake & Mineral Springs" },
    description: {
      ar: "بوابة جبلية ساحرة تجمع بين بحيرة سد وادي جازان المتلألئة والجبال الخضراء والعيون الكبريتية الحارة والأودية الجارية.",
      en: "A scenic foothill-to-mountain gateway uniting the shimmering waters of Wadi Jazan Dam lake, lush highland ridges, and natural warm mineral springs.",
    },
    elevationLabel: { ar: "تلال ومرتفعات (٢٠٠–١,٤٠٠ م)", en: "Foothills & Ridges (200–1,400 m)" },
    signatureElement: { ar: "سد وادي جازان • العين الحارة • جبل سلا", en: "Wadi Jazan Dam • Hot Springs • Jabal Sala" },
    mapX: 446,
    mapY: 274,
    attractions: [
      {
        id: "aridah-dam-lake",
        name: { ar: "بحيرة سد وادي جازان ومتنزهاتها", en: "Wadi Jazan Dam Lake & Overlooks" },
        summary: {
          ar: "مسطح مائي هادئ تحيط به التلال الخضراء، وجهة مفضلة للتنزه ومشاهدة الطيور والغروب.",
          en: "A serene reservoir framed by emerald hills, popular for tranquil lakeside panoramas and sunset photography.",
        },
        category: { ar: "طبيعة ومياه", en: "Nature & Lakes" },
        coordinatesLabel: "17.04° N, 43.07° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة العارضة، شرق منطقة جازان (معلم جغرافي موثق).",
          en: "Al-Aridah Governorate, eastern Jazan Region (verified geographical landmark).",
        },
        services: {
          ar: "جلسات عامة ومرافق متنزه أساسية. [بيانات قيد التحقق — تأكد من توفر المقاهي وخدمات القوارب والمرافق العائلية]",
          en: "Public picnic areas and scenic pull-offs. [PLACEHOLDER — Confirm current cafes, restrooms, and seasonal recreational amenities]",
        },
        accessibility: {
          ar: "مناطق التنزه السهلية ميسّرة للمركبات؛ بعض المطلات الجبلية غير ممهدة بالكامل. [بيانات قيد التحقق]",
          en: "Lower lakeside areas are vehicle-accessible; upper ridge overlooks vary in terrain. [PLACEHOLDER — Confirm paved wheelchair paths]",
        },
        roadInfo: {
          ar: "طريق إسفلتي رئيسي يربط أبو عريش والعارضة بسهولة لمعظم المركبات. [بيانات قيد التحقق]",
          en: "Well-paved primary road connecting Abu Arish and Al-Aridah suitable for standard sedans. [PLACEHOLDER — Check dam-area road advisories after heavy rain]",
        },
        bestSeason: { ar: "أكتوبر – أبريل", en: "October – April" },
      },
    ],
  },
  {
    id: "al-eidabi",
    regionId: "mountains",
    name: { ar: "العيدابي", en: "Al-Eidabi" },
    tagline: { ar: "موطن عسل السدر ومرتفعات بلغازي", en: "Land of Sidr Honey & Balghazi Highlands" },
    description: {
      ar: "محافظة جبلية وادعة تشتهر بإنتاج أجود أنواع العسل الجبلي ومهرجان العسل السنوي، وطبيعة جبال بلغازي الخلابة وأوديتها الوفيرة.",
      en: "A lush highland governorate renowned across Saudi Arabia for artisanal Sidr honey, its annual Honey Festival, and the verdant ridges of Balghazi.",
    },
    elevationLabel: { ar: "وديان ومرتفعات (٤٠٠–١,٧٠٠ م)", en: "Valleys & Highlands (400–1,700 m)" },
    signatureElement: { ar: "مهرجان العسل • جبال بلغازي • الأودية الخضراء", en: "Honey Festival • Balghazi Peaks • Verdant Valleys" },
    mapX: 392,
    mapY: 178,
    attractions: [
      {
        id: "eidabi-balghazi",
        name: { ar: "مرتفعات بلغازي وأسواق العسل الجبلي", en: "Balghazi Highlands & Artisanal Honey Trail" },
        summary: {
          ar: "مناظر جبلية خضراء ومناحل تقليدية تنتج عسل السدر والشوكة الصافي.",
          en: "Lush mountain pastures and traditional apiaries producing prized Sidr and mountain wildflower honey.",
        },
        category: { ar: "طبيعة ومنتجات أصيلة", en: "Nature & Culinary Heritage" },
        coordinatesLabel: "17.24° N, 42.94° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة العيدابي، شرق صبيا في القطاع الجبلي بمنطقة جازان.",
          en: "Al-Eidabi Governorate, east of Sabya in Jazan's mountain belt.",
        },
        services: {
          ar: "منافذ بيع العسل المحلي وفعاليات مهرجان العسل الموسمية. [بيانات قيد التحقق — راجع مواعيد المهرجان والخدمات المساندة]",
          en: "Local honey producers and seasonal festival pavilions. [PLACEHOLDER — Verify festival dates, visitor centers, and dining options]",
        },
        accessibility: {
          ar: "مركز المحافظة وساحات المهرجان مهيأة عموماً؛ المسارات الجبلية المرتفعة ذات ميول حادة. [بيانات قيد التحقق]",
          en: "Town center and festival grounds are generally accessible; upper mountain ridges are steep. [PLACEHOLDER — Confirm step-free site details]",
        },
        roadInfo: {
          ar: "طريق إسفلتي رئيسي يربط صبيا بالعيدابي؛ طرق جبلية متعرجة نحو القمم. [بيانات قيد التحقق]",
          en: "Paved highway connecting Sabya to Al-Eidabi, transitioning to winding mountain roads higher up. [PLACEHOLDER — Verify local weather before ascent]",
        },
        bestSeason: { ar: "نوفمبر – مارس (موسم العسل والطقس المعتدل)", en: "November – March (Honey season & mild climate)" },
      },
    ],
  },
  {
    id: "al-rayth",
    regionId: "mountains",
    name: { ar: "الريث", en: "Al-Rayth" },
    tagline: { ar: "وادي لجب الساحر وجبل القهر المهيب", en: "Dramatic Wadi Lajab Canyon & Jabal Al-Qahr" },
    description: {
      ar: "جوهرة المغامرات الطبيعية في جازان؛ تحتضن صدع وادي لجب المائي الشهير بحدائقه المعلقة، وتكوينات جبل القهر الصخرية الفريدة ونقوشه الأثرية.",
      en: "Jazan's premier natural wonder — home to the soaring narrow sandstone chasm of Wadi Lajab with its perennial streams and hanging gardens, alongside the monumental spires of Jabal Al-Qahr.",
    },
    elevationLabel: { ar: "أودية وقمم شاهقة (٦٠٠–٢,٠٠٠ م)", en: "Canyons & Spires (600–2,000 m)" },
    signatureElement: { ar: "وادي لجب • جبل القهر • الشلالات الصخرية", en: "Wadi Lajab • Jabal Al-Qahr • Hanging Gardens" },
    mapX: 396,
    mapY: 112,
    attractions: [
      {
        id: "wadi-lajab",
        name: { ar: "وادي لجب", en: "Wadi Lajab" },
        summary: {
          ar: "شق صخري عملاق تجري فيه المياه العذبة على مدار العام وتتعلق النباتات الخضراء على جدرانه الشاهقة.",
          en: "A towering tectonic canyon where cool freshwater streams cascade between sheer vertical rock walls draped in hanging green foliage.",
        },
        category: { ar: "مغامرات وطبيعة فريدة", en: "Canyon Adventure & Geology" },
        coordinatesLabel: "17.59° N, 42.93° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة الريث، شمال شرق منطقة جازان (معلم طبيعي شهير وموثق).",
          en: "Al-Rayth Governorate, northeastern Jazan Region (verified premier natural landmark).",
        },
        services: {
          ar: "مواقف خارجية وخدمات أساسية محدودة عند المدخل. [بيانات قيد التحقق — تأكد من توفر المرشدين السياحيين المعتمدين والمرافق قبل الزيارة]",
          en: "Entry parking and basic local stalls nearby. [PLACEHOLDER — Verify licensed canyon guides, safety signage, and on-site facilities before visiting]",
        },
        accessibility: {
          ar: "طبيعة صخرية مائية وعرة تتطلب أحذية مقاومة للانزلاق؛ غير مناسبة للكراسي المتحركة داخل الوادي. [بيانات قيد التحقق]",
          en: "Rugged wet boulder terrain requiring sturdy grip footwear; canyon interior is not wheelchair accessible. [PLACEHOLDER — Confirm outer viewpoint access]",
        },
        roadInfo: {
          ar: "طريق إسفلتي حتى مدخل الوادي؛ يُمنع دخول الوادي تماماً عند توقع الأمطار لتجنب السيول الجارفة! [بيانات قيد التحقق — راقب تنبيهات الدفاع المدني والطقس]",
          en: "Paved approach to the canyon entrance; NEVER enter the canyon during rain or upstream storm forecasts due to flash flood risk. [PLACEHOLDER — Check official weather & Civil Defense alerts]",
        },
        bestSeason: { ar: "أكتوبر – أبريل (في الأيام الجافة المستقرة)", en: "October – April (Dry clear days only)" },
      },
      {
        id: "jabal-alqahr",
        name: { ar: "جبل القهر (زهوان)", en: "Jabal Al-Qahr (Zuhwan)" },
        summary: {
          ar: "أعمدة وتشكيلات صخرية مهيبة ترتفع فوق السحاب وتضم نقوشاً ورسوماً صخرية عريقة.",
          en: "Monumental sculpted sandstone monoliths rising above the clouds, guarding ancient petroglyphs and dramatic cliff vistas.",
        },
        category: { ar: "جيولوجيا وآثار", en: "Geology & Rock Art" },
        coordinatesLabel: "17.65° N, 42.88° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة الريث، شمال شرق جازان (موقع طبيعي وتاريخي معروف).",
          en: "Al-Rayth Governorate, northeastern Jazan (verified regional natural landmark).",
        },
        services: {
          ar: "[بيانات قيد التحقق — موقع طبيعي بكر؛ يلزم التزود بالماء ومرافقة مرشد محلي خبير]",
          en: "[PLACEHOLDER — Remote natural highland; bring full supplies and book a certified local guide]",
        },
        accessibility: {
          ar: "تضاريس جبلية وعرة للمغامرين فقط. [بيانات قيد التحقق]",
          en: "Challenging mountainous terrain suited to experienced hikers/4x4 explorers. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "يتطلب مركبة دفع رباعي وخبرة بالقيادة الجبلية للوصول إلى القمم. [بيانات قيد التحقق]",
          en: "4x4 vehicle and mountain driving experience strongly recommended. [PLACEHOLDER — Verify trail access locally]",
        },
        bestSeason: { ar: "نوفمبر – مارس", en: "November – March" },
      },
    ],
  },
  {
    id: "harub",
    regionId: "mountains",
    name: { ar: "هروب", en: "Harub" },
    tagline: { ar: "الجبل الأسود وهدوء الأودية البكر", en: "Black Mountain & Untouched Highland Valleys" },
    description: {
      ar: "ملاذ جبلي هادئ يجمع بين الجبل الأسود المكسو بالضباب والأشجار الكثيفة، وأودية هروب الهادئة وتقاليد الضيافة الجبلية الأصيلة.",
      en: "A tranquil highland sanctuary anchored by mist-veiled Jabal Al-Aswad (Black Mountain), forested valleys, and deeply rooted mountain hospitality.",
    },
    elevationLabel: { ar: "مرتفعات جبلية (٥٠٠–١,٨٠٠ م)", en: "Mountain Ridges (500–1,800 m)" },
    signatureElement: { ar: "الجبل الأسود • وادي وساع • الضيافة الريفية", en: "Jabal Al-Aswad • Quiet Valleys • Rural Heritage" },
    mapX: 342,
    mapY: 148,
    attractions: [
      {
        id: "harub-black-mountain",
        name: { ar: "الجبل الأسود ومتنزهات هروب", en: "Jabal Al-Aswad (Black Mountain) Overlooks" },
        summary: {
          ar: "قمم خضراء داكنة بغطاء نباتي كثيف وضباب لطيف وإطلالات بانورامية هادئة بعيداً عن الزحام.",
          en: "Forested dark-emerald summits wrapped in cool mist, offering peaceful panoramic vistas away from crowds.",
        },
        category: { ar: "طبيعة واستجمام", en: "Nature & Tranquility" },
        coordinatesLabel: "17.43° N, 42.87° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة هروب، القطاع الجبلي بمنطقة جازان.",
          en: "Harub Governorate, mountain sector of Jazan Region.",
        },
        services: {
          ar: "خدمات ريفية أساسية في مركز هروب. [بيانات قيد التحقق — تحقق من توفر المقاهي والمخيمات البيئية المرخصة]",
          en: "Basic local services in Harub center. [PLACEHOLDER — Verify licensed eco-camps, viewpoints, and cafes]",
        },
        accessibility: {
          ar: "طرق ومطلات جبلية طبيعية ذات انحدارات متفاوتة. [بيانات قيد التحقق]",
          en: "Natural mountain viewpoints with uneven slopes. [PLACEHOLDER — Verify accessible overlooks]",
        },
        roadInfo: {
          ar: "طرق جبلية معبدة ومتعرجة؛ يُنصح بالدفع الرباعي للطرق الفرعية المرتفعة. [بيانات قيد التحقق]",
          en: "Paved winding mountain roads; 4x4 advisable for upper ridge spurs. [PLACEHOLDER — Check fog advisories]",
        },
        bestSeason: { ar: "أكتوبر – أبريل", en: "October – April" },
      },
    ],
  },

  // ==================== TIHAMA GOVERNORATES (6) ====================
  {
    id: "abu-arish",
    regionId: "tihama",
    name: { ar: "أبو عريش", en: "Abu Arish" },
    tagline: { ar: "بساتين المانجو وقلعة دار النصر التاريخية", en: "Mango Orchards & Historic Dar Al-Nasr Fortress" },
    description: {
      ar: "قلب تهامة النابض ومركزها الزراعي والتاريخي؛ تحتضن قلعة دار النصر التراثية، وبساتين المانجو الاستوائية الفاخرة ومزارع الفل الجازاني.",
      en: "Tihama's vibrant agricultural and historical heart, home to the landmark Dar Al-Nasr Fortress, abundant tropical mango orchards, and fragrant jasmine farms.",
    },
    elevationLabel: { ar: "سهل تهامة (~٨٠ م)", en: "Tihama Plain (~80 m)" },
    signatureElement: { ar: "قلعة دار النصر • بساتين المانجو • الفل", en: "Dar Al-Nasr Fort • Mango Groves • Jasmine" },
    mapX: 356,
    mapY: 276,
    attractions: [
      {
        id: "dar-alnasr-fort",
        name: { ar: "قلعة دار النصر التاريخية وبساتين أبو عريش", en: "Dar Al-Nasr Fortress & Tropical Orchards" },
        summary: {
          ar: "معلم تاريخي بارز وسط أبو عريش، تحيط بالمحافظة مزارع المانجو والتين والجوافة والفل الجازاني.",
          en: "A storied historic citadel at the heart of Abu Arish, surrounded by lush farms cultivating Jazan's celebrated mangoes and Arabian jasmine.",
        },
        category: { ar: "تراث وزراعة", en: "Heritage & Agri-Tourism" },
        coordinatesLabel: "16.97° N, 42.83° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة أبو عريش، وسط سهول تهامة بمنطقة جازان.",
          en: "Abu Arish Governorate, central Tihama plains, Jazan Region.",
        },
        services: {
          ar: "أسواق محلية ومطاعم تقليدية وضيافة ريفية. [بيانات قيد التحقق — تأكد من ساعات فتح القلعة والزيارات المنظمة للمزارع]",
          en: "Local markets, traditional eateries, and seasonal farm stalls. [PLACEHOLDER — Verify fortress visiting hours and guided orchard tours]",
        },
        accessibility: {
          ar: "أرض سهلية منبسطة عموماً؛ يختلف تهيئة المواقع التاريخية والمزارع الخاصة. [بيانات قيد التحقق]",
          en: "Generally flat lowland terrain; step-free access varies inside historic ruins and private farms. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "شبكة طرق سريعة وممهدة بالكامل تبعد نحو ٣٠–٣٥ كم شرق مدينة جيزان. [بيانات قيد التحقق]",
          en: "Fully paved modern highways ~30–35 km east of Jizan city, easily accessible by all vehicles. [PLACEHOLDER]",
        },
        bestSeason: { ar: "نوفمبر – مايو (ذروة موسم المانجو في الربيع)", en: "November – May (Peak mango harvest in spring)" },
      },
    ],
  },
  {
    id: "damad",
    regionId: "tihama",
    name: { ar: "ضمد", en: "Damad" },
    tagline: { ar: "عطر الفل والتراث العلمي والمعماري", en: "Fragrance of Jasmine & Literary Heritage" },
    description: {
      ar: "محافظة عريقة في سهول تهامة، معروفة بتاريخها العلمي والأدبي ومزارع الفل الجازاني والمانجو وأوديتها الخصبة.",
      en: "A historic lowland town celebrated for its scholarly and literary legacy, fragrant jasmine gardens, fertile wadi orchards, and authentic Tihama warmth.",
    },
    elevationLabel: { ar: "سهل تهامة (~١٠٠ م)", en: "Tihama Plain (~100 m)" },
    signatureElement: { ar: "مزارع الفل • وادي ضمد • الإرث الثقافي", en: "Jasmine Farms • Wadi Damad • Cultural Legacy" },
    mapX: 344,
    mapY: 214,
    attractions: [
      {
        id: "damad-jasmine-heritage",
        name: { ar: "مزارع الفل ووادي ضمد التراثي", en: "Damad Jasmine Groves & Heritage Quarter" },
        summary: {
          ar: "تجربة حسية بين حقول الفل الجازاني الأبيض وبساتين الفواكه الاستوائية وبيوت الطين التراثية.",
          en: "A sensory stroll amid fragrant white Arabian jasmine fields, tropical orchards, and storied Tihama mud-and-reed heritage.",
        },
        category: { ar: "تراث وزراعة عطرية", en: "Botanical & Cultural Heritage" },
        coordinatesLabel: "17.11° N, 42.77° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة ضمد، شرق صبيا في منطقة جازان.",
          en: "Damad Governorate, east of Sabya in Jazan Region.",
        },
        services: {
          ar: "أسواق محلية للفل والفواكه الموسمية. [بيانات قيد التحقق — تحقق من مواعيد الجولات الزراعية المرخصة]",
          en: "Evening jasmine markets and local produce stalls. [PLACEHOLDER — Confirm organized farm experiences and visitor amenities]",
        },
        accessibility: {
          ar: "تضاريس سهلية ميسرة في المناطق الحضرية؛ المسارات الزراعية ترابية. [بيانات قيد التحقق]",
          en: "Flat urban roads; unpaved earth paths within rural farms. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "طرق إسفلتية ميسرة تربط ضمد بصبيا وأبو عريش وجيزان. [بيانات قيد التحقق]",
          en: "Smooth paved roads linking Damad to Sabya, Abu Arish, and Jizan. [PLACEHOLDER]",
        },
        bestSeason: { ar: "نوفمبر – أبريل", en: "November – April" },
      },
    ],
  },
  {
    id: "ahad-al-masarihah",
    regionId: "tihama",
    name: { ar: "أحد المسارحة", en: "Ahad Al-Masarihah" },
    tagline: { ar: "سوق الأحد التراثي وملتقى طرق تهامة", en: "Historic Sunday Market & Tihama Crossroads" },
    description: {
      ar: "إحدى أعرق حواضر تهامة، اشتهرت بسوق الأحد الأسبوعي التاريخي ومنتجات الحرف اليدوية والنباتات العطرية والمزارع الوارفة.",
      en: "One of Tihama's historic commercial hubs, famed for its centuries-old Sunday market tradition, woven palm handicrafts, aromatic herbs, and welcoming towns.",
    },
    elevationLabel: { ar: "سهل تهامة (~٦٠ م)", en: "Tihama Plain (~60 m)" },
    signatureElement: { ar: "سوق الأحد • الحرف التهامية • المطبخ الجازاني", en: "Traditional Souq • Woven Crafts • Jazan Cuisine" },
    mapX: 345,
    mapY: 345,
    attractions: [
      {
        id: "ahad-traditional-souq",
        name: { ar: "الموروث الشعبي وسوق الأحد التراثي", en: "Al-Ahad Heritage Market & Craft Trail" },
        summary: {
          ar: "أجواء شعبية أصيلة تعرض الفخاريات الجازانية، السلال المنسوجة، الفل، والأطباق التهامية التقليدية.",
          en: "Authentic traditional commerce showcasing Jazan pottery, handwoven palm baskets, fresh jasmine, and regional spices.",
        },
        category: { ar: "أسواق وتراث حي", en: "Living Souq & Crafts" },
        coordinatesLabel: "16.71° N, 42.95° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة أحد المسارحة، جنوب شرق مدينة جيزان.",
          en: "Ahad Al-Masarihah Governorate, southeast of Jizan city.",
        },
        services: {
          ar: "متاجر تقليدية ومطاعم شعبية ومواقف عامة. [بيانات قيد التحقق — تأكد من أيام وأوقات الذروة للسوق الشعبي]",
          en: "Local shops, traditional kitchens, and public parking. [PLACEHOLDER — Verify weekly market schedule and visitor services]",
        },
        accessibility: {
          ar: "مساحات سهلية مستوية في عمومها؛ قد تزدحم الممرات الشعبية في أوقات الذروة. [بيانات قيد التحقق]",
          en: "Mostly level ground; traditional alleys can be bustling during market hours. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "طريق سريع ومزدوج يربط المحافظة بجيزان وأبو عريش وصامطة. [بيانات قيد التحقق]",
          en: "Modern paved highways connecting directly to Jizan, Abu Arish, and Samtah. [PLACEHOLDER]",
        },
        bestSeason: { ar: "نوفمبر – مارس", en: "November – March" },
      },
    ],
  },
  {
    id: "al-harth",
    regionId: "tihama",
    name: { ar: "الحرث", en: "Al-Harth" },
    tagline: { ar: "الأودية الدافئة وسفوح تهامة الشرقية", en: "Warm Springs & Eastern Tihama Foothills" },
    description: {
      ar: "تقع في أقصى جنوب شرق تهامة عند التقاء السهول بالسفوح الجبلية، وتعرف بطبيعتها الخضراء الموسمية والعيون الدافئة في نطاق الخوبة.",
      en: "Situated where southeastern Tihama plains meet dramatic foothills, known for seasonal green valleys and natural warm springs around Al-Khubah.",
    },
    elevationLabel: { ar: "سهول وسفوح (~١٨٠–٥٠٠ م)", en: "Plains & Foothills (~180–500 m)" },
    signatureElement: { ar: "السفوح الخضراء • الينابيع الدافئة • الأودية", en: "Green Foothills • Warm Springs • Valleys" },
    mapX: 438,
    mapY: 365,
    attractions: [
      {
        id: "harths-foothills",
        name: { ar: "سفوح الحرث ومحيط العيون الدافئة", en: "Al-Harth Foothills & Natural Springs Corridor" },
        summary: {
          ar: "مشهد طبيعي تتجاور فيه التلال الخضراء والأودية الدافئة على أطراف تهامة.",
          en: "Scenic transitional landscapes where verdant foothills meet warm natural spring valleys.",
        },
        category: { ar: "طبيعة واستكشاف", en: "Nature & Landscapes" },
        coordinatesLabel: "16.76° N, 43.20° E (Approx. Al-Khubah/Al-Harth)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة الحرث، جنوب شرق منطقة جازان (يرجى الالتزام بالتنظيمات والإرشادات المحلية للنطاقات الحدودية).",
          en: "Al-Harth Governorate, southeastern Jazan (always follow local regional travel guidance for borderland areas).",
        },
        services: {
          ar: "[بيانات قيد التحقق — تحقق من الوضع التشغيلي الحالي للمواقع والخدمات المتاحة قبل التخطيط للزيارة]",
          en: "[PLACEHOLDER — Confirm current visitor access status, open sites, and local facilities prior to travel]",
        },
        accessibility: {
          ar: "[بيانات قيد التحقق — تختلف التضاريس بين السهول والسفوح]",
          en: "[PLACEHOLDER — Terrain varies between flat plains and rugged foothills]",
        },
        roadInfo: {
          ar: "طرق رئيسية معبدة من أحد المسارحة؛ [بيانات قيد التحقق — تحقق من التعليمات المرورية والوصول المصرح به للزوار قبل السفر]",
          en: "Paved approach from Ahad Al-Masarihah; [PLACEHOLDER — Verify authorized visitor access routes and local advisories before traveling]",
        },
        bestSeason: { ar: "نوفمبر – مارس", en: "November – March" },
      },
    ],
  },
  {
    id: "al-tuwal",
    regionId: "tihama",
    name: { ar: "الطوال", en: "Al-Tuwal" },
    tagline: { ar: "بوابة تهامة الجنوبية وهدوء الريف الأصيل", en: "Southern Tihama Gateway & Rural Serenity" },
    description: {
      ar: "محافظة جنوبية هادئة تجسد الحياة الريفية التهامية الأصيلة بسهولها الزراعية الممتدة وعمارة العشة التقليدية وكرم الضيافة.",
      en: "A serene southern lowland governorate embodying authentic Tihama rural life, open agricultural fields, traditional Al-Ushah heritage, and warm hospitality.",
    },
    elevationLabel: { ar: "سهل تهامة (~٤٥ م)", en: "Tihama Plain (~45 m)" },
    signatureElement: { ar: "الريف التهامي • المزارع المفتوحة • الضيافة", en: "Tihama Countryside • Open Farms • Hospitality" },
    mapX: 378,
    mapY: 446,
    attractions: [
      {
        id: "tuwal-rural-heritage",
        name: { ar: "المسارات الريفية والمزارع التهامية بالطوال", en: "Al-Tuwal Rural Heritage & Agricultural Plains" },
        summary: {
          ar: "إطلالات هادئة على الحقول الزراعية التقليدية وأصالة الحياة اليومية في جنوب تهامة.",
          en: "Tranquil views across traditional farmlands and the unhurried rhythm of southern Tihama heritage.",
        },
        category: { ar: "تراث ريفي", en: "Rural Heritage" },
        coordinatesLabel: "16.53° N, 42.96° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة الطوال، جنوب منطقة جازان.",
          en: "Al-Tuwal Governorate, southern Jazan Region.",
        },
        services: {
          ar: "خدمات محلية أساسية. [بيانات قيد التحقق — تحقق من توفر تجارب الضيافة الريفية المرخصة]",
          en: "Essential local town services. [PLACEHOLDER — Verify licensed rural hospitality experiences and visitor hours]",
        },
        accessibility: {
          ar: "تضاريس سهلية منبسطة وميسرة عموماً. [بيانات قيد التحقق]",
          en: "Flat lowland terrain generally easy to navigate. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "طرق معبدة تربط الطوال بصامطة وأحد المسارحة؛ [بيانات قيد التحقق — راجع الإرشادات المحلية للمسافرين]",
          en: "Paved highways connecting via Samtah; [PLACEHOLDER — Check local travel guidance before visiting]",
        },
        bestSeason: { ar: "نوفمبر – مارس", en: "November – March" },
      },
    ],
  },
  {
    id: "samtah",
    regionId: "tihama",
    name: { ar: "صامطة", en: "Samtah" },
    tagline: {
      ar: "حصن الشريف، عطر الفل، وساحل السهي",
      en: "Al-Sharif Fort, fragrant jasmine and the As-Sahi coast",
    },
    description: {
      ar: "تقع محافظة صامطة في جنوب منطقة جازان، وتجمع سهول تهامة وامتدادًا ساحليًا على البحر الأحمر. يتبعها إداريًا مركزا القفل والسهي. وتتميز بتراثها العلمي والعمراني، وحصن الشريف، وسوق الاثنين الشعبي، وموقع السهي الأثري وواجهته البحرية، إلى جانب حضور الفل الجازاني في ثقافتها وأسواقها.",
      en: "Located in southern Jazan Province, Samtah Governorate combines the Tihama plains with a Red Sea coastline. Its administrative centers include Al-Qufl and As-Sahi. It is distinguished by its educational and architectural heritage, Al-Sharif Fort, the Monday traditional market, the As-Sahi archaeological site and waterfront, and Jazani jasmine culture.",
    },
    elevationLabel: {
      ar: "سهول تهامة وامتداد ساحلي على البحر الأحمر",
      en: "Tihama Plains & Red Sea Coastline",
    },
    signatureElement: {
      ar: "حصن الشريف • ساحل السهي • سوق الاثنين • الفل الجازاني",
      en: "Al-Sharif Fort • As-Sahi Coast • Monday Market • Jazani Jasmine",
    },
    mapX: 342,
    mapY: 408,
    attractions: [
      {
        id: "samtah-al-sharif-fort",
        name: {
          ar: "حصن الشريف الأثري (حصن صامطة)",
          en: "Al-Sharif Historic Fort (Samtah Fort)",
        },
        summary: {
          ar: "حصن تاريخي شُيّد عام 1249هـ (1834م) في عهد حاكم صامطة الشريف محمد بن أبي طالب آل خيرات، وجُدد بناؤه عام 1333هـ. تكوّن في الأصل من طابقين من الآجر بأسقف خشبية، وهو من شواهد العمارة التهامية.",
          en: "A historic fort built in 1249 AH (1834 CE) under Samtah’s ruler Sharif Muhammad ibn Abi Talib Al Khayrat and renewed in 1333 AH. It originally had two storeys of fired brick with wooden roofing and represents Tihama’s architectural heritage.",
        },
        category: { ar: "تراث وآثار", en: "Heritage & Archaeology" },
        coordinatesLabel: "",
        locationStatus: "placeholder_details",
        verifiedLocation: {
          ar: "جنوب غربي مدينة صامطة، محافظة صامطة، منطقة جازان (نطاق عام موثق دون إحداثيات دقيقة مؤكدة).",
          en: "Southwest of Samtah city, Samtah Governorate, Jazan Region (general area documented; exact coordinates unverified).",
        },
        services: {
          ar: "غير متاح — بانتظار التحقق الميداني والتشغيلي.",
          en: "Not available — pending field and operational verification.",
        },
        accessibility: {
          ar: "غير متاح — إتاحة الزيارة غير مؤكدة؛ لا يُنصح بدخول المبنى أو تجاوز السياج حتى التأكيد الرسمي.",
          en: "Not available — visitor access is restricted or unverified; do not enter or cross barriers until officially confirmed.",
        },
        roadInfo: {
          ar: "غير متاح — بانتظار التحقق الميداني.",
          en: "Not available — pending field verification.",
        },
        bestSeason: {
          ar: "غير متاح — بانتظار تأكيد إتاحة الزيارة رسمياً.",
          en: "Not available — pending official confirmation of public visitor access.",
        },
      },
    ],
  },

  // ==================== COASTAL GOVERNORATES (4) ====================
  {
    id: "al-darb",
    regionId: "coast",
    name: { ar: "الدرب", en: "Al-Darb" },
    tagline: { ar: "البوابة الشمالية وشواطئ الشقيق الذهبية", en: "Northern Gateway & Golden Al-Shuqaiq Shores" },
    description: {
      ar: "البوابة الشمالية لمنطقة جازان على ساحل البحر الأحمر؛ تحتضن شاطئ الشقيق الممتد برماله الناعمة وغروب الشمس الخلاب ومزارع النخيل.",
      en: "Jazan's welcoming northern coastal gateway, famed for the sweeping golden sands of Al-Shuqaiq Beach, glowing Red Sea sunsets, and breezy palm corridors.",
    },
    elevationLabel: { ar: "الساحل الشمالي (٠–٥٠ م)", en: "Northern Coast (0–50 m)" },
    signatureElement: { ar: "شاطئ الشقيق • كثبان ساحلية • غروب البحر الأحمر", en: "Al-Shuqaiq Beach • Coastal Dunes • Sunset" },
    mapX: 196,
    mapY: 96,
    attractions: [
      {
        id: "shuqaiq-beach",
        name: { ar: "شاطئ الشقيق", en: "Al-Shuqaiq Beach" },
        summary: {
          ar: "شاطئ رملي واسع بمياه صافية وأجواء شتوية دافئة، وجهة مثالية للعائلات ومحبّي الاستجمام البحري.",
          en: "A broad sandy shoreline with inviting winter waters and expansive horizons, prized for family seaside escapes and sunset walks.",
        },
        category: { ar: "شواطئ واستجمام", en: "Beaches & Waterfront" },
        coordinatesLabel: "17.72° N, 42.02° E (Approx. Al-Shuqaiq)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "مركز الشقيق، محافظة الدرب، شمال منطقة جازان على ساحل البحر الأحمر.",
          en: "Al-Shuqaiq, Al-Darb Governorate, northern Red Sea coast of Jazan.",
        },
        services: {
          ar: "كورنيش ومسطحات خضراء ومنتجعات ساحلية محلية. [بيانات قيد التحقق — تأكد من توفر الأنشطة البحرية وخدمات الشاطئ الموسمية]",
          en: "Waterfront promenade, picnic spaces, and coastal chalets. [PLACEHOLDER — Verify seasonal water sports, lifeguards, and dining hours]",
        },
        accessibility: {
          ar: "ممرات الكورنيش المرصوفة ميسّرة؛ الرمال الشاطئية غير مرصوفة. [بيانات قيد التحقق]",
          en: "Paved waterfront walkways are accessible; soft shoreline sand requires assistance. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "متصل مباشرة بالطريق الساحلي الدولي (طريق ٥) ومناسب لجميع المركبات. [بيانات قيد التحقق]",
          en: "Direct paved access from International Coastal Highway (Route 5), suitable for all vehicles. [PLACEHOLDER]",
        },
        bestSeason: { ar: "أكتوبر – أبريل", en: "October – April" },
      },
    ],
  },
  {
    id: "baish",
    regionId: "coast",
    name: { ar: "بيش", en: "Baish" },
    tagline: { ar: "شواطئ بيش الهادئة ووادي بيش العظيم", en: "Serene Baish Shores & Grand Wadi Baish" },
    description: {
      ar: "تجمع بيش بين شاطئها الرملي الهادئ وغابات النخيل الساحلية من جهة، وامتداد وادي بيش وسده الشهير نحو الداخل من جهة أخرى.",
      en: "Baish bridges tranquil palm-fringed Red Sea beaches with the fertile inland corridor of grand Wadi Baish and its sweeping valley views.",
    },
    elevationLabel: { ar: "ساحل ووادي (٠–٨٠ م)", en: "Coast & Valley (0–80 m)" },
    signatureElement: { ar: "شاطئ بيش • النخيل الساحلي • وادي بيش", en: "Baish Beach • Coastal Palms • Wadi Baish" },
    mapX: 238,
    mapY: 162,
    attractions: [
      {
        id: "baish-beach",
        name: { ar: "شاطئ بيش وكورنيشها الساحلي", en: "Baish Beach & Palm Coastline" },
        summary: {
          ar: "شاطئ مفتوح برمال ذهبية ناعمة وأمواج لطيفة، مثالي للتنزه المسائي ومشاهدة الأصداف والطيور البحرية.",
          en: "An unhurried golden shoreline with gentle surf, coastal seabirds, and luminous sunset skies.",
        },
        category: { ar: "شواطئ وطبيعة", en: "Beaches & Nature" },
        coordinatesLabel: "17.36° N, 42.39° E (Approx. Baish Coast)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "ساحل محافظة بيش، شمال مدينة جيزان.",
          en: "Baish Governorate shoreline, north of Jizan city.",
        },
        services: {
          ar: "جلسات شاطئية ومرافق عامة أساسية. [بيانات قيد التحقق — تحقق من توفر المقاهي والأنشطة البحرية]",
          en: "Seaside seating areas and basic public waterfront facilities. [PLACEHOLDER — Confirm cafes and seasonal amenities]",
        },
        accessibility: {
          ar: "ممرات مرصوفة بمحاذاة الواجهة البحرية. [بيانات قيد التحقق]",
          en: "Paved promenade sections along the waterfront. [PLACEHOLDER — Confirm step-free beach mats]",
        },
        roadInfo: {
          ar: "طريق إسفلتي ممهد يتفرع من الطريق الساحلي الرئيسي نحو شاطئ بيش. [بيانات قيد التحقق]",
          en: "Paved coastal spur road branching off the main highway to Baish Beach. [PLACEHOLDER]",
        },
        bestSeason: { ar: "نوفمبر – أبريل", en: "November – April" },
      },
    ],
  },
  {
    id: "sabya",
    regionId: "coast",
    name: { ar: "صبيا", en: "Sabya" },
    tagline: { ar: "العاصمة التاريخية وسواحل القرم والبساتين", en: "Historic Legacy, Coastal Mangroves & Groves" },
    description: {
      ar: "مدينة ذات تاريخ عريق تمتد من مزارعها الخصبة إلى سواحل القوز الجعفري وغابات القرم الساحلية على البحر الأحمر.",
      en: "A city of deep historical resonance stretching from fertile jasmine and agricultural groves to the tranquil Red Sea mangrove shores of Sahil Al-Ja'afari.",
    },
    elevationLabel: { ar: "سهل وساحل (٠–٤٥ م)", en: "Coastal Plain (0–45 m)" },
    signatureElement: { ar: "ساحل الجعافرة • غابات القرم • الإرث التاريخي", en: "Al-Ja'afari Coast • Mangroves • Historic Core" },
    mapX: 256,
    mapY: 228,
    attractions: [
      {
        id: "sabya-mangrove-coast",
        name: { ar: "سواحل القرم في الجعافرة والإرث التاريخي لصبيا", en: "Al-Ja'afari Mangrove Shores & Historic Sabya" },
        summary: {
          ar: "شواطئ بكر تتعانق فيها أشجار القرم البحرية مع مياه البحر الأحمر الهادئة، إلى جانب المعالم التاريخية لمدينة صبيا.",
          en: "Pristine coastal wetlands where Red Sea mangrove groves shelter rich birdlife, paired with Sabya's storied historical district.",
        },
        category: { ar: "طبيعة ساحلية وتراث", en: "Coastal Ecology & Heritage" },
        coordinatesLabel: "17.15° N, 42.62° E (Approx. Sabya)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محافظة صبيا وساحل الجعافرة الغربي، منطقة جازان.",
          en: "Sabya Governorate and western Al-Ja'afari shoreline, Jazan Region.",
        },
        services: {
          ar: "خدمات حضرية متكاملة بمدينة صبيا ومرافق ساحلية هادئة. [بيانات قيد التحقق — تحقق من جولات القوارب البيئية المرخصة]",
          en: "Full city services in Sabya and quiet coastal overlooks. [PLACEHOLDER — Verify licensed mangrove kayak/eco-tours]",
        },
        accessibility: {
          ar: "أرض سهلية مستوية؛ الشواطئ الطبيعية غير ممهدة بالكامل. [بيانات قيد التحقق]",
          en: "Flat coastal plain; natural mangrove shoreline paths are unpaved. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "طرق رئيسية معبدة تربط صبيا بالساحل وبجيزان. [بيانات قيد التحقق]",
          en: "Paved highways linking Sabya to Jizan and the coastal strip. [PLACEHOLDER]",
        },
        bestSeason: { ar: "نوفمبر – مارس", en: "November – March" },
      },
    ],
  },
  {
    id: "jizan",
    regionId: "coast",
    name: { ar: "جيزان (العاصمة الإدارية)", en: "Jizan (Regional Capital)" },
    tagline: { ar: "قلعة الدوسرية، القرية التراثية، وبوابة فرسان", en: "Dosariyah Castle, Heritage Village & Farasan Gateway" },
    description: {
      ar: "عاصمة المنطقة الساحلية؛ تجمع بين كورنيش البحر الأحمر المتجدد، القرية التراثية التي تختزل ثقافات الجبل وتهامة والبحر، قلعة الدوسرية الأثرية، وميناء الإبحار إلى جزر فرسان.",
      en: "The vibrant coastal capital uniting modern Red Sea corniche promenades, the Jazan Heritage Village celebrating mountain, Tihama, and island architecture, hilltop Dosariyah Castle, and the ferry terminal to Farasan.",
    },
    elevationLabel: { ar: "العاصمة الساحلية (٠–١٥٠ م عند القلعة)", en: "Coastal Capital (0–150 m at Castle Hill)" },
    signatureElement: { ar: "القرية التراثية • قلعة الدوسرية • الكورنيش والميناء", en: "Heritage Village • Dosariyah Castle • Corniche" },
    mapX: 254,
    mapY: 300,
    attractions: [
      {
        id: "jazan-heritage-village",
        name: { ar: "القرية التراثية بجازان", en: "Jazan Heritage Village" },
        summary: {
          ar: "متحف حي على الكورنيش الجنوبي يعرض البيت الجبلي والبيت التهامي (العشة) والبيت الفرساني والسوق الشعبي والأزياء والمأكولات.",
          en: "A living cultural showcase on the southern waterfront featuring authentic Mountain, Tihama (Al-Ushah), and Farasan coral-house architecture, crafts, and traditional cuisine.",
        },
        category: { ar: "تراث وثقافة", en: "Living Cultural Heritage" },
        coordinatesLabel: "16.86° N, 42.56° E (Approx. South Corniche)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "الكورنيش الجنوبي، مدينة جيزان، منطقة جازان (معلم سياحي رئيسي موثق).",
          en: "South Corniche, Jizan City, Jazan Region (verified flagship cultural attraction).",
        },
        services: {
          ar: "متاحف مصغرة، أركان حرفيين، مقاهٍ، ومطاعم شعبية. [بيانات قيد التحقق — تأكد من أوقات الزيارة اليومية والفعاليات الموسمية]",
          en: "Heritage pavilions, artisan stalls, cafes, and traditional dining. [PLACEHOLDER — Verify daily opening hours and live cultural show schedules]",
        },
        accessibility: {
          ar: "ساحات وممرات مرصوفة ميسّرة عموماً للزوار والعائلات. [بيانات قيد التحقق — تحقق من مداخل المباني التراثية الداخلية]",
          en: "Paved courtyards and family-friendly pathways. [PLACEHOLDER — Confirm step-free interior access across individual heritage houses]",
        },
        roadInfo: {
          ar: "طريق الكورنيش الحديث مع مواقف واسعة وميسرة لجميع المركبات.",
          en: "Modern Corniche avenue with spacious paved parking for all vehicle types.",
        },
        bestSeason: { ar: "أكتوبر – أبريل (خاصة أمسيات الشتاء)", en: "October – April (Especially winter evenings)" },
      },
      {
        id: "dosariyah-castle",
        name: { ar: "قلعة الدوسرية التاريخية", en: "Dosariyah Castle" },
        summary: {
          ar: "قلعة أثرية شامخة على قمة جبل وسط جيزان تطل بزاوية ٣٦٠ درجة على المدينة والميناء والبحر الأحمر.",
          en: "A commanding hilltop stone fortress overlooking Jizan City, the historic harbor, and the sparkling Red Sea horizon.",
        },
        category: { ar: "معلم تاريخي وإطلالة", en: "Historic Citadel & Vista" },
        coordinatesLabel: "16.89° N, 42.55° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "وسط مدينة جيزان، مطلة على ميناء جازان والبحر الأحمر.",
          en: "Central Jizan City, overlooking Jizan Port and the Red Sea.",
        },
        services: {
          ar: "ساحة مطل خارجية ومواقف قريبة. [بيانات قيد التحقق — تأكد من ساعات فتح القلعة الداخلية والجولات الإرشادية]",
          en: "Scenic terrace and nearby parking. [PLACEHOLDER — Verify interior access hours and guided tours]",
        },
        accessibility: {
          ar: "موقع مرتفع يتضمن سلالم ومداخل حجرية تاريخية. [بيانات قيد التحقق]",
          en: "Hilltop historic citadel featuring stone staircases. [PLACEHOLDER — Confirm latest accessibility ramps]",
        },
        roadInfo: {
          ar: "طريق حضري صاعد معبد بوسط جيزان.",
          en: "Paved urban uphill access road in central Jizan.",
        },
        bestSeason: { ar: "أكتوبر – أبريل (مثالية وقت الغروب)", en: "October – April (Ideal at sunset)" },
      },
    ],
  },

  // ==================== FARASAN ISLANDS ====================
  {
    id: "farasan-islands",
    regionId: "farasan",
    name: { ar: "جزر فرسان", en: "Farasan Islands" },
    tagline: { ar: "الأرخبيل المرجاني والغوص ومحمية القندل", en: "Coral Archipelago, Diving & Al-Qandal Sanctuary" },
    description: {
      ar: "أرخبيل ساحر في البحر الأحمر يبعد نحو ٤٠–٥٠ كم غرب جيزان، يجمع بين المياه الفيروزية والشعاب المرجانية البكر وغابة القندل وقرية القصار التراثية وبيت الرفاعي ومحمية الظبي الفرساني.",
      en: "A luminous Red Sea archipelago ~40–50 km off Jizan, uniting translucent turquoise lagoons, vibrant coral reefs, Al-Qandal mangrove sanctuary, Al-Qassar Heritage Village, ornate Beit Al-Rifai, and native Arabian gazelle reserves.",
    },
    elevationLabel: { ar: "أرخبيل بحري (٠ إلى -٣٠ م شعاب)", en: "Marine Archipelago (0 to -30 m reefs)" },
    signatureElement: { ar: "غابة القندل • بيت الرفاعي • قرية القصار • الشعاب", en: "Al-Qandal Mangroves • Beit Al-Rifai • Coral Reefs" },
    mapX: 112,
    mapY: 312,
    attractions: [
      {
        id: "farasan-alqandal-reefs",
        name: { ar: "غابة القندل والشعاب المرجانية الفيروزية", en: "Al-Qandal Mangrove Sanctuary & Coral Lagoons" },
        summary: {
          ar: "ممرات مائية فيروزية هادئة تحفها أشجار القرم والشورى، إلى جانب مواقع غوص وسنوركلنغ بين الشعاب المرجانية النابضة بالحياة.",
          en: "Glass-clear turquoise waterways winding through lush Red Sea mangroves, paired with pristine snorkeling and reef-diving sites.",
        },
        category: { ar: "سياحة بحرية وبيئية", en: "Marine Eco-Tourism & Diving" },
        coordinatesLabel: "16.76° N, 42.10° E (Approx. Farasan Island)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "محمية جزر فرسان البحرية، غرب مدينة جيزان في البحر الأحمر (موقع محمي وموثق).",
          en: "Farasan Islands Marine Sanctuary, west of Jizan in the Red Sea (verified protected archipelago).",
        },
        services: {
          ar: "قوارب نزهة مرخصة ومراكز غوص محلية. [بيانات قيد التحقق — يلزم الحجز المسبق لقوارب الرحلات والتأكد من تصاريح المحمية ومراكز الغوص المعتمدة]",
          en: "Licensed local boat charters and reef excursions. [PLACEHOLDER — Confirm sanctuary entry guidelines, certified dive operators, and live boat charter schedules]",
        },
        accessibility: {
          ar: "تتطلب الجولات البحرية صعود القوارب؛ الشواطئ الرملية طبيعية وبكر. [بيانات قيد التحقق]",
          en: "Boat boarding required for lagoon and reef excursions; pristine natural sandy coves. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "الوصول عبر العبارة البحرية من ميناء جازان (تستغرق نحو ساعة تقريباً)؛ [بيانات قيد التحقق — احجز تذكرة العبارة والمركبة مسبقاً عبر المنصة الرسمية وتحقق من حالة البحر]",
          en: "Reached via passenger/vehicle ferry from Jizan Port (~1 hour crossing). [PLACEHOLDER — Pre-book ferry tickets via the official booking portal and verify sea conditions]",
        },
        bestSeason: { ar: "أكتوبر – مايو (ذروة صفاء المياه واعتدال الطقس)", en: "October – May (Peak water clarity & mild sea breezes)" },
      },
      {
        id: "farasan-heritage-qassar-rifai",
        name: { ar: "قرية القصار التراثية وبيت الرفاعي", en: "Al-Qassar Heritage Village & Beit Al-Rifai" },
        summary: {
          ar: "أكبر واحة نخيل في فرسان ببيوتها المبنية من الحجر المرجاني، وقصر التاجر أحمد منور الرفاعي المزدان بنقوش الجبس والزجاج الملون.",
          en: "Farasan's ancient palm oasis of coral-stone dwellings paired with the exquisite gypsum-carved coral-stone merchant house of Beit Al-Rifai.",
        },
        category: { ar: "تراث بحري ومعماري", en: "Maritime Architectural Heritage" },
        coordinatesLabel: "16.69° N, 42.12° E (Approx.)",
        locationStatus: "verified_general",
        verifiedLocation: {
          ar: "جزيرة فرسان الكبرى، محافظة فرسان، منطقة جازان.",
          en: "Main Farasan Island, Farasan Governorate, Jazan Region.",
        },
        services: {
          ar: "متاحف تراثية وضيافة محلية ومرافق عامة في مركز فرسان. [بيانات قيد التحقق — تحقق من مواعيد فتح بيت الرفاعي وقرية القصار]",
          en: "Heritage courtyards, local hospitality, and town facilities nearby. [PLACEHOLDER — Verify official opening hours for Beit Al-Rifai and Al-Qassar]",
        },
        accessibility: {
          ar: "الممرات الرئيسية في قرية القصار مستوية نسبياً؛ عتبات المباني الأثرية مرتفعة قليلاً. [بيانات قيد التحقق]",
          en: "Relatively level village walkways; historic stone thresholds may require assistance. [PLACEHOLDER]",
        },
        roadInfo: {
          ar: "شبكة طرق إسفلتية ممهدة داخل جزيرة فرسان الكبرى تصل بسلاسة إلى القصار وبيت الرفاعي بعد النزول من العبارة.",
          en: "Smooth paved island roads connecting Farasan Ferry Port directly to Al-Qassar and Beit Al-Rifai.",
        },
        bestSeason: { ar: "أكتوبر – أبريل", en: "October – April" },
      },
    ],
  },
];

export interface ConceptDefinition {
  id: ConceptId;
  index: string;
  name: BilingualText;
  archetype: BilingualText;
  tagline: BilingualText;
  structuralNotes: BilingualText;
  scores: {
    visualQuality: number;
    usability: number;
    originality: number;
    performance: number;
  };
  evaluationNote: BilingualText;
  previewPalette: [string, string, string];
}

export const DESIGN_CONCEPTS: ConceptDefinition[] = [
  {
    id: "cinematic-odyssey",
    index: "01",
    name: { ar: "الملحمة السينمائية", en: "Cinematic Odyssey" },
    archetype: { ar: "فصول شاشة كاملة • بارالاكس • شريط أفلام", en: "Full-Bleed Cinema • Parallax • Filmstrip Rail" },
    tagline: {
      ar: "سرد بصري غامر بفصول سينمائية متكاملة وطبقات حركة متفاعلة مع التمرير",
      en: "Immersive full-screen documentary chapters with deep scroll choreography & floating ambient particles",
    },
    structuralNotes: {
      ar: "فصول عمودية بملء الشاشة، شريط تنقل سينمائي جانبي، بطاقات شخصيات عائمة بالبارالاكس، وشريط محافظات أفقي سينمائي.",
      en: "Full-bleed 100vh chapters, fixed chapter scrubber rail, parallax heritage portraits, and horizontal governorate filmstrips.",
    },
    scores: { visualQuality: 9.7, usability: 9.1, originality: 9.4, performance: 9.2 },
    evaluationNote: {
      ar: "الأقوى في الإبهار العاطفي والأجواء السينمائية الغامرة مع وضوح ممتاز للتباين.",
      en: "Strongest emotional immersion and documentary grandeur with crisp dark-room contrast.",
    },
    previewPalette: ["#070D0B", "#2D6A4F", "#E6B87A"],
  },
  {
    id: "living-atlas",
    index: "02",
    name: { ar: "الأطلس الجغرافي الحي", en: "Living Atlas" },
    archetype: { ar: "خريطة طبوغرافية مثبتة • تقسيم مكاني • مؤشر ارتفاع", en: "Sticky Split Cartography • Live Elevation Gauge" },
    tagline: {
      ar: "تجربة كارتوغرافية تفاعلية تقرن الخريطة الطبوغرافية الحية بملفات استكشاف متزامنة",
      en: "Swiss-precision split-screen cartography pairing a sticky live topographic map with synchronized regional dossiers",
    },
    structuralNotes: {
      ar: "تخطيط مقسوم غير متماثل: خريطة جازان الطبوغرافية والارتفاع الحي مثبتة بجهة، وملفات الأقاليم والشخصيات تتزامن معها فورياً بالجهة الأخرى.",
      en: "Asymmetric split viewport: sticky topographic/bathymetric map with live altitude meter paired with synchronized scrollable dossiers.",
    },
    scores: { visualQuality: 9.3, usability: 9.8, originality: 9.5, performance: 9.6 },
    evaluationNote: {
      ar: "الأعلى في سهولة الاستكشاف الجغرافي المباشر وتوضيح العلاقة المكانية بين الجبل وتهامة والبحر وفرسان.",
      en: "Highest spatial clarity and wayfinding usability — travelers immediately grasp Jazan's mountain-to-reef geography.",
    },
    previewPalette: ["#F6F2E9", "#183B2E", "#C46B3B"],
  },
  {
    id: "editorial-magazine",
    index: "03",
    name: { ar: "المجلة الثقافية الفاخرة", en: "Editorial Monograph" },
    archetype: { ar: "شبكة مطبوعات فاخرة • أرقام فصول ضخمة • لوحات فنية", en: "Luxury Print Spreads • Oversized Numerals • Plates" },
    tagline: {
      ar: "إخراج تحريري مستلهم من المجلات العالمية بمساحات بيضاء راقية وتايبوغرافيا عربية كلاسيكية",
      en: "Art-book editorial pacing with broken-grid photographic plates, classical Arabic serif pull-quotes, and inline dossiers",
    },
    structuralNotes: {
      ar: "صفحات تحريرية مفتوحة، أرقام فصول عربية ضخمة، لوحات شخصيات متداخلة بملاحظات ميدانية، وفهرس محافظات أنيق.",
      en: "High-margin print spreads, giant Arabic numerals, overlapping portrait plates with field notes, and clean typographic index drawers.",
    },
    scores: { visualQuality: 9.6, usability: 9.4, originality: 9.2, performance: 9.7 },
    evaluationNote: {
      ar: "الأرقى في التايبوغرافيا العربية والاتزان البصري والأداء فائق الخفة على الجوال وسطح المكتب.",
      en: "Refined Arabic-Latin typographic elegance, generous breathing room, and ultra-lightweight performance.",
    },
    previewPalette: ["#FAF7F2", "#1A1816", "#A4723C"],
  },
  {
    id: "sensory-horizon",
    index: "04",
    name: { ar: "الأفق الحسي البانورامي", en: "Sensory Horizon" },
    archetype: { ar: "مسرح بانورامي • شريط ارتفاع تفاعلي • بوصلة زجاجية", en: "Interactive Panorama Stage • Altitude Scrubber • Compass" },
    tagline: {
      ar: "رحلة بانورامية تفاعلية تنزلق فيها بين الجبل والسهل والبحر والأعماق عبر مسرح حي",
      en: "Spatial museum-pavilion diorama where visitors glide interactively from +2000m cloud peaks to -30m Farasan reefs",
    },
    structuralNotes: {
      ar: "مسرح بانورامي متكامل مع شريط تحكم بالارتفاع، نقاط تفاعل حية للشخصيات فوق المشهد، وبوصلة محافظات زجاجية.",
      en: "Full-bleed interactive diorama stage with elevation slider, clickable character hotspots in-scene, and floating glass governorate compass.",
    },
    scores: { visualQuality: 9.5, usability: 9.0, originality: 9.8, performance: 9.1 },
    evaluationNote: {
      ar: "الأكثر ابتكاراً وتفاعلية؛ يمنح إحساس جناح عرض عالمي تفاعلي بانتقال فوري بين البيئات.",
      en: "Most original interactive paradigm — feels like a world-expo spatial installation transitioning smoothly across biomes.",
    },
    previewPalette: ["#06141B", "#0EA5B7", "#F2D3A2"],
  },
  {
    id: "heritage-tapestry",
    index: "05",
    name: { ar: "نسيج التراث الجازاني", en: "Heritage Tapestry" },
    archetype: { ar: "عقود مرجانية • فواصل مدرجات • زخارف جازانية أصيلة", en: "Coral Arches • Stepped Terraces • Cultural Geometry" },
    tagline: {
      ar: "عمارة رقمية مستوحاة من عقود بيت الرفاعي ومدرجات فيفاء ونسيج الإزار التراثي",
      en: "Neo-heritage digital architecture shaped by Beit Al-Rifai arches, stepped Fayfa terraces, and woven Jazan geometry",
    },
    structuralNotes: {
      ar: "إطارات مقوسة مستلهمة من العمارة الفرسانية، فواصل أقسام على هيئة مدرجات جبلية وأمواج، وميداليات شخصيات تفاعلية ودليل منسوج.",
      en: "Custom coral-arch portrait masks, stepped mountain-terrace and wave dividers, woven motif trims, and tactile heritage accordions.",
    },
    scores: { visualQuality: 9.6, usability: 9.3, originality: 9.7, performance: 9.4 },
    evaluationNote: {
      ar: "الأعمق في الأصالة الثقافية والهوية السعودية المعمارية الفريدة البعيدة تماماً عن القوالب الجاهزة.",
      en: "Deepest cultural authenticity — every divider, arch, and pattern echoes Jazan's genuine architectural and woven heritage.",
    },
    previewPalette: ["#1C1510", "#C89552", "#1B6B63"],
  },
  {
    id: "immersive-heritage-journey",
    index: "06",
    name: { ar: "رحلة التراث الغامرة", en: "Immersive Heritage Journey" },
    archetype: {
      ar: "شخصيات كاملة بلا بطاقات • بيئات مشرقة • تنقل سلس للمعالم",
      en: "Full-Body Integrated Characters • Luminous Scenes • Smooth Explorer",
    },
    tagline: {
      ar: "المفهوم الموحّد: سينمائية ٠١ + خريطة ٠٢ + انتقالات ٠٤ + هوية ٠٥ مع شخصيات كاملة مدمجة بالطبيعة",
      en: "Flagship synthesis uniting 01 cinema, 02 cartography, 04 transitions & 05 heritage with full-body figures living directly inside bright landscapes",
    },
    structuralNotes: {
      ar: "بيئات مشرقة بملء الشاشة دون عتمة زائدة، تنقل المحافظات يساراً والشخصيات الكاملة المفرّغة يميناً، انتقال فوري سلس إلى المعالم، ومكتبة أصول منظمة للاستبدال.",
      en: "Luminous full-screen scenes with minimal scrims, left governorate rail with smooth in-scene attraction cross-fades, right full-body transparent characters with breathing motion, and drop-in asset library.",
    },
    scores: { visualQuality: 9.9, usability: 9.7, originality: 9.9, performance: 9.6 },
    evaluationNote: {
      ar: "المفهوم الأبرز والأكثر توازناً: سرد بصري صافٍ، شخصيات كاملة تنبض بالحياة داخل المشهد، وأداء فائق السلاسة على الجوال وسطح المكتب.",
      en: "Flagship benchmark: luminous visual storytelling, card-free full-body heritage characters grounded directly in nature, and crisp mobile + desktop performance.",
    },
    previewPalette: ["#14382A", "#E6B87A", "#0EA5B7"],
  },
];
