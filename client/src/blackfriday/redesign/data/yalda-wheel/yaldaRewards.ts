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
  /** Equal visual sectors keep very low-probability offers readable. */
  weight: number;
  available: boolean | null;
  limitReached: boolean;
};

const wheelOptionGroups: Omit<YaldaWheelSegment, "weight" | "available" | "limitReached">[] = [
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

export function createYaldaWheelSegments(
  couponWeights: RewardCouponWeights,
  {
    includeKind,
    configuredKinds,
    maxedKinds = [],
    availabilityKnown = false,
  }: {
    includeKind?: RewardKind;
    configuredKinds?: RewardKind[];
    maxedKinds?: RewardKind[];
    availabilityKnown?: boolean;
  } = {}
): YaldaWheelSegment[] {
  const configured = configuredKinds ? new Set(configuredKinds) : null;
  const maxed = new Set(maxedKinds);
  return wheelOptionGroups
    .map(option => {
      const displayedKinds = option.rewardKinds.filter(kind =>
        !configured || configured.size === 0 || configured.has(kind) || kind === includeKind
      );
      const outcomeWeight = option.rewardKinds.reduce(
        (total, kind) => total + Math.max(0, couponWeights[kind] ?? 0),
        0
      );
      const maxedKindsInSegment = displayedKinds.filter(kind => maxed.has(kind));
      const limitReached = displayedKinds.length > 0 && maxedKindsInSegment.length === displayedKinds.length;
      return {
        ...option,
        weight: 1,
        available: availabilityKnown ? outcomeWeight > 0 : null,
        limitReached,
      };
    })
    .filter(option => {
      if (!configured || configured.size === 0) return true;
      return option.rewardKinds.some(kind => configured.has(kind) || kind === includeKind);
    });
}

export const yaldaRewardCopy = {
  fa: {
    eyebrow: "گام دوم · پیشنهاد فروشگاه",
    title: "چرخ پیشنهادهای یلدای ریحانه",
    previewBadge: "پیشنهاد یلدا",
    warning: "کد تخفیف را در فروشگاه مشخص‌شده استفاده کنید؛ برای هدیه، دستور دریافت را دنبال کنید.",
    spin: "چرخ را بچرخان",
    used: "چانس شما استفاده شده",
    spinning: "چرخ در حال انتخاب پیشنهاد شماست…",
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
    giftCardTitle: "هدیهٔ ماندولین",
    resultWarning: "شرایط و محصولات واجد شرایط را در همان فروشگاه بررسی کنید.",
    giftResultWarning: "این نتیجه هدیه است. برای دریافت آن، دستورهای زیر را دنبال کنید.",
    availability: "زمان‌ها بر اساس منطقهٔ زمانی فروشگاه درج‌شده نمایش داده می‌شوند.",
    codeLabel: "کُد تخفیف",
    copy: "کاپی کُد تخفیف",
    copied: "کُد تخفیف کاپی شد.",
    copyFailed: "کاپی خودکار انجام نشد؛ کُد را دستی انتخاب و کاپی کنید.",
    manual: "برای کاپی دستی کُد را انتخاب کنید:",
    download: "ذخیرهٔ تصویر PNG کُد تخفیف",
    downloaded: "تصویر PNG کُد تخفیف ذخیره شد.",
    downloadFailed: "ساخت یا ذخیرهٔ تصویر PNG در این مرورگر انجام نشد.",
    unavailable:
      "چرخش کامل نشد و هیچ نتیجه‌ای انتخاب نشد. لطفاً چند لحظه بعد دوباره تلاش کنید.",
    restart: "شروع دوباره",
    restartNote:
      "چرخش تازه از این صفحه در دسترس نیست؛ همان نتیجه در همین مرورگر می‌ماند.",
    tabNotice:
      "محدودیت در همین مرورگر است، نه شناسایی شخص. در زبانهٔ دیگر هم همان نتیجه می‌آید؛ پاک‌کردن حافظه، مرورگر یا دستگاه دیگر می‌تواند این محدودیت را دور بزند.",
    loading: "در حال بررسی پیشنهادهای فعال…",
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
      "چرخ فقط کدهای تخفیف یا هدیه‌هایی را انتخاب می‌کند که در پنل مدیریت فعال شده‌اند.",
    wheelLabel: "چرخ انتخاب پیشنهاد یلدای ریحانه",
    completed: "نتیجهٔ شما",
    distributionReward: "نوع کوپن",
    distributionCount: "وزن انتخاب",
    photoAlt: "عکس ماندولین ریحانه",
    resultLabel: "پیشنهاد یلدایی",
    marketLabel: "قابل استفاده در",
    validFromLabel: "اعتبار از",
    validUntilLabel: "اعتبار تا",
    validNowLabel: "بدون تاریخ آغاز",
    noExpiryLabel: "بدون تاریخ پایان",
    limitReachedLabel: "سهمیه تکمیل شده",
    unavailableLabel: "در دسترس نیست",
    giftClaimTitle: "دریافت هدیهٔ ماندولین",
    giftClaimInstructions: "از این نتیجه اسکرین‌شات بگیرید و برای دریافت هدیهٔ ماندولین آن را از طریق واتساپ یا ایمیل برای ریحانه بفرستید. پیش از ارسال، اسکرین‌شات را خودتان پیوست کنید.",
    giftWhatsApp: "ارسال اسکرین‌شات با واتساپ",
    giftEmail: "ارسال اسکرین‌شات با ایمیل",
    giftContactMessage: "سلام، من در چرخ یلدای ریحانه هدیهٔ ماندولین برده‌ام. اسکرین‌شات نتیجه را پیوست کرده‌ام.",
    giftEmailSubject: "دریافت هدیهٔ ماندولین یلدا",
    noActiveCoupons: "فعلاً پیشنهاد فعالی نیست. بعداً دوباره سر بزنید.",
  },
  en: {
    eyebrow: "STEP TWO · MARKETPLACE OFFER",
    title: "The Rayhana Yalda offer wheel",
    previewBadge: "Yalda offer",
    warning: "Use coupon codes on the listed marketplace. Follow the claim instructions for gifts.",
    spin: "Spin the wheel",
    used: "Your chance has been used",
    spinning: "The wheel is choosing your offer…",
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
    giftCardTitle: "Mandoline gift",
    resultWarning: "Check the store’s terms and eligible products before checkout.",
    giftResultWarning: "This is a gift result. Follow the instructions below to claim it.",
    availability: "Times are shown in the timezone of the marketplace on this card.",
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
      "The spin could not be completed, so no result was selected. Please try again in a moment.",
    restart: "Start again",
    restartNote:
      "A new spin is not available from this page. This browser keeps the same result.",
    tabNotice:
      "This limit is browser-local, not identity verification. Other tabs show the same result. Clearing browser data or using another browser or device can bypass it.",
    loading: "Checking this browser’s result and active offers…",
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
    pending: "The wheel selects active coupon codes and gift rewards configured in the admin panel.",
    wheelLabel: "Rayhana Yalda offer wheel",
    completed: "Your result",
    distributionReward: "Coupon type",
    distributionCount: "Selection weight",
    photoAlt: "Rayhana mandoline photograph",
    resultLabel: "Yalda offer",
    marketLabel: "Use at",
    validFromLabel: "Valid from",
    validUntilLabel: "Valid through",
    validNowLabel: "No start date",
    noExpiryLabel: "No expiry",
    limitReachedLabel: "Limit reached",
    unavailableLabel: "Unavailable",
    giftClaimTitle: "Claim your mandoline gift",
    giftClaimInstructions: "Take a screenshot of this result and send it to Rayhana by WhatsApp or email to claim your mandoline gift. Please attach the screenshot yourself before sending.",
    giftWhatsApp: "Send screenshot on WhatsApp",
    giftEmail: "Email screenshot to Rayhana",
    giftContactMessage: "Hello, I won a Rayhana mandoline gift through the Yalda wheel. I have attached a screenshot of my result.",
    giftEmailSubject: "Claiming my Yalda mandoline gift",
    noActiveCoupons: "There are no active offers yet. Please check back later.",
  },
  ps: {
    eyebrow: "دویم پړاو · د پلورنځي وړاندیز",
    title: "د ریحانې د یلدا د وړاندیزونو څرخ",
    previewBadge: "د یلدا وړاندیز",
    warning: "د تخفیف کوډ په ټاکلي پلورنځي کې وکاروه؛ د ډالۍ لپاره د ترلاسه کولو لارښوونې تعقیب کړه.",
    spin: "څرخ وڅرخوه",
    used: "ستا چانس کارول شوی",
    spinning: "څرخ ستا وړاندیز ټاکي…",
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
    giftCardTitle: "د ماندولین ډالۍ",
    resultWarning: "د پېرلو مخکې د پلورنځي شرطونه او وړ محصولات وګوره.",
    giftResultWarning: "دا د ډالۍ پایله ده. د ترلاسه کولو لپاره لاندې لارښوونې تعقیب کړه.",
    availability: "وختونه د همدې پلورنځي د وخت‌سیمې له مخې ښودل کېږي.",
    codeLabel: "د تخفیف کوډ",
    copy: "د تخفیف کوډ کاپي کړه",
    copied: "د تخفیف کوډ کاپي شو.",
    copyFailed:
      "اتومات کاپي کار ونه کړ؛ کوډ په لاس وټاکه او کاپي یې کړه.",
    manual: "د لاسي کاپي لپاره کوډ وټاکه:",
    download: "د کوپن کارت PNG انځور خوندي کړه",
    downloaded: "د کوپن کارت PNG انځور ښکته شو.",
    downloadFailed: "په دې براوزر کې د PNG انځور جوړ یا خوندي نه شو.",
    unavailable: "څرخ بشپړ نه شو او پایله ونه ټاکل شوه. لږه شېبه وروسته بیا هڅه وکړئ.",
    restart: "له سره پیل کړه",
    restartNote: "له دې پاڼې بیا څرخول نشته؛ همدا براوزر هماغه پایله ساتي.",
    tabNotice:
      "دا محدودیت یوازې په همدې براوزر کې دی، د هویت تایید نه دی. بل ټب هماغه پایله ښيي؛ د زېرمتون پاکول یا بل براوزر او وسیله یې تېرولای شي.",
    loading: "د همدې براوزر پایله او فعال وړاندیزونه کتل کېږي…",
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
    pending: "څرخ یوازې هغه کوپنونه او د ډالۍ پایلې ټاکي چې د ادارې په پینل کې فعالې وي.",
    wheelLabel: "د ریحانې د یلدا د وړاندیزونو څرخ",
    completed: "ستا پایله",
    distributionReward: "د کوپن ډول",
    distributionCount: "د ټاکنې وزن",
    photoAlt: "د ریحانې محصول",
    resultLabel: "د یلدا وړاندیز",
    marketLabel: "د کارولو ځای",
    validFromLabel: "اعتبار له",
    validUntilLabel: "اعتبار تر",
    validNowLabel: "د پیل نېټه نه لري",
    noExpiryLabel: "د پای نېټه نه لري",
    limitReachedLabel: "سهمیه پوره شوې",
    unavailableLabel: "شته نه دی",
    giftClaimTitle: "د ماندولین ډالۍ ترلاسه کول",
    giftClaimInstructions: "د دې پایلې سکرین‌شاټ واخلئ او د ماندولین ډالۍ ترلاسه کولو لپاره یې د واټس‌اپ یا برېښنالیک له لارې ریحانې ته ولېږئ. تر لېږلو مخکې سکرین‌شاټ پخپله ورسره ضمیمه کړئ.",
    giftWhatsApp: "سکرین‌شاټ په واټس‌اپ ولېږئ",
    giftEmail: "سکرین‌شاټ ریحانې ته برېښنالیک کړئ",
    giftContactMessage: "سلام، ما د ریحانې د یلدا په څرخ کې د ماندولین ډالۍ ګټلې ده. د پایلې سکرین‌شاټ مې ضمیمه کړی دی.",
    giftEmailSubject: "د یلدا د ماندولین ډالۍ غوښتنه",
    noActiveCoupons: "تر اوسه فعال وړاندیز نشته. وروسته بیا وګوره.",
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
  validFrom?: string | null;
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
    title: kind === "mandolineGift" ? copy.giftCardTitle : copy.coupon,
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
${card.validFrom ? text(`${copy.validFromLabel}: ${card.validFrom}`, 644, 17) : ""}
${card.validUntil ? text(`${copy.validUntilLabel}: ${card.validUntil}`, 690, 17) : ""}
</g>
</svg>`;
}

