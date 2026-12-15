import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";

export const REWARD_SECTOR_COUNT = 5;
export const REWARD_SPIN_DURATION_MS = 4800;
export const REWARD_SPIN_FULL_TURNS = 6;

export type RewardKind =
  | "both5"
  | "both10"
  | "pot5"
  | "mandoline5"
  | "pot10"
  | "mandoline10"
  | "single15"
  | "pot15"
  | "combo15"
  | "mandolineGift"
  | "pot5Extra";
export type RewardDefinition = {
  id: RewardKind;
  percent: 0 | 5 | 10 | 15;
  label: Record<Language, string>;
  scope: Record<Language, string>;
  fill: string;
  ink: string;
};

export const yaldaRewards: readonly RewardDefinition[] = [
  {
    id: "both5",
    percent: 5,
    label: { fa: "هر دو محصول", ps: "دواړه توکي", en: "Both products" },
    scope: {
      fa: "۵٪ تخفیف برای خرید یک دیگ قابلی و یک ماندولین ریحانه",
      ps: "د ریحانې قابلي دیګ او ماندولین په ګډه پېرلو ۵٪ تخفیف",
      en: "5% off one Rayhana Qabili pot and one mandoline",
    },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "both10",
    percent: 10,
    label: { fa: "هر دو محصول", ps: "دواړه توکي", en: "Both products" },
    scope: {
      fa: "۱۰٪ تخفیف برای خرید یک دیگ قابلی و یک ماندولین ریحانه",
      ps: "د ریحانې قابلي دیګ او ماندولین په ګډه پېرلو ۱۰٪ تخفیف",
      en: "10% off one Rayhana Qabili pot and one mandoline",
    },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "pot5",
    percent: 5,
    label: { fa: "دیگ", ps: "دیګ", en: "Pot" },
    scope: {
      fa: "۵٪ تخفیف برای یک دیگ قابلی ریحانه",
      ps: "پر یوه ریحانه قابلي دیګ ۵٪ تخفیف",
      en: "5% off one Rayhana Qabili pot",
    },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "mandoline5",
    percent: 5,
    label: { fa: "ماندولین", ps: "ماندولین", en: "Mandoline" },
    scope: {
      fa: "۵٪ تخفیف برای یک ماندولین ریحانه",
      ps: "پر یوه ریحانه ماندولین ۵٪ تخفیف",
      en: "5% off one Rayhana mandoline",
    },
    fill: "#8F1538",
    ink: "#FFF8EE",
  },
  {
    id: "pot10",
    percent: 10,
    label: { fa: "دیگ", ps: "دیګ", en: "Pot" },
    scope: {
      fa: "۱۰٪ تخفیف برای یک دیگ قابلی ریحانه",
      ps: "پر یوه ریحانه قابلي دیګ ۱۰٪ تخفیف",
      en: "10% off one Rayhana Qabili pot",
    },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "mandoline10",
    percent: 10,
    label: { fa: "ماندولین", ps: "ماندولین", en: "Mandoline" },
    scope: {
      fa: "۱۰٪ تخفیف برای یک ماندولین ریحانه",
      ps: "پر یوه ریحانه ماندولین ۱۰٪ تخفیف",
      en: "10% off one Rayhana mandoline",
    },
    fill: "#5B1028",
    ink: "#FFF8EE",
  },
  {
    id: "single15",
    percent: 15,
    label: { fa: "یک محصول", ps: "یو توکی", en: "One item" },
    scope: {
      fa: "۱۵٪ تخفیف برای یک دیگ یا یک ماندولین؛ فقط یک محصول",
      ps: "پر یوه دیګ یا یوه ماندولین ۱۵٪ تخفیف؛ یوازې یو توکی",
      en: "15% off one pot OR one mandoline; one item only",
    },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "pot15",
    percent: 15,
    label: { fa: "دیگ ریحانه", ps: "ریحانه دیګ", en: "Rayhana pot" },
    scope: {
      fa: "۱۵٪ تخفیف برای یک دیگ قابلی ریحانه",
      ps: "پر یوه ریحانه قابلي دیګ ۱۵٪ تخفیف",
      en: "15% off one Rayhana Qabili pot",
    },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "combo15",
    percent: 15,
    label: {
      fa: "هر دو محصول",
      ps: "دواړه توکي",
      en: "Both products",
    },
    scope: {
      fa: "۱۵٪ تخفیف برای بستهٔ یک دیگ و یک ماندولین",
      ps: "د یوه دیګ او یوه ماندولین پر ګډه بسته ۱۵٪ تخفیف",
      en: "15% off a combo of one pot AND one mandoline",
    },
    fill: "#244B35",
    ink: "#FFF8EE",
  },
  {
    id: "mandolineGift",
    percent: 0,
    label: { fa: "ماندولین", ps: "ماندولین", en: "Mandoline" },
    scope: {
      fa: "یک ماندولین ریحانه هدیه بگیرید",
      ps: "یوه ریحانه ماندولین ډالۍ واخلئ",
      en: "Receive a Rayhana mandoline as a gift",
    },
    fill: "#8F1538",
    ink: "#FFF8EE",
  },
  {
    id: "pot5Extra",
    percent: 5,
    label: { fa: "دیگ", ps: "دیګ", en: "Pot" },
    scope: {
      fa: "۵٪ تخفیف برای یک دیگ قابلی ریحانه",
      ps: "پر یوه ریحانه قابلي دیګ ۵٪ تخفیف",
      en: "5% off one Rayhana Qabili pot",
    },
    fill: "#5B1028",
    ink: "#FFF8EE",
  },
];

export type RewardCouponWeights = Partial<Record<RewardKind, number>>;
export type YaldaWheelSegment = {
  id: string;
  rewardKinds: RewardKind[];
  percent: 0 | 5 | 10 | 15;
  label: Record<Language, string>;
  fill: string;
  ink: string;
  weight: number;
};

const wheelOptionGroups: Omit<YaldaWheelSegment, "weight">[] = [
  {
    id: "both-5",
    rewardKinds: ["both5"],
    percent: 5,
    label: { fa: "هر دو", ps: "دواړه", en: "Both" },
    fill: "#244B35",
    ink: "#FFF8EE",
  },
  {
    id: "pot-5",
    rewardKinds: ["pot5", "pot5Extra"],
    percent: 5,
    label: { fa: "دیگ", ps: "دیګ", en: "Pot" },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "single-10",
    rewardKinds: ["pot10", "mandoline10"],
    percent: 10,
    label: {
      fa: "دیگ یا ماندولین",
      ps: "دېګ یا ماندولین",
      en: "Pot or mandoline",
    },
    fill: "#5B1028",
    ink: "#FFF8EE",
  },
  {
    id: "both-10",
    rewardKinds: ["both10"],
    percent: 10,
    label: { fa: "هر دو", ps: "دواړه", en: "Both" },
    fill: "#8F1538",
    ink: "#FFF8EE",
  },
  {
    id: "single-15",
    rewardKinds: ["single15"],
    percent: 15,
    label: { fa: "یک محصول", ps: "یو توکی", en: "One item" },
    fill: "#FFF8EE",
    ink: "#5B1028",
  },
  {
    id: "pot-15",
    rewardKinds: ["pot15"],
    percent: 15,
    label: { fa: "دیگ", ps: "دیګ", en: "Pot" },
    fill: "#D5A85F",
    ink: "#5B1028",
  },
  {
    id: "combo-15",
    rewardKinds: ["combo15"],
    percent: 15,
    label: {
      fa: "هر دو",
      ps: "دواړه",
      en: "Both",
    },
    fill: "#244B35",
    ink: "#FFF8EE",
  },
  {
    id: "mandoline-5",
    rewardKinds: ["mandoline5"],
    percent: 5,
    label: { fa: "ماندولین", ps: "ماندولین", en: "Mandoline" },
    fill: "#8F1538",
    ink: "#FFF8EE",
  },
  {
    id: "mandoline-gift",
    rewardKinds: ["mandolineGift"],
    percent: 0,
    label: { fa: "ماندولین", ps: "ماندولین", en: "Mandoline" },
    fill: "#D5A85F",
    ink: "#5B1028",
  },
];

const previewWeights: RewardCouponWeights = {
  pot5: 120,
  pot5Extra: 0,
  pot10: 100,
  mandoline10: 0,
  single15: 40,
  combo15: 40,
  mandoline5: 60,
};

export function createYaldaWheelSegments(
  couponWeights: RewardCouponWeights,
  includeKind?: RewardKind
): YaldaWheelSegment[] {
  const hasAvailableWeight = Object.values(couponWeights).some(
    value => typeof value === "number" && value > 0
  );
  const weights = hasAvailableWeight ? couponWeights : previewWeights;
  return wheelOptionGroups
    .map(option => {
      const weight = option.rewardKinds.reduce(
        (total, kind) => total + Math.max(0, weights[kind] ?? 0),
        0
      );
      const needsRestoredKind = includeKind
        ? option.rewardKinds.includes(includeKind)
        : false;
      return { ...option, weight: weight || (needsRestoredKind ? 1 : 0) };
    })
    .filter(option => option.weight > 0);
}

export const yaldaRewardCopy = {
  fa: {
    eyebrow: "گام دوم · کُد تخفیف آمازون",
    title: "چرخ تخفیف یلدای ریحانه",
    previewBadge: "کوپن آمازون",
    warning: "از این کُد در بازار مشخص‌شده استفاده کنید؛ شرایط فروشگاه را بررسی کنید.",
    spin: "چرخ را بچرخان",
    used: "چانس شما استفاده شده",
    spinning: "چرخ در حال انتخاب کُد تخفیف است…",
    replay: "چرخ را بچرخان",
    replaying: "چرخ در حال چرخش است…",
    motionNote: "با کلیک، چرخ می‌چرخد؛ پس از توقف، کارت زیر آن می‌آید.",
    reducedMotionNote:
      "کاهش حرکت در دستگاه شما روشن است. با انتخاب «چرخ را بچرخان»، چرخش را می‌بینی؛ اگر نمی‌خواهی، «دیدن نتیجه بدون حرکت» را بزن.",
    withoutMotion: "دیدن نتیجه بدون حرکت",
    soundOn: "صدای چرخ: روشن",
    soundOff: "صدای چرخ: خاموش",
    soundUnavailable: "صدا در این مرورگر فعال نشد؛ چرخ بدون صدا ادامه می‌یابد.",
    sampleResult: "کُد تخفیف",
    coupon: "کوپن تخفیف",
    resultWarning: "شرایط و محصولات واجد شرایط را در همان فروشگاه بررسی کنید.",
    availability: "اعتبار کُد طبق تاریخ درج‌شده در کارت است.",
    codeLabel: "کُد تخفیف",
    copy: "کاپی کُد تخفیف",
    copied: "کُد تخفیف کاپی شد.",
    copyFailed: "کاپی خودکار انجام نشد؛ کُد را دستی انتخاب و کاپی کنید.",
    manual: "برای کاپی دستی کُد را انتخاب کنید:",
    download: "ذخیرهٔ تصویر PNG کُد تخفیف",
    downloaded: "تصویر PNG کُد تخفیف ذخیره شد.",
    downloadFailed: "ساخت یا ذخیرهٔ تصویر PNG در این مرورگر انجام نشد.",
    unavailable:
      "چرخش امن در این مرورگر در دسترس نیست؛ هیچ نتیجه‌ای انتخاب نشد.",
    restart: "شروع دوباره",
    restartNote:
      "چرخش تازه از این صفحه در دسترس نیست؛ همان نتیجه در همین مرورگر می‌ماند.",
    tabNotice:
      "محدودیت در همین مرورگر است، نه شناسایی شخص. در زبانهٔ دیگر هم همان نتیجه می‌آید؛ پاک‌کردن حافظه، مرورگر یا دستگاه دیگر می‌تواند این محدودیت را دور بزند.",
    loading: "در حال بررسی نتیجه و کُدهای فعال…",
    spinsRemaining: "شانس باقی‌ماندهٔ شما: {count}",
    spinsRemainingOne: "شما فقط یک شانس دارید",
    spinLimitReached: "شانس‌های موجودتان را استفاده کرده‌اید.",
    storageUnavailable:
      "نگهداری امن نتیجه در این مرورگر در دسترس نیست؛ چرخش برای جلوگیری از تکرار بسته است.",
    invalidRecord:
      "نتیجهٔ ذخیره‌شده معتبر نیست؛ برای جلوگیری از فرصت تازه، چرخش بسته می‌ماند.",
    distribution: "دیدن توزیع پیشنهادی نمونه‌ها",
    distributionNotice:
      "این اعداد پیشنهاد ما برای یک بستهٔ نمایشی ۱۵۰تایی‌اند، نه شمار اشتراک‌کنندگان واقعی یا وزن‌های تأییدشدهٔ تجارتی.",
    outOf: "از ۱۵۰ نمونه",
    giftQuota:
      "در هر بستهٔ نمایشی دقیقاً یک ماندولین است. سهمیهٔ واقعیِ یک هدیه در هر گروه ۱۵۰نفره به سامانهٔ سرور نیاز دارد؛ این صفحه آن را اجرا یا تضمین نمی‌کند.",
    pending:
      "چرخ فقط کُدهای واقعی آمازون را که در پنل مدیریت فعال شده‌اند انتخاب می‌کند.",
    wheelLabel: "چرخ انتخاب کُد تخفیف آمازون",
    completed: "کُد شما",
    distributionReward: "نوع کوپن",
    distributionCount: "وزن انتخاب",
    photoAlt: "عکس ماندولین ریحانه",
    resultLabel: "پیشنهاد یلدایی",
    marketLabel: "بازار",
    validUntilLabel: "معتبر تا",
    noActiveCoupons: "فعلاً کُد تخفیف فعالی نیست. بعداً دوباره سر بزنید.",
  },
  en: {
    eyebrow: "STEP TWO · AMAZON COUPON",
    title: "The Rayhana Yalda discount wheel",
    previewBadge: "Amazon coupon",
    warning: "Use the code on the listed marketplace and check the store’s terms.",
    spin: "Spin the wheel",
    used: "Your chance has been used",
    spinning: "The wheel is selecting a coupon…",
    replay: "Spin the wheel",
    replaying: "The wheel is spinning…",
    motionNote:
      "Click to spin. Your card appears below the wheel after it stops.",
    reducedMotionNote:
      "Your device requests reduced motion. Choosing “Spin the wheel” plays the spin; choose “Show result without motion” if you prefer no animation.",
    withoutMotion: "Show result without motion",
    soundOn: "Wheel sound: on",
    soundOff: "Wheel sound: off",
    soundUnavailable:
      "Sound could not be enabled in this browser. The wheel continues silently.",
    sampleResult: "Discount code",
    coupon: "Discount coupon",
    resultWarning: "Check the store’s terms and eligible products before checkout.",
    availability: "The coupon is valid through the date shown on this card.",
    codeLabel: "Discount code",
    copy: "Copy discount code",
    copied: "Discount code copied.",
    copyFailed:
      "Automatic copying did not work. Select and copy the code manually.",
    manual: "Select the code to copy it manually:",
    download: "Save coupon card as PNG",
    downloaded: "The coupon card PNG was downloaded.",
    downloadFailed:
      "The PNG image could not be created or downloaded in this browser.",
    unavailable:
      "Secure spinning is unavailable in this browser. No result was selected.",
    restart: "Start again",
    restartNote:
      "A new spin is not available from this page. This browser keeps the same result.",
    tabNotice:
      "This limit is browser-local, not identity verification. Other tabs show the same result. Clearing browser data or using another browser or device can bypass it.",
    loading: "Checking this browser’s result and active coupons…",
    spinsRemaining: "Chances remaining: {count}",
    spinsRemainingOne: "You have one chance remaining.",
    spinLimitReached: "You have used all your available chances.",
    storageUnavailable:
      "Secure result retention is unavailable in this browser. Spinning is blocked to prevent repeat attempts.",
    invalidRecord:
      "The saved result is invalid. Spinning stays blocked to prevent another attempt.",
    distribution: "How coupon selection works",
    distributionNotice: "Active codes are selected using their admin-set weights and limits.",
    outOf: "Coupon selection",
    giftQuota: "Only active coupons within their dates and usage limits can be selected.",
    pending: "The wheel only selects real Amazon codes that are active in the admin panel.",
    wheelLabel: "Amazon coupon selection wheel",
    completed: "Your code",
    distributionReward: "Coupon type",
    distributionCount: "Selection weight",
    photoAlt: "Rayhana mandoline photograph",
    resultLabel: "Yalda offer",
    marketLabel: "Marketplace",
    validUntilLabel: "Valid until",
    noActiveCoupons: "There are no active coupons yet. Please check back later.",
  },
  ps: {
    eyebrow: "دویم پړاو · د امازون کوپن",
    title: "د ریحانې د یلدا د تخفیف څرخ",
    previewBadge: "د امازون کوپن",
    warning: "کوډ په ټاکلي بازار کې وکاروه او د پلورنځي شرطونه وګوره.",
    spin: "څرخ وڅرخوه",
    used: "ستا چانس کارول شوی",
    spinning: "څرخ کوپن ټاکي…",
    replay: "څرخ وڅرخوه",
    replaying: "څرخ څرخي…",
    motionNote:
      "د څرخولـو لپاره کلیک وکړه؛ کارت د څرخ له درېدو وروسته لاندې ښکاري.",
    reducedMotionNote:
      "ستاسې په وسیله کې حرکت کم شوی دی. د «څرخ وڅرخوه» په ټاکلو څرخ څرخي؛ که حرکت نه غواړې، «پایله بې له حرکته وګوره» وټاکه.",
    withoutMotion: "پایله بې له حرکته وګوره",
    soundOn: "د څرخ غږ: چالان",
    soundOff: "د څرخ غږ: بند",
    soundUnavailable: "په دې براوزر کې غږ چالان نه شو؛ څرخ بې غږه دوام کوي.",
    sampleResult: "د تخفیف کوډ",
    coupon: "د تخفیف کوپن",
    resultWarning: "د پېرلو مخکې د پلورنځي شرطونه او وړ محصولات وګوره.",
    availability: "کوپن تر هغې نېټې اعتبار لري چې پر کارت ښودل شوې ده.",
    codeLabel: "د تخفیف کوډ",
    copy: "د تخفیف کوډ کاپي کړه",
    copied: "د تخفیف کوډ کاپي شو.",
    copyFailed:
      "اتومات کاپي کار ونه کړ؛ کوډ په لاس وټاکه او کاپي یې کړه.",
    manual: "د لاسي کاپي لپاره کوډ وټاکه:",
    download: "د کوپن کارت PNG انځور خوندي کړه",
    downloaded: "د کوپن کارت PNG انځور ښکته شو.",
    downloadFailed: "په دې براوزر کې د PNG انځور جوړ یا خوندي نه شو.",
    unavailable: "په دې براوزر کې خوندي څرخول نشته؛ هېڅ پایله نه ده ټاکل شوې.",
    restart: "له سره پیل کړه",
    restartNote: "له دې پاڼې بیا څرخول نشته؛ همدا براوزر هماغه پایله ساتي.",
    tabNotice:
      "دا محدودیت یوازې په همدې براوزر کې دی، د هویت تایید نه دی. بل ټب هماغه پایله ښيي؛ د زېرمتون پاکول یا بل براوزر او وسیله یې تېرولای شي.",
    loading: "د همدې براوزر پایله او فعال کوډونه کتل کېږي…",
    spinsRemaining: "پاتې چانسونه: {count}",
    spinsRemainingOne: "تاسو یوازې یو چانس لرئ.",
    spinLimitReached: "تاسو خپل ټول شته چانسونه کارولي دي.",
    storageUnavailable:
      "په دې براوزر کې د پایلې خوندي ساتل نشته؛ د بیا هڅې د مخنیوي لپاره څرخول بند دي.",
    invalidRecord:
      "خوندي شوې پایله سمه نه ده؛ د بل چانس د مخنیوي لپاره څرخول بند پاتې کېږي.",
    distribution: "د کوپن د ټاکلو طریقه",
    distributionNotice: "فعال کوډونه د ادارې له خوا د ټاکل شوي وزن او محدودیت له مخې ټاکل کېږي.",
    outOf: "د کوپن ټاکنه",
    giftQuota: "یوازې فعال کوپنونه چې نېټه او د کارونې حد یې پوره وي ټاکل کېږي.",
    pending: "څرخ یوازې هغه د امازون کوډونه ټاکي چې د ادارې په پینل کې فعال وي.",
    wheelLabel: "د یلدا د تخفیف څرخ",
    completed: "ستا کوډ",
    distributionReward: "د کوپن ډول",
    distributionCount: "د ټاکنې وزن",
    photoAlt: "د ریحانې محصول",
    resultLabel: "د یلدا وړاندیز",
    marketLabel: "بازار",
    validUntilLabel: "اعتبار تر",
    noActiveCoupons: "تر اوسه فعال کوپن نشته. وروسته بیا وګوره.",
  },
} satisfies Record<Language, Record<string, string>>;

export function rewardDefinition(kind: RewardKind): RewardDefinition {
  const reward = yaldaRewards.find(item => item.id === kind);
  if (!reward) throw new RangeError("Unknown reward kind");
  return reward;
}
export function rewardFormatNumber(value: number, language: Language): string {
  return String(value).replace(/\d/g, digit =>
    language === "en" ? digit : "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]
  );
}
export function rewardPercent(value: number, language: Language): string {
  return `${rewardFormatNumber(value, language)}${language === "en" ? "%" : "٪"}`;
}
export function rewardNormalizeRotation(rotation: number): number {
  if (!Number.isFinite(rotation))
    throw new RangeError("Rotation must be finite");
  const remainder = rotation % 360;
  return remainder < 0 ? remainder + 360 : remainder || 0;
}
const segmentSpan = (segment: YaldaWheelSegment, segments: readonly YaldaWheelSegment[]) =>
  (segment.weight / segments.reduce((total, item) => total + item.weight, 0)) * 360;

export function rewardSectorGeometry(
  index: number,
  segments: readonly YaldaWheelSegment[]
) {
  if (!Number.isInteger(index) || index < 0 || index >= segments.length)
    throw new RangeError("Unknown reward sector");
  const span = segmentSpan(segments[index], segments);
  const firstSpan = segmentSpan(segments[0], segments);
  const start = -firstSpan / 2 + segments
    .slice(0, index)
    .reduce((total, segment) => total + segmentSpan(segment, segments), 0);
  const center = start + span / 2;
  return { start, end: start + span, center, span };
}
export function rewardSectorCenter(
  index: number,
  segments: readonly YaldaWheelSegment[]
): number {
  return rewardSectorGeometry(index, segments).center;
}
/** Count the variable-width sector boundaries crossed during a clockwise spin. */
export function rewardBoundaryOrdinal(
  rotation: number,
  segments: readonly YaldaWheelSegment[]
): number {
  if (!Number.isFinite(rotation) || segments.length === 0)
    throw new RangeError("Rotation must be finite");
  if (segments.length === 1) return 0;
  const fullTurns = Math.floor(rotation / 360);
  const angle = rotation - fullTurns * 360;
  const boundaries = [segmentSpan(segments[0], segments) / 2];
  for (let step = 1; step < segments.length; step++) {
    const previousSector = (segments.length - step) % segments.length;
    boundaries.push(
      boundaries[boundaries.length - 1] +
        segmentSpan(segments[previousSector], segments)
    );
  }
  return fullTurns * segments.length + boundaries.filter(edge => angle >= edge).length;
}
export function rewardSectorPath(
  index: number,
  segments: readonly YaldaWheelSegment[]
): string {
  const { start, end, span } = rewardSectorGeometry(index, segments);
  if (span >= 359.999)
    return "M 180 16 A 164 164 0 1 1 180 344 A 164 164 0 1 1 180 16 Z";
  const point = (angle: number) => {
    const radians = (angle * Math.PI) / 180;
    return `${(180 + 164 * Math.sin(radians)).toFixed(4)} ${(180 - 164 * Math.cos(radians)).toFixed(4)}`;
  };
  return `M 180 180 L ${point(start)} A 164 164 0 ${span > 180 ? 1 : 0} 1 ${point(end)} Z`;
}
export function rewardRotationForSector(
  index: number,
  segments: readonly YaldaWheelSegment[],
  current = 0
): number {
  const start = rewardNormalizeRotation(current);
  const target = rewardNormalizeRotation(-rewardSectorCenter(index, segments));
  return (
    start +
    REWARD_SPIN_FULL_TURNS * 360 +
    rewardNormalizeRotation(target - start)
  );
}
export function rewardSpinDuration(reducedMotion: boolean): number {
  return reducedMotion ? 0 : REWARD_SPIN_DURATION_MS;
}
export type YaldaRewardCard = {
  language: Language;
  kind: RewardKind;
  title: string;
  amount: string;
  scope: string;
  code?: string;
  market?: string;
  validUntil?: string | null;
};
export function getYaldaRewardCard(
  kind: RewardKind,
  language: Language
): YaldaRewardCard {
  const reward = rewardDefinition(kind);
  const copy = yaldaRewardCopy[language];
  return {
    language,
    kind,
    title: copy.coupon,
    amount:
      reward.percent === 0
        ? language === "en"
          ? "Gift"
          : language === "fa"
            ? "هدیه"
            : "ډالۍ"
        : rewardPercent(reward.percent, language),
    scope: reward.scope[language],
  };
}
export function escapeRewardXml(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
function cardLines(value: string, maximum = 48): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of value.split(/\s+/)) {
    if (line && line.length + word.length + 1 > maximum) {
      lines.push(line);
      line = "";
    }
    line += `${line ? " " : ""}${word}`;
  }
  if (line) lines.push(line);
  return lines;
}

/** Standalone image only: no scripts, links, remote assets, foreignObject or redeem action. */
export function buildYaldaRewardCardSvg(card: YaldaRewardCard): string {
  const copy = yaldaRewardCopy[card.language];
  const rtl = card.language !== "en";
  const direction = rtl ? "rtl" : "ltr";
  const code = card.code || null;
  const text = (value: string, y: number, size = 25, fill = "#5B1028") =>
    `<text x="450" y="${y}" text-anchor="middle" direction="${direction}" unicode-bidi="plaintext" font-size="${size}" fill="${fill}">${escapeRewardXml(value)}</text>`;
  const multiline = (value: string, y: number, size: number, maximum: number) =>
    cardLines(value, maximum)
      .map((line, index) => text(line, y + index * (size + 10), size))
      .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="760" viewBox="0 0 900 760" lang="${card.language}" role="img" aria-labelledby="coupon-title coupon-desc">
<title id="coupon-title">RAYHANA · ${escapeRewardXml(copy.resultLabel)} · ${escapeRewardXml(card.title)}</title>
<desc id="coupon-desc">${escapeRewardXml(copy.resultWarning)} ${escapeRewardXml(copy.availability)}</desc>
<rect width="900" height="760" rx="30" fill="#5B1028"/>
<rect x="22" y="22" width="856" height="716" rx="22" fill="#FFF8EE" stroke="#C9A45C" stroke-width="3"/>
<rect x="42" y="42" width="816" height="676" rx="12" fill="none" stroke="#C9A45C"/>
<path d="M42 442H858" stroke="#C9A45C" stroke-dasharray="5 8"/>
<circle cx="22" cy="442" r="15" fill="#5B1028"/><circle cx="878" cy="442" r="15" fill="#5B1028"/>
<g font-family="Tahoma, Arial, sans-serif">
${text("RAYHANA", 83, 20)}
${text(copy.resultLabel, 127, 22)}
${text(card.title, 174, 31)}
${text(card.amount, 282, 98)}
${multiline(card.scope, 335, 25, 48)}
${code ? `<text x="450" y="417" text-anchor="middle" direction="ltr" font-family="monospace" font-size="25" fill="#5B1028">${escapeRewardXml(code)}</text>` : ""}
${multiline(card.market || "", 493, 24, 47)}
${multiline(copy.resultWarning, 579, 23, 50)}
${card.validUntil ? text(`${copy.validUntilLabel}: ${card.validUntil}`, 680, 20) : ""}
</g>
</svg>`;
}

