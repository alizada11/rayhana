import { media, type Language } from "./catalog";
import { hafezFortunes, type HafezFortune } from "./hafezFortunes";
import { buildYaldaUrl } from "./yaldaInvitation";
import { yaldaAssets } from "./yaldaCampaign";
import { drawYaldaPostcard } from "./yaldaPostcard";

export const yaldaSocialCopy = {
  fa: {
    title: "یلدا را با یک دوست شریک بساز",
    intro: "یک دعوت گرم، یک بیت حافظ؛ به یاد دوستی و غذای محبوب.",
    invitation:
      "یلدای ریحانه با تو گرم‌تر است؛ بیا فال حافظ خودت را باز کن و به یاد یک غذای محبوب، کنار هم باشیم.",
    postcardTitle: "یلدای من،\nبا مهر ریحانه",
    postcardEdition: "از هر جای دنیا، دور یک دسترخوان",
    postcardStamp: "یلدا",
    whatsapp: "دعوت یک دوست در واتساپ",
    create: "کارت‌پستال یلدایم را بساز",
    creating: "کارت‌پستال یلدا آماده می‌شود…",
    preview: "کارت‌پستال یلدای تو، با بیت فال حافظ و نشان ریحانه",
    save: "ذخیرهٔ کارت PNG",
    share: "باز کردن ابزار اشتراک کارت",
    other: "گزینه‌های دیگر",
    telegram: "باز کردن دعوت در تلگرام",
    products: "آشنایی با محصولات ریحانه",
    copy: "کاپی پیوند دعوت",
    manual: "پیوند برای کاپی دستی",
    ownFortune:
      "دوستت فال خودش را می‌گیرد؛ نتیجهٔ تو منتقل نمی‌شود. این دعوت چانس اضافه یا پاداش معرفی ندارد.",
    chooser: "گیرنده را خودت انتخاب می‌کنی؛ پیام خودکار فرستاده نمی‌شود.",
    previewLink:
      "این پیوند فعلاً نسخهٔ پیش‌نمایش را باز می‌کند؛ پیش از اشتراک این نکته را در نظر بگیر.",
    original: "بیت اصلی حافظ؛ دعوت از ریحانه",
    source: "حافظ · غزل",
    unavailable: "پیوند دعوت در این مرورگر در دسترس نیست.",
    createFailed: "کارت آماده نشد؛ از دعوت واتساپ یا کاپی پیوند استفاده کن.",
    ready: "کارت آماده است؛ هنوز نشر یا برای کسی فرستاده نشده است.",
    copied: "پیوند کاپی شد؛ هنوز برای کسی فرستاده نشده است.",
    copyFailed: "کاپی خودکار انجام نشد؛ پیوند را دستی کاپی کن.",
    unsupported:
      "اشتراک فایل در این دستگاه در دسترس نیست؛ کارت را ذخیره کن و خودت به استوری اضافه کن، یا پیوند را کاپی کن.",
    cancelled:
      "اشتراک لغو شد؛ کارت را ذخیره کن یا پیوند را دستی کاپی کن. چیزی نشرشده تأیید نشده است.",
    failed: "ابزار اشتراک باز نشد؛ کارت را ذخیره کن یا پیوند را دستی کاپی کن.",
    handedOff:
      "کارت به ابزار اشتراک سپرده شد؛ نشر استوری یا رسیدن پیام تأیید نشده است.",
  },
  en: {
    title: "Share a warm Yalda with a friend",
    intro:
      "A warm invitation and a Hafez couplet, for friendship and a favorite meal.",
    invitation:
      "Yalda at Rayhana is warmer with you. Come open your own Hafez fortune and share a moment over a favorite meal.",
    postcardTitle: "My Yalda,\nwith Rayhana.",
    postcardEdition: "A shared table, wherever you are",
    postcardStamp: "YALDA",
    whatsapp: "Invite a friend on WhatsApp",
    create: "Create my Yalda postcard",
    creating: "Preparing your Yalda postcard…",
    preview: "Your Yalda postcard with your Hafez verse and the Rayhana logo",
    save: "Save PNG card",
    share: "Open card sharing tool",
    other: "Other options",
    telegram: "Open invitation in Telegram",
    products: "Explore Rayhana products",
    copy: "Copy invitation link",
    manual: "Link for manual copying",
    ownFortune:
      "Your friend draws their own fortune; your result is not transferred. Inviting adds no chance or referral bonus.",
    chooser: "You choose the recipient. No message is sent automatically.",
    previewLink:
      "This link currently opens the preview version. Please note this before sharing.",
    original: "Original Hafez verse; invitation by Rayhana",
    source: "Hafez · Ghazal",
    unavailable: "The invitation link is unavailable in this browser.",
    createFailed:
      "The card could not be prepared. Use the WhatsApp invitation or copy the link.",
    ready: "Your card is ready. Nothing has been posted or sent to anyone.",
    copied: "Link copied. Nothing has been sent to anyone yet.",
    copyFailed: "Automatic copying did not work. Copy the link manually.",
    unsupported:
      "File sharing is unavailable on this device. Save the card and add it to your story yourself, or copy the link.",
    cancelled:
      "Sharing cancelled. Save the card or copy the link manually. No publication is confirmed.",
    failed:
      "The sharing tool could not open. Save the card or copy the link manually.",
    handedOff:
      "Card handed off to the sharing tool. Story publication or message delivery is not confirmed.",
  },
  ps: {
    title: "توده یلدا له یوه ملګري سره شریکه کړه",
    intro: "یوه توده بلنه او د حافظ یو بیت؛ د ملګرتیا او خوښو خوړو په یاد.",
    invitation:
      "د ریحانې یلدا له تا سره توده ده؛ راشه خپل د حافظ فال پرانیزه او د خوښو خوړو په یاد څو شېبې یوځای تېرې کړو.",
    postcardTitle: "زما یلدا،\nله ریحانې سره",
    postcardEdition: "د نړۍ له هر ځایه، پر یوه دسترخوان",
    postcardStamp: "یلدا",
    whatsapp: "ملګری په واټس‌اپ کې راوبله",
    create: "زما د یلدا پوست‌کارت جوړ کړه",
    creating: "د یلدا پوست‌کارت چمتو کېږي…",
    preview: "ستا د یلدا پوست‌کارت، د حافظ له بیت او د ریحانې له نښان سره",
    save: "د PNG کارت خوندي کړه",
    share: "د کارت شریکولو وسیله پرانیزه",
    other: "نورې لارې",
    telegram: "بلنه په ټیلیګرام کې پرانیزه",
    products: "د ریحانې محصولات وپېژنه",
    copy: "د بلنې تړونی کاپي کړه",
    manual: "د لاسي کاپي لپاره تړونی",
    ownFortune:
      "ملګری دې خپل فال اخلي؛ ستا پایله نه لېږدول کېږي. بلنه اضافي چانس یا د معرفۍ انعام نه ورکوي.",
    chooser: "ترلاسه کوونکی پخپله ټاکې؛ پیغام په اتومات ډول نه لېږل کېږي.",
    previewLink:
      "دا تړونی اوس د مخکتنې نسخه پرانیزي؛ له شریکولو مخکې دې ټکي ته پام وکړه.",
    original: "د حافظ اصلي بیت؛ بلنه د ریحانې",
    source: "حافظ · غزل",
    unavailable: "په دې براوزر کې د بلنې تړونی نشته.",
    createFailed: "کارت چمتو نه شو؛ د واټس‌اپ بلنه یا د تړوني کاپي وکاروه.",
    ready: "کارت چمتو دی؛ لا نه خپور شوی او نه چا ته لېږل شوی.",
    copied: "تړونی کاپي شو؛ لا چا ته نه دی لېږل شوی.",
    copyFailed: "اتومات کاپي کار ونه کړ؛ تړونی په لاس کاپي کړه.",
    unsupported:
      "په دې وسیله کې د فایل شریکول نشته؛ کارت خوندي کړه او پخپله یې سټوري ته ورزیات کړه، یا تړونی کاپي کړه.",
    cancelled:
      "شریکول لغوه شول؛ کارت خوندي کړه یا تړونی په لاس کاپي کړه. خپرېدل نه دي تایید شوي.",
    failed:
      "د شریکولو وسیله پرانی نه شوه؛ کارت خوندي کړه یا تړونی په لاس کاپي کړه.",
    handedOff:
      "کارت د شریکولو وسیلې ته وسپارل شو؛ د سټوري خپرېدل یا د پیغام رسېدل نه دي تایید شوي.",
  },
} satisfies Record<Language, Record<string, string>>;

export function buildYaldaSocial(
  origin: string,
  language: Language,
  fortune: HafezFortune
) {
  const url = buildYaldaUrl(origin, language, fortune.id);
  if (!url) return null;
  const text = `${yaldaSocialCopy[language].invitation}\n\n${url}`;
  const hostname = new URL(url).hostname;
  return {
    url,
    text,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(yaldaSocialCopy[language].invitation)}`,
    previewHost:
      hostname.endsWith(".manus.computer") ||
      ["localhost", "127.0.0.1", "[::1]"].includes(hostname),
  };
}

export function yaldaStoryContent(fortune: HafezFortune, language: Language) {
  const original = hafezFortunes.find(item => item.id === fortune.id);
  if (!original) throw new Error("Unknown sourced fortune");
  const copy = yaldaSocialCopy[language];
  const locale =
    language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en";
  return {
    couplet: original.couplet,
    title: copy.postcardTitle,
    edition: copy.postcardEdition,
    stamp: copy.postcardStamp,
    invitation: copy.invitation,
    attribution: `${copy.source} ${new Intl.NumberFormat(locale).format(original.source.ghazal)}`,
    sourceUrl: original.source.url,
    originalNote: copy.original,
  };
}

/** Word-wrap, splitting even unusually long tokens rather than clipping them. */
export function wrapStoryText(
  context: { measureText(text: string): { width: number } },
  text: string,
  width: number
): string[] {
  return text.split("\n").flatMap(paragraph => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      if (
        context.measureText(`${line}${line ? " " : ""}${word}`).width <= width
      ) {
        line += `${line ? " " : ""}${word}`;
      } else {
        if (line) lines.push(line);
        line = "";
        for (const character of Array.from(word)) {
          if (line && context.measureText(line + character).width > width) {
            lines.push(line);
            line = "";
          }
          line += character;
        }
      }
    }
    return [...lines, line];
  });
}

/** Exact source-controlled frontend card, not an AI image or a reward/coupon card. */
export async function createYaldaStoryPng(
  fortune: HafezFortune,
  language: Language,
  origin: string
): Promise<File> {
  const social = buildYaldaSocial(origin, language, fortune);
  if (!social) throw new Error("Unavailable invitation URL");
  const story = yaldaStoryContent(fortune, language);
  if (document.fonts) {
    await document.fonts.load("56px Vazirmatn");
    await document.fonts.load("700 58px Vazirmatn");
    await document.fonts.ready;
  }
  function loadAsset(path: string) {
    const url = new URL(path, window.location.origin);
    if (url.origin !== window.location.origin)
      throw new Error("A same-origin postcard asset is required");
    return new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      // Storage paths may redirect to a CDN; request CORS before loading so PNG export stays origin-clean.
      image.crossOrigin = "anonymous";
      image.onload = () => {
        if (image.naturalWidth > 0 && image.naturalHeight > 0) resolve(image);
        else reject(new Error("Postcard asset has no dimensions"));
      };
      image.onerror = () => reject(new Error("Postcard asset unavailable"));
      image.src = url.href;
    });
  }
  const [logo, photograph] = await Promise.all([
    loadAsset(media.logo),
    loadAsset(yaldaAssets.table),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  drawYaldaPostcard(
    context,
    logo,
    photograph,
    story,
    social.url,
    language,
    wrapStoryText
  );
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      value =>
        value ? resolve(value) : reject(new Error("PNG export unavailable")),
      "image/png"
    )
  );
  return new File([blob], `rayhana-yalda-${fortune.id}-${language}.png`, {
    type: "image/png",
  });
}

export type YaldaNativeShareOutcome =
  | "unsupported"
  | "cancelled"
  | "failed"
  | "handedOff";
export async function shareYaldaStory(
  file: File,
  text: string,
  nav: Partial<Pick<Navigator, "share" | "canShare">> = navigator
): Promise<YaldaNativeShareOutcome> {
  try {
    if (
      typeof nav.share !== "function" ||
      typeof nav.canShare !== "function" ||
      !nav.canShare({ files: [file] })
    )
      return "unsupported";
    // File is prepared BEFORE this click: no awaited generation consumes user activation.
    await nav.share({ files: [file], text });
    return "handedOff";
  } catch (error) {
    return typeof error === "object" &&
      error !== null &&
      "name" in error &&
      error.name === "AbortError"
      ? "cancelled"
      : "failed";
  }
}
