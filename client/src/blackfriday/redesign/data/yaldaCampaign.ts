import type { Language } from "./catalog";
import type { Copy } from "@/blackfriday/redesign/components/rayhana/BuyingDialog";
import { brandStoryCopy } from "./brandStory";

export const yaldaAssets = {
  hero: "/images/yalda-hero-web.webp",
};

export const yaldaCampaignCopy = {
  fa: {
    title: "شب چلهٔ ریحانه | از هر جای دنیا، دور یک دسترخوان",
    description:
      "شب یلدا با ریحانه؛ دیگ قابلی و ماندولین برای آماده‌کردن یک دسترخوان گرم. فال حافظ بگیرید، در صورت فعال‌بودن کوپن‌های آمازون چرخ را بچرخانید، دعوت یلدایی‌تان را بسازید و محصولات و تجربهٔ خریداران را ببینید.",
    campaign: "شب یلدای ریحانه",
    line1: "دیگ قابلی ریحانه",
    line2: "برای گرمای شب یلدا.",
    intro:
      "یلدا به گرمیِ کنار هم بودن است؛ به عطر قابلی و قصه‌هایی که دور دسترخوان ادامه دارند. ریحانه، همراه لحظه‌های آشنای خانه.",
    seal: "برای دور هم بودن",
    caption: "از آشپزخانه تا دسترخوان؛ با مهرِ خانه.",
    reviews: "دیدن تجربهٔ خریداران",
    support: "گفت‌وگو با ریحانه",
    cooking: "پخت‌وپز با دیگ ریحانه را ببینید",
    announcement: "شب چلهٔ ریحانه؛ از هر جای دنیا، دور یک دسترخوان.",
    announcementAction: "فال حافظ بگیر",
    secondary: "دیدن ماندولین ریحانه",
    chooseEyebrow: "انتخاب شما، فروشگاه شما",
    offerNote: "",
    offerPot: "دیگ قابلی ریحانه",
    offerMandoline: "ماندولین اسلایسر ریحانه",
    offerDuration: "برای آماده‌کردن دسترخوان یلدا",
    offerDiscount: "دیدن قیمت و موجودی در فروشگاه مقصد",
    storeHeading: "فروشگاه‌تان را انتخاب کنید؛ خرید را همان‌جا انجام بدهید.",
    storeIntro:
      "با یک کلیک، صفحهٔ محصول را در فروشگاه مقصد ببینید. رنگ، گنجایش و تعداد را در همان فروشگاه انتخاب کنید.",
    potCaption: "قابلیِ مهمانی،\nدر دیگ آشنای خانه.",
    qualityIntro: "از آشپزخانه\nتا گرمای دسترخوان.",
    mandolineIntro: "برای آماده‌کردن دسترخوان، با دقت و آسودگی.",
    storyCaption: "دسترخوان چله؛ به شوقِ کنار هم نشستن.",
    faqWheelQuestion: "برای سهم‌گرفتن در یلدای ریحانه، خرید لازم است؟",
    faqWheelAnswer:
      "نه؛ خواندن فال حافظ و ساختن دعوت خرید لازم ندارند. چرخ فقط زمانی کُد تخفیف می‌دهد که کوپن فعال آمازون موجود باشد؛ بازار و شرایط هر کُد روی کارت نتیجه نشان داده می‌شود. فال شعر است، نه پیش‌گویی، و دعوت دوستان اختیاری است.",
    mandolineOfferBadge: "آماده‌سازی، با دقت و آسودگی",
    faqQuestion: "برای سهم‌گرفتن در یلدای ریحانه، خرید لازم است؟",
    faqAnswer:
      "نه؛ خواندن فال حافظ و ساختن دعوت خرید لازم ندارند. چرخ فقط زمانی کُد تخفیف می‌دهد که کوپن فعال آمازون موجود باشد؛ بازار و شرایط هر کُد روی کارت نتیجه نشان داده می‌شود. فال شعر است، نه پیش‌گویی، و دعوت دوستان اختیاری است.",
    storyIntro:
      "یلدا بهانه‌ای است برای کمی بیشتر کنار هم ماندن؛ با یک غذای آشنا، قصه‌ای از خانه و دسترخوانی که جا برای عزیزان دارد. ریحانه از فرهنگ پخت‌وپز افغانی برای همین لحظه‌های امروز الهام می‌گیرد.",
    potEyebrow: "برای دورهمی‌های یلدایی",
    closingEyebrow: "یلدا، دورِ یک دسترخوان",
    closingTitle: "یک انتخاب برای خانهٔ شما،\nیا برای کسی که دوستش دارید.",
    closingBody: "برای پخت قابلی و آماده‌کردن دسترخوانِ دورهمی بعدی.",
    storyEyebrow: "به رسم شب‌های خانه",
    storyTitle: "طعم خانه،\nهر جای دنیا.",
  },
  en: {
    title: "Yalda Night with Rayhana | Together, Wherever You Are",
    description:
      "Celebrate Yalda with Rayhana. Read Hafez, spin for an Amazon coupon when active codes are available, create an invitation for friends, and explore the Qabili Pot, Mandoline Slicer and buyer experiences.",
    campaign: "Yalda Night by Rayhana",
    line1: "The Rayhana Qabili Pot",
    line2: "Made for Yalda.",
    intro:
      "The warmth of Yalda is being together: fragrant qabili, familiar stories, and a table with room for the people you love. Rayhana belongs to these moments of home.",
    seal: "Made for gathering",
    caption: "From the kitchen to a shared table. With the warmth of home.",
    reviews: "Read buyer experiences",
    support: "Talk to Rayhana",
    cooking: "See the Rayhana pot in the kitchen",
    announcement: "Yalda with Rayhana. A shared table, wherever you are.",
    announcementAction: "Draw a Hafez verse",
    secondary: "Explore the Rayhana mandoline",
    chooseEyebrow: "YOUR CHOICE. YOUR STORE.",
    offerNote: "",
    offerPot: "The Rayhana Qabili Pot",
    offerMandoline: "The Rayhana Mandoline Slicer",
    offerDuration: "For preparing a Yalda table",
    offerDiscount: "Check price and availability at the store",
    storeHeading: "Choose your store; complete your purchase there.",
    storeIntro:
      "Open the product page at your destination store. Choose the colour, capacity and quantity there.",
    potCaption: "A meal to share.\nA familiar pot to make it.",
    qualityIntro: "From the kitchen\nto the shared table.",
    mandolineIntro: "Prepare the table with care and ease.",
    storyCaption: "A Yalda table, ready for time together.",
    faqWheelQuestion: "Do I need to buy anything to join Rayhana’s Yalda?",
    faqWheelAnswer:
      "No purchase is needed to read Hafez or create an invitation. The wheel awards a coupon only when an active Amazon code is available; each result shows its marketplace and terms. Hafez is poetry, not a prediction, and inviting friends is optional.",
    mandolineOfferBadge: "PREPARE WITH CARE",
    faqQuestion: "Do I need to buy anything to join Rayhana’s Yalda?",
    faqAnswer:
      "No purchase is needed to read Hafez or create an invitation. The wheel awards a coupon only when an active Amazon code is available; each result shows its marketplace and terms. Hafez is poetry, not a prediction, and inviting friends is optional.",
    storyIntro:
      "Yalda is a reason to linger a little longer: a familiar meal, a story of home and space for the people we love. Rayhana draws on Afghan cooking traditions for these moments in life today.",
    potEyebrow: "MADE FOR YALDA GATHERINGS",
    closingEyebrow: "YALDA, AROUND THE TABLE",
    closingTitle: "A choice for your kitchen,\nor someone you love.",
    closingBody: "For qabili shared together and the table you prepare around it.",
    storyEyebrow: "THE RITUALS OF HOME",
    storyTitle: "A taste of home.\nAnywhere in the world.",
  },
  ps: {
    title: "د ریحانې د یلدا شپه | د تودو ګډو شېبو لپاره",
    description:
      "د ریحانې د یلدا شپه؛ قابلي دېګ او ماندولین د یوه تاوده دسترخوان لپاره. ځانګړنې، د پېرودونکو تجربې او د خپل هېواد د پلورنځي لاره وګورئ.",
    campaign: "د ریحانې د یلدا شپه",
    line1: "د ریحانې قابلي دېګ",
    line2: "د یلدا د تودو شېبو لپاره.",
    intro:
      "د یلدا تودوخه په یوځای کېدو کې ده؛ د قابلي په خوشبویۍ او هغو کیسو کې چې د دسترخوان پر شاوخوا دوام کوي. ریحانه، د کور د خوږو شېبو ملګرې.",
    seal: "د یوځای کېدو لپاره",
    caption: "له پخلنځي تر دسترخوانه؛ د کور په مینه.",
    reviews: "د پېرودونکو تجربې وګورئ",
    support: "له ریحانې سره خبرې وکړئ",
    cooking: "د ریحانې په دېګ کې پخلی وګورئ",
    announcement:
      "د ریحانې د یلدا شپه؛ د یوه تاوده دسترخوان لپاره سره نږدې شو.",
    announcementAction: "محصولات وګورئ",
    secondary: "د ریحانې ماندولین وګورئ",
    chooseEyebrow: "ستاسو انتخاب، ستاسو پلورنځی",
    offerNote: "",
    offerPot: "د ریحانې قابلي دیګ",
    offerMandoline: "د ریحانې ماندولین سلايسر",
    offerDuration: "د یلدا د دسترخوان د چمتو کولو لپاره",
    offerDiscount: "په پلورنځي کې بیه او شتون وګورئ",
    storeHeading: "خپل پلورنځی وټاکئ؛ پېرود همالته بشپړ کړئ.",
    storeIntro:
      "په ټاکلي پلورنځي کې د محصول پاڼه پرانیزئ. رنګ، ظرفیت او شمېر همالته وټاکئ.",
    potCaption: "د مېلمستیا قابلي،\nد کور په اشنا دېګ کې.",
    qualityIntro: "له پخلنځي\nتر تاوده دسترخوانه.",
    mandolineIntro: "د دسترخوان چمتووالی، په پاملرنه او اسانتیا.",
    storyCaption: "د چلې دسترخوان؛ د یوځای ناستې په هیله.",
    faqWheelQuestion: "د ریحانې په یلدا کې ګډون پېرود غواړي؟",
    faqWheelAnswer:
      "نه؛ د حافظ لوستل او د بلنې جوړول پېرود نه غواړي. څرخ یوازې هغه وخت د امازون کوپن ورکوي چې فعال کوډ موجود وي؛ د هرې پایلې بازار او شرطونه پر کارت ښودل کېږي. فال شعر دی، وړاندوینه نه ده، او د ملګرو بلنه اختیاري ده.",
    mandolineOfferBadge: "په پاملرنې چمتو کول",
    faqQuestion: "د ریحانې په یلدا کې ګډون پېرود غواړي؟",
    faqAnswer:
      "نه؛ د حافظ لوستل او د بلنې جوړول پېرود نه غواړي. څرخ یوازې هغه وخت د امازون کوپن ورکوي چې فعال کوډ موجود وي؛ د هرې پایلې بازار او شرطونه پر کارت ښودل کېږي. فال شعر دی، وړاندوینه نه ده، او د ملګرو بلنه اختیاري ده.",
    storyIntro:
      "یلدا د لږ نور یوځای پاتې کېدو پلمه ده؛ له اشنا خوړو، د کور له یوې کیسې او داسې دسترخوان سره چې د عزیزانو لپاره ځای لري. ریحانه د نن ورځې د دغو شېبو لپاره له افغاني پخلي الهام اخلي.",
    potEyebrow: "د یلدا د ناستو لپاره",
    closingEyebrow: "یلدا، د یوه دسترخوان چاپېره",
    closingTitle: "ستاسو د پخلنځي لپاره یو انتخاب،\nیا د هغه چا لپاره چې مینه ورسره لرئ.",
    closingBody: "د قابلي پخولو او د راتلونکې ناستې د دسترخوان چمتو کولو لپاره.",
    storyEyebrow: "د کور د شپو په دود",
    storyTitle: "د کور خوند،\nد نړۍ په هر ځای کې.",
  },
} satisfies Record<Language, Record<string, string>>;

export type YaldaCampaignCopy = (typeof yaldaCampaignCopy)[Language];

export function yaldaDictionary(base: Copy, language: Language): Copy {
  const y = yaldaCampaignCopy[language];
  return {
    ...base,
    announcement: y.announcement,
    campaign: y.campaign,
    seeOffers: y.announcementAction,
    heroSecondary: y.secondary,
    storyEyebrow: y.storyEyebrow,
    storyTitle: y.storyTitle,
    faqItems: base.faqItems.map((item, index) =>
      index === 5
        ? { ...item, q: y.faqQuestion, a: y.faqAnswer }
        : index === 7
          ? { ...item, q: y.faqWheelQuestion, a: y.faqWheelAnswer }
          : item
    ),
  };
}

export function yaldaStory(language: Language) {
  return {
    ...brandStoryCopy[language],
    eyebrow: yaldaCampaignCopy[language].storyEyebrow,
    title: yaldaCampaignCopy[language].storyTitle,
    intro: yaldaCampaignCopy[language].storyIntro,
    caption: yaldaCampaignCopy[language].storyCaption,
    chapters: [
      {
        label:
          language === "fa"
            ? "پخت قابلی"
            : language === "ps"
              ? "د قابلي پخلی"
              : "Cook the qabili",
        title:
          language === "fa"
            ? "دورهمی، از آشپزخانه شروع می‌شود."
            : language === "ps"
              ? "راټولېدل له پخلنځي پیلېږي."
              : "Every gathering starts in the kitchen.",
        body:
          language === "fa"
            ? "قابلی‌پلو در دیگ ریحانه آماده می‌شود؛ همان غذایی که عطرش، عزیزان را دور دسترخوان می‌کشاند."
            : language === "ps"
              ? "قابلي پلو د ریحانې په دېګ کې پخېږي؛ هماغه خواړه چې خوشبویي یې عزیزان د دسترخوان پر شاوخوا راټولوي."
              : "Qabili pulao cooks in the Rayhana pot. Its familiar aroma draws the people we love to the table.",
      },
      {
        label:
          language === "fa"
            ? "آماده‌کردن دسترخوان"
            : language === "ps"
              ? "د دسترخوان چمتووالی"
              : "Prepare the table",
        title:
          language === "fa"
            ? "برای مهمان‌ها، با مهر آماده می‌کنیم."
            : language === "ps"
              ? "مېلمنو ته په مینه چمتووالی نیسو."
              : "A little care before everyone arrives.",
        body:
          language === "fa"
            ? "سبزی‌ها را با ماندولین ریحانه برش می‌دهیم و دسترخوان را می‌چینیم؛ به شوقِ کنار هم نشستن."
            : language === "ps"
              ? "سبزي د ریحانې په ماندولین پرې کوو او دسترخوان غوړوو؛ د یوځای ناستې په شوق."
              : "We slice the vegetables with the Rayhana mandoline and set the table, looking forward to time together.",
      },
      {
        label:
          language === "fa"
            ? "یک دوست دیگر"
            : language === "ps"
              ? "یو بل ملګری"
              : "One more friend",
        title:
          language === "fa"
            ? "جای یک دوست، هنوز خالی است."
            : language === "ps"
              ? "د یوه ملګري ځای لا هم تش دی."
              : "There is still a place for a friend.",
        body:
          language === "fa"
            ? "حافظ را باز کن و فالت را با یک دوست شریک بساز؛ شاید همین دعوت، آغاز یک دورهمی باشد."
            : language === "ps"
              ? "حافظ پرانیزه او خپل فال له یوه ملګري سره شریک کړه؛ ښايي همدا بلنه د یوې ناستې پیل شي."
              : "Open Hafez and share your verse with a friend. Perhaps one small invitation will begin the next gathering.",
      },
    ],
    action: yaldaCampaignCopy[language].announcementAction,
  };
}
