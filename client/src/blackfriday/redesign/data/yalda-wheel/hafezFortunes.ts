import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";
import corpus from "./hafezGhazals.json";

type LocalizedText = Record<Language, string>;
export type HafezCouplet = readonly [string, string];
export type HafezFortune = {
  id: string;
  label: LocalizedText;
  source: { author: "Hafez"; ghazal: number; url: string };
  couplet: HafezCouplet;
  poem: readonly HafezCouplet[];
  reflection: LocalizedText;
  question: LocalizedText;
};

// Original Persian couplets from the main poem text on Ganjoor.
// Reflections and questions below are original Rayhana prose, not verse translations.
const legacyFortunes = [
  {
    id: "friendship",
    label: { fa: "دوستی", en: "Friendship", ps: "ملګرتیا" },
    source: {
      author: "Hafez",
      ghazal: 115,
      url: "https://ganjoor.net/hafez/ghazal/sh115",
    },
    couplet: [
      "درختِ دوستی بنشان که کامِ دل به بار آرد",
      "نهالِ دشمنی بَرکَن که رنج بی‌شمار آرد",
    ],
    reflection: {
      fa: "دوستی با توجه‌های کوچک جان می‌گیرد؛ یک دعوت به غذای محبوب می‌تواند آغازش باشد.",
      en: "Friendship grows through small acts of care. An invitation to a favorite meal can be a beginning.",
      ps: "ملګرتیا په کوچنیو پاملرنو وده کوي؛ د خوښې خوړو بلنه یې پیل کېدای شي.",
    },
    question: {
      fa: "کدام دوست را با غذای محبوبت به دسترخوان دعوت می‌کنی؟",
      en: "Which friend would you invite to share your favorite meal?",
      ps: "کوم ملګری به د خپلې خوښې خوړو دسترخوان ته راوبلې؟",
    },
  },
  {
    id: "togetherness",
    label: { fa: "دورهمی", en: "Together", ps: "یوځایوالی" },
    source: {
      author: "Hafez",
      ghazal: 115,
      url: "https://ganjoor.net/hafez/ghazal/sh115",
    },
    couplet: [
      "شبِ صحبت غنیمت دان که بعد از روزگارِ ما",
      "بسی گردش کُنَد گردون، بسی لیل و نهار آرد",
    ],
    reflection: {
      fa: "همین وقتِ کنار هم بودن را عزیز بدانیم؛ غذای ساده و گفت‌وگوی گرم، خاطره می‌سازند.",
      en: "Let’s cherish the time we have together. A simple meal and a warm conversation can become a memory.",
      ps: "د یوځای کېناستو وخت قدر وکړو؛ ساده خواړه او تودې خبرې خاطرې جوړوي.",
    },
    question: {
      fa: "کدام غذا و کدام دوست، دورهمی امشبت را گرم‌تر می‌کنند؟",
      en: "Which meal and which friend would make tonight’s gathering warmer?",
      ps: "کوم خواړه او کوم ملګری به د نن شپې ناسته لا توده کړي؟",
    },
  },
  {
    id: "hope",
    label: { fa: "امید", en: "Hope", ps: "هیله" },
    source: {
      author: "Hafez",
      ghazal: 255,
      url: "https://ganjoor.net/hafez/ghazal/sh255",
    },
    couplet: [
      "یوسفِ گم‌گشته بازآید به کنعان، غم مخور",
      "کلبهٔ احزان شَوَد روزی گلستان، غم مخور",
    ],
    reflection: {
      fa: "امید گاهی در یک احوال‌پرسی و غذایی آشنا پیدا می‌شود؛ می‌توانیم برای هم دلگرمی باشیم.",
      en: "Sometimes hope lives in a caring check-in and a familiar meal. We can offer each other comfort.",
      ps: "هیله کله په احوال‌پوښتنه او اشنا خوړو کې موندل کېږي؛ یو بل ته ډاډ ورکولای شو.",
    },
    question: {
      fa: "کدام غذای آشنا را با دوستی که دلت برایش تنگ شده شریک می‌سازی؟",
      en: "Which familiar meal would you share with a friend you miss?",
      ps: "کوم اشنا خواړه به له هغه ملګري سره شریک کړې چې یادېږي دې؟",
    },
  },
  {
    id: "patience",
    label: { fa: "صبوری", en: "Patience", ps: "زغم" },
    source: {
      author: "Hafez",
      ghazal: 255,
      url: "https://ganjoor.net/hafez/ghazal/sh255",
    },
    couplet: [
      "دورِ گردون گر دو روزی بر مرادِ ما نرفت",
      "دائماً یکسان نباشد حالِ دوران غم مخور",
    ],
    reflection: {
      fa: "روزهای دشوار هم می‌گذرند؛ تا آن وقت، کنار یک دوست و غذای گرم کمی مکث کنیم.",
      en: "Difficult days can change. In the meantime, let’s pause with a friend and a warm meal.",
      ps: "سختې ورځې هم بدلېږي؛ تر هغې له یوه ملګري او تودو خوړو سره لږ تم شو.",
    },
    question: {
      fa: "کنار کدام دوست و با کدام غذا، آرام‌تر می‌شوی؟",
      en: "Which friend and which meal help you slow down?",
      ps: "د کوم ملګري ترڅنګ او له کومو خوړو سره دمه مومې؟",
    },
  },
  {
    id: "kindness",
    label: { fa: "مهربانی", en: "Kindness", ps: "مهرباني" },
    source: {
      author: "Hafez",
      ghazal: 5,
      url: "https://ganjoor.net/hafez/ghazal/sh5",
    },
    couplet: [
      "ده‌روزه مِهرِ گردون افسانه است و افسون",
      "نیکی به جای یاران فرصت شمار یارا",
    ],
    reflection: {
      fa: "برای مهربانی منتظر مناسبت بزرگ نباشیم؛ به‌یاد داشتن غذای محبوب یک دوست هم نیکی است.",
      en: "Kindness need not wait for a grand occasion. Remembering a friend’s favorite meal is a thoughtful start.",
      ps: "مهرباني لوی مناسبت ته اړتیا نه لري؛ د ملګري د خوښې خوړو یاد ساتل هم نېکي ده.",
    },
    question: {
      fa: "غذای محبوب کدام دوست را برای یک دعوت مهربانانه انتخاب می‌کنی؟",
      en: "Whose favorite meal would you choose for a thoughtful invitation?",
      ps: "د مهربانې بلنې لپاره د کوم ملګري خوښ خواړه غوره کوې؟",
    },
  },
  {
    id: "harmony",
    label: { fa: "آرامش", en: "Harmony", ps: "جوړجاړی" },
    source: {
      author: "Hafez",
      ghazal: 5,
      url: "https://ganjoor.net/hafez/ghazal/sh5",
    },
    couplet: [
      "آسایشِ دو گیتی تفسیرِ این دو حرف است",
      "با دوستان مُرُوَّت با دشمنان مُدارا",
    ],
    reflection: {
      fa: "دسترخوان می‌تواند جای شنیدن و مهربانی باشد؛ حتی وقتی سلیقه‌هایمان یکسان نیست.",
      en: "A shared meal can make room for listening and kindness, even when our tastes differ.",
      ps: "دسترخوان د اورېدو او مهربانۍ ځای کېدای شي، که څه هم خوښې مو سره توپیر لري.",
    },
    question: {
      fa: "برای دوستی با سلیقهٔ متفاوت، کدام غذا را به دسترخوان می‌آوری؟",
      en: "Which meal would you bring for a friend with different tastes?",
      ps: "د بېل ذوق لرونکي ملګري لپاره کوم خواړه دسترخوان ته راوړې؟",
    },
  },
] as const satisfies readonly Omit<HafezFortune, "poem">[];

const poems = corpus.ghazals.map(entry => ({
  ...entry,
  couplets: entry.couplets.map(pair => {
    if (pair.length !== 2 || pair.some(line => !line.trim()))
      throw new Error("Incomplete sourced Hafez couplet");
    return [pair[0], pair[1]] as HafezCouplet;
  }),
}));

function fullPoem(ghazal: number): readonly HafezCouplet[] {
  const poem = poems.find(entry => entry.ghazalNumber === ghazal);
  if (
    !poem ||
    poem.coupletCount !== poem.couplets.length ||
    poem.sourceCoupletCount !== poem.couplets.length
  )
    throw new Error("Complete sourced Hafez ghazal is unavailable");
  return poem.couplets;
}

// These are shared reading prompts, NOT an interpretation composed for each poem.
const readingReflection: LocalizedText = {
  fa: "این چند لحظه را به خواندن و شنیدن اختصاص بده. کدام واژهٔ غزل تو را به یاد یک دوست یا خاطره‌ای از خانه می‌اندازد؟ همان را سرِ دسترخوان شریک بساز.",
  en: "Take a moment to read and listen. Which word in this ghazal brings a friend or a memory of home to mind? Share that thought around the meal.",
  ps: "یو څو شېبې لوستلو او اورېدو ته ورکړه. د غزل کومه کلمه دې یو ملګری یا د کور خاطره دریادوي؟ هماغه فکر د دسترخوان پر سر شریک کړه.",
};
const readingQuestion: LocalizedText = {
  fa: "این غزل را با کدام دوست، کنار کدام غذای محبوب می‌خوانی؟",
  en: "Which friend and favorite meal would you choose to share this ghazal with?",
  ps: "دا غزل به له کوم ملګري سره، د کومو خوښو خوړو ترڅنګ لولې؟",
};
const legacyNumbers = new Set<number>(
  legacyFortunes.map(fortune => fortune.source.ghazal)
);

// Keep every old invitation ID and its exact excerpt; append the other full ghazals.
export const hafezFortunes: readonly HafezFortune[] = [
  ...legacyFortunes.map(fortune => ({
    ...fortune,
    poem: fullPoem(fortune.source.ghazal),
  })),
  ...poems
    .filter(poem => !legacyNumbers.has(poem.ghazalNumber))
    .map(poem => ({
      id: `ghazal-${poem.ghazalNumber}`,
      label: { fa: "هم‌خوانی", en: "Reading", ps: "ګډ لوستل" },
      source: {
        author: "Hafez" as const,
        ghazal: poem.ghazalNumber,
        url: poem.sourceUrl,
      },
      couplet: poem.couplets[0],
      poem: poem.couplets,
      reflection: readingReflection,
      question: readingQuestion,
    })),
];

// One draw option per unique ghazal; old alternate-excerpt URLs remain valid aliases.
export const hafezDrawFortunes = hafezFortunes.filter(
  (fortune, index, all) =>
    all.findIndex(
      candidate => candidate.source.ghazal === fortune.source.ghazal
    ) === index
);
export const HAFEZ_GHAZAL_COUNT = hafezDrawFortunes.length;
export type HafezFortuneId = HafezFortune["id"];

export function hafezExcerpt(fortune: HafezFortune): readonly HafezCouplet[] {
  const index = fortune.poem.findIndex(
    pair => pair[0] === fortune.couplet[0] && pair[1] === fortune.couplet[1]
  );
  const start = Math.max(0, Math.min(index, fortune.poem.length - 3));
  return fortune.poem.slice(start, start + 3);
}
