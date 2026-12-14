import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";
import { hafezDrawFortunes } from "./hafezFortunes";

export const WHEEL_SEGMENT_COUNT = hafezDrawFortunes.length;
export const WHEEL_SPIN_DURATION_MS = 4200;
const FULL_TURN = 360;
const UINT32_RANGE = 0x1_0000_0000;

export const YALDA_WELCOME_DELAY_MS = 1200;
export const YALDA_WELCOME_SESSION_KEY = "rayhana.yalda.welcome.v2";
type WelcomeVisit = { sessionStorage?: Pick<Storage, "getItem" | "setItem"> };
// The in-memory fallback prevents repeated invitations when storage is denied.
const welcomedVisits = new WeakSet<WelcomeVisit>();
export function hasYaldaWelcomeBeenSeen(visit: WelcomeVisit): boolean {
  if (welcomedVisits.has(visit)) return true;
  try {
    const seen =
      visit.sessionStorage?.getItem(YALDA_WELCOME_SESSION_KEY) === "1";
    if (seen) welcomedVisits.add(visit);
    return seen;
  } catch {
    return false;
  }
}
export function markYaldaWelcomeSeen(visit: WelcomeVisit): void {
  welcomedVisits.add(visit);
  try {
    visit.sessionStorage?.setItem(YALDA_WELCOME_SESSION_KEY, "1");
  } catch {
    // No identity, server write or reward entitlement is attached to this flag.
  }
}

export const yaldaWheelCopy = {
  fa: {
    badge: "راوی یلدا",
    progressBadge: "فال، چرخ و دعوت دوستان",
    welcomeTitle: "نیت کن؛ فالت را باز کن.",
    welcomeBody: "شب چله، از هر جای دنیا دور دسترخوان ریحانه باشیم.",
    welcomeNote: "فال رایگان است؛ شماره یا خرید لازم نیست.",
    welcomeStart: "فال حافظم را باز کن",
    welcomeLater: "فعلاً نه",
    closeWelcome: "بستن دعوت یلدا",
    eyebrow: "فال حافظ؛ شب چلهٔ ریحانه",
    title: "نیت کن؛ فال حافظت را باز کن.",
    intro:
      "از هر جای دنیا، شب چله دور یک دسترخوان جمع می‌شویم. فال یلدا را با یک دوست شریک بساز؛ به یاد غذای محبوب و دوستی عزیز.",
    note: "فال حافظ رایگان و بدون شماره است؛ برای شعرخوانی و تأمل، نه پیش‌گویی. غزلت را بخوان؛ سپس اگر خواستی، چرخ نمایشی هدیه را ببین.",
    bookName: "دیوان حافظ",
    bookSubtitle: "به رسم شب چله",
    viewFortune: "دیدن فال من",
    fortuneDialogTitle: "فال حافظ تو",
    fortuneDialogDescription:
      "بیت حافظت را بخوان و تأمل کن؛ این فال برای شعرخوانی و تأمل است، نه پیش‌گویی.",
    rewardDialogTitle: "چرخ چانس یلدایی",
    rewardDialogDescription: "",
    closeFortune: "بستن فال",
    closeReward: "بستن چرخ",
    inviteContinue: "ساخت دعوت دوستان",
    inviteHint: "اول فال حافظت را باز کن؛ بعد می‌توانی یک خاطره اضافه کنی و دعوتت را آماده کنی.",
    rewardIntro: "فالت را خواندی؛ حالا نوبت یک غافل‌گیری یلدایی است.",
    rewardContinue: "رفتن به چرخ چانس",
    rewardClose: "بستن چرخ هدیه",
    stepOptional: "اختیاری و در دسترس",
    spin: "فال حافظم را باز کن",
    spinning: "در حال باز کردن فال حافظ…",
    again: "فال دیگری باز کن",
    caption: "۳۰ غزل کامل حافظ، با متن اصلی و پیوند گنجور؛ آزاد و بدون شماره",
    readFullPoem: "خواندن غزل کامل",
    coupletUnit: "بیت",
    originalTextNote: "متن اصلی حافظ؛ برداشت ریحانه جدا از شعر آمده است.",
    completed: "فال حافظ تو",
    reflectionLabel: "برداشت ریحانه",
    sourceAuthor: "حافظ",
    sourceGhazal: "غزل",
    resultNote:
      "برداشت بالا نوشتهٔ ریحانه است، نه ترجمهٔ شعر حافظ. اگر خواستی، خاطره‌ای کوتاه به دعوتت اضافه کن.",
    question: "خاطره‌ات از غذا یا یک دوست (اختیاری، تا ۲۰۰ نویسه)",
    privacy:
      "متن فقط در حافظهٔ همین صفحه می‌ماند و به سرور یا فضای ذخیره‌سازی فرستاده نمی‌شود. فقط با انتخاب خودت، متن دعوت به ابزار کاپی یا اشتراک سپرده می‌شود. نام، شماره یا ایمیل لازم نیست.",
    build: "دعوت من را آماده کن",
    rebuild: "دعوت را به‌روز کن",
    prepared: "دعوت آماده است؛ هنوز پیامی برای دوستی فرستاده نشده است.",
    badgeNote:
      "نشان «راوی یلدا» فقط برای آماده‌کردن دعوت است؛ نمادین است و ارسال به دوست را تأیید نمی‌کند.",
    introRayhana:
      "ریحانه؛ برای غذاهایی که ما را دور یک دسترخوان جمع می‌کنند. فال یلدا را با یک دوست شریک بساز.",
    shareTitle: "دعوت یلدایی تو",
    copy: "کاپی‌کردن پیام و پیوند",
    native: "ابزار اشتراک",
    whatsapp: "باز کردن دعوت در واتساپ",
    manual: "برای کاپی دستی، متن زیر را انتخاب کن:",
    copied: "پیام و پیوند کاپی شد؛ هنوز برای کسی فرستاده نشده است.",
    handedOff: "دعوت به ابزار اشتراک سپرده شد؛ ارسال به دوست تأیید نشده است.",
    cancelled: "اشتراک لغو شد؛ دعوت همچنان آماده است.",
    copyFailed: "کاپی خودکار انجام نشد؛ متن را دستی انتخاب و کاپی کن.",
    shareFailed:
      "ابزار اشتراک دعوت را باز نکرد؛ از کاپی دستی یا واتساپ استفاده کن.",
    shareUnsupported:
      "ابزار اشتراک در این مرورگر در دسترس نیست؛ از کاپی یا واتساپ استفاده کن.",
    previewLink:
      "پیوند این دعوت فعلاً نسخهٔ پیش‌نمایش را باز می‌کند. پیش از کاپی یا اشتراک، این نکته را در نظر بگیر.",
    urlUnavailable: "پیوند دعوت در این مرورگر در دسترس نیست.",
    inbound: "به فال یلدایی ریحانه خوش آمدی؛ نیت کن و بیت حافظت را بخوان.",
    unavailable:
      "چرخش امن در این مرورگر در دسترس نیست. می‌توانی بعداً دوباره تلاش کنی.",
    stepsLabel: "گام‌های فال، چرخ و دعوت",
    stepFortune: "فال",
    stepInvitation: "چرخ هدیه",
    stepReady: "دعوت دوستان",
    stepCurrent: "گام کنونی",
    stepDone: "آماده شد",
    stepWaiting: "در انتظار",
  },
  en: {
    badge: "Yalda storyteller",
    progressBadge: "Poetry, a gift wheel and an invitation",
    welcomeTitle: "Make a wish; open your fortune.",
    welcomeBody:
      "This Shab-e Chelleh, join Rayhana’s shared table from anywhere in the world.",
    welcomeNote: "Your fortune is free; no phone number or purchase is needed.",
    welcomeStart: "Open my Hafez fortune",
    welcomeLater: "Not now",
    closeWelcome: "Close Yalda invitation",
    eyebrow: "HAFEZ · RAYHANA’S SHAB-E CHELLEH",
    title: "Make a wish; open your Hafez fortune.",
    intro:
      "From anywhere in the world, gather around Rayhana’s shared meal this Shab-e Chelleh. Share your Yalda fortune with a friend, remembering a favorite meal and a dear companion.",
    note: "Free Hafez poetry, with no phone number required. Read and reflect, not predict; then choose whether to explore the gift-wheel demonstration.",
    bookName: "The Divan of Hafez",
    bookSubtitle: "A Yalda tradition",
    viewFortune: "View my fortune",
    fortuneDialogTitle: "Your Hafez fortune",
    fortuneDialogDescription:
      "Read your Hafez couplet and take a moment to reflect. This is poetry and reflection, not a prediction.",
    rewardDialogTitle: "The Yalda chance wheel",
    rewardDialogDescription: "",
    closeFortune: "Close fortune",
    closeReward: "Close wheel",
    inviteContinue: "Create an invitation for friends",
    inviteHint: "Open your Hafez fortune first, then add a memory to prepare your invitation.",
    rewardIntro: "Your verse comes first. A little Yalda surprise can follow.",
    rewardContinue: "Continue to the chance wheel",
    rewardClose: "Close the gift wheel",
    stepOptional: "Optional and available",
    spin: "Open my Hafez fortune",
    spinning: "Opening your Hafez fortune…",
    again: "Open another fortune",
    caption:
      "30 complete Hafez ghazals, with original text and Ganjoor sources. Free, with no phone required.",
    readFullPoem: "Read the complete ghazal",
    coupletUnit: "couplets",
    originalTextNote:
      "Hafez’s original Persian text. Rayhana’s reflection is presented separately, not as a translation.",
    completed: "Your Hafez fortune",
    reflectionLabel: "Rayhana’s reflection",
    sourceAuthor: "Hafez",
    sourceGhazal: "Ghazal",
    resultNote:
      "The reflection above is Rayhana’s own prose, not a translation of Hafez’s verse. Add a short memory to your invitation if you like.",
    question: "A meal or friendship memory (optional, up to 200 characters)",
    privacy:
      "Your text stays in this page’s memory, with no server or storage submission. Only if you choose, the invitation text is handed to a copy or sharing tool. No name, phone, or email is needed.",
    build: "Prepare my invitation",
    rebuild: "Update invitation",
    prepared: "Your invitation is ready. No message has been sent to a friend.",
    badgeNote:
      "The “Yalda storyteller” badge marks invitation preparation only, not a real prize or a sent message.",
    introRayhana:
      "Rayhana — made for meals that bring us together. Share your Yalda fortune with a friend.",
    shareTitle: "Your Yalda invitation",
    copy: "Copy message and link",
    native: "Sharing tool",
    whatsapp: "Open invitation in WhatsApp",
    manual: "Select the text below to copy it manually:",
    copied: "Message and link copied. Nothing has been sent to anyone yet.",
    handedOff:
      "Invitation handed off to the sharing tool; delivery to a friend is not confirmed.",
    cancelled: "Sharing cancelled; your invitation is still ready.",
    copyFailed:
      "Automatic copying did not work. Select and copy the text manually.",
    shareFailed:
      "The sharing tool could not open the invitation. Use manual copy or WhatsApp.",
    shareUnsupported:
      "The sharing tool is unavailable in this browser. Use copy or WhatsApp.",
    previewLink:
      "This invitation link currently opens the preview version. Please note this before copying or sharing.",
    urlUnavailable: "The invitation link is unavailable in this browser.",
    inbound:
      "Welcome to Rayhana’s Yalda fortune. Make a wish and read your Hafez couplet.",
    unavailable:
      "A secure spin is unavailable in this browser. Please try again later.",
    stepsLabel: "Fortune, gift wheel and invitation steps",
    stepFortune: "Fortune",
    stepInvitation: "Gift wheel",
    stepReady: "Invite a friend",
    stepCurrent: "Current step",
    stepDone: "Prepared",
    stepWaiting: "Waiting",
  },
  ps: {
    badge: "د یلدا کیسه‌ویونکی",
    progressBadge: "فال، د ډالۍ څرخ او د ملګرو بلنه",
    welcomeTitle: "نیت وکړه؛ فال دې پرانیزه.",
    welcomeBody:
      "د چلې په شپه، د نړۍ له هر ځایه د ریحانې د دسترخوان پر شاوخوا راټول شو.",
    welcomeNote: "فال وړیا دی؛ شمېرې یا پېرود ته اړتیا نشته.",
    welcomeStart: "زما د حافظ فال پرانیزه",
    welcomeLater: "اوس نه",
    closeWelcome: "د یلدا بلنه وتړه",
    eyebrow: "د حافظ فال؛ د ریحانې د چلې شپه",
    title: "نیت وکړه؛ د حافظ فال دې پرانیزه.",
    intro:
      "د نړۍ له هر ځایه، د چلې په شپه د یوه دسترخوان پر شاوخوا راټولېږو. د یلدا فال له یوه ملګري سره شریک کړه؛ د خوښې خوړو او ګران ملګري یاد تازه کړه.",
    note: "د حافظ فال وړیا دی او شمېرې ته اړتیا نه لري؛ د شعر او فکر لپاره دی، نه د راتلونکي وړاندوینه. غزل دې ولوله؛ بیا که غواړې، د ډالۍ نمایشي څرخ وګوره.",
    bookName: "د حافظ دیوان",
    bookSubtitle: "د چلې د شپې په دود",
    viewFortune: "زما فال وګوره",
    fortuneDialogTitle: "ستا د حافظ فال",
    fortuneDialogDescription:
      "د حافظ بیت ولوله او فکر پرې وکړه؛ دا فال د شعر لوستلو او فکر لپاره دی، نه د راتلونکي وړاندوینه.",
    rewardDialogTitle: "د یلدا د بخت څرخ",
    rewardDialogDescription: "",
    closeFortune: "فال وتړه",
    closeReward: "څرخ وتړه",
    inviteContinue: "د ملګرو بلنه جوړه کړه",
    inviteHint: "لومړی خپل د حافظ فال پرانیزه، بیا خاطره ورزیاته کړه او بلنه چمتو کړه.",
    rewardIntro: "فال دې ولوست؛ اوس د یلدا یوې وړې حیرانتیا ته وار دی.",
    rewardContinue: "د بخت څرخ ته لاړ شه",
    rewardClose: "د ډالۍ څرخ وتړه",
    stepOptional: "اختیاري او چمتو",
    spin: "زما د حافظ فال پرانیزه",
    spinning: "د حافظ فال پرانیستل کېږي…",
    again: "بل فال پرانیزه",
    caption:
      "د حافظ ۳۰ بشپړ غزلونه، له اصلي متن او د ګنجور له سرچینو سره؛ وړیا او بې شمېرې",
    readFullPoem: "بشپړ غزل ولوله",
    coupletUnit: "بیتونه",
    originalTextNote:
      "د حافظ اصلي فارسي متن؛ د ریحانې برداشت له شعره جلا دی او ژباړه یې نه ده.",
    completed: "ستا د حافظ فال",
    reflectionLabel: "د ریحانې برداشت",
    sourceAuthor: "حافظ",
    sourceGhazal: "غزل",
    resultNote:
      "پورته برداشت د ریحانې خپله لیکنه ده، نه د حافظ د شعر ژباړه. که غواړې، بلنې ته یوه لنډه خاطره ورزیاته کړه.",
    question: "د خوړو یا ملګرتیا خاطره (اختیاري، تر ۲۰۰ تورو)",
    privacy:
      "متن یوازې د همدې پاڼې په حافظه کې پاتې کېږي؛ سرور یا زېرمتون ته نه لېږل کېږي. یوازې ستا په خوښه د بلنې متن د کاپي یا شریکولو وسیلې ته سپارل کېږي. نوم، شمېره یا برېښنالیک ته اړتیا نشته.",
    build: "زما بلنه چمتو کړه",
    rebuild: "بلنه نوې کړه",
    prepared: "بلنه چمتو ده؛ ملګري ته لا پیغام نه دی لېږل شوی.",
    badgeNote:
      "د «یلدا کیسه‌ویونکي» نښان یوازې د بلنې د چمتو کولو لپاره دی؛ رښتینې جایزه یا د لېږلو تایید نه دی.",
    introRayhana:
      "ریحانه؛ د هغو خوړو لپاره چې موږ د یوه دسترخوان پر شاوخوا راټولوي. د یلدا فال له یوه ملګري سره شریک کړه.",
    shareTitle: "ستا د یلدا بلنه",
    copy: "پیغام او تړونی کاپي کړه",
    native: "د شریکولو وسیله",
    whatsapp: "بلنه په واټس‌اپ کې پرانیزه",
    manual: "د لاسي کاپي لپاره لاندې متن وټاکه:",
    copied: "پیغام او تړونی کاپي شول؛ لا چا ته نه دي لېږل شوي.",
    handedOff:
      "بلنه د شریکولو وسیلې ته وسپارل شوه؛ ملګري ته رسېدل یې نه دي تایید شوي.",
    cancelled: "شریکول لغوه شول؛ بلنه لا هم چمتو ده.",
    copyFailed: "اتومات کاپي کار ونه کړ؛ متن په لاس وټاکه او کاپي یې کړه.",
    shareFailed:
      "د شریکولو وسیلې بلنه پرانی نه شوه؛ لاسي کاپي یا واټس‌اپ وکاروه.",
    shareUnsupported:
      "په دې براوزر کې د شریکولو وسیله نشته؛ کاپي یا واټس‌اپ وکاروه.",
    previewLink:
      "د دې بلنې تړونی اوس د مخکتنې نسخه پرانیزي. له کاپي یا شریکولو مخکې دې ټکي ته پام وکړه.",
    urlUnavailable: "په دې براوزر کې د بلنې تړونی نشته.",
    inbound: "د ریحانې د یلدا فال ته ښه راغلې؛ نیت وکړه او د حافظ بیت ولوله.",
    unavailable: "په دې براوزر کې خوندي څرخول نشته. وروسته بیا هڅه وکړه.",
    stepsLabel: "د فال، ډالۍ څرخ او بلنې پړاوونه",
    stepFortune: "فال",
    stepInvitation: "د ډالۍ څرخ",
    stepReady: "ملګري ته بلنه",
    stepCurrent: "اوسنی پړاو",
    stepDone: "چمتو شو",
    stepWaiting: "په تمه",
  },
} satisfies Record<Language, Record<string, string>>;

export type WheelSymbol =
  | "home"
  | "utensils"
  | "users"
  | "book"
  | "heart"
  | "flame";
const segmentStyles: readonly {
  symbol: WheelSymbol;
  fill: string;
  ink: string;
}[] = [
  { symbol: "home", fill: "#FFF8EE", ink: "#5B1028" },
  { symbol: "users", fill: "#8F1538", ink: "#FFF8EE" },
  { symbol: "flame", fill: "#F5E6D4", ink: "#5B1028" },
  { symbol: "book", fill: "#244B35", ink: "#FFF8EE" },
  { symbol: "heart", fill: "#FFF8EE", ink: "#5B1028" },
  { symbol: "utensils", fill: "#8F1538", ink: "#FFF8EE" },
];
export const yaldaWheelSegments = hafezDrawFortunes.map((fortune, index) => ({
  ...fortune,
  ...segmentStyles[index % segmentStyles.length],
}));

export type Uint32Source = () => number;
export function cryptoUint32(): number {
  if (!globalThis.crypto?.getRandomValues)
    throw new Error("Secure randomness is unavailable");
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
}
export function selectWheelSegment(
  readUint32: Uint32Source = cryptoUint32
): number {
  const limit = UINT32_RANGE - (UINT32_RANGE % WHEEL_SEGMENT_COUNT);
  for (;;) {
    const value = readUint32();
    if (!Number.isInteger(value) || value < 0 || value >= UINT32_RANGE)
      throw new RangeError(
        "Random source must return an unsigned 32-bit integer"
      );
    if (value < limit) return value % WHEEL_SEGMENT_COUNT;
  }
}
export function normalizeWheelRotation(rotation: number): number {
  if (!Number.isFinite(rotation))
    throw new RangeError("Rotation must be finite");
  return ((rotation % FULL_TURN) + FULL_TURN) % FULL_TURN;
}
export function wheelSegmentCenter(index: number): number {
  if (!Number.isInteger(index) || index < 0 || index >= WHEEL_SEGMENT_COUNT)
    throw new RangeError("Unknown wheel segment");
  return index * (FULL_TURN / WHEEL_SEGMENT_COUNT);
}
export function wheelRotationForSegment(
  index: number,
  currentRotation = 0
): number {
  const start = normalizeWheelRotation(currentRotation);
  const target = normalizeWheelRotation(-wheelSegmentCenter(index));
  return start + 5 * FULL_TURN + normalizeWheelRotation(target - start);
}
export function wheelSegmentPath(index: number): string {
  const center = wheelSegmentCenter(index);
  const point = (angle: number) => {
    const radians = (angle * Math.PI) / 180;
    return `${(180 + 164 * Math.sin(radians)).toFixed(4)} ${(180 - 164 * Math.cos(radians)).toFixed(4)}`;
  };
  const halfSector = FULL_TURN / WHEEL_SEGMENT_COUNT / 2;
  return `M 180 180 L ${point(center - halfSector)} A 164 164 0 0 1 ${point(center + halfSector)} Z`;
}
export function wheelSpinDuration(reducedMotion: boolean): number {
  return reducedMotion ? 0 : WHEEL_SPIN_DURATION_MS;
}
