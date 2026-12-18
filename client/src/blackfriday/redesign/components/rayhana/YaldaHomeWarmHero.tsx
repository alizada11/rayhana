import type { Language } from "@/blackfriday/redesign/data/catalog";
import type { YaldaAmazonMarket } from "@/lib/api";
import YaldaWheel from "@/blackfriday/redesign/components/rayhana/yalda-wheel/YaldaWheel";

const copy: Record<
  Language,
  {
    campaign: string;
    line1: string;
    line2: string;
    intro: string;
    wheelAction: string;
    productsAction: string;
  }
> = {
  fa: {
    campaign: "شب چلهٔ ریحانه",
    line1: "از هر جای دنیا،",
    line2: "دور یک دسترخوان",
    intro: "نیت کن؛ فال حافظت را بخوان و با یک دوست شریک بساز.",
    wheelAction: "فال حافظ بگیر",
    productsAction: "دیدن محصولات ریحانه",
  },
  ps: {
    campaign: "د ریحانې د یلدا شپه",
    line1: "د نړۍ له هر ځایه،",
    line2: "د یوه دسترخوان پر شاوخوا.",
    intro: "نیت وکړه؛ د حافظ فال دې ولوله او له یوه ملګري سره یې شریک کړه.",
    wheelAction: "د حافظ فال واخله",
    productsAction: "د ریحانې محصولات وګورئ",
  },
  en: {
    campaign: "Yalda Night by Rayhana",
    line1: "Wherever we are,",
    line2: "one shared table.",
    intro: "Make a wish. Read Hafez and share a verse with a friend.",
    wheelAction: "Draw a Hafez verse",
    productsAction: "Explore Rayhana products",
  },
};

export default function YaldaHomeWarmHero({
  language,
  market,
}: {
  language: Language;
  market: YaldaAmazonMarket | "";
}) {
  const t = copy[language];

  return (
    <section
      className="y-hero y-hero--warm-home"
      dir={language === "en" ? "ltr" : "rtl"}
      aria-labelledby="yalda-hero-title"
    >
      <div
        className="y-hero-atmosphere"
        aria-hidden="true"
      />
      <div className="y-hero-inner section-shell">
        <div className="y-hero-home-scene" aria-hidden="true" />
        <div className="y-hero-copy">
          <p className="y-hero-kicker">
            <svg
              className="y-hero-crescent"
              viewBox="0 0 20 20"
              width="20"
              height="20"
              aria-hidden="true"
              focusable="false"
            >
              <path
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="0.45"
                strokeLinejoin="round"
                d="M16.7 12.9A7.2 7.2 0 1 1 7.1 3.3a4.25 4.25 0 0 0 9.6 9.6Z"
              />
              <path
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="0.45"
                strokeLinejoin="round"
                d="m15.4 1.2.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"
              />
            </svg>
            {t.campaign}
          </p>
          <h1 className="y-hero-title font-serif" id="yalda-hero-title">
            <span>{t.line1}</span>
            <em>{t.line2}</em>
          </h1>
          <p className="y-hero-intro">{t.intro}</p>
          <div className="y-hero-fortune-scene">
            <YaldaWheel
              language={language}
              market={market}
              placement="hero"
              launchLabel={t.wheelAction}
              productsLabel={t.productsAction}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
