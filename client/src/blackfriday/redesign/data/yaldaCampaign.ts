import type { Language } from "./catalog";
import type { Copy } from "@/blackfriday/redesign/components/rayhana/BuyingDialog";
import { brandStoryCopy } from "./brandStory";

export const yaldaAssets = {
  hero: "/images/yalda-hero-web.webp",
};

export const yaldaCampaignCopy = {
  fa: {
    title: "شب یلدای ریحانه | برای گرمای دورهمی‌های شما",
    description: "آفر یک‌روزهٔ شب یلدای ریحانه: ۱۰٪ تخفیف برای دیگ قابلی و ماندولین، از تاریخ ۲۰/۱۲.",
    campaign: "شب یلدای ریحانه",
    line1: "دیگ قابلی ریحانه",
    line2: "برای گرمای شب یلدا.",
    intro: "یلدا به گرمیِ کنار هم بودن است؛ به عطر قابلی و قصه‌هایی که دور دسترخوان ادامه دارند. ریحانه، همراه لحظه‌های آشنای خانه.",
    seal: "برای دور هم بودن",
    caption: "از آشپزخانه تا دسترخوان؛ با مهرِ خانه.",
    reviews: "دیدن تجربهٔ خریداران",
    support: "گفت‌وگو با ریحانه",
    cooking: "پخت‌وپز با دیگ ریحانه را ببینید",
    announcement: "شب یلدای ریحانه؛ به گرمای یک دسترخوان نزدیک‌تر شویم.",
    announcementAction: "انتخاب محصولات",
    secondary: "دیدن ماندولین ریحانه",
    chooseEyebrow: "انتخاب شما، فروشگاه شما",
    offerNote: "آفر یک‌روزهٔ شب یلدا؛ ۱۰٪ تخفیف برای دیگ‌های ریحانه و ماندولین، از تاریخ ۲۰/۱۲.",
    offerPot: "دیگ‌های ریحانه",
    offerMandoline: "ماندولین ریحانه",
    offerDiscount: "۱۰٪ تخفیف",
    offerDuration: "به‌مدت یک روز · شروع کمپین: ۲۰/۱۲",
    faqQuestion: "آفر شب یلدای ریحانه چه زمانی است و شامل چه محصولاتی می‌شود؟",
    faqAnswer: "این آفر به‌مدت یک روز از تاریخ ۲۰/۱۲ آغاز می‌شود و شامل ۱۰٪ تخفیف برای دیگ‌های ریحانه و ماندولین ریحانه است.",
    storyIntro: "یلدا بهانه‌ای است برای کمی بیشتر کنار هم ماندن؛ با یک غذای آشنا، قصه‌ای از خانه و دسترخوانی که جا برای عزیزان دارد. ریحانه از فرهنگ پخت‌وپز افغانی برای همین لحظه‌های امروز الهام می‌گیرد.",
    storyCaption: "یلدا؛ وقتِ بیشتر برای باهم‌بودن.",
  },
  en: {
    title: "Yalda Night with Rayhana | A Warmer Table Together",
    description: "Rayhana’s one-day Yalda offer starts 20/12: get 10% off Rayhana Qabili Pots and the Mandoline Slicer.",
    campaign: "Yalda Night by Rayhana",
    line1: "The Rayhana Qabili Pot",
    line2: "Made for Yalda.",
    intro: "The warmth of Yalda is being together: fragrant qabili, familiar stories, and a table with room for the people you love. Rayhana belongs to these moments of home.",
    seal: "Made for gathering",
    caption: "From the kitchen to a shared table. With the warmth of home.",
    reviews: "Read buyer experiences",
    support: "Talk to Rayhana",
    cooking: "See the Rayhana pot in the kitchen",
    announcement: "Yalda Night with Rayhana. Make room for a warmer gathering.",
    announcementAction: "Explore the collection",
    secondary: "Explore the Rayhana mandoline",
    chooseEyebrow: "YOUR CHOICE. YOUR STORE.",
    offerNote: "Rayhana’s one-day Yalda offer starts 20/12: 10% off Rayhana Pots and the Rayhana Mandoline Slicer.",
    offerPot: "Rayhana Pots",
    offerMandoline: "Rayhana Mandoline",
    offerDiscount: "10% off",
    offerDuration: "For one day · Campaign starts: 20/12",
    faqQuestion: "When is Rayhana’s Yalda offer and what does it include?",
    faqAnswer: "The one-day offer starts 20/12 and includes 10% off Rayhana Pots and the Rayhana Mandoline Slicer.",
    storyIntro: "Yalda is a reason to linger a little longer: a familiar meal, a story of home and space for the people we love. Rayhana draws on Afghan cooking traditions for these moments in life today.",
    storyCaption: "Yalda. A little more time together.",
  },
  ps: {
    title: "د ریحانې د یلدا شپه | د تودو ګډو شېبو لپاره",
    description: "د ریحانې د یلدا شپه؛ قابلي دېګ او ماندولین د یوه تاوده دسترخوان لپاره.",
    campaign: "د ریحانې د یلدا شپه",
    line1: "د ریحانې قابلي دېګ",
    line2: "د یلدا د تودو شېبو لپاره.",
    intro: "د یلدا تودوخه په یوځای کېدو کې ده؛ د قابلي په خوشبویۍ او هغو کیسو کې چې د دسترخوان پر شاوخوا دوام کوي. ریحانه، د کور د خوږو شېبو ملګرې.",
    seal: "د یوځای کېدو لپاره",
    caption: "له پخلنځي تر دسترخوانه؛ د کور په مینه.",
    reviews: "د پېرودونکو تجربې وګورئ",
    support: "له ریحانې سره خبرې وکړئ",
    cooking: "د ریحانې په دېګ کې پخلی وګورئ",
    announcement: "د ریحانې د یلدا شپه؛ د یوه تاوده دسترخوان لپاره سره نږدې شو.",
    announcementAction: "محصولات وګورئ",
    secondary: "د ریحانې ماندولین وګورئ",
    chooseEyebrow: "ستاسو انتخاب، ستاسو پلورنځی",
    offerNote: "د یلدا یو ورځنی آفر د ۲۰/۱۲ نېټې څخه پیلېږي: د ریحانې پر دېګونو او ماندولین ۱۰٪ تخفیف.",
    offerPot: "د ریحانې دېګونه",
    offerMandoline: "د ریحانې ماندولین",
    offerDiscount: "۱۰٪ تخفیف",
    offerDuration: "د یوې ورځې لپاره · د کمپاین پیل: ۲۰/۱۲",
    faqQuestion: "د ریحانې د یلدا آفر کله دی او کوم محصولات پکې شامل دي؟",
    faqAnswer: "دا یو ورځنی آفر د ۲۰/۱۲ نېټې څخه پیلېږي او د ریحانې پر دېګونو او ماندولین ۱۰٪ تخفیف لري.",
    storyIntro: "یلدا د لږ نور یوځای پاتې کېدو پلمه ده؛ له اشنا خوړو، د کور له یوې کیسې او داسې دسترخوان سره چې د عزیزانو لپاره ځای لري. ریحانه د نن ورځې د دغو شېبو لپاره له افغاني پخلي الهام اخلي.",
    storyCaption: "یلدا؛ د یوځای کېناستو لپاره لږ نور وخت.",
  },
} satisfies Record<Language, Record<string, string>>;

export function yaldaDictionary(base: Copy, language: Language): Copy {
  const y = yaldaCampaignCopy[language];
  return {
    ...base,
    announcement: y.announcement,
    campaign: y.campaign,
    seeOffers: y.announcementAction,
    heroSecondary: y.secondary,
    faqItems: base.faqItems.map((item, index) =>
      index === 5 ? { ...item, q: y.faqQuestion, a: y.faqAnswer } : item
    ),
  };
}

export function yaldaStory(language: Language) {
  return {
    ...brandStoryCopy[language],
    intro: yaldaCampaignCopy[language].storyIntro,
    caption: yaldaCampaignCopy[language].storyCaption,
  };
}
